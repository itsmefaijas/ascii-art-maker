const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../ascii.js');
function grad(w, h) { const g = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y * w + x] = x / (w - 1); return g; }
test('gray', () => {
  const g = A.gray(new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0, 0]));
  assert.deepEqual(Array.from(g), [0, 1, 1]);
});
test('ascii art maps dark to dense', () => {
  const r = A.art(grad(40, 40), 40, 40, { cols: 10, ramp: 'classic' });
  assert.equal(r.cols, 10); assert.equal(r.rows, 5); assert.equal(r.lines[0][0], '@'); assert.equal(r.lines[0].length, 9); // trailing spaces trimmed
  assert.equal(A.art(grad(40, 40), 40, 40, { cols: 10, invert: true }).lines[0][0], ' ');
});
test('braille', () => {
  const dark = new Float32Array(8 * 8); const b = A.braille(dark, 8, 8, { cols: 4 });
  assert.equal(b.lines.length, 2); assert.equal(b.lines[0], '⣿⣿⣿⣿');
  assert.equal(A.braille(new Float32Array(16).fill(1), 4, 4, { cols: 2 }).lines[0], '\u2800\u2800');
});
test('font and banner', () => {
  Object.entries(A.FONT).forEach(([k, v]) => assert.equal(v.length, 25, 'glyph ' + k));
  const b = A.banner('Hi', { fill: '#', gap: 1 });
  assert.deepEqual(b, ['#   # #####', '#   #   #', '#####   #', '#   #   #', '#   # #####']);
  assert.equal(A.banner('a\nb').length, 11);
  assert.equal(A.colorHtml(['<'], [[1, 2, 3]], 1), '<pre style="font-family:monospace;line-height:1;background:#000"><span style="color:rgb(1,2,3)">&lt;</span>\n</pre>');
});

test('emoji ramp and custom ramp', () => {
  const r = A.art(grad(40, 40), 40, 40, { cols: 10, ramp: 'moon', trim: false });
  assert.equal(Array.from(r.lines[0]).length, 10); assert.equal(Array.from(r.lines[0])[0], '🌑'); assert.equal(Array.from(r.lines[0])[9], '🌕');
  assert.equal(A.art(grad(40, 40), 40, 40, { cols: 10, ramp: ' X' }).lines[0][0], 'X');
});

test('edges follow direction', () => {
  const w = 40, h = 40, v = new Float32Array(w * h), hz = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { v[y * w + x] = x < 20 ? 0 : 1; hz[y * w + x] = y < 20 ? 0 : 1; }
  const a = A.edges(v, w, h, { cols: 10 }); assert.ok(a.lines.every(l => l === '' || /^ *\|+$/.test(l)) && a.lines.some(l => l.includes('|')));
  const b = A.edges(hz, w, h, { cols: 10 }); assert.ok(b.lines.some(l => /^-+$/.test(l)));
  assert.ok(A.edges(new Float32Array(w * h).fill(0.5), w, h, { cols: 10 }).lines.every(l => l === ''));
});

test('dither keeps average brightness', () => {
  const g = new Float32Array(400).fill(0.25), d = A.dither(g, 20, 20);
  const mean = d.reduce((a, b) => a + b, 0) / d.length; assert.ok(Math.abs(mean - 0.25) < 0.05); assert.ok(d.every(x => x === 0 || x === 1));
  const b = A.braille(new Float32Array(8 * 8).fill(0.5), 8, 8, { cols: 4, dither: true }); assert.equal(b.lines.length, 2);
});

test('frames, shadow, markdown', () => {
  assert.deepEqual(A.frame(['HI', 'A'], 'box'), ['┌────┐', '│ HI │', '│ A  │', '└────┘']);
  assert.deepEqual(A.frame(['X'], 'round', 0), ['╭─╮', '│X│', '╰─╯']);
  assert.deepEqual(A.frame(['HI', ''], 'comment'), ['// HI', '//']);
  assert.deepEqual(A.frame(['X'], 'hash'), ['#####', '# X #', '#####']);
  assert.deepEqual(A.shadow(['██', '█ ']), ['██', '█░░', ' ░']);
  assert.equal(A.markdown(['a', 'b']), '```text\na\nb\n```\n');
});
