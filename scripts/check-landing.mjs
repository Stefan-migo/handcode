import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';

const dist = path.resolve('dist');
const html = await readFile(path.join(dist, 'index.html'), 'utf8');

// --- Static structure -------------------------------------------------------
const ids = [...html.matchAll(/id="([^"]+)"/g)].map(x => x[1]);
assert.equal(ids.length, new Set(ids).size, 'Unique id targets');
for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(id), `Missing anchor ${id}`);
assert(!html.includes('01 / 02'), 'Numeric counter removed');

// Legacy section anchors of the previous home keep landing on the closest section.
for (const legacy of ['contact', 'services', 'studio', 'projects', 'solutions', 'process']) {
  assert(ids.includes(legacy), `Legacy anchor ${legacy}`);
}

// Single WebGL canvas and no leftovers from the previous home.
assert.equal((html.match(/<canvas\b/g) ?? []).length, 1, 'One canvas');
assert(/<canvas id="logo"/.test(html), 'Logo canvas present');
for (const gone of ['logo-motion', 'motion.js', 'app.js', 'style.css', 'motion-hero', 'brief-form']) {
  assert(!html.includes(gone), `Previous home artifact removed: ${gone}`);
}

// Bilingual attributes are always paired.
for (const tag of html.match(/<[a-zA-Z](?:[^>"']|"[^"]*"|'[^']*')*>/g) ?? []) {
  for (const [es, en] of [['data-es=', 'data-en='], ['data-es-aria=', 'data-en-aria='], ['data-es-placeholder=', 'data-en-placeholder=']]) {
    assert(tag.includes(es) === tag.includes(en), `Unpaired ${es} in ${tag.slice(0, 80)}`);
  }
}
assert(/data-lang="es"/.test(html) && /data-lang="en"/.test(html), 'Language buttons');
assert(/<link rel="icon" href="assets\/mark\.svg" type="image\/svg\+xml">/.test(html), 'Favicon kept');
assert(/<meta name="theme-color" content="#101412">/.test(html), 'Theme color kept');
assert(/<meta name="description"[^>]*data-es=/.test(html), 'Meta description bilingual');
assert(/<title data-es="[^"]+" data-en=/.test(html), 'Title bilingual');

// Asset order preserved from the package, with the i18n layer added last/first.
const position = (needle) => html.indexOf(needle);
const css = ['logo-3d.css', 'landing-full.css', 'stack.css', 'chapters.css', 'landing-i18n.css'];
const js = ['landing-i18n.js', 'chapters.js', 'logo-3d.bundle.js', 'landing-content.js', 'stack.js'];
for (const list of [css, js]) {
  const idx = list.map(position);
  assert(idx.every((v) => v > -1), `Missing referenced file in ${list}`);
  assert(idx.every((v, i) => i === 0 || v > idx[i - 1]), `Order broken for ${list}`);
}

// Every local asset and link target exists in the built site.
await access(path.join(dist, 'THREE-LICENSE.txt'));
for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (/^(https?:|#|mailto:|data:)/.test(ref)) continue;
  const target = path.join(dist, ref.replace(/^\//, '').split('?')[0]);
  await access(target);
}
for (const file of css) {
  const text = await readFile(path.join(dist, file), 'utf8');
  for (const [, ref] of text.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
    if (ref.startsWith('data:')) continue;
    await access(path.join(dist, ref.replace(/^\.\//, '').split('?')[0]));
  }
}

// --- i18n runtime -----------------------------------------------------------
function fakeEl(tagName, dataset = {}, attributes = {}) {
  return {
    tagName, dataset: {...dataset}, attributes: {...attributes}, listeners: {},
    setAttribute(k, v) { this.attributes[k] = String(v); },
    removeAttribute(k) { delete this.attributes[k]; },
    addEventListener(k, f) { this.listeners[k] = f; },
    innerHTML: '', textContent: '', placeholder: '',
  };
}
async function runI18n(stored) {
  const text = fakeEl('H1', {es: 'Ideas que<br>toman forma.', en: 'Ideas<br>taking shape.'});
  const title = fakeEl('TITLE', {es: 'HandCode — Ideas que toman forma', en: 'HandCode — Ideas taking shape'});
  const meta = fakeEl('META', {es: 'desc es', en: 'desc en'});
  const aria = fakeEl('NAV', {}, {'aria-label': 'Principal'});
  const ariaDataset = {esAria: 'Principal', enAria: 'Main'};
  Object.defineProperty(aria, 'dataset', {value: ariaDataset});
  const langEs = fakeEl('BUTTON', {lang: 'es'});
  const langEn = fakeEl('BUTTON', {lang: 'en'});
  const dispatched = {document: [], window: []};
  const store = stored ? { 'handcode-language': stored } : {};
  const document = {
    documentElement: {lang: 'es'},
    querySelectorAll(sel) {
      return {
        '[data-es][data-en]': [text, title, meta],
        '[data-es-aria][data-en-aria]': [aria],
        '[data-es-placeholder][data-en-placeholder]': [],
        '[data-lang]': [langEs, langEn],
      }[sel] ?? [];
    },
    dispatchEvent(ev) { dispatched.document.push(ev); },
  };
  const window = {dispatchEvent(ev) { dispatched.window.push(ev); }};
  const context = {
    document, window, localStorage: {getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }},
    CustomEvent: class {constructor(type, init) { this.type = type; this.detail = init?.detail; }},
    Event: class {constructor(type) { this.type = type; }},
  };
  vm.createContext(context);
  vm.runInContext(await readFile(path.join(dist, 'landing-i18n.js'), 'utf8'), context);
  return {context, document, window, store, dispatched, text, title, meta, aria, langEs, langEn};
}
{
  const r = await runI18n();
  assert.equal(r.document.documentElement.lang, 'es');
  assert.equal(r.text.innerHTML, 'Ideas que<br>toman forma.');
  assert.equal(r.title.textContent, 'HandCode — Ideas que toman forma');
  assert.equal(r.meta.attributes.content, 'desc es');
  assert.equal(r.aria.attributes['aria-label'], 'Principal');
  assert.equal(r.langEs.attributes['aria-pressed'], 'true');
  assert.equal(r.langEn.attributes['aria-pressed'], 'false');
  assert.equal(r.store['handcode-language'], 'es');
  assert(r.dispatched.document.some((e) => e.type === 'hc-language-change' && e.detail.lang === 'es'));
  assert(r.dispatched.window.some((e) => e.type === 'resize'));
  r.window.hcI18n.setLanguage('en');
  assert.equal(r.document.documentElement.lang, 'en');
  assert.equal(r.text.innerHTML, 'Ideas<br>taking shape.');
  assert.equal(r.title.textContent, 'HandCode — Ideas taking shape');
  assert.equal(r.meta.attributes.content, 'desc en');
  assert.equal(r.aria.attributes['aria-label'], 'Main');
  assert.equal(r.langEn.attributes['aria-pressed'], 'true');
  assert.equal(r.langEs.attributes['aria-pressed'], 'false');
  assert.equal(r.store['handcode-language'], 'en');
  assert.equal(r.window.hcI18n.t('Pausar', 'Pause'), 'Pause');
  r.langEs.listeners.click();
  assert.equal(r.document.documentElement.lang, 'es');
  assert.equal(r.text.innerHTML, 'Ideas que<br>toman forma.');
  const stored = await runI18n('en');
  assert.equal(stored.document.documentElement.lang, 'en', 'Stored language restored on load');
  assert.equal(stored.text.innerHTML, 'Ideas<br>taking shape.');
}

// --- Brief and reading progress runtime ------------------------------------
const element = () => ({
  style: {}, attributes: {}, listeners: {}, hidden: true, textContent: '',
  classList: {toggle() {}},
  setAttribute(k, v) { this.attributes[k] = v; },
  removeAttribute(k) { delete this.attributes[k]; },
  addEventListener(k, f) { this.listeners[k] = f; },
  scrollIntoView() {},
});
{
  const keys = ['.reading-bar', 'header', '#brief', '#brief-output', '#brief-result', '#download', '#copy', '#copy-status'];
  const elements = Object.fromEntries(keys.map((k) => [k, element()]));
  const fill = element();
  elements['.reading-bar'].querySelector = () => fill;
  elements['#brief'].reportValidity = () => true;
  const links = ['#proyectos', '#servicios'].map((hash) => ({...element(), hash}));
  const sections = [
    {id: 'proyectos', getBoundingClientRect: () => ({top: -100})},
    {id: 'servicios', getBoundingClientRect: () => ({top: 1000})},
  ];
  const events = {};
  const docEvents = {};
  const created = [];
  const blobs = [];
  const document = {
    documentElement: {scrollHeight: 3000, lang: 'es'},
    querySelector: (k) => elements[k],
    querySelectorAll: (k) => (k.startsWith('nav') ? links : sections),
    addEventListener: (k, f) => { docEvents[k] = f; },
    createElement: (tag) => {
      const node = {tag, click() { created.push(node); }};
      return node;
    },
  };
  const context = {
    document, innerHeight: 1000, scrollY: 0,
    addEventListener: (k, f) => { events[k] = f; },
    requestAnimationFrame: (f) => f(),
    matchMedia: () => ({matches: true}),
    FormData: class {get(k) { return {name: 'Ana', email: 'ana@example.com', need: 'Gestionar turnos'}[k]; }},
    navigator: {clipboard: {writeText: async (text) => assert(text.includes('Gestionar turnos'))}},
    URL: {createObjectURL: () => 'blob:brief', revokeObjectURL() {}},
    Blob: class {constructor(parts) { this.parts = parts; blobs.push(this); }},
    setTimeout: () => {},
  };
  vm.createContext(context);
  vm.runInContext(await readFile(path.join(dist, 'landing-content.js'), 'utf8'), context);

  assert.equal(fill.style.transform, 'scaleX(0)');
  context.scrollY = 1000; events.scroll(); assert.equal(fill.style.transform, 'scaleX(0.5)');
  context.scrollY = 2000; events.scroll(); assert.equal(elements['.reading-bar'].attributes['aria-valuenow'], '100');

  elements['#brief'].listeners.submit({preventDefault() {}});
  assert.equal(elements['#brief-result'].hidden, false);
  assert(elements['#brief-output'].textContent.startsWith('Proyecto para HandCode'));
  assert(elements['#brief-output'].textContent.includes('Gestionar turnos'));
  await elements['#copy'].listeners.click();
  assert.equal(elements['#copy-status'].textContent, 'Resumen copiado.');
  elements['#download'].listeners.click();
  assert.equal(created.at(-1).download, 'mi-proyecto-handcode.txt');
  assert(blobs.at(-1).parts[0].startsWith('Proyecto para HandCode'));

  document.documentElement.lang = 'en';
  docEvents['hc-language-change']();
  assert(elements['#brief-output'].textContent.startsWith('Project for HandCode'));
  assert.equal(elements['#copy-status'].textContent, '');
  await elements['#copy'].listeners.click();
  assert.equal(elements['#copy-status'].textContent, 'Summary copied.');
  elements['#download'].listeners.click();
  assert.equal(created.at(-1).download, 'handcode-project-brief.txt');

  document.documentElement.lang = 'es';
  docEvents['hc-language-change']();
  assert(elements['#brief-output'].textContent.startsWith('Proyecto para HandCode'));
}

console.log('PASS: anchors + legacy anchors, asset order, i18n ES/EN, progress 0/50/100%, brief, copy and download');
