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
const js = ['landing-i18n.js', 'chapters.js', 'logo-3d.bundle.js', 'landing-content.js', 'stack.js', 'scenes.js'];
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
  const keys = ['.mail', '.reading-bar', 'header', '#brief', '#brief-output', '#brief-result', '#download', '#copy', '#copy-status'];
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
  assert(elements['.mail'].href.startsWith('mailto:info.handcode@gmail.com?subject='));
  assert(decodeURIComponent(elements['.mail'].href).includes('Gestionar turnos'));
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

// --- Scene scroll controller runtime ----------------------------------------
{
  let scrollY = 0;
  let now = 0;
  const pushed = [];
  const documentEvents = {};
  const windowEvents = {};
  const dispatched = {};
  let mutationCallback = null;
  const addListener = (bag) => (type, fn) => {
    (bag[type] ??= []).push(fn);
  };
  function chapter(id, top, extra = {}) {
    return {
      id,
      getBoundingClientRect: () => ({top: top - scrollY}),
      querySelector: () => null,
      querySelectorAll: () => [],
      ...extra,
    };
  }
  const pause = {
    attributes: {'aria-pressed': 'false'},
    getAttribute(k) { return this.attributes[k] ?? null; },
    setAttribute(k, v) { this.attributes[k] = String(v); },
  };
  const journey = {offsetHeight: 2560};
  const stage = {offsetHeight: 800};
  const svc = chapter('servicios', 1760, {
    querySelector(sel) {
      return {'.service-track': {offsetHeight: 2000}, '.services-section': {offsetHeight: 800}}[sel] ?? null;
    },
  });
  const est = chapter('estudio', 3760, {
    querySelector(sel) {
      return {'.studio-track': {offsetHeight: 2320}, '.studio-section': {offsetHeight: 800}}[sel] ?? null;
    },
  });
  const stackTrack = {offsetTop: 400, offsetHeight: 1912};
  const stackStage = {offsetHeight: 664};
  const prj = chapter('proyectos', 6080, {
    querySelector(sel) {
      return {'.stack-track': stackTrack, '.stack-stage': stackStage}[sel] ?? null;
    },
  });
  const cnt = chapter('contacto', 8480);
  const rafQueue = [];
  let nextRaf = 1;
  const win = {
    innerWidth: 1200,
    innerHeight: 800,
    location: {hash: ''},
    history: {pushState(...args) { pushed.push(args); }},
    performance: {now: () => now},
    matchMedia: () => ({matches: false, addEventListener() {}}),
    getComputedStyle(el) {
      if (el === journey) return {marginBottom: '-800px'};
      if (el === stackStage) return {top: '136px'};
      return {};
    },
    scrollTo(a, b) {
      if (typeof a === 'object' && a !== null) scrollY = a.top;
      else scrollY = b;
    },
    requestAnimationFrame(fn) {
      const id = nextRaf++;
      rafQueue.push({id, fn});
      return id;
    },
    cancelAnimationFrame(id) {
      for (let i = rafQueue.length - 1; i >= 0; i--) {
        if (rafQueue[i].id === id) rafQueue.splice(i, 1);
      }
    },
    setTimeout(fn) { timers.push(fn); return timers.length; },
    clearTimeout(id) { timers[id - 1] = null; },
    MutationObserver: class {
      constructor(fn) { mutationCallback = fn; }
      observe() {}
    },
    CustomEvent: class {
      constructor(type, init) { this.type = type; this.detail = init?.detail; }
    },
    addEventListener: addListener(windowEvents),
  };
  const timers = [];
  Object.defineProperty(win, 'scrollY', {
    get: () => scrollY,
    set: (v) => { scrollY = v; },
  });
  const document = {
    documentElement: {scrollHeight: 10360, style: {}},
    body: {dataset: {}},
    querySelector(sel) {
      return {
        '#pause': pause,
        '.journey': journey,
        '.stage': stage,
        '#servicios': svc,
        '#estudio': est,
        '#proyectos': prj,
        '#contacto': cnt,
      }[sel] ?? null;
    },
    addEventListener: addListener(documentEvents),
    dispatchEvent(ev) {
      (dispatched.document ??= []).push(ev);
    },
  };
  const context = {window: win, document};
  vm.createContext(context);
  vm.runInContext(await readFile(path.join(dist, 'scenes.js'), 'utf8'), context);

  const api = win.hcScenes;
  const event = (init = {}) => ({
    defaultPrevented: false,
    cancelable: true,
    button: 0,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    ...init,
    preventDefault() {
      if (this.cancelable !== false) this.defaultPrevented = true;
    },
  });
  const fire = (bag, type, ev) => {
    for (const fn of bag[type] ?? []) fn(ev);
  };
  const flushRaf = (timestamp) => {
    const batch = rafQueue.splice(0);
    for (const item of batch) item.fn(timestamp);
  };

  let st = api.state();
  assert.equal(st.enabled, true, 'Scene controller enabled');
  assert.equal(st.scene, 'hero1', 'Initial scene');
  assert.deepEqual([...st.order], ['hero1', 'hero2', 'services', 'studio', 'projects', 'contact']);
  assert.deepEqual({...st.anchors}, {
    hero1: 0, hero2: 960, services: 2624, studio: 5022, projects: 6080, contact: 8480,
  });
  assert.equal(st.stackEnd, 7592);
  assert.equal(st.maxScroll, 9560);
  assert.equal(document.body.dataset.scene, 'hero1');
  assert.equal(document.documentElement.style.touchAction, 'none', 'Scene zones block native touch panning');

  // Wheel starts a slow eased tween and ignores input while animating.
  now = 0;
  const first = event({deltaY: 120});
  fire(windowEvents, 'wheel', first);
  assert.equal(first.defaultPrevented, true, 'Wheel at hero1 prevents native scroll');
  assert.equal(api.state().animating, true, 'Wheel starts tween');
  now = 250;
  flushRaf(now);
  assert(win.scrollY > 20, 'Tween is visibly moving at 10% of its duration');
  now = 624;
  flushRaf(now);
  assert(win.scrollY > 100 && win.scrollY < 220, 'Flattened arc covers ~15.6% at quarter time');
  const mid = event({deltaY: 120});
  fire(windowEvents, 'wheel', mid);
  assert.equal(mid.defaultPrevented, true, 'Mid-tween wheel is prevented');
  now = 2000;
  flushRaf(now);
  assert.equal(api.state().animating, true, 'Tween still runs past the previous 1.8 s duration');
  assert(win.scrollY > 820 && win.scrollY < 900, 'Flattened arc eases out before landing');
  now = 2700;
  flushRaf(now);
  assert.equal(win.scrollY, 960, 'Tween lands exactly on hero2');
  assert.equal(api.state().scene, 'hero2');
  assert.equal(api.state().animating, false);
  assert.equal(rafQueue.length, 0);

  now = 2900;
  const second = event({deltaY: 120});
  fire(windowEvents, 'wheel', second);
  assert.equal(second.defaultPrevented, true);
  assert.equal(api.state().animating, true);
  now = 5400;
  flushRaf(now);
  assert.equal(api.state().animating, true, 'Non-hero transitions run slower than the hero cut');
  now = 9400;
  flushRaf(now);
  assert.equal(win.scrollY, 2624, 'Next wheel after gate lands on services');
  assert.equal(api.state().scene, 'services');

  // Free stack zone releases native wheel scrolling.
  scrollY = 6080;
  fire(windowEvents, 'touchstart', event({touches: [{clientX: 100, clientY: 500}]}));
  assert.equal(document.documentElement.style.touchAction, 'pan-y', 'Free stack zone keeps native vertical panning');
  fire(windowEvents, 'touchend', event());
  now = 10000;
  let ev = event({deltaY: 120});
  fire(windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Wheel down at projects enters stack natively');
  scrollY = 7000;
  now = 10100;
  ev = event({deltaY: 120});
  fire(windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Wheel inside stack is native');
  assert.equal(api.state().animating, false);

  scrollY = 7592;
  now = 10300;
  ev = event({deltaY: 120});
  fire(windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Wheel down at stackEnd triggers transition');
  assert.equal(api.state().animating, true);
  now = 13800;
  flushRaf(now);
  assert.equal(win.scrollY, 8480, 'StackEnd wheel lands on contact');
  assert.equal(api.state().scene, 'contact');

  now = 14100;
  ev = event({deltaY: -120});
  fire(windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Wheel up at contact triggers transition');
  assert.equal(api.state().animating, true);
  now = 17600;
  flushRaf(now);
  assert.equal(win.scrollY, 7592, 'Contact wheel up lands on stackEnd');
  assert.equal(api.state().scene, 'projects');

  scrollY = 9000;
  now = 17800;
  ev = event({deltaY: -120});
  fire(windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Tail wheel remains native');
  assert.equal(api.state().animating, false);

  // Pause disables interception; re-enabling restores it.
  pause.setAttribute('aria-pressed', 'true');
  mutationCallback();
  assert.equal(api.state().enabled, false, 'Pause disables scene controller');
  assert.equal(document.documentElement.style.touchAction, '', 'Pause releases native touch panning');
  scrollY = 0;
  now = 19000;
  ev = event({deltaY: 120});
  fire(windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Paused wheel is not prevented');
  assert.equal(api.state().animating, false, 'Paused wheel starts no tween');
  assert.equal(rafQueue.length, 0);

  pause.setAttribute('aria-pressed', 'false');
  mutationCallback();
  assert.equal(api.state().enabled, true, 'Pause re-enable restores controller');
  assert.equal(document.documentElement.style.touchAction, 'none', 'Re-enable guards touch panning again');
  now = 19000;
  ev = event({deltaY: 120});
  fire(windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Wheel works again after re-enable');
  assert.equal(api.state().animating, true);
  now = 21600;
  flushRaf(now);
  assert.equal(win.scrollY, 960);

  // Hash anchor clicks are intercepted and tweened at the quicker focus pace.
  const anchor = {getAttribute: () => '#estudio', closest: () => anchor};
  const click = event({target: anchor, button: 0});
  now = 21800;
  fire(documentEvents, 'click', click);
  assert.equal(click.defaultPrevented, true, 'Anchor click is intercepted');
  assert.equal(pushed.length, 1, 'History entry pushed');
  assert.equal(pushed[0][0], null);
  assert.equal(pushed[0][1], '');
  assert.equal(pushed[0][2], '#estudio');
  now = 26200;
  flushRaf(now);
  assert.equal(win.scrollY, 5022, 'Anchor click lands on studio');
  assert.equal(api.state().scene, 'studio');
  assert.equal(document.body.dataset.scene, 'studio');
  assert(dispatched.document.some((e) => e.type === 'hc-scene-change' && e.detail.scene === 'studio'));

  // Touch taps keep their click (no preventDefault); a vertical swipe changes scene.
  scrollY = 960;
  now = 28000;
  fire(windowEvents, 'touchstart', event({touches: [{clientX: 100, clientY: 500}]}));
  let tm = event({touches: [{clientX: 102, clientY: 505}]});
  fire(windowEvents, 'touchmove', tm);
  assert.equal(tm.defaultPrevented, false, 'Touch tap drift is not canceled');
  fire(windowEvents, 'touchend', event());
  assert.equal(api.state().animating, false, 'Touch tap starts no tween');
  fire(windowEvents, 'touchstart', event({touches: [{clientX: 100, clientY: 520}]}));
  tm = event({touches: [{clientX: 100, clientY: 440}]});
  fire(windowEvents, 'touchmove', tm);
  assert.equal(tm.defaultPrevented, true, 'Vertical touch swipe is controlled');
  fire(windowEvents, 'touchend', event());
  assert.equal(api.state().animating, true, 'Touch swipe starts tween');
  now = 34600;
  flushRaf(now);
  assert.equal(win.scrollY, 2624, 'Touch swipe lands on services');

  // A swipe starting inside the stack still leaves once it reaches stackEnd.
  scrollY = 7000;
  now = 35000;
  fire(windowEvents, 'touchstart', event({touches: [{clientX: 100, clientY: 500}]}));
  scrollY = 7592;
  tm = event({touches: [{clientX: 100, clientY: 420}]});
  fire(windowEvents, 'touchmove', tm);
  assert.equal(tm.defaultPrevented, true, 'Stack swipe reaching stackEnd is controlled');
  fire(windowEvents, 'touchend', event());
  assert.equal(api.state().animating, true, 'Stack swipe at stackEnd starts contact tween');
  now = 38600;
  flushRaf(now);
  assert.equal(win.scrollY, 8480, 'Stack swipe reaches contact');

  // Popstate mid-tween cancels the old tween and honors the new hash.
  scrollY = 0;
  now = 45000;
  ev = event({deltaY: 120});
  fire(windowEvents, 'wheel', ev);
  assert.equal(api.state().animating, true);
  now = 45500;
  win.location.hash = '#estudio';
  fire(windowEvents, 'popstate', event());
  assert.equal(api.state().animating, true, 'Popstate starts tween to new hash');
  now = 49900;
  flushRaf(now);
  assert.equal(win.scrollY, 5022, 'Popstate lands on studio');
  assert.equal(api.state().scene, 'studio');
}

console.log('PASS: anchors + legacy anchors, asset order, i18n ES/EN, progress 0/50/100%, brief, copy and download, scene transitions');

assert.equal((html.match(/data-offer="/g)??[]).length,3);
assert.equal((html.match(/<details>/g)??[]).length,7);
assert.equal((html.match(/<button type="button" aria-pressed="/g)??[]).length,14);
assert(!/[↗↑↓▶]/u.test(html));
for(const service of ['web','software','ia']){
  const route='servicios/'+service+'/index.html';
  assert(html.includes('href="'+route+'"'));
  const page=await readFile(path.join(dist,route),'utf8');
  assert(page.includes('?servicio='+service+'#contacto'));
  assert(!/[↗↑↓▶]/u.test(page));
}
