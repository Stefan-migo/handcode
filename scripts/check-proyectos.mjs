import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const dist = path.resolve('dist');
const read = (p) => readFile(path.join(dist, p), 'utf8');
const exists = (p) => access(path.join(dist, p));
const landing = await read('index.html');

// --- Landing stack cards ----------------------------------------------------
const cases = [
  {slug: 'pajaro', nombre: 'Pájaro Maca', style: 'pliego', mode: '1', motor: 'motor.js', screens: ['inicio', 'tatuajes', 'escenico', 'arte']},
  {slug: 'midi', nombre: 'MIDI', style: 'sala', mode: '2', motor: '../motor.js', screens: ['inicio', 'archivo', 'exploraciones', 'nosotros']},
  {slug: 'cronos', nombre: 'Post-Cronos', style: 'croma', mode: '0', motor: '../motor.js', screens: ['inicio', 'la-distopia', 'utopia', 'la-tienda-de-los-deseos']},
];
const grid = landing.match(/<div class="project-grid">([\s\S]*?)<\/div><div class="stack-controls"/);
assert(grid, 'Project stack grid present in landing');
const cards = [...grid[1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)];
assert.equal(cards.length, 3, 'Three project stack cards');
for (const [i, item] of cases.entries()) {
  const [tag, href] = cards[i];
  assert.equal(href, `proyectos/${item.slug}/`, `Card ${i + 1} links to the ${item.nombre} story`);
  assert(tag.includes(`<h3>${item.nombre}</h3>`), `Card ${i + 1} names ${item.nombre}`);
  assert(tag.includes(`src="proyectos/${item.slug}/inicio.png"`), `Card ${i + 1} uses the project hero image`);
  assert(tag.includes('class="project-art project-cover"'), `Card ${i + 1} uses the cover art`);
  await exists(`proyectos/${item.slug}/inicio.png`);
}
for (const gone of ['work-out-app-zeta', 'holamidi.com', 'pajaro-maca-web', 'Baronda', 'training-art', 'midi-art">']) {
  assert(!landing.includes(gone), `Old project card artifact removed: ${gone}`);
}
assert(/\.projects \.project-cover img\{/.test(await read('stack.css')), 'Landing stack styles the cover image');

// --- Transition wiring between landing and stories -------------------------
const stackJs = await read('stack.js');
const transitionJs = await read('proyectos/proyectos-transicion.js');
for (const [name, text] of [['stack.js', stackJs], ['proyectos-transicion.js', transitionJs]]) {
  assert(text.includes('hc-proyecto-transition'), `${name} shares the transition storage key`);
  assert(text.includes('hc-takeover'), `${name} uses the takeover overlay`);
}
assert(stackJs.includes('prefers-reduced-motion'), 'Landing exit respects reduced motion');
assert(transitionJs.includes('prefers-reduced-motion'), 'Story entrance respects reduced motion');
assert(stackJs.includes('pageshow'), 'Landing resets after bfcache restore');

// --- Project pages ----------------------------------------------------------
const css = await read('proyectos/proyectos.css');
assert(/#timeline,#prev,#next\{display:none!important\}/.test(css), 'Manual chapter navigation hidden');
assert(!/footer\{[^}]*display:none/.test(css), 'Footer stays visible for the progress scale and pause');
assert(/\.hc-takeover\{/.test(css), 'Story takeover styles present');
for (const asset of ['proyectos/estudio.css', 'proyectos/motor.js', 'proyectos/mark.svg', 'proyectos/proyectos.css', 'proyectos/proyectos-transicion.js']) await exists(asset);

const validKeys = new Set(['firma', 'sello', 'duo', 'fotos', 'laptop', 'abanico', 'adaptable', 'movil', 'trio', 'libro', 'cine']);
for (const item of cases) {
  const dir = `proyectos/${item.slug}`;
  const html = await read(`${dir}/index.html`);
  assert(html.includes(`<body data-case="${item.slug}" data-mode="${item.mode}">`), `${item.slug}: fixed body mode`);
  assert(html.includes(`'#${item.style}'`), `${item.slug}: forces the ${item.style} template from the URL hash`);
  assert(html.includes('href="../estudio.css"') && html.includes('href="../proyectos.css"'), `${item.slug}: stylesheets`);
  assert(html.includes('src="../proyectos-transicion.js"'), `${item.slug}: transition script`);
  assert(html.indexOf('proyecto.js') < html.indexOf('texturas.js') && html.indexOf('texturas.js') < html.indexOf('src="' + item.motor + '"'), `${item.slug}: engine scripts in order`);
  assert(html.includes(`src="${item.motor}"`), `${item.slug}: loads its engine (${item.motor})`);
  assert(!html.includes('<nav'), `${item.slug}: template selector removed`);
  assert(html.includes('href="../../index.html#proyectos"'), `${item.slug}: brand returns to the landing projects`);
  for (const id of ['id="prev"', 'id="next"', 'id="timeline"', 'id="scrub"', 'id="pause"']) assert(html.includes(id), `${item.slug}: keeps ${id} for the engine`);
  assert(/id="scrub"[^>]*|aria-label="Progreso de la historia"/.test(html), `${item.slug}: progress scale keeps a label`);

  const dirPath = path.join(dist, dir);
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(https?:|#|data:|mailto:)/.test(ref)) continue;
    const target = path.resolve(dirPath, ref.split('#')[0]);
    await access(target);
  }

  const project = await read(`${dir}/proyecto.js`);
  const sandbox = {window: {}};
  vm.createContext(sandbox);
  vm.runInContext(project, sandbox);
  const config = sandbox.window.proyecto;
  assert.equal(config.nombre, item.nombre, `${item.slug}: project name`);
  assert.deepEqual([...config.pantallas], item.screens, `${item.slug}: screens`);
  assert.equal(config.capitulos.length, 5, `${item.slug}: five chapters`);
  for (const row of config.capitulos) {
    assert(row.length >= 5, `${item.slug}: chapter row shape`);
    assert(row[4] >= 0 && row[4] < item.screens.length, `${item.slug}: chapter screen index`);
  }
  assert.equal(config.plantillas.length, 3, `${item.slug}: three template layouts`);
  for (const row of config.plantillas) {
    assert.equal(row.length, 5, `${item.slug}: five stages per template`);
    for (const key of row) assert(validKeys.has(key), `${item.slug}: valid stage key ${key}`);
  }

  const textures = await read(`${dir}/texturas.js`);
  const keys = new Set([...textures.matchAll(/"([a-z-]+)":"data:image\//g)].map((m) => m[1]));
  for (const screen of item.screens) {
    for (const name of [screen, `m-${screen}`]) {
      assert(keys.has(name), `${item.slug}: texture ${name} embedded`);
      await exists(`${dir}/${name}.png`);
    }
  }
  if (item.slug === 'pajaro') {
    assert(keys.has('marca'), 'pajaro: marca texture embedded');
    await exists(`${dir}/marca.webp`);
    await exists(`${dir}/motor.js`);
  } else {
    assert(textures.includes('window.simbolo="<svg'), `${item.slug}: symbol SVG embedded`);
    await exists(`${dir}/simbolo.svg`);
  }
}

console.log('PASS: project story cards, fixed templates (pliego/sala/croma), hidden manual navigation, assets, transition wiring');
