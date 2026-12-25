# ASCII Art Maker

Turn photos into ASCII or Braille art, in plain text or full colour, and type big banner words for READMEs, terminal splash screens and social bios. Runs in your browser.

**Live demo:** https://itsmefaijas.github.io/ascii-art-maker/

## Features

- Five styles: classic, detailed (70 levels), blocks `░▒▓█`, dots and Braille `⣿` (2×4 dots per character for fine detail)
- Width, contrast, brightness and invert controls, with the right character aspect ratio
- Colour mode samples the photo for every character
- Banner text with an original 5×5 block font (A–Z, 0–9, symbols) and your choice of fill
- Copy, or save as `.txt`, colour `.html` or `.png`

## Use the library

```js
const Ascii = require('./ascii.js');
Ascii.banner('HI', { fill: '#' }).join('\n');
const { lines } = Ascii.art(Ascii.gray(rgbaBytes), width, height, { cols: 80, ramp: 'blocks' });
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
