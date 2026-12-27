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
    if (tab === 'text') { lines = A.banner($('btext').value, { fill: $('fill').value, gap: +$('gap').value }); if ($('shadow').checked) lines = A.shadow(lines, $('fill').value, $('fill').value === '█' ? '░' : '.'); lines = A.frame(lines, $('frame').value); cols = 0; name = 'banner'; }
    else if (data) {
      var st = $('style').value, o = { cols: +$('cols').value, ramp: st === 'custom' ? ($('custom').value || ' #') : st, invert: $('invert').checked, contrast: +$('contrast').value, brightness: +$('bright').value, dither: $('dither').checked };
      $('customWrap').hidden = st !== 'custom'; $('ditherWrap').hidden = st !== 'braille'; $('color').disabled = st === 'braille' || st === 'edges';
      if (st === 'moon') o.cols = Math.min(o.cols, 60);
      if (st === 'braille') { var b = A.braille(data.gray, data.w, data.h, o); lines = b.lines; cols = b.cols; }
      else if (st === 'edges') { var e = A.edges(data.gray, data.w, data.h, { cols: o.cols, threshold: 0.12 / Math.max(0.3, o.contrast) }); lines = e.lines; cols = e.cols; }
      else { o.trim = !$('color').checked; var r = A.art(data.gray, data.w, data.h, o); lines = r.lines; cols = r.cols; if ($('color').checked && !$('color').disabled) colors = r.cells.map(colorAt); }
    } else lines = A.banner('ADD A PHOTO', { fill: '#' });
    out.textContent = '';
    if (colors) { colors = colors.map(function (c) { return c || [255, 255, 255]; }); var frag = document.createDocumentFragment(); lines.forEach(function (l, r) { for (var c = 0; c < l.length; c++) { var s = el('span'); s.style.color = 'rgb(' + colors[r * cols + c].join(',') + ')'; s.textContent = l[c]; frag.appendChild(s); } frag.appendChild(document.createTextNode('\n')); }); out.appendChild(frag); }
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
  $('md').onclick = function () { navigator.clipboard.writeText(A.markdown(lines)).then(function () { $('md').textContent = 'Copied'; setTimeout(function () { $('md').textContent = 'Copy for README (Markdown)'; }, 1200); }); };
  Array.prototype.forEach.call(document.querySelectorAll('[data-cols]'), function (b) { b.onclick = function () { $('cols').value = b.dataset.cols; render(); }; });
  var stream = null, timer = null, video = $('video');
  function stopCam() { if (timer) clearInterval(timer); timer = null; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; $('cam').textContent = 'Use my camera (live)'; $('snap').hidden = true; }
  function grab() {
    if (!video.videoWidth) return;
    var k = Math.min(1, 480 / Math.max(video.videoWidth, video.videoHeight)), cv = el('canvas'); cv.width = Math.round(video.videoWidth * k); cv.height = Math.round(video.videoHeight * k);
    var g = cv.getContext('2d'); if (!g) return; g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(video, 0, 0, cv.width, cv.height);
    var d = g.getImageData(0, 0, cv.width, cv.height); data = { w: cv.width, h: cv.height, px: d.data, gray: A.gray(d.data) }; name = 'camera-ascii'; render();
  }
  $('cam').onclick = function () {
    if (stream) { stopCam(); $('camNote').textContent = 'Camera off.'; return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('camNote').textContent = 'This browser cannot use the camera.'; return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }).then(function (s2) {
      stream = s2; video.srcObject = s2; var pl = video.play(); if (pl && pl.catch) pl.catch(function () {});
      $('cam').textContent = 'Stop camera'; $('snap').hidden = false; $('camNote').textContent = 'Live. Nothing is recorded or sent.'; timer = setInterval(grab, 120);
    }, function () { $('camNote').textContent = 'Camera permission was not given.'; });
  };
  $('snap').onclick = function () { grab(); stopCam(); $('camNote').textContent = 'Frame frozen. Save or copy it below.'; };
  document.addEventListener('paste', function (e) { var it = (e.clipboardData && e.clipboardData.items) || []; for (var i = 0; i < it.length; i++) if (/^image\//.test(it[i].type)) { stopCam(); load(it[i].getAsFile()); break; } });
  ['style', 'cols', 'contrast', 'bright', 'invert', 'color', 'btext', 'fill', 'gap', 'zoom', 'custom', 'dither', 'frame', 'shadow'].forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  $('file').addEventListener('change', function () { stopCam(); load($('file').files[0]); });
  $('drop').addEventListener('dragover', function (e) { e.preventDefault(); }); $('drop').addEventListener('drop', function (e) { e.preventDefault(); if (e.dataTransfer) load(e.dataTransfer.files[0]); });
  render();
})();
