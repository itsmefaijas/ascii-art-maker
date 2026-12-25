/* ASCII / Braille art and banner text. Browser: window.Ascii. Node: require('./ascii.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Ascii = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var RAMPS = { classic: ' .:-=+*#%@', detailed: " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$", blocks: ' ░▒▓█', dots: ' ·•●' };
  /** grayscale 0..1 (0 = black) from RGBA bytes; transparent counts as white */
  function gray(px) { var n = px.length / 4, g = new Float32Array(n); for (var i = 0; i < n; i++) { var a = px[i * 4 + 3] / 255; g[i] = (1 - a) + a * (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255; } return g; }
  function avg(g, w, x0, y0, x1, y1) { var s = 0, c = 0; for (var y = Math.floor(y0); y < Math.max(Math.floor(y0) + 1, Math.floor(y1)); y++) for (var x = Math.floor(x0); x < Math.max(Math.floor(x0) + 1, Math.floor(x1)); x++) { s += g[y * w + x]; c++; } return c ? s / c : 1; }
  function adjust(v, o) { v = (v - 0.5) * (o.contrast || 1) + 0.5 + (o.brightness || 0); v = Math.min(1, Math.max(0, v)); return o.invert ? 1 - v : v; }
  /** ASCII art lines. o: {cols, ramp, invert, contrast, brightness, aspect (char height/width, default 2)} → {lines, rows, cells:[[x,y,w,h]]} */
  function art(g, w, h, o) {
    o = o || {}; var ramp = RAMPS[o.ramp] || o.ramp || RAMPS.classic, cols = Math.max(4, Math.min(w, o.cols || 80)), cw = w / cols, ch = cw * (o.aspect || 2), rows = Math.max(1, Math.round(h / ch)), lines = [], cells = [];
    for (var r = 0; r < rows; r++) {
      var line = '', y0 = r * h / rows, y1 = (r + 1) * h / rows;
      for (var c = 0; c < cols; c++) {
        var v = adjust(avg(g, w, c * cw, y0, (c + 1) * cw, y1), o); // dark → dense char
        line += ramp[Math.min(ramp.length - 1, Math.floor((1 - v) * ramp.length))];
        cells.push([c * cw, y0, cw, y1 - y0]);
      }
      lines.push(o.trim === false ? line : line.replace(/\s+$/, ''));
    }
    return { lines: lines, rows: rows, cols: cols, cells: cells };
  }
  /** Braille art: each character is 2×4 dots; dot on where darker than threshold */
  function braille(g, w, h, o) {
    o = o || {}; var cols = Math.max(2, Math.min(Math.floor(w / 2), o.cols || 80)), dw = w / (cols * 2), dh = dw, rows = Math.max(1, Math.floor(h / (dh * 4))), t = o.threshold == null ? 0.5 : o.threshold, lines = [];
    var BIT = [[0x1, 0x8], [0x2, 0x10], [0x4, 0x20], [0x40, 0x80]];
    for (var r = 0; r < rows; r++) {
      var line = '';
      for (var c = 0; c < cols; c++) { var code = 0; for (var dy = 0; dy < 4; dy++) for (var dx = 0; dx < 2; dx++) { var x = (c * 2 + dx) * dw, y = (r * 4 + dy) * dh, v = adjust(avg(g, w, x, y, x + dw, y + dh), o); if (v < t) code |= BIT[dy][dx]; } line += String.fromCharCode(0x2800 + code); }
      lines.push(line);
    }
    return { lines: lines, rows: rows, cols: cols };
  }
  /* Original 5×5 block font (drawn for this project). */
  var F = {
    A: '.###.#...#######...##...#', B: '####.#...#####.#...#####.', C: '.#####....#....#.....####', D: '####.#...##...##...#####.', E: '######....####.#....#####', F: '######....####.#....#....', G: '.#####....#..###...#.####', H: '#...##...#######...##...#', I: '#####..#....#....#..#####', J: '..###...#....#.#..#.##...', K: '#...##..#.###..#..#.#...#', L: '#....#....#....#....#####', M: '#...###.###.#.##...##...#', N: '#...###..##.#.##..###...#', O: '.###.#...##...##...#.###.', P: '####.#...#####.#....#....', Q: '.###.#...##.#.##..#..##.#', R: '####.#...#####.#..#.#...#', S: '.#####.....###.....#####.', T: '#####..#....#....#....#..', U: '#...##...##...##...#.###.', V: '#...##...#.#.#..#.#...#..', W: '#...##...##.#.#.#.#..#.#.', X: '#...#.#.#...#...#.#.#...#', Y: '#...#.#.#...#....#....#..', Z: '#####...#...#...#...#####',
    0: '.###.#..###.#.###..#.###.', 1: '..#...##....#....#...###.', 2: '####.....#.###.#....#####', 3: '####.....#.###.....#####.', 4: '#..#.#..#.#####...#....#.', 5: '######....####.....#####.', 6: '.###.#....####.#...#.###.', 7: '#####...#...#...#....#...', 8: '.###.#...#.###.#...#.###.', 9: '.###.#...#.####....#.###.',
    ' ': '.........................', '!': '..#....#....#.........#..', '?': '.###.#...#...#.......#...', '.': '......................#..', ',': '.................#...#...', '-': '..........#####..........', '+': '.......#...###...#.......', ':': '.......#.........#.......', "'": '..#....#.................', '&': '.##..#..#..##..#..#..##.#', '#': '.#.#.#####.#.#.#####.#.#.', '@': '.###.#.#.##.###.#....###.', '/': '....#...#...#...#...#....', '(': '...#...#....#....#.....#.', ')': '.#.....#....#....#...#...', '<': '...#...#...#.....#.....#.', '>': '.#.....#.....#...#...#...', '=': '.....#####.....#####.....', '*': '#.#.#.###.#####.###.#.#.#'
  };
  /** banner text; unknown characters become '?' */
  function banner(text, o) {
    o = o || {}; var fill = o.fill || '█', empty = o.empty || ' ', gap = o.gap == null ? 1 : o.gap, out = [];
    String(text || '').toUpperCase().split('\n').forEach(function (line) {
      var rows = ['', '', '', '', ''];
      Array.from(line).forEach(function (ch, i) { var g = F[ch] || F['?']; for (var r = 0; r < 5; r++) { rows[r] += (i ? new Array(gap + 1).join(empty) : '') + g.substr(r * 5, 5).replace(/#/g, fill).replace(/\./g, empty); } });
      rows.forEach(function (r) { out.push(r.replace(/\s+$/, '')); }); out.push('');
    });
    while (out.length && out[out.length - 1] === '') out.pop();
    return out;
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /** colour HTML: lines + per-character colours [[r,g,b],...] row-major */
  function colorHtml(lines, colors, cols) {
    var out = '<pre style="font-family:monospace;line-height:1;background:#000">';
    lines.forEach(function (l, r) { for (var c = 0; c < l.length; c++) { var k = colors[r * cols + c] || [255, 255, 255]; out += '<span style="color:rgb(' + k.join(',') + ')">' + esc(l[c]) + '</span>'; } out += '\n'; });
    return out + '</pre>';
  }
  return { RAMPS: RAMPS, FONT: F, gray: gray, art: art, braille: braille, banner: banner, colorHtml: colorHtml, esc: esc };
});
