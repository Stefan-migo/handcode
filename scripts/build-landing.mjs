import {build} from 'esbuild';
import {cp, copyFile, mkdir, rm} from 'node:fs/promises';

const copies = [
  ['landing-src/siete.css','dist/siete.css'],
  ['landing-src/siete.js','dist/siete.js'],
  ['landing-src/index.html', 'dist/index.html'],
  ['landing-src/logo-3d.css', 'dist/logo-3d.css'],
  ['landing-src/landing-full.css', 'dist/landing-full.css'],
  ['landing-src/stack.css', 'dist/stack.css'],
  ['landing-src/chapters.css', 'dist/chapters.css'],
  ['landing-src/landing-i18n.css', 'dist/landing-i18n.css'],
  ['landing-src/chapters.js', 'dist/chapters.js'],
  ['landing-src/landing-content.js', 'dist/landing-content.js'],
  ['landing-src/landing-i18n.js', 'dist/landing-i18n.js'],
  ['landing-src/stack.js', 'dist/stack.js'],
  ['landing-src/scenes.js', 'dist/scenes.js'],
  ['landing-src/assets/mark.svg', 'dist/assets/mark.svg'],
  ['landing-src/assets/handcode-symbol-color-dark.svg', 'dist/assets/handcode-symbol-color-dark.svg'],
  ['landing-src/THREE-LICENSE.txt', 'dist/THREE-LICENSE.txt'],
];

await mkdir('dist/assets', {recursive: true});
for (const [from, to] of copies) await copyFile(from, to);
await build({
  entryPoints: ['landing-src/logo-3d.js'],
  outfile: 'dist/logo-3d.bundle.js',
  bundle: true,
  format: 'iife',
  loader: {'.svg': 'text', '.jpg': 'dataurl'},
});
await rm('dist/servicios', {recursive: true, force: true});
await cp('landing-src/servicios','dist/servicios',{recursive:true});
await build({
  entryPoints: ['landing-src/servicios-recorrido.js'],
  outfile: 'dist/servicios/servicios-recorrido.bundle.js',
  bundle: true,
  format: 'iife',
});
console.log('Built HandCode landing.');
