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
for (const asset of ['proyectos/estudio.css', 'proyectos/motor.js', 'proyectos/mark.svg', 'proyectos/proyectos.css', 'proyectos/proyectos-transicion.js', 'proyectos/escenas.js']) await exists(asset);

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
  assert(html.includes('src="../escenas.js"'), `${item.slug}: loads the shared scene controller`);
  assert(html.indexOf('src="../escenas.js"') > html.indexOf('src="' + item.motor + '"'), `${item.slug}: scene controller loads after the engine`);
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

// --- Scene transitions on the three project stories ------------------------
const escenasJs = await read('proyectos/escenas.js');
const createSceneHarness = () => {
  let scrollY = 0;
  let now = 0;
  let reduceMatches = false;
  let mutationCallback = null;
  let nextRaf = 1;
  let nextTimer = 1;
  const rafQueue = [];
  const timers = [];
  const reducedListeners = [];
  const windowEvents = {};
  const documentEvents = {};
  const pauseEvents = {};
  const addListener = (bag) => (type, fn, opts) => {
    (bag[type] ??= []).push({fn, opts});
  };
  const pause = {
    textContent: 'Pausar',
    addEventListener: addListener(pauseEvents),
  };
  const win = {
    innerWidth: 1200,
    innerHeight: 800,
    proyecto: {capitulos: [[], [], [], [], []]},
    performance: {now: () => now},
    matchMedia: () => ({
      get matches() { return reduceMatches; },
      addEventListener(type, fn) {
        if (type === 'change') reducedListeners.push(fn);
      },
    }),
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
    setTimeout(fn) {
      const id = nextTimer++;
      timers.push({id, fn, cleared: false});
      return id;
    },
    clearTimeout(id) {
      const timer = timers.find((item) => item.id === id);
      if (timer) timer.cleared = true;
    },
    scrollTo(a, b) {
      if (typeof a === 'object' && a !== null) scrollY = a.top;
      else scrollY = b;
    },
    MutationObserver: class {
      constructor(fn) { mutationCallback = fn; }
      observe() {}
    },
    addEventListener: addListener(windowEvents),
  };
  Object.defineProperty(win, 'scrollY', {
    get: () => scrollY,
    set: (value) => { scrollY = value; },
  });
  const document = {
    documentElement: {scrollHeight: 6549.76 + 800, style: {}},
    body: {style: {height: '7349.76px'}},
    querySelector(selector) {
      return selector === '#pause' ? pause : null;
    },
    addEventListener: addListener(documentEvents),
  };
  const context = {window: win, document};
  vm.createContext(context);
  vm.runInContext(escenasJs, context);
  const api = win.hcEscenas;
  const event = (init = {}) => ({
    defaultPrevented: false,
    propagationStopped: false,
    cancelable: true,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    repeat: false,
    ...init,
    preventDefault() {
      if (this.cancelable !== false) this.defaultPrevented = true;
    },
    stopPropagation() { this.propagationStopped = true; },
  });
  const fire = (bag, type, ev) => {
    for (const entry of bag[type] ?? []) entry.fn(ev);
  };
  const flushRaf = (timestamp) => {
    const batch = rafQueue.splice(0);
    for (const item of batch) item.fn(timestamp);
  };
  const flushTimers = () => {
    for (const timer of timers) {
      if (!timer.cleared) {
        timer.cleared = true;
        timer.fn();
      }
    }
  };
  return {
    win, document, pause, pauseEvents, windowEvents, documentEvents, api, event, fire, flushRaf, flushTimers,
    getNow: () => now,
    setNow: (value) => { now = value; },
    setScrollY: (value) => { scrollY = value; },
    rafLength: () => rafQueue.length,
    triggerMutation: () => { if (mutationCallback) mutationCallback(); },
    setReduce: (value) => {
      reduceMatches = value;
      for (const fn of reducedListeners) fn();
    },
  };
};

const storyRest = (height) => {
  const dist = height * 1.72;
  return {dist, list: [0, dist * 1.41, dist * 2.41, dist * 3.41, dist * 4.41]};
};

{
  const h = createSceneHarness();
  const {api} = h;
  const {dist, list: rest} = storyRest(800);
  let state = api.state();
  assert.equal(state.enabled, true, 'Scene controller enabled initially');
  assert.equal(state.animating, false, 'Scene controller starts idle');
  assert.equal(state.ready, true, 'Scene controller ready when engine sized the body');
  assert.equal(state.chapter, 0, 'Scene controller starts at chapter 0');
  assert.equal(state.anchors.length, 5, 'Five chapter anchors');
  state.anchors.forEach((value, i) => assert.ok(Math.abs(value - rest[i]) < 1e-9, `Anchor ${i} uses live geometry`));
  const rounded = [0, 1940.16, 3316.16, 4692.16, 6068.16];
  state.anchors.forEach((value, i) => assert.ok(Math.abs(value - rounded[i]) < 1e-6, `Anchor ${i} matches chapter rest`));
  assert.ok(Math.abs(state.tailStart - rest[4]) < 1e-9 && Math.abs(state.tailStart - 6068.16) < 1e-6, 'Tail starts at the last chapter rest');
  assert.ok(Math.abs(state.maxScroll - dist * 4.76) < 1e-9 && Math.abs(state.maxScroll - 6549.76) < 1e-6, 'Max scroll matches full story span');
  assert.equal(h.document.documentElement.style.touchAction, 'none', 'Scene zones block native touch panning');

  // Wheel starts a full eased chapter tween and ignores input while animating.
  let ev = h.event({deltaY: 120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Wheel at chapter 0 prevents native scroll');
  assert.equal(api.state().animating, true, 'Wheel starts a chapter tween');
  const dur1 = Math.min(6800, Math.max(3200, rest[1] * 3.4));
  h.setNow(dur1 * 0.1);
  h.flushRaf(h.getNow());
  assert.ok(h.win.scrollY > 30, 'Chapter tween is visibly moving at 10% of its duration');
  h.setNow(dur1 * 0.25);
  h.flushRaf(h.getNow());
  assert.ok(h.win.scrollY > 200 && h.win.scrollY < 400, 'Flattened arc covers ~15.6% at quarter time');
  ev = h.event({deltaY: 120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Mid-tween wheel is prevented');
  assert.equal(api.state().animating, true, 'Mid-tween wheel is ignored');
  h.setNow(3100);
  h.flushRaf(h.getNow());
  assert.equal(api.state().animating, true, 'Chapter tween still runs past 3000 ms');
  const land1 = dur1 + 1;
  h.setNow(land1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[1], 'Chapter tween lands exactly on rest 1');
  assert.equal(api.state().animating, false, 'Tween ends idle');
  assert.equal(api.state().chapter, 1, 'Chapter 1 after landing');

  // Consecutive wheels walk chapters in both directions.
  h.setNow(land1 + 300);
  ev = h.event({deltaY: 120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Next wheel after gate is intercepted');
  assert.equal(api.state().animating, true, 'Next wheel starts tween to chapter 2');
  const start2 = h.getNow();
  const dur2 = Math.min(6800, Math.max(3200, Math.abs(rest[2] - rest[1]) * 3.4));
  h.setNow(start2 + dur2 + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[2], 'Next wheel lands on rest 2');
  assert.equal(api.state().chapter, 2, 'Chapter 2 after second landing');

  h.setNow(h.getNow() + 300);
  ev = h.event({deltaY: -120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Wheel up is intercepted');
  assert.equal(api.state().animating, true, 'Wheel up starts tween to chapter 1');
  const startUp = h.getNow();
  h.setNow(startUp + dur2 + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[1], 'Wheel up lands on rest 1');
  assert.equal(api.state().chapter, 1, 'Chapter 1 after wheel up');

  // Tail zone stays native; wheel up at tailStart returns to the previous chapter.
  h.setNow(h.getNow() + 300);
  h.setScrollY(rest[4]);
  ev = h.event({deltaY: 120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Wheel down at tailStart stays native');
  assert.equal(api.state().animating, false, 'Wheel down at tailStart starts no tween');
  h.setScrollY(rest[4] + 300);
  h.fire(h.windowEvents, 'scroll', h.event());
  assert.equal(h.document.documentElement.style.touchAction, 'pan-y', 'Native tail keeps vertical panning');
  h.setNow(h.getNow() + 20);
  ev = h.event({deltaY: 120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Wheel down inside tail stays native');
  h.setNow(h.getNow() + 200);
  ev = h.event({deltaY: -120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Wheel up inside tail stays native');
  assert.equal(api.state().animating, false, 'Wheel inside tail starts no tween');
  h.setScrollY(rest[4]);
  h.setNow(h.getNow() + 200);
  ev = h.event({deltaY: -120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Wheel up at tailStart is intercepted');
  assert.equal(api.state().animating, true, 'Wheel up at tailStart starts tween');
  const startTail = h.getNow();
  const durTail = Math.min(6800, Math.max(3200, Math.abs(rest[4] - rest[3]) * 3.4));
  h.setNow(startTail + durTail + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[3], 'Tail wheel up lands on rest 3');
  assert.equal(api.state().chapter, 3, 'Chapter 3 after tail wheel up');
  assert.equal(h.document.documentElement.style.touchAction, 'none', 'Touch guard returns to scene mode after the tail');

  // Pause text disables interception and stops an active tween; re-enabling snaps.
  h.setNow(h.getNow() + 300);
  ev = h.event({deltaY: 120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Wheel from chapter 3 starts tween');
  assert.equal(api.state().animating, true, 'Tween active before pause');
  h.setNow(h.getNow() + 500);
  h.flushRaf(h.getNow());
  assert.equal(api.state().animating, true, 'Tween still active mid-flight');
  h.pause.textContent = 'Animar';
  h.fire(h.pauseEvents, 'click', h.event());
  assert.equal(api.state().enabled, false, 'Pause Animar disables interception');
  assert.equal(api.state().animating, false, 'Pause Animar stops active tween');
  assert.equal(h.document.documentElement.style.touchAction, '', 'Pause Animar releases native touch panning');
  assert.equal(h.rafLength(), 0, 'Pause Animar leaves no animation frames');
  ev = h.event({deltaY: 120});
  h.setNow(h.getNow() + 200);
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Disabled wheel stays native');
  assert.equal(api.state().animating, false, 'Disabled wheel starts no tween');
  h.pause.textContent = 'Pausar';
  h.triggerMutation();
  assert.equal(api.state().enabled, true, 'Pause Pausar re-enables interception');
  assert.equal(h.document.documentElement.style.touchAction, 'none', 'Pause Pausar guards touch panning again');
  assert.ok(rest.some((value) => Math.abs(h.win.scrollY - value) < 1e-9), 'Re-enable snaps instantly to nearest anchor');
  h.setNow(h.getNow() + 300);
  ev = h.event({deltaY: 120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, true, 'Wheel works after re-enable');
  assert.equal(api.state().animating, true, 'Tween restarts after re-enable');
}

{
  const h = createSceneHarness();
  const {api} = h;
  const {list: rest} = storyRest(800);
  h.setScrollY(rest[1]);

  // Touch tap drift keeps its click; vertical swipe tweens; horizontal stays native.
  h.fire(h.windowEvents, 'touchstart', h.event({touches: [{clientX: 100, clientY: 500}]}));
  let move = h.event({touches: [{clientX: 102, clientY: 505}]});
  h.fire(h.windowEvents, 'touchmove', move);
  assert.equal(move.defaultPrevented, false, 'Touch tap drift is not prevented');
  h.fire(h.windowEvents, 'touchend', h.event());
  assert.equal(api.state().animating, false, 'Touch tap starts no tween');

  h.fire(h.windowEvents, 'touchstart', h.event({touches: [{clientX: 100, clientY: 520}]}));
  move = h.event({touches: [{clientX: 100, clientY: 470}]});
  h.fire(h.windowEvents, 'touchmove', move);
  assert.equal(move.defaultPrevented, true, 'Vertical touch swipe is prevented');
  h.fire(h.windowEvents, 'touchend', h.event());
  assert.equal(api.state().animating, true, 'Vertical touch swipe starts tween');
  const dur = Math.min(6800, Math.max(3200, Math.abs(rest[2] - rest[1]) * 3.4));
  h.setNow(dur + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[2], 'Vertical touch swipe lands on next rest');
  assert.equal(api.state().chapter, 2, 'Chapter 2 after touch swipe');

  h.fire(h.windowEvents, 'touchstart', h.event({touches: [{clientX: 100, clientY: 500}]}));
  move = h.event({touches: [{clientX: 160, clientY: 500}]});
  h.fire(h.windowEvents, 'touchmove', move);
  assert.equal(move.defaultPrevented, false, 'Horizontal touch swipe is not prevented');
  h.fire(h.windowEvents, 'touchend', h.event());
  assert.equal(api.state().animating, false, 'Horizontal touch swipe starts no tween');

  const scrubTarget = {closest: (sel) => (sel === '#scrub' || sel.includes('input')) ? scrubTarget : null};
  h.fire(h.windowEvents, 'touchstart', h.event({target: scrubTarget, touches: [{clientX: 100, clientY: 520}]}));
  move = h.event({touches: [{clientX: 100, clientY: 440}]});
  h.fire(h.windowEvents, 'touchmove', move);
  assert.equal(move.defaultPrevented, false, 'Touch starting on #scrub is ignored');
}

{
  const h = createSceneHarness();
  const {api} = h;
  const {list: rest} = storyRest(800);
  h.setScrollY(rest[4]);

  // From the last chapter rest, dragging down pans into the native tail one to one.
  h.fire(h.windowEvents, 'touchstart', h.event({touches: [{clientX: 100, clientY: 500}]}));
  let move = h.event({touches: [{clientX: 100, clientY: 440}]});
  h.fire(h.windowEvents, 'touchmove', move);
  assert.equal(move.defaultPrevented, true, 'Tail entry drag is controlled');
  assert.ok(Math.abs(h.win.scrollY - (rest[4] + 60)) < 1e-9, 'Tail entry drag pans one to one');
  assert.equal(api.state().animating, false, 'Tail entry drag starts no tween');
  assert.equal(h.document.documentElement.style.touchAction, 'pan-y', 'Tail entry opens native panning immediately');
  move = h.event({touches: [{clientX: 100, clientY: 380}]});
  h.fire(h.windowEvents, 'touchmove', move);
  assert.ok(Math.abs(h.win.scrollY - (rest[4] + 120)) < 1e-9, 'Tail entry drag keeps following the finger');
  h.fire(h.windowEvents, 'touchend', h.event());
  assert.equal(api.state().animating, false, 'Tail entry release starts no tween');

  // Inside the tail, touches stay native (no preventDefault).
  h.fire(h.windowEvents, 'touchstart', h.event({touches: [{clientX: 100, clientY: 500}]}));
  move = h.event({touches: [{clientX: 100, clientY: 440}]});
  h.fire(h.windowEvents, 'touchmove', move);
  assert.equal(move.defaultPrevented, false, 'Native tail touch is not canceled');
  h.fire(h.windowEvents, 'touchend', h.event());

  // Swiping up at the last chapter rest still tweens back one chapter.
  h.setScrollY(rest[4]);
  h.fire(h.windowEvents, 'scroll', h.event());
  h.fire(h.windowEvents, 'touchstart', h.event({touches: [{clientX: 100, clientY: 420}]}));
  move = h.event({touches: [{clientX: 100, clientY: 480}]});
  h.fire(h.windowEvents, 'touchmove', move);
  assert.equal(move.defaultPrevented, true, 'Tail exit swipe is controlled');
  h.fire(h.windowEvents, 'touchend', h.event());
  assert.equal(api.state().animating, true, 'Tail exit swipe starts tween');
  const durTail = Math.min(6800, Math.max(3200, Math.abs(rest[4] - rest[3]) * 3.4));
  h.setNow(durTail + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[3], 'Tail exit swipe lands on rest 3');
}

{
  const h = createSceneHarness();
  const {api} = h;
  const {list: rest} = storyRest(800);
  h.setScrollY(rest[1]);

  let ev = h.event({key: 'ArrowDown', target: null});
  h.fire(h.windowEvents, 'keydown', ev);
  assert.equal(ev.defaultPrevented, true, 'ArrowDown is prevented');
  assert.equal(ev.propagationStopped, true, 'ArrowDown stops propagation');
  assert.equal(api.state().animating, true, 'ArrowDown starts tween');
  const dur = Math.min(6800, Math.max(3200, Math.abs(rest[2] - rest[1]) * 3.4));
  h.setNow(dur + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[2], 'ArrowDown lands on rest 2');

  h.setNow(h.getNow() + 500);
  ev = h.event({key: 'ArrowLeft'});
  h.fire(h.windowEvents, 'keydown', ev);
  assert.equal(ev.defaultPrevented, true, 'ArrowLeft is prevented');
  assert.equal(ev.propagationStopped, true, 'ArrowLeft stops propagation');
  assert.equal(api.state().animating, true, 'ArrowLeft starts tween');
  h.setNow(h.getNow() + dur + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[1], 'ArrowLeft lands on rest 1');

  h.setNow(h.getNow() + 500);
  ev = h.event({key: 'ArrowRight'});
  h.fire(h.windowEvents, 'keydown', ev);
  assert.equal(ev.defaultPrevented, true, 'ArrowRight is prevented');
  assert.equal(ev.propagationStopped, true, 'ArrowRight stops propagation');
  assert.equal(api.state().animating, true, 'ArrowRight starts tween');
  h.setNow(h.getNow() + dur + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[2], 'ArrowRight lands on rest 2');

  const interactive = {closest: (sel) => sel === 'button,a,summary' ? interactive : null};
  for (const name of ['button', 'link']) {
    ev = h.event({key: ' ', target: interactive});
    h.fire(h.windowEvents, 'keydown', ev);
    assert.equal(ev.defaultPrevented, false, `Space on ${name} is not intercepted`);
    assert.equal(ev.propagationStopped, false, `Space on ${name} does not stop propagation`);
    assert.equal(api.state().animating, false, `Space on ${name} starts no tween`);
  }

  const scrubTarget = {closest: (sel) => (sel === '#scrub' || sel.includes('input')) ? scrubTarget : null};
  ev = h.event({key: 'ArrowDown', target: scrubTarget});
  h.fire(h.windowEvents, 'keydown', ev);
  assert.equal(ev.defaultPrevented, false, 'ArrowDown on focused #scrub is not intercepted');
  assert.equal(ev.propagationStopped, false, 'ArrowDown on focused #scrub does not stop propagation');
  assert.equal(api.state().animating, false, 'ArrowDown on focused #scrub starts no tween');
}

{
  const h = createSceneHarness();
  const {api} = h;
  const {dist, list: rest} = storyRest(800);
  h.setScrollY(rest[2]);
  h.win.innerHeight = 1000;
  h.fire(h.windowEvents, 'resize', h.event());
  const newDist = 1000 * 1.72;
  assert.ok(Math.abs(h.win.scrollY - (rest[2] / dist) * newDist) < 1e-6, 'Resize preserves relative story progress');
  assert.ok(Math.abs(api.state().anchors[2] - newDist * 2.41) < 1e-9, 'Anchors recompute from live geometry');

  h.setScrollY(0);
  h.setNow(0);
  h.fire(h.windowEvents, 'wheel', h.event({deltaY: 120}));
  assert.equal(api.state().animating, true, 'Tween active before resize');
  h.setNow(500);
  h.flushRaf(h.getNow());
  h.win.innerHeight = 1200;
  h.fire(h.windowEvents, 'resize', h.event());
  assert.equal(api.state().animating, false, 'Resize stops active tween');
  assert.ok(Math.abs(h.win.scrollY - (1200 * 1.72) * 1.41) < 1e-9, 'Resize lands active tween on remembered target anchor');
}

{
  const h = createSceneHarness();
  const {api} = h;
  const {list: rest} = storyRest(800);
  h.setScrollY(rest[1] + 900);
  h.fire(h.windowEvents, 'scroll', h.event());
  h.flushTimers();
  assert.equal(api.state().animating, true, 'Scroll settle starts a snap tween');
  const distance = Math.abs(rest[2] - (rest[1] + 900));
  const settleDur = Math.min(1000, Math.max(480, distance * 1.5));
  h.setNow(settleDur + 1);
  h.flushRaf(h.getNow());
  assert.equal(h.win.scrollY, rest[2], 'Settle lands on the nearest anchor');
  assert.equal(api.state().animating, false, 'Settle tween ends idle');
}

{
  const h = createSceneHarness();
  const {api} = h;
  h.setReduce(true);
  assert.equal(api.state().enabled, false, 'Reduced motion disables scene interception');
  assert.equal(h.document.documentElement.style.touchAction, '', 'Reduced motion releases native touch panning');
  h.setScrollY(800);
  const ev = h.event({deltaY: 120});
  h.fire(h.windowEvents, 'wheel', ev);
  assert.equal(ev.defaultPrevented, false, 'Reduced motion keeps native wheel');
  h.setReduce(false);
  assert.equal(api.state().enabled, true, 'Reduced motion off re-enables scene interception');
  assert.equal(h.document.documentElement.style.touchAction, 'none', 'Reduced motion off guards touch panning again');
}

console.log('PASS: project story cards, fixed templates (pliego/sala/croma), hidden manual navigation, assets, transition wiring');
