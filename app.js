(function () {
  'use strict';
  var A = window.Ascii, $ = function (id) { return document.getElementById(id); }, tab = 'image', img = null, data = null, lines = [], colors = null, cols = 0, name = 'ascii-art';
  function el(t) { return document.createElement(t); }
  Array.prototype.forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.onclick = function () { tab = t.dataset.tab; Array.prototype.forEach.call(document.querySelectorAll('[role=tab]'), function (x) { x.setAttribute('aria-selected', String(x === t)); }); Array.prototype.forEach.call(document.querySelectorAll('[data-panel]'), function (p) { p.hidden = p.dataset.panel !== tab; }); render(); }; });
  function sample() {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, 800 / Math.max(w, h)), cv = el('canvas');
    cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    var g = cv.getContext('2d'); g.drawImage(img, 0, 0, cv.width, cv.height); var d = g.getImageData(0, 0, cv.width, cv.height);
    data = { w: cv.width, h: cv.height, px: d.data, gray: A.gray(d.data) };
  }
  function colorAt(c) { var x0 = Math.floor(c[0]), y0 = Math.floor(c[1]), i = (Math.min(data.h - 1, y0 + Math.floor(c[3] / 2)) * data.w + Math.min(data.w - 1, x0 + Math.floor(c[2] / 2))) * 4; return [data.px[i], data.px[i + 1], data.px[i + 2]]; }
  function render() {
    var out = $('out'); $('colsOut').textContent = $('cols').value; colors = null;
    if (tab === 'text') { lines = A.banner($('btext').value, { fill: $('fill').value, gap: +$('gap').value }); cols = 0; name = 'banner'; }
    else if (data) {
      var o = { cols: +$('cols').value, ramp: $('style').value, invert: $('invert').checked, contrast: +$('contrast').value, brightness: +$('bright').value };
      if (o.ramp === 'braille') { var b = A.braille(data.gray, data.w, data.h, o); lines = b.lines; cols = b.cols; }
      else { o.trim = !$('color').checked; var r = A.art(data.gray, data.w, data.h, o); lines = r.lines; cols = r.cols; if ($('color').checked) colors = r.cells.map(colorAt); }
    } else lines = A.banner('ADD A PHOTO', { fill: '#' });
    out.textContent = '';
    if (colors) { var frag = document.createDocumentFragment(); lines.forEach(function (l, r) { for (var c = 0; c < l.length; c++) { var s = el('span'); s.style.color = 'rgb(' + colors[r * cols + c].join(',') + ')'; s.textContent = l[c]; frag.appendChild(s); } frag.appendChild(document.createTextNode('\n')); }); out.appendChild(frag); }
    else out.textContent = lines.join('\n');
    out.style.fontSize = $('zoom').value + 'px';
    $('info').textContent = lines.length + ' lines × ' + lines.reduce(function (m, l) { return Math.max(m, l.length); }, 0) + ' characters';
  }
  function load(file) { if (!file || !/^image\//.test(file.type)) return; name = file.name.replace(/\.[^.]+$/, '') + '-ascii'; var i = new Image(); i.onload = function () { img = i; sample(); render(); }; i.src = URL.createObjectURL(file); }
  function save(blob, n) { var a = el('a'); a.href = URL.createObjectURL(blob); a.download = n; a.click(); }
  $('copy').onclick = function () { navigator.clipboard.writeText(lines.join('\n')).then(function () { $('copy').textContent = 'Copied'; setTimeout(function () { $('copy').textContent = 'Copy text'; }, 1200); }); };
  $('txt').onclick = function () { save(new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' }), name + '.txt'); };
  $('html').onclick = function () {
    var body = colors ? A.colorHtml(lines, colors, cols) : '<pre style="font-family:monospace;line-height:1">' + A.esc(lines.join('\n')) + '</pre>';
    save(new Blob(['<!doctype html><meta charset="utf-8"><title>' + A.esc(name) + '</title>' + body], { type: 'text/html;charset=utf-8' }), name + '.html');
  };
  $('png').onclick = function () {
    var fs = 14, lh = fs, cv = el('canvas'), g = cv.getContext('2d'), font = fs + 'px ui-monospace, Menlo, Consolas, monospace';
    g.font = font; var cw = g.measureText('M').width || fs * 0.6, maxLen = lines.reduce(function (m, l) { return Math.max(m, Array.from(l).length); }, 1);
    cv.width = Math.ceil(maxLen * cw + 32); cv.height = Math.ceil(lines.length * lh + 32); g = cv.getContext('2d');
    g.fillStyle = colors ? '#000' : '#ffffff'; g.fillRect(0, 0, cv.width, cv.height); g.font = font; g.textBaseline = 'top';
    lines.forEach(function (l, r) { Array.from(l).forEach(function (ch, c) { g.fillStyle = colors ? 'rgb(' + colors[r * cols + c].join(',') + ')' : '#0B1F33'; g.fillText(ch, 16 + c * cw, 16 + r * lh); }); });
    cv.toBlob(function (b) { save(b, name + '.png'); });
  };
  ['style', 'cols', 'contrast', 'bright', 'invert', 'color', 'btext', 'fill', 'gap', 'zoom'].forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  $('file').addEventListener('change', function () { load($('file').files[0]); });
  $('drop').addEventListener('dragover', function (e) { e.preventDefault(); }); $('drop').addEventListener('drop', function (e) { e.preventDefault(); if (e.dataTransfer) load(e.dataTransfer.files[0]); });
  render();
})();
