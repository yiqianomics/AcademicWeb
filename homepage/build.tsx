import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'vite';
import { Landing } from './Landing';

// Render real HTML for search, file:// previews, and visits without JavaScript.
// Vite bundles the interactive enhancements without requiring a server or modules at runtime.
const result = await build({
  configFile: false,
  publicDir: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    target: 'es2020', write: false,
    lib: { entry: './interactions.ts', name: 'Homepage', formats: ['iife'] },
    cssCodeSplit: false,
  }
});
const bundle = Array.isArray(result) ? result[0] : result;
if (!('output' in bundle)) throw Error('Expected a browser bundle');
const html = (await readFile('template.html', 'utf8'))
  .replace('<!-- landing -->', () => renderToStaticMarkup(<Landing />));
const assets = '../personal-assets';
const fonts = await readFile('fonts.css', 'utf8');
const oceanLicense = await readFile('ocean/LICENSE', 'utf8');
const menuCredit = `/*!
From Uiverse.io by WhiteNervosa - https://uiverse.io/WhiteNervosa/wicked-deer-90
MIT License, Copyright (c) WhiteNervosa (WhiteNervosa)
*/\n`;
const attribution = `/*!
Ocean adapted from https://github.com/stackedlol/ascii-sharks
Type-style presentation inspired by https://github.com/jiezi1234/character-ocean
${oceanLicense.trim()}
*/\n`;
for (const item of bundle.output) {
  if (item.type === 'chunk') await writeFile(assets + '/home.js', attribution + item.code);
  else if (item.fileName.endsWith('.css')) await writeFile(assets + '/home.css', menuCredit + fonts + item.source);
}
await writeFile('../index.html', html);
await writeFile('../docs/index.html', html);
await cp('../intro', '../docs/intro', {recursive: true});
await mkdir('../docs/personal-assets', {recursive: true});
for (const file of ['home.js','home.css','headshot.jpg','hedvig.woff2','hedvig-license.txt',
  'dm-sans.woff2','dm-sans-license.txt']) {
  await cp(assets + '/' + file, '../docs/personal-assets/' + file, {recursive: true});
}
