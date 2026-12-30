import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';

const dist = path.resolve('dist');
const landingSrc = path.resolve('landing-src');
const html = await readFile(path.join(dist, 'index.html'), 'utf8');
const summary = [];
const pass = (message) => summary.push(message);

// --- Shared helpers ---------------------------------------------------------
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const smoothstep = (t) => t * t * (3 - 2 * t);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const approx = (actual, expected, message) => {
  assert.ok(Math.abs(actual - expected) < 1e-6, `${message}: ${actual} != ${expected}`);
};
const plain = (value) => JSON.parse(JSON.stringify(value));
const clickEvent = (init = {}) => ({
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
const addListener = (bag) => (type, fn) => {
  (bag[type] ??= []).push(fn);
};
const fireBag = (bag, type, event) => {
  for (const fn of bag[type] ?? []) fn(event);
};
const makeClassList = (initial = []) => {
  const set = new Set(initial);
  return {
    _set: set,
    contains: (name) => set.has(name),
    add: (...names) => names.forEach((name) => set.add(name)),
    remove: (...names) => names.forEach((name) => set.delete(name)),
    toggle: (name, force) => {
      const on = force === undefined ? !set.has(name) : Boolean(force);
      if (on) set.add(name);
      else set.delete(name);
      return on;
    },
  };
};
const makeEl = (tag = 'DIV', dataset = {}) => ({
  tagName: tag,
  dataset: {...dataset},
  attributes: {},
  listeners: {},
  style: {},
  hidden: false,
  textContent: '',
  placeholder: '',
  innerHTML: '',
  value: '',
  setAttribute(k, v) { this.attributes[k] = String(v); },
  removeAttribute(k) { delete this.attributes[k]; },
  getAttribute(k) { return this.attributes[k] ?? null; },
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); },
  dispatchEvent(event) {
    for (const fn of this.listeners[event.type] ?? []) fn(event);
    return true;
  },
});
const fireEl = (el, type, event) => {
  const results = [];
  for (const fn of el.listeners[type] ?? []) results.push(fn(event));
  return results;
};

// --- Static structure -------------------------------------------------------
const ids = [...html.matchAll(/id="([^"]+)"/g)].map((x) => x[1]);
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

const BILINGUAL_PAIRS = [
  ['data-es=', 'data-en='],
  ['data-es-aria=', 'data-en-aria='],
  ['data-es-placeholder=', 'data-en-placeholder='],
];
const assertBilingualTags = (source, label) => {
  for (const tag of source.match(/<[a-zA-Z](?:[^>"']|"[^"]*"|'[^']*')*>/g) ?? []) {
    for (const [es, en] of BILINGUAL_PAIRS) {
      assert.equal(tag.includes(es), tag.includes(en), `${label}: unpaired ${es} in ${tag.slice(0, 80)}`);
    }
  }
};
assertBilingualTags(html, 'landing');
assert(/data-lang="es"/.test(html) && /data-lang="en"/.test(html), 'Language buttons');
assert(/<link rel="icon" href="assets\/mark\.svg" type="image\/svg\+xml">/.test(html), 'Favicon kept');
assert(/<meta name="theme-color" content="#101412">/.test(html), 'Theme color kept');
assert(/<meta name="description"[^>]*data-es=/.test(html), 'Meta description bilingual');
assert(/<title data-es="[^"]+" data-en=/.test(html), 'Title bilingual');

// Asset order includes the seven-scene layer in its real production position.
const cssLinks = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map((m) => m[1]);
const expectedCss = ['logo-3d.css', 'landing-full.css', 'stack.css', 'chapters.css', 'landing-i18n.css', 'siete.css'];
assert.deepEqual(cssLinks, expectedCss, 'CSS asset order');
assert.equal(cssLinks.at(-1), 'siete.css', 'siete.css is the last stylesheet');
const scriptSrcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const expectedJs = ['landing-i18n.js', 'chapters.js', 'logo-3d.bundle.js', 'landing-content.js', 'stack.js', 'siete.js', 'scenes.js'];
assert.deepEqual(scriptSrcs, expectedJs, 'JS asset order');
assert(scriptSrcs.indexOf('siete.js') < scriptSrcs.indexOf('scenes.js'), 'siete.js runs before scenes.js');

// Services 3D animation sources, assets and bundled payload must stay present.
for (const file of ['services-3d.js', 'assets/cronos.jpg', 'assets/midi.jpg', 'assets/pajaro.jpg']) {
  await access(path.join(landingSrc, file));
}
const logoBundle = await readFile(path.join(dist, 'logo-3d.bundle.js'), 'utf8');
assert(logoBundle.includes('createServices'), 'logo-3d bundle includes createServices');
for (const asset of ['cronos.jpg', 'midi.jpg', 'pajaro.jpg']) {
  const file = await readFile(path.join(landingSrc, 'assets', asset));
  assert(
    logoBundle.includes(`data:image/jpeg;base64,${file.toString('base64')}`),
    `logo-3d bundle embeds services assets/${asset}`,
  );
}
assert(!logoBundle.includes('devicesAt'), 'logo-3d bundle no longer uses the removed devicesAt model');
assert(logoBundle.includes('createModulo') && logoBundle.includes('createATuMedida'), 'Scene 2 and software 3D pieces bundled');

// Revision rules: no visible scene numbering, tab-width separator, animated method rows and no chapter-entry bounce.
const sceneLabels = [...html.matchAll(/<div class="section-label">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
assert.equal(sceneLabels.length, 5, 'Five scene headers present');
for (const label of sceneLabels) {
  for (const [, text] of label.matchAll(/data-(?:es|en)="([^"]+)"/g)) {
    assert(!/^\d{2}\s*\/\s*/.test(text), `Scene header without numeric prefix: ${text}`);
  }
}
const chaptersCss = await readFile(path.join(landingSrc, 'chapters.css'), 'utf8');
assert(!/chapter-entry|view-timeline-name/.test(chaptersCss), 'Chapter entrance keeps no view-timeline translate jitter');
assert(/\.sequence \.chapter> :first-child\{position:sticky;top:var\(--pin\)\}/.test(chaptersCss), 'Sticky chapter pinning preserved');
const siteCss = await readFile(path.join(landingSrc, 'siete.css'), 'utf8');
assert(/\.selectors\{[^}]*width:max-content/.test(siteCss), 'Tabs separator ends with the last tab');
assert(/\.sequence \.method>div\{[^}]*grid-template-rows:auto 0fr/.test(siteCss), 'Method accordion animates open and closed');
await access(path.join(landingSrc, 'motion-pieces.js'));
const objectsSource = await readFile(path.join(landingSrc, 'objects.js'), 'utf8');
assert(objectsSource.includes('createATuMedida'), 'Scene 2 uses the A tu medida piece');
assert(objectsSource.includes('iconTexture(iconDraws[i])'), 'Capability pin tips use icon sprites');

// Approved copy (S16) and seven-scene editorial structure.
const APPROVED_CHOICES = [
  'Cotizadores interactivos',
  'Reservas y agendas online',
  'Pagos digitales',
  'Catálogos y tiendas online',
  'Paneles administrativos',
  'Gestión de inventario',
  'Contenidos autoadministrables',
  'Portales de clientes',
  'Asistentes de IA',
  'Automatización de procesos',
  'Integraciones con WhatsApp',
  'Reportes y estadísticas',
  'Integraciones API',
  'Gestión de clientes y CRM',
];
const APPROVED_EXAMPLES = [
  'Calcula el valor de un servicio según las opciones que elija tu cliente.',
  'Muestra horarios disponibles y confirma cada reserva.',
  'Cobra desde tu web y registra cada pago.',
  'Presenta tus productos y permite comprarlos en línea.',
  'Gestiona las operaciones de tu negocio desde un solo lugar.',
  'Actualiza existencias con cada entrada y salida.',
  'Edita textos e imágenes desde tu propio panel.',
  'Da a cada cliente acceso a sus documentos y pedidos.',
  'Responde consultas con la información de tu negocio.',
  'Conecta tareas repetitivas y activa acciones cuando cambia un pedido.',
  'Recibe consultas y envía confirmaciones por WhatsApp.',
  'Sigue la evolución de tus ventas y reservas.',
  'Sincroniza datos entre las herramientas que ya usas.',
  'Organiza contactos y sigue cada oportunidad comercial.',
];
const APPROVED_ORBIT_PATHS = [
  'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2M7 7h10M8 11h.2m3.8 0h.2m3.8 0h.2M8 15h.2m3.8 0h.2m3.8 0v4M8 19h.2m3.8 0h.2',
  'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5',
  'M2 5h20v14H2zM2 10h20M6 15h4',
  'M5 7h14l2 14H3zM9 10V6a3 3 0 0 1 6 0v4',
  'M2 4h20v16H2zM2 9h20M9 9v11',
  'M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10',
  'M3 21l1-5L17 3l4 4L8 20zM14 6l4 4',
  'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7',
  'M10 4Q10 12 2 13Q10 14 10 22Q11 14 18 13Q11 12 10 4M19 2v6m-3-3h6',
  'M14 2L3 14h8l-1 8 11-13h-8z',
  'M3 4h18v14H9l-5 4v-4H3zM7 11h.1m4.8 0h.1m4.8 0h.1',
  'M3 3v18h19M8 17v-5m5 5V5m5 12V9',
  'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
  'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21q0-6 7-6t7 6M16 5a3 3 0 0 1 0 6m1 4q5 0 5 6',
];
const APPROVED_METHOD = ['Diagnóstico', 'Propuesta', 'Desarrollo', 'Implementación', 'Acompañamiento'];
const APPROVED_FAQ = [
  '¿Cuánto cuesta desarrollar un software a medida?',
  '¿Cuánto tiempo tarda un proyecto?',
  '¿La primera asesoría tiene costo?',
  '¿Puedo administrar los contenidos de mi página web?',
  '¿Pueden trabajar sobre un sistema que ya existe?',
  '¿Ofrecen mantención después de la entrega?',
  '¿Puedo contratar el desarrollo por etapas?',
];
const APPROVED_LABELS = {
  intent: 'Motivo de contacto',
  name: 'Tu nombre',
  email: 'Tu correo',
  company: 'Empresa o proyecto',
  service: '¿Qué necesitas?',
  need: 'Cuéntanos un poco más',
  budget: 'Presupuesto estimado (opcional)',
};
const APPROVED_SERVICE_OPTIONS = ['Ayúdame a definirlo', 'Software a medida', 'Desarrollo web', 'Inteligencia artificial', 'Asesoría', 'Mantención'];
const APPROVED_INTENT_OPTIONS = ['Solicitar una propuesta', 'Agendar una conversación'];

const choicesBlock = html.match(/<div class="choices">([\s\S]*?)<\/div>/)?.[1] ?? '';
const choiceTags = [...choicesBlock.matchAll(/<button\b([^>]*)>/g)].map((m) => m[1]);
assert.equal(choiceTags.length, 14, '14 capability choice buttons');
for (const [index, attrs] of choiceTags.entries()) {
  assert(/type="button"/.test(attrs), `Choice ${index} is a button`);
  assert(index === 0 ? /aria-pressed="true"/.test(attrs) : /aria-pressed="false"/.test(attrs), `Choice ${index} initial aria-pressed`);
}
const choiceLabels = choiceTags.map((attrs) => attrs.match(/data-es="([^"]+)"/)?.[1]);
assert.deepEqual(choiceLabels, APPROVED_CHOICES, 'Approved 14 capability labels');

const examplesBlock = html.match(/<div class="examples"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';
const exampleTags = [...examplesBlock.matchAll(/<p\b([^>]*)>/g)].map((m) => m[1]);
assert.equal(exampleTags.length, 14, '14 capability examples');
exampleTags.forEach((attrs, index) => {
  assert.equal(/\bhidden\b/.test(attrs), index > 0, `Example ${index} visibility`);
});
const exampleLabels = exampleTags.map((attrs) => attrs.match(/data-es="([^"]+)"/)?.[1]);
assert.deepEqual(exampleLabels, APPROVED_EXAMPLES, 'Approved 14 capability examples');
const exampleEnLabels = exampleTags.map((attrs) => attrs.match(/data-en="([^"]+)"/)?.[1]);
assert(exampleEnLabels.every((text) => typeof text === 'string' && text.length > 0), 'Every capability example has an EN translation');

// Capabilities orbit markup, icon paths and caption semantics.
const capabilitiesBlock = html.match(/<div class="chapter" id="capacidades"[\s\S]*?<\/section>/)?.[0] ?? '';
assert(capabilitiesBlock.includes('<article class="cap-copy">'), 'Capabilities copy is grouped in an article');
assert(capabilitiesBlock.includes('<figure class="network orbit-figure">'), 'Capabilities figure wraps the orbit');
assert(!capabilitiesBlock.includes('class="sculpture"'), 'Old capabilities sculpture hub removed');
assert(html.includes('Una página web puede recibir reservas. Un sistema puede generar cotizaciones automáticamente. Un asistente puede responder consultas utilizando la información de tu negocio.'), 'Capabilities first paragraph kept');
assert(html.includes('Construimos e integramos las funcionalidades que necesitas.'), 'Capabilities second paragraph kept');
const figureBlock = html.match(/<figure class="network orbit-figure">([\s\S]*?)<\/figure>/)?.[1] ?? '';
assert(figureBlock.includes('<div id="orbit" class="orbit">'), 'Orbit container inside figure');
assert(figureBlock.includes('<svg id="wires" viewBox="-300 -300 600 600" aria-hidden="true"></svg>'), 'Orbit wires SVG present');
assert(figureBlock.includes('<figcaption><div class="examples" aria-live="polite">'), 'Capabilities examples rendered as figure caption');
assert(figureBlock.includes('<svg class="orbit-fallback"'), 'Static orbit fallback mark present');
const orbitBlock = figureBlock.match(/<div id="orbit" class="orbit">([\s\S]*?)<\/div>/)?.[1] ?? '';
const orbitNodes = [...orbitBlock.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
assert.equal(orbitNodes.length, 14, '14 orbit icon nodes');
orbitNodes.forEach((match, index) => {
  const attrs = match[1];
  const body = match[2];
  assert(/class="orbit-node"/.test(attrs), `Orbit node ${index} class`);
  assert(/aria-hidden="true"/.test(attrs), `Orbit node ${index} hidden from duplicate accessibility`);
  assert(/tabindex="-1"/.test(attrs), `Orbit node ${index} non-tab-stop`);
  const pathMatch = body.match(/<path\b[^>]*\bd="([^"]+)"/);
  assert(pathMatch, `Orbit node ${index} has an icon path`);
  assert.equal(pathMatch[1], APPROVED_ORBIT_PATHS[index], `Orbit node ${index} design icon path`);
});
const siteCssOrbit = await readFile(path.join(landingSrc, 'siete.css'), 'utf8');
assert(/#orbit\{[^}]*position:relative[^}]*width:min\(100%,68vh,650px\)[^}]*aspect-ratio:1/.test(siteCssOrbit), 'Orbit square layout CSS');
assert(/#orbit canvas,#wires\{[^}]*position:absolute[^}]*pointer-events:none/.test(siteCssOrbit), 'Orbit canvas and wires overlay CSS');
assert(/#orbit \.orbit-node\{[^}]*position:absolute[^}]*left:50%[^}]*top:50%/.test(siteCssOrbit), 'Orbit node button CSS');
assert(/#orbit\.has-webgl \.orbit-fallback\{display:none\}/.test(siteCssOrbit), 'Fallback hidden when WebGL is ready');
assert(/@media\(max-width:800px\)\{[\s\S]*\.sequence \.abilities #orbit\{[^}]*svh/.test(siteCssOrbit), 'Compact mobile orbit CSS');
const orbitaSource = await readFile(path.join(landingSrc, 'orbita-3d.js'), 'utf8');
const logoSrc = await readFile(path.join(landingSrc, 'logo-3d.js'), 'utf8');
assert(/import\s*\{\s*createOrbit\s*\}\s*from\s*'\.\/orbita-3d\.js'/.test(logoSrc), 'logo-3d imports orbita-3d');
assert(orbitaSource.includes('export function createOrbit'), 'orbita-3d exports createOrbit');
assert(orbitaSource.includes('M15 117 C-5 104') && orbitaSource.includes('TubeGeometry') && orbitaSource.includes('CatmullRomCurve3'), 'Orbita builds the extruded logo and tube icons');
assert(orbitaSource.includes("addEventListener('feature'") && orbitaSource.includes('button.click()'), 'Orbita consumes feature events and routes node clicks through choices');
assert(logoBundle.includes('createOrbit') && logoBundle.includes('M15 117 C-5 104') && logoBundle.includes('is-fallback'), 'Logo bundle includes the orbit module');

assert.equal((html.match(/\bdata-offer="/g) ?? []).length, 3, 'Three service offers');
assert.equal((html.match(/<details>/g) ?? []).length, 7, 'Seven FAQ details');
const faqSummaries = [...html.matchAll(/<summary\b[^>]*data-es="([^"]+)"/g)].map((m) => m[1]);
assert.deepEqual(faqSummaries, APPROVED_FAQ, 'Approved FAQ summaries');

const methodBlock = html.match(/<div class="method">([\s\S]*?)<p class="advice"/)?.[1] ?? '';
const methodLabels = [...methodBlock.matchAll(/<a\b[^>]*data-es="([^"]+)"/g)].map((m) => m[1]);
assert.deepEqual(methodLabels, APPROVED_METHOD, 'Five approved method steps');

// Brief form and all its labels/controls.
const formMatch = html.match(/<form id="brief"[^>]*data-email="([^"]+)"[^>]*>([\s\S]*?)<\/form>/);
assert(formMatch, 'Form #brief with configurable data-email');
const [, formEmail, formHtml] = formMatch;
assert(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formEmail), 'Brief data-email is an address');
for (const id of ['intent', 'name', 'email', 'company', 'service', 'need', 'budget']) {
  assert(formHtml.includes(`for="${id}"`), `Label for ${id}`);
  assert(new RegExp(`<(?:input|select|textarea)\\b[^>]*\\bid="${id}"`).test(formHtml), `Field control ${id}`);
}
const labelMap = Object.fromEntries(
  [...formHtml.matchAll(/<label\b[^>]*for="([^"]+)"[^>]*data-es="([^"]+)"/g)].map((m) => [m[1], m[2]]),
);
assert.deepEqual(labelMap, APPROVED_LABELS, 'Approved form field labels');
const serviceSelect = formHtml.match(/<select\b[^>]*id="service"[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? '';
const serviceOptions = [...serviceSelect.matchAll(/<option\b[^>]*data-es="([^"]+)"/g)].map((m) => m[1]);
assert.equal(serviceOptions.length, 6, 'Six service options');
assert.deepEqual(serviceOptions, APPROVED_SERVICE_OPTIONS, 'Approved service options');
const intentSelect = formHtml.match(/<select\b[^>]*name="intent"[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? '';
const intentOptions = [...intentSelect.matchAll(/<option\b[^>]*data-es="([^"]+)"/g)].map((m) => m[1]);
assert.deepEqual(intentOptions, APPROVED_INTENT_OPTIONS, 'Approved intent options');

const intentCtas = [...html.matchAll(/<button\b[^>]*data-intent="([^"]+)"[^>]*>/g)].map((m) => m[1]);
assert.equal(intentCtas.length, 2, 'Two intent CTAs');
assert.deepEqual(intentCtas, ['reunion', 'propuesta'], 'Intent CTA values');

const briefResultTag = html.match(/<div\b[^>]*id="brief-result"[^>]*>/)?.[0] ?? '';
assert(/aria-live="polite"/.test(briefResultTag), '#brief-result announces changes');
assert(/<button\b[^>]*id="pause"[^>]*aria-pressed="false"/.test(html), '#pause control present');
const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
assert(/<a\b[^>]*href="#inicio"[^>]*data-es="Volver arriba"/.test(footer), 'Footer Volver arriba');
assert(footer.includes('data-en="Back to top"'), 'Footer Back to top');
assert(footer.includes('data-es="Conoce cómo trabajamos"'), 'Footer how-we-work link');

const FORBIDDEN_ARROW = /[↗↑↓▶]/u;
const EMOJI_OR_ARROW = /[\u2190-\u21FF\u2300-\u27BF\u25A0-\u25FF\u{1F000}-\u{1FAFF}\u{2B00}-\u{2BFF}]/u;
assert(!FORBIDDEN_ARROW.test(html), 'No arrow glyphs in landing');
for (const [, label] of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)) {
  assert(!EMOJI_OR_ARROW.test(label), `Button has arrow/emoji: ${label.trim().slice(0, 40)}`);
}

for (const text of [
  'HandCode. Estudio independiente de software a medida. Diseñamos, construimos y acompañamos productos digitales.',
  'HandCode · Ideas que toman forma',
  'Ir al contenido',
  'Servicios',
  'Método',
  'Proyectos',
  'Hablemos',
  'Ideas que<br>toman forma.',
  '¿Y si el software<br>se adaptara a ti?',
  '¿Qué podemos',
  'construir juntos?',
  'Todo lo que',
  'podemos conectar.',
  'Construir empieza',
  'por escuchar.',
  'El trabajo',
  'detrás de la web.',
  '¿Qué tienes',
  'en mente?',
  'Explorar proyectos',
  'Hablemos de tu idea',
  'Descubre qué podemos hacer',
  'Tengo una idea diferente',
  'Agendar una conversación',
  'Solicitar una propuesta',
  'Preparar mi resumen',
  'Abrir en mi correo',
  'Copiar',
  'Descargar',
  'Volver arriba',
  'Conoce cómo trabajamos',
  'Si una herramienta existente resuelve tu necesidad, te la recomendamos.',
  'Revisa el mensaje y envíalo desde tu correo. Coordinamos las reuniones por email.',
]) {
  assert(html.includes(text), `Approved copy present: ${text}`);
}

// Every local asset and link target exists in the built site.
await access(path.join(dist, 'THREE-LICENSE.txt'));
const siteUrl = (ref, basePath) => {
  const relativeBase = path.relative(dist, basePath).split(path.sep).join('/');
  const base = `http://site.local/${relativeBase}`;
  return new URL(ref, base);
};
async function checkLocalRefs(source, baseDir, label) {
  const relativeBase = path.relative(dist, baseDir).split(path.sep).join('/');
  const baseUrl = relativeBase ? `http://site.local/${relativeBase}/` : 'http://site.local/';
  for (const [, ref] of source.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|#|mailto:|data:|tel:|javascript:)/.test(ref)) continue;
    if (!ref.split(/[?#]/)[0]) continue;
    const resolved = new URL(ref, baseUrl);
    const target = path.join(dist, decodeURIComponent(resolved.pathname).replace(/^\//, ''));
    await access(target).catch(() => assert.fail(`${label}: missing local target ${ref}`));
  }
}
async function checkCssRefs(cssPath) {
  const text = await readFile(cssPath, 'utf8');
  for (const [, ref] of text.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
    if (/^(data:|https?:)/.test(ref)) continue;
    const resolved = siteUrl(ref, cssPath);
    const target = path.join(dist, decodeURIComponent(resolved.pathname).replace(/^\//, ''));
    await access(target).catch(() => assert.fail(`${cssPath}: missing asset ${ref}`));
  }
}
await checkLocalRefs(html, dist, 'landing');
for (const file of cssLinks) await checkCssRefs(path.join(dist, file));

// Service pages: bilingual, ordered CTAs, real offerings and no invented prices/deadlines.
const SERVICE_PAGES = {
  web: {
    offerings: ['Landing page', 'Web profesional', 'Web autoadministrable', 'Desarrollo personalizado'],
    chapters: 7,
    aside: true,
  },
  software: {
    offerings: ['Herramientas internas', 'Aplicaciones y plataformas', 'Integración de sistemas'],
    chapters: 5,
  },
  ia: {
    offerings: ['Asistentes inteligentes', 'Agentes de IA', 'Automatización de procesos'],
    chapters: 5,
  },
};
for (const [key, spec] of Object.entries(SERVICE_PAGES)) {
  const route = `servicios/${key}/index.html`;
  assert(html.includes(`href="${route}"`), `Landing links to ${route}`);
  const routeDir = path.join(dist, 'servicios', key);
  const page = await readFile(path.join(routeDir, 'index.html'), 'utf8');
  assertBilingualTags(page, route);
  assert(page.includes('href="../servicios.css"'), `${key}: references servicios.css`);
  assert(page.includes('src="../../landing-i18n.js"'), `${key}: references landing-i18n.js`);
  assert(page.includes('src="../servicios-escenas.js"'), `${key}: references servicios-escenas.js`);
  assert(new RegExp(`<body\\b[^>]*data-servicio="${key}"`).test(page), `${key}: body declares data-servicio`);
  assert(page.includes('id="capa3d"'), `${key}: fixed 3D layer present`);
  assert(page.includes('id="escena-3d"'), `${key}: 3D canvas present`);
  assert(page.includes('src="../servicios-3d.bundle.js"'), `${key}: references servicios-3d.bundle.js`);

  const backHref = `../../index.html?servicio=${key}#contacto`;
  assert(page.includes(`href="${backHref}"`), `${key}: back CTA`);
  const ctaHrefs = [...page.matchAll(/<a class="cta" href="([^"]+)"/g)].map((m) => m[1]);
  assert(ctaHrefs.length >= 1 && ctaHrefs.every((href) => href === backHref), `${key}: every CTA returns with servicio=${key}`);

  const articles = [...page.matchAll(/<article>([\s\S]*?)<\/article>/g)].map((m) => m[1]);
  assert.equal(articles.length, spec.offerings.length, `${key}: offering count`);
  const offeringLabels = articles.map((article) => article.match(/<h2\b[^>]*data-es="([^"]+)"/)?.[1]);
  assert.deepEqual(offeringLabels, spec.offerings, `${key}: offerings`);

  // Scroll-telling: one chapter per screen (hero, each offering, aside, closing) and a fixed HUD.
  const mainHtml = page.match(/<main>([\s\S]*?)<\/main>/)?.[1] ?? '';
  const chapterTags = [...mainHtml.matchAll(/<(section|article|aside)\b/g)].map((m) => m[1]);
  const expectedTags = ['section', ...spec.offerings.map(() => 'article'), ...(spec.aside ? ['aside'] : []), 'section'];
  assert.deepEqual(chapterTags, expectedTags, `${key}: chapter order`);
  assert.equal(chapterTags.length, spec.chapters, `${key}: chapter count`);
  assert(/id="scrub"/.test(page), `${key}: scrub control present`);
  assert(/<button\b[^>]*id="pause"[^>]*type="button"[^>]*aria-pressed="false"/.test(page), `${key}: pause control present`);
  assert(!/[\u2013\u2014]/.test(page), `${key}: no en/em dash in copy`);
  assert(!/\bdata-activo\b/.test(page), `${key}: no pre-rendered active chapter`);

  for (const lang of ['es', 'en']) {
    const button = page.match(new RegExp(`<button\\b[^>]*data-lang="${lang}"[^>]*>`))?.[0] ?? '';
    assert(button.includes('type="button"'), `${key}: ${lang} button type`);
    assert(button.includes('aria-pressed='), `${key}: ${lang} button aria-pressed`);
  }
  assert(!FORBIDDEN_ARROW.test(page), `${key}: no arrow glyphs`);
  assert(!EMOJI_OR_ARROW.test(page), `${key}: no emoji/arrows`);

  const text = page
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
  assert(!/[$€£¥]/.test(text), `${key}: no currency signs`);
  assert(!/\b(?:USD|CLP|EUR|MXN|ARS|COP|PEN)\b/.test(text), `${key}: no currency codes`);
  assert(!/\b(?:semanas?|días?|mes|meses)\b/i.test(text), `${key}: no week/day/month promises`);
  assert(!/\b(?:plazo|plazos)\b/i.test(text), `${key}: no deadline promises`);

  await checkLocalRefs(page, routeDir, route);
}
await checkCssRefs(path.join(dist, 'servicios', 'servicios.css'));
const servicioController = await readFile(path.join(dist, 'servicios', 'servicios-escenas.js'), 'utf8');
assert(servicioController.includes('hcServicioEscenas'), 'service controller exposes its state');
const servicio3d = await readFile(path.join(dist, 'servicios', 'servicios-3d.bundle.js'), 'utf8');
assert(servicio3d.includes('hcServicio3d'), 'service 3D layer exposes its state');
assert(servicio3d.includes('WebGLRenderer'), 'service 3D layer uses the WebGL renderer');
for (const key of Object.keys(SERVICE_PAGES)) {
  assert(servicio3d.includes(key), `service 3D layer builds objects for ${key}`);
}
const serviciosCss = await readFile(path.join(dist, 'servicios', 'servicios.css'), 'utf8');
assert(serviciosCss.includes('#capa3d'), 'service CSS positions the 3D layer');
assert(serviciosCss.includes('main>[data-activo]>*'), 'service CSS staggers active chapter children');
const servicioReducedCss = serviciosCss.match(/@media\(prefers-reduced-motion:reduce\)\{([\s\S]*?)\n\}/)?.[1] ?? '';
assert(servicioReducedCss.includes('transition:none'), 'service CSS resets transitions for reduced motion');

// --- Service pages scroll-telling runtime -----------------------------------
function createServicioEnv(opts = {}) {
  const { chapters = 5, reduced = false } = opts;
  let now = 0;
  const rafs = [];
  let rafId = 0;
  const timers = new Map();
  let timerId = 0;
  const docListeners = {};
  const mkEl = (name) => {
    const listeners = {};
    const attrs = {};
    return {
      name, style: {}, dataset: {}, textContent: '', value: '0', _attrs: attrs,
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return k in attrs ? attrs[k] : null; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
      dispatch(type, ev = {}) { for (const fn of listeners[type] || []) fn({ preventDefault() {}, stopPropagation() {}, ...ev }); },
    };
  };
  const caps = Array.from({ length: chapters }, (_, i) => mkEl('cap' + i));
  const pause = mkEl('pause'); pause.textContent = 'Pausar';
  const scrub = mkEl('scrub'); scrub.value = '0';
  const body = mkEl('body');
  const documentElement = mkEl('html'); documentElement.lang = 'es';
  const document = {
    body, documentElement,
    getElementById(id) { return id === 'pause' ? pause : id === 'scrub' ? scrub : null; },
    querySelectorAll(sel) { return sel === 'main > *' ? caps.slice() : []; },
    addEventListener(type, fn) { (docListeners[type] ||= []).push(fn); },
    dispatch(type, ev = {}) { for (const fn of docListeners[type] || []) fn(ev); },
  };
  const winListeners = {};
  const win = {
    innerWidth: 1280, innerHeight: 800, scrollY: 0,
    performance: { now: () => now },
    addEventListener(type, fn) { (winListeners[type] ||= []).push(fn); },
    dispatch(type, ev = {}) { for (const fn of winListeners[type] || []) fn(ev); },
    scrollTo(a, b) { this.scrollY = typeof a === 'object' && a ? a.top : b; },
    requestAnimationFrame(fn) { rafId += 1; rafs.push({ id: rafId, fn }); return rafId; },
    cancelAnimationFrame(id) { const at = rafs.findIndex((r) => r.id === id); if (at >= 0) rafs[at].fn = null; },
    setTimeout(fn, ms) { timerId += 1; timers.set(timerId, { fn, at: now + ms }); return timerId; },
    clearTimeout(id) { timers.delete(id); },
    matchMedia: () => ({ matches: reduced, addEventListener() {} }),
  };
  const sandbox = {
    window: win, document, performance: win.performance,
    requestAnimationFrame: win.requestAnimationFrame.bind(win),
    cancelAnimationFrame: win.cancelAnimationFrame.bind(win),
    setTimeout: win.setTimeout.bind(win), clearTimeout: win.clearTimeout.bind(win),
    matchMedia: win.matchMedia, console,
  };
  new vm.Script(servicioController, { filename: 'servicios-escenas.js' }).runInNewContext(sandbox);
  const step = (ms) => {
    now += ms;
    for (const entry of [...timers.entries()]) if (entry[1].at <= now) { timers.delete(entry[0]); entry[1].fn(); }
    const due = rafs.splice(0);
    for (const r of due) if (r.fn) r.fn(now);
    return due.length > 0;
  };
  const finish = () => { for (let i = 0; i < 400 && step(120); i++); };
  return { win, document, pause, scrub, caps, body, documentElement, state: () => sandbox.window.hcServicioEscenas.state(), step, finish };
}
const svc = createServicioEnv({ chapters: 5 });
const dist0 = 800 * 1.72;
const anchor = (n) => (n <= 0 ? 0 : dist0 * (n + 0.41));
assert.equal(parseFloat(svc.body.style.height).toFixed(2), (dist0 * (5 - 0.24) + 800).toFixed(2), 'service body height drives the chapters');
assert.equal(svc.state().chapters, 5, 'service chapter count');
assert.equal(svc.state().chapter, 0, 'starts at first chapter');
assert.equal(svc.body.dataset.ch, '0', 'body marks first chapter');
assert.equal(svc.caps[0]._attrs['data-activo'], '', 'first chapter active');
assert.equal(svc.pause.textContent, 'Pausar', 'pause starts as Pausar');

const wheelDown = { deltaY: 120, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} };
svc.win.dispatch('wheel', wheelDown);
assert.equal(wheelDown.prevented, true, 'wheel gesture is captured in the chapters zone');
assert.equal(svc.state().animating, true, 'wheel starts a tween');
const midWheel = { deltaY: 120, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} };
svc.step(600);
svc.win.dispatch('wheel', midWheel);
assert.equal(midWheel.prevented, true, 'wheel during a tween is absorbed');
svc.finish();
assert(Math.abs(svc.win.scrollY - anchor(1)) < 0.5, 'tween lands on the next chapter rest');
assert.equal(svc.body.dataset.ch, '1', 'chapter switches after the tween');
assert.equal(svc.caps[1]._attrs['data-activo'], '', 'second chapter active');
assert.equal(svc.caps[0]._attrs['data-activo'], undefined, 'first chapter released');

const keyDown = { key: 'ArrowDown', prevented: false, defaultPrevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} };
svc.win.dispatch('keydown', keyDown);
assert.equal(keyDown.prevented, true, 'ArrowDown is captured');
assert.equal(svc.state().animating, true, 'ArrowDown starts a tween');
svc.finish();
assert(Math.abs(svc.win.scrollY - anchor(2)) < 0.5, 'ArrowDown lands on the following chapter');

// Pause: wheel becomes native and the label flips, bilingual on language change.
svc.pause.dispatch('click', {});
assert.equal(svc.state().enabled, false, 'Pausar disables the controller');
assert.equal(svc.pause.textContent, 'Animar', 'button flips to Animar');
const nativeWheel = { deltaY: 120, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} };
svc.win.dispatch('wheel', nativeWheel);
assert.equal(nativeWheel.prevented, false, 'paused zone scrolls natively');
svc.documentElement.lang = 'en';
svc.document.dispatch('hc-language-change', { lang: 'en' });
assert.equal(svc.pause.textContent, 'Animate', 'paused label translates');
svc.pause.dispatch('click', {});
assert.equal(svc.pause.textContent, 'Pause', 'running label translates');
assert.equal(svc.state().enabled, true, 'Animar resumes the controller');

// Reduced motion: controller stays passive.
const reducedEnv = createServicioEnv({ chapters: 5, reduced: true });
assert.equal(reducedEnv.state().enabled, false, 'reduced motion disables the controller');
const reducedWheel = { deltaY: 120, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} };
reducedEnv.win.dispatch('wheel', reducedWheel);
assert.equal(reducedWheel.prevented, false, 'reduced motion leaves wheel native');

// Touch swipe advances one chapter.
const touchEnv = createServicioEnv({ chapters: 5 });
touchEnv.win.dispatch('touchstart', { target: null, touches: [{ clientX: 100, clientY: 520 }] });
const move = { prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {}, touches: [{ clientX: 100, clientY: 460 }] };
touchEnv.win.dispatch('touchmove', move);
assert.equal(move.prevented, true, 'vertical swipe is captured');
touchEnv.win.dispatch('touchend', {});
assert.equal(touchEnv.state().animating, true, 'swipe starts a tween');
touchEnv.finish();
assert(Math.abs(touchEnv.win.scrollY - anchor(1)) < 0.5, 'swipe lands on the next chapter');

// Scrub jumps proportionally and the tail stays native.
const scrubEnv = createServicioEnv({ chapters: 5 });
scrubEnv.scrub.value = '1000';
scrubEnv.scrub.dispatch('input', {});
assert(Math.abs(scrubEnv.win.scrollY - dist0 * (5 - 0.24)) < 0.5, 'scrub 1000 reaches the end');
const tailWheel = { deltaY: 120, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} };
scrubEnv.win.dispatch('wheel', tailWheel);
assert.equal(tailWheel.prevented, false, 'wheel in the tail is native');

pass('service pages scroll-telling controller (structure, wheel, keys, touch, scrub, pause, reduced motion)');

pass('static structure, assets, copy, form and service pages');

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
  const title = fakeEl('TITLE', {es: 'HandCode · Ideas que toman forma', en: 'HandCode · Ideas taking shape'});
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
  assert.equal(r.title.textContent, 'HandCode · Ideas que toman forma');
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
  assert.equal(r.title.textContent, 'HandCode · Ideas taking shape');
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
pass('i18n ES/EN and stored language');

// --- Brief, summary and reading progress runtime ---------------------------
async function createBriefEnv(opts = {}) {
  const valid = {value: opts.valid !== false};
  const formData = {
    intent: 'reunion',
    name: 'Ana Pérez',
    email: 'ana@correo.test',
    company: 'Estudio Norte',
    service: 'web',
    need: 'Gestionar turnos y avisos',
    budget: 'USD 3.000',
    ...opts.formData,
  };
  const optionText = {
    es: {intent: 'Agendar una conversación', service: 'Desarrollo web'},
    en: {intent: 'Arrange a conversation', service: 'Web development'},
  };
  let scrollY = 0;
  const events = {};
  const docEvents = {};
  const created = [];
  const blobs = [];
  const copied = [];
  const revoked = [];
  const timers = [];
  const header = makeEl('HEADER');
  header.classList = makeClassList();
  const fill = makeEl('SPAN');
  const readingBar = makeEl('DIV');
  readingBar.querySelector = (sel) => (sel === 'span' ? fill : null);
  const brief = makeEl('FORM', {email: opts.email ?? 'hola@ejemplo.test'});
  brief.elements = {
    intent: {selectedOptions: [{textContent: optionText[opts.lang ?? 'es'].intent}]},
    service: {selectedOptions: [{textContent: optionText[opts.lang ?? 'es'].service}]},
  };
  brief.reportValidity = () => valid.value;
  const direct = makeEl('A');
  const mail = makeEl('A');
  const result = makeEl('DIV');
  result.hidden = true;
  result.scrollIntoViewCalls = [];
  result.scrollIntoView = (arg) => result.scrollIntoViewCalls.push(arg);
  const output = makeEl('PRE');
  const copy = makeEl('BUTTON');
  const download = makeEl('BUTTON');
  const status = makeEl('P');
  const keyMap = {
    '.mail': mail, '.direct': direct, '.reading-bar': readingBar, header,
    '#brief': brief, '#brief-output': output, '#brief-result': result,
    '#download': download, '#copy': copy, '#copy-status': status,
  };
  const links = ['#proyectos', '#servicios'].map((hash) => {
    const link = makeEl('A');
    link.hash = hash;
    return link;
  });
  const sections = [
    {id: 'proyectos', baseTop: -100},
    {id: 'servicios', baseTop: 1000},
  ].map((section) => ({
    id: section.id,
    getBoundingClientRect: () => ({top: section.baseTop - scrollY}),
  }));
  const document = {
    documentElement: {lang: opts.lang ?? 'es', scrollHeight: 3000},
    querySelector: (sel) => keyMap[sel] ?? null,
    querySelectorAll: (sel) => (sel.startsWith('nav') ? links : sections),
    addEventListener: (type, fn) => {(docEvents[type] ??= []).push(fn);},
    dispatchEvent(ev) { fireBag(docEvents, ev.type, ev); return true; },
    createElement(tag) {
      const node = {tag, click() { created.push(node); }};
      return node;
    },
  };
  const context = {
    document,
    innerHeight: 1000,
    scrollY: 0,
    addEventListener: (type, fn) => {(events[type] ??= []).push(fn);},
    requestAnimationFrame: (fn) => {fn(); return 1;},
    matchMedia: () => ({matches: false}),
    FormData: class {
      constructor(form) { this.form = form; }
      get(key) { return formData[key]; }
    },
    navigator: {clipboard: {writeText: async (text) => {copied.push(text); return true;}}},
    URL: {createObjectURL: () => 'blob:brief', revokeObjectURL: (url) => {revoked.push(url);}},
    Blob: class {constructor(parts, init) { this.parts = parts; this.init = init; blobs.push(this);}},
    setTimeout: (fn, ms) => {timers.push({fn, ms}); return timers.length;},
    clearTimeout: () => {},
  };
  vm.createContext(context);
  vm.runInContext(await readFile(path.join(dist, 'landing-content.js'), 'utf8'), context);
  return {
    context, document, events, docEvents, created, blobs, copied, revoked, timers, sections, links,
    elements: keyMap, brief, result, output, direct, mail, copy, download, status, fill, readingBar, header,
    setScroll(y) { scrollY = y; context.scrollY = y; },
    fireScroll() { fireBag(events, 'scroll', {type: 'scroll'}); },
    setValidity(value) { valid.value = value; },
    fireDoc(type, ev = {type}) { fireBag(docEvents, type, ev); },
    setLanguage(lang) {
      document.documentElement.lang = lang;
      brief.elements.intent.selectedOptions[0].textContent = optionText[lang].intent;
      brief.elements.service.selectedOptions[0].textContent = optionText[lang].service;
    },
  };
}
{
  const env = await createBriefEnv();
  const {elements, links, document} = env;

  assert.equal(env.fill.style.transform, 'scaleX(0)');
  assert.equal(elements['.reading-bar'].attributes['aria-valuenow'], '0');
  assert.equal(links.find((link) => link.hash === '#proyectos').attributes['aria-current'], 'location');
  assert.equal(links.find((link) => link.hash === '#servicios').attributes['aria-current'], undefined);

  env.setScroll(1000);
  env.fireScroll();
  assert.equal(env.fill.style.transform, 'scaleX(0.5)');
  assert.equal(elements['.reading-bar'].attributes['aria-valuenow'], '50');
  assert.equal(env.header.classList.contains('scrolled'), true);
  assert.equal(links.find((link) => link.hash === '#servicios').attributes['aria-current'], 'location');
  assert.equal(links.find((link) => link.hash === '#proyectos').attributes['aria-current'], undefined);
  env.setScroll(2000);
  env.fireScroll();
  assert.equal(elements['.reading-bar'].attributes['aria-valuenow'], '100');

  // Configurable email applied to both contact links.
  assert.equal(env.direct.href, 'mailto:hola@ejemplo.test');
  assert.equal(env.direct.textContent, 'hola@ejemplo.test');
  assert.equal(env.mail.href, 'mailto:hola@ejemplo.test');

  // Validation failure produces no summary/result.
  env.setValidity(false);
  fireEl(env.brief, 'submit', {preventDefault() {}});
  assert.equal(env.result.hidden, true, 'Invalid submit keeps result hidden');
  assert.equal(env.output.textContent, '', 'Invalid submit produces no summary');
  assert.equal(env.mail.href, 'mailto:hola@ejemplo.test', 'Invalid submit leaves mail link unchanged');
  env.setValidity(true);

  const ES_SUMMARY = [
    'Proyecto para HandCode',
    '',
    'Motivo de contacto: Agendar una conversación',
    'Nombre: Ana Pérez',
    'Correo: ana@correo.test',
    'Empresa o proyecto: Estudio Norte',
    'Qué necesitas: Desarrollo web',
    'Cuéntanos un poco más:',
    'Gestionar turnos y avisos',
    'Presupuesto estimado: USD 3.000',
  ].join('\n');
  const EN_SUMMARY = [
    'Project for HandCode',
    '',
    'Reason for contact: Arrange a conversation',
    'Name: Ana Pérez',
    'Email: ana@correo.test',
    'Company or project: Estudio Norte',
    'What you need: Web development',
    'Tell us a little more:',
    'Gestionar turnos y avisos',
    'Estimated budget: USD 3.000',
  ].join('\n');
  const mailto = (subject, body) => `mailto:hola@ejemplo.test?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  fireEl(env.brief, 'submit', {preventDefault() {}});
  assert.equal(env.result.hidden, false, 'Valid submit reveals result');
  assert.equal(env.output.textContent, ES_SUMMARY, 'ES summary contains every field');
  assert(env.result.scrollIntoViewCalls.length >= 1, 'Result scrolls into view');
  const esSubject = 'HandCode · Agendar una conversación / Desarrollo web';
  assert.equal(env.mail.href, mailto(esSubject, ES_SUMMARY), 'ES mailto subject and body encoded');
  assert.equal(decodeURIComponent(env.mail.href.split('body=')[1]), ES_SUMMARY);

  await Promise.all(fireEl(env.copy, 'click', {type: 'click'}));
  assert.equal(env.copied.at(-1), ES_SUMMARY);
  assert.equal(env.status.textContent, 'Resumen copiado.');
  fireEl(env.download, 'click', {type: 'click'});
  assert.equal(env.created.at(-1).download, 'mi-proyecto-handcode.txt');
  assert.equal(env.blobs.at(-1).parts[0], ES_SUMMARY);

  // An input event hides the previous result.
  fireEl(env.brief, 'input', {type: 'input'});
  assert.equal(env.result.hidden, true, 'Input hides #brief-result');

  // Resubmit, then switch language: summary and mailto follow EN.
  fireEl(env.brief, 'submit', {preventDefault() {}});
  assert.equal(env.result.hidden, false);
  env.setLanguage('en');
  env.fireDoc('hc-language-change');
  assert.equal(env.output.textContent, EN_SUMMARY, 'EN summary contains every field');
  assert.equal(env.status.textContent, '', 'Language change clears copy status');
  const enSubject = 'HandCode · Arrange a conversation / Web development';
  assert.equal(env.mail.href, mailto(enSubject, EN_SUMMARY), 'EN mailto subject and body encoded');
  assert.equal(decodeURIComponent(env.mail.href.split('body=')[1]), EN_SUMMARY);
  await Promise.all(fireEl(env.copy, 'click', {type: 'click'}));
  assert.equal(env.copied.at(-1), EN_SUMMARY);
  assert.equal(env.status.textContent, 'Summary copied.');
  fireEl(env.download, 'click', {type: 'click'});
  assert.equal(env.created.at(-1).download, 'handcode-project-brief.txt');
  assert.equal(env.blobs.at(-1).parts[0], EN_SUMMARY);

  env.setLanguage('es');
  env.fireDoc('hc-language-change');
  assert.equal(env.output.textContent, ES_SUMMARY, 'Back to ES summary');
  assert.equal(document.documentElement.lang, 'es');
}
pass('brief, summary, configurable mailto, copy/download and validation');

// --- Scene controller runtime (real seven-scene fixture) -------------------
const SEVEN_GEOMETRY = {
  innerWidth: 1200,
  innerHeight: 800,
  docHeight: 10360,
  journeyHeight: 2560,
  journeyMarginBottom: '-800px',
  stageHeight: 800,
  svcTrackHeight: 2200,
  svcSectionHeight: 800,
  capTrackHeight: 1000,
  estTrackHeight: 2600,
  estSectionHeight: 800,
  stackTrackOffsetTop: 400,
  stackTrackHeight: 1912,
  stackStageHeight: 664,
  stageTop: '136px',
  projectCount: 3,
  tops: {
    servicios: 1760,
    capacidades: 3600,
    estudio: 4400,
    proyectos: 7000,
    contacto: 9400,
  },
};
const SIX_GEOMETRY = {
  innerWidth: 1200,
  innerHeight: 800,
  docHeight: 10360,
  journeyHeight: 2560,
  journeyMarginBottom: '-800px',
  stageHeight: 800,
  svcTrackHeight: 2000,
  svcSectionHeight: 800,
  estTrackHeight: 2320,
  estSectionHeight: 800,
  stackTrackOffsetTop: 400,
  stackTrackHeight: 1912,
  stackStageHeight: 664,
  stageTop: '136px',
  projectCount: 3,
  tops: {
    servicios: 1760,
    estudio: 3760,
    proyectos: 6080,
    contacto: 8480,
  },
};
const SEVEN_ANCHORS = {
  hero1: 0, hero2: 960, services: 1760, web: 2460, ia: 3160, capabilities: 3600,
  studio: 4400, proposal: 4850, build: 5300, launch: 5750, support: 6200,
  projects: 7000, contact: 9400,
};
const SIX_ANCHORS = {hero1: 0, hero2: 960, services: 2624, studio: 5022, projects: 6080, contact: 8480};

async function createScenesEnv(opts = {}) {
  const seven = opts.seven !== false;
  let scrollY = opts.scrollY ?? 0;
  let clock = 0;
  const rafQueue = [];
  let nextRaf = 1;
  const timers = new Map();
  let nextTimer = 1;
  const pushed = [];
  const documentEvents = {};
  const windowEvents = {};
  const dispatched = {document: [], window: []};
  const mutationCallbacks = [];
  const geom = {...(seven ? SEVEN_GEOMETRY : SIX_GEOMETRY), ...(opts.geometry ?? {})};
  geom.tops = {...(seven ? SEVEN_GEOMETRY.tops : SIX_GEOMETRY.tops), ...(opts.geometry?.tops ?? {})};
  const classes = makeClassList();
  if (opts.sequence ?? seven) classes.add('sequence');
  if (opts.noWebgl) classes.add('no-webgl');
  if (opts.extraClasses) opts.extraClasses.forEach((name) => classes.add(name));
  const reduce = {
    matches: Boolean(opts.reduced),
    listeners: [],
    addEventListener(type, fn) { if (type === 'change') this.listeners.push(fn); },
    removeEventListener() {},
  };
  const pause = {
    attributes: {'aria-pressed': 'false'},
    getAttribute(k) { return this.attributes[k] ?? null; },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    addEventListener() {},
  };
  const journey = {offsetHeight: geom.journeyHeight};
  const stage = {offsetHeight: geom.stageHeight};
  const svcTrack = {offsetHeight: geom.svcTrackHeight};
  const svcSection = {offsetHeight: geom.svcSectionHeight};
  const capTrack = {offsetHeight: geom.capTrackHeight ?? 1};
  const estTrack = {offsetHeight: geom.estTrackHeight};
  const estSection = {offsetHeight: geom.estSectionHeight};
  const prjTrack = {
    get offsetTop() { return geom.stackTrackOffsetTop; },
    get offsetHeight() { return geom.stackTrackHeight; },
  };
  const prjStage = {offsetHeight: geom.stackStageHeight};
  const projectCards = Array.from({length: geom.projectCount ?? 3}, (_, index) => ({
    index,
    getAttribute: () => `#project-${index}`,
  }));
  const chapters = [];
  const chapterByName = {};
  const chapterIds = seven
    ? ['servicios', 'capacidades', 'estudio', 'proyectos', 'contacto']
    : ['servicios', 'estudio', 'proyectos', 'contacto'];
  for (const id of chapterIds) {
    const chapter = {
      id,
      getBoundingClientRect: () => ({top: geom.tops[id] - scrollY, left: 0, width: geom.innerWidth, height: geom.innerHeight}),
      querySelector(sel) {
        if (id === 'servicios') {
          if (sel === '.service-track') return svcTrack;
          if (sel === '.services-section') return svcSection;
        }
        if (id === 'capacidades' && sel === '.cap-track') return capTrack;
        if (id === 'estudio') {
          if (sel === '.studio-track') return estTrack;
          if (sel === '.studio-section') return estSection;
        }
        if (id === 'proyectos') {
          if (sel === '.stack-track') return prjTrack;
          if (sel === '.stack-stage') return prjStage;
        }
        return null;
      },
      querySelectorAll(sel) {
        if (id === 'proyectos' && sel === '.project') return projectCards;
        return [];
      },
    };
    chapters.push(chapter);
    chapterByName[id] = chapter;
  }
  const documentElementStyle = {touchAction: ''};
  const documentElement = {
    lang: 'es',
    style: documentElementStyle,
    get scrollHeight() { return geom.docHeight; },
  };
  const document = {
    documentElement,
    body: {dataset: {}, classList: classes},
    fonts: {ready: Promise.resolve(), addEventListener() {}},
    querySelector(sel) {
      return {
        '#pause': pause,
        '.journey': journey,
        '.stage': stage,
        '#servicios': chapterByName.servicios ?? null,
        '#capacidades': chapterByName.capacidades ?? null,
        '#estudio': chapterByName.estudio ?? null,
        '#proyectos': chapterByName.proyectos ?? null,
        '#contacto': chapterByName.contacto ?? null,
      }[sel] ?? null;
    },
    querySelectorAll(sel) {
      if (sel === '.chapter') return chapters;
      return [];
    },
    addEventListener(type, fn) {(documentEvents[type] ??= []).push(fn);},
    removeEventListener() {},
    dispatchEvent(ev) {
      dispatched.document.push(ev);
      for (const fn of documentEvents[ev.type] ?? []) fn(ev);
      return true;
    },
  };
  const location = {hash: opts.initialHash ?? '', search: opts.initialSearch ?? ''};
  const win = {
    innerWidth: geom.innerWidth,
    innerHeight: geom.innerHeight,
    location,
    history: {
      pushState(...args) {
        pushed.push(args);
        if (typeof args[2] === 'string' && args[2].startsWith('#')) location.hash = args[2];
      },
    },
    performance: {now: () => clock},
    matchMedia(query) {
      if (/prefers-reduced-motion/.test(query)) return reduce;
      return {matches: false, addEventListener() {}, removeEventListener() {}};
    },
    getComputedStyle(el) {
      if (el === journey) return {marginBottom: geom.journeyMarginBottom};
      if (el === prjStage) return {top: geom.stageTop};
      return {};
    },
    scrollTo(a, b) {
      if (a && typeof a === 'object') scrollY = a.top ?? scrollY;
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
    setTimeout(fn) {
      const id = nextTimer++;
      timers.set(id, fn);
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    MutationObserver: class {
      constructor(fn) { this.fn = fn; mutationCallbacks.push(fn); }
      observe() {}
      disconnect() {}
    },
    ResizeObserver: class {
      constructor(fn) { this.fn = fn; }
      observe() {}
      disconnect() {}
    },
    CustomEvent: class {
      constructor(type, init) { this.type = type; this.detail = init?.detail; }
    },
    Event: class { constructor(type) { this.type = type; } },
    addEventListener: addListener(windowEvents),
    removeEventListener() {},
  };
  Object.defineProperty(win, 'scrollY', {
    get: () => scrollY,
    set: (value) => { scrollY = value; },
  });
  const context = {window: win, document};
  vm.createContext(context);
  vm.runInContext(await readFile(path.join(dist, 'scenes.js'), 'utf8'), context);
  const env = {
    win, document, context, geom, classes, reduce, pause, chapters, projectCards,
    api: win.hcScenes, rafQueue, timers, pushed, dispatched,
    documentEvents, windowEvents, documentElement,
    get scrollY() { return scrollY; },
    set scrollY(value) { scrollY = value; },
    setTime(value) { clock = value; },
    now: () => clock,
    frame(timestamp) {
      clock = timestamp;
      const batch = rafQueue.splice(0);
      for (const item of batch) item.fn(timestamp);
    },
    flushTimers() {
      const pending = [...timers.values()];
      timers.clear();
      for (const fn of pending) fn();
    },
    fireWindow(type, event) { fireBag(windowEvents, type, event); },
    fireDocument(type, event) { fireBag(documentEvents, type, event); },
    dispatchDocument(event) { document.dispatchEvent(event); },
    triggerMutations() {
      for (const cb of [...mutationCallbacks]) cb([]);
    },
    scrollNative(y) {
      scrollY = y;
      fireBag(windowEvents, 'scroll', {type: 'scroll'});
    },
    event: clickEvent,
    state() { return win.hcScenes.state(); },
    snapshot() { return win.hcScenes.snapshot; },
    lastProgress() {
      const events = dispatched.document.filter((event) => event.type === 'hc-progress');
      return events.at(-1) ?? null;
    },
    progressTypes() {
      return dispatched.document.map((event) => event.type);
    },
  };
  return env;
}

const SERVICE_ANCHOR_KEYS = ['services', 'web', 'ia'];
function isServiceAnchor(value, anchors = SEVEN_ANCHORS) {
  return SERVICE_ANCHOR_KEYS.some((key) => (
    Number.isFinite(value) && Number.isFinite(anchors[key]) && Math.abs(value - anchors[key]) < 2
  ));
}
function transitionDuration(scene, distance, kind = 'main', from, to, anchors = SEVEN_ANCHORS) {
  const morph = kind !== 'settle'
    && anchors.services !== undefined && anchors.web !== undefined && anchors.ia !== undefined
    && isServiceAnchor(from, anchors) && isServiceAnchor(to, anchors);
  if (morph) return 1100;
  if (kind === 'settle') return clamp(distance * 1.5, 480, 1000);
  if (kind === 'focus') return clamp(distance * 1.6, 1600, 4200);
  if (scene === 'hero1' || scene === 'hero2') return clamp(distance * 2.6, 2400, 9600);
  return clamp(distance * 3.8, 3000, 9600);
}

function runTween(env, {start, duration, from, to, scene, ease = 'smoothstep', label}) {
  const easeFn = ease === 'easeOutCubic' ? easeOutCubic : smoothstep;
  env.frame(start + duration * 0.25);
  approx(env.scrollY, from + (to - from) * easeFn(0.25), `${label}: quarter position`);
  assert.equal(env.state().animating, true, `${label}: animating at quarter`);
  env.frame(start + duration * 0.5);
  approx(env.scrollY, from + (to - from) * easeFn(0.5), `${label}: half position`);
  env.frame(start + duration - 0.5);
  assert.equal(env.state().animating, true, `${label}: animating just before end`);
  const end = start + duration + 0.001;
  env.frame(end);
  assert.equal(env.scrollY, to, `${label}: lands exactly`);
  assert.equal(env.state().animating, false, `${label}: tween finished`);
  if (scene) assert.equal(env.state().scene, scene, `${label}: scene`);
  assert.equal(env.rafQueue.length, 0, `${label}: no queued frames`);
  return end;
}

function wheelAt(env, time, deltaY, init = {}) {
  env.setTime(time);
  const event = env.event({deltaY, ...init});
  env.fireWindow('wheel', event);
  return event;
}

function wheelGo(env, time, deltaY, expected) {
  const event = wheelAt(env, time, deltaY);
  const prevented = expected.prevented ?? !expected.native;
  assert.equal(event.defaultPrevented, prevented, `${expected.label}: preventDefault`);
  if (expected.native) {
    assert.equal(env.state().animating, false, `${expected.label}: native, no tween`);
    return time + 200;
  }
  assert.equal(env.state().animating, true, `${expected.label}: tween starts`);
  const distance = Math.abs(expected.to - expected.from);
  const duration = expected.duration ?? transitionDuration(expected.scene, distance, expected.kind ?? 'main', expected.from, expected.to, env.state().anchors);
  return runTween(env, {
    start: time, duration, from: expected.from, to: expected.to,
    scene: expected.scene, ease: expected.ease ?? 'smoothstep', label: expected.label,
  });
}

function keyAt(env, time, key, extra = {}) {
  env.setTime(time);
  const plainTarget = {closest: () => null};
  const event = env.event({key, target: extra.target ?? plainTarget, ...extra});
  env.fireDocument('keydown', event);
  return event;
}

function keyGo(env, time, key, expected, extra = {}) {
  const event = keyAt(env, time, key, extra);
  const prevented = expected.prevented ?? !expected.native;
  assert.equal(event.defaultPrevented, prevented, `${expected.label}: preventDefault`);
  if (expected.native) {
    assert.equal(env.state().animating, false, `${expected.label}: native, no tween`);
    return time + 200;
  }
  assert.equal(env.state().animating, true, `${expected.label}: tween starts`);
  const distance = Math.abs(expected.to - expected.from);
  const duration = transitionDuration(expected.scene, distance, expected.kind ?? 'main', expected.from, expected.to, env.state().anchors);
  return runTween(env, {
    start: time, duration, from: expected.from, to: expected.to,
    scene: expected.scene, label: expected.label,
  });
}

// Initial seven-scene state, snapshot shape and progress events.
{
  const env = await createScenesEnv();
  const st = env.state();
  assert.equal(st.enabled, true, 'Seven-scene controller enabled');
  assert.equal(st.scene, 'hero1', 'Initial scene hero1');
  const order = [...st.order];
  assert.deepEqual(order, Object.keys(SEVEN_ANCHORS));
  assert.deepEqual(plain(st.anchors), SEVEN_ANCHORS, 'Anchors derived from real geometry');
  for (let i = 1; i < order.length; i++) assert(st.anchors[order[i]] > st.anchors[order[i - 1]], `Anchors ascending ${order[i]}`);
  assert.equal(st.stackEnd, 8512);
  assert.equal(st.maxScroll, 9560);
  assert.equal(env.document.body.dataset.scene, 'hero1');
  assert.equal(env.documentElement.style.touchAction, 'none', 'Scene zone guards touch panning');

  const snap = env.snapshot();
  assert.equal(snap.enabled, true);
  assert.equal(snap.animating, false);
  assert.equal(snap.scene, 'hero1');
  assert.equal(snap.scrollY, 0);
  assert.equal(snap.maxScroll, 9560);
  assert.equal(snap.hero, 0);
  assert.deepEqual([...snap.chapters.map((chapter) => chapter.id)], ['servicios', 'capacidades', 'estudio', 'proyectos', 'contacto']);
  for (const chapter of snap.chapters) assert.equal(chapter.progress, 0);
  assert.deepEqual(plain(snap.services), {fraction: 0, index: 0});
  assert.deepEqual(plain(snap.methods), {fraction: 0, index: 0});
  assert.deepEqual(plain(snap.stack), {start: 7264, end: 8512, fraction: 0, raw: 0, current: 0, index: 0});
  assert.deepEqual(plain(snap.capabilities), {selected: 0});
  const initialProgress = env.lastProgress();
  assert(initialProgress && initialProgress.type === 'hc-progress', 'hc-progress dispatched on init');
  assert.equal(initialProgress.detail.scene, 'hero1');
  pass('scene controller snapshot shape and initial seven anchors');
}

// Wheel forward start -> contact and reverse back through all boundaries.
{
  const env = await createScenesEnv();
  let t = 1000;
  const go = (deltaY, expected) => {
    t = wheelGo(env, t, deltaY, expected) + 600;
  };
  go(120, {from: 0, to: 960, scene: 'hero2', label: 'hero1→hero2'});
  go(120, {from: 960, to: 1760, scene: 'services', label: 'hero2→services'});
  assert.equal(env.lastProgress().detail.services.index, 0, 'Snapshot services index at services');
  approx(env.lastProgress().detail.services.fraction, 0, 'Snapshot services fraction at services');
  go(120, {from: 1760, to: 2460, scene: 'web', label: 'services→web'});
  assert.equal(env.lastProgress().detail.services.index, 1, 'Snapshot services index at web');
  approx(env.lastProgress().detail.services.fraction, 0.5, 'Snapshot services fraction at web');
  go(120, {from: 2460, to: 3160, scene: 'ia', label: 'web→ia'});
  assert.equal(env.lastProgress().detail.services.index, 2, 'Snapshot services index at ia');
  approx(env.lastProgress().detail.services.fraction, 1, 'Snapshot services fraction at ia');
  go(120, {from: 3160, to: 3600, scene: 'capabilities', label: 'ia→capabilities'});
  go(120, {from: 3600, to: 4400, scene: 'studio', label: 'capabilities→studio'});
  go(120, {from: 4400, to: 4850, scene: 'proposal', label: 'studio→proposal'});
  go(120, {from: 4850, to: 5300, scene: 'build', label: 'proposal→build'});
  assert.equal(env.lastProgress().detail.methods.index, 2, 'Snapshot methods index at build');
  go(120, {from: 5300, to: 5750, scene: 'launch', label: 'build→launch'});
  go(120, {from: 5750, to: 6200, scene: 'support', label: 'launch→support'});
  go(120, {from: 6200, to: 7000, scene: 'projects', label: 'support→projects'});
  assert(env.dispatched.document.some((event) => event.type === 'hc-scene-change' && event.detail.scene === 'web'), 'hc-scene-change emitted');
  assert(env.progressTypes().filter((type) => type === 'hc-progress').length >= 2, 'hc-progress updates dispatched');

  // Projects deck start and free stack zone stay native.
  t = wheelGo(env, t, 120, {label: 'projects deck down', native: true}) + 600;
  env.scrollNative(7600);
  env.flushTimers();
  assert.equal(env.documentElement.style.touchAction, 'pan-y', 'Free stack allows vertical panning');
  t = wheelGo(env, t, 120, {label: 'inside stack down', native: true}) + 600;
  env.scrollNative(8512);
  env.flushTimers();
  assert.equal(env.lastProgress().detail.stack.current, 2, 'Stack snapshot reaches last card');
  assert.equal(env.lastProgress().detail.stack.index, 2);
  t = wheelGo(env, t, 120, {from: 8512, to: 9400, scene: 'contact', label: 'stackEnd→contact'}) + 600;

  // Contact tail is native; contact up returns to stackEnd.
  t = wheelGo(env, t, 120, {label: 'contact tail down', native: true}) + 600;
  env.scrollY = 9500;
  t = wheelGo(env, t, 120, {label: 'contact tail deep down', native: true}) + 600;
  env.scrollY = 9400;
  t = wheelGo(env, t, -120, {from: 9400, to: 8512, scene: 'projects', label: 'contact→stackEnd'}) + 600;

  // Stack up is native; projects up returns to the method support stop.
  t = wheelGo(env, t, -120, {label: 'stackEnd up native', native: true}) + 600;
  env.scrollY = 7600;
  t = wheelGo(env, t, -120, {label: 'inside stack up native', native: true}) + 600;
  env.scrollY = 7000;
  env.scrollNative(7000);
  env.flushTimers();
  t = wheelGo(env, t, -120, {from: 7000, to: 6200, scene: 'support', label: 'projects→support'}) + 600;

  // Reverse all the way back to hero1.
  for (const [from, to, scene, label] of [
    [6200, 5750, 'launch', 'support→launch'],
    [5750, 5300, 'build', 'launch→build'],
    [5300, 4850, 'proposal', 'build→proposal'],
    [4850, 4400, 'studio', 'proposal→studio'],
    [4400, 3600, 'capabilities', 'studio→capabilities'],
    [3600, 3160, 'ia', 'capabilities→ia'],
    [3160, 2460, 'web', 'ia→web'],
    [2460, 1760, 'services', 'web→services'],
    [1760, 960, 'hero2', 'services→hero2'],
    [960, 0, 'hero1', 'hero2→hero1'],
  ]) {
    go(-120, {from, to, scene, label});
  }
  const up = wheelAt(env, t, -120);
  assert.equal(up.defaultPrevented, true, 'Wheel up at hero1 is still controlled');
  assert.equal(env.state().animating, false, 'No tween before hero1');
  pass('wheel forward/reverse full sequence and deck boundaries');
}

// Reverse mid-tween wheel is ignored (no accumulation), then works after landing.
{
  const env = await createScenesEnv();
  let t = 1000;
  let event = wheelAt(env, t, 120);
  assert.equal(event.defaultPrevented, true);
  assert.equal(env.state().animating, true);
  env.frame(t + 600);
  const beforeReverse = env.scrollY;
  assert(beforeReverse > 0 && beforeReverse < 960);
  env.setTime(t + 900);
  const reverse = env.event({deltaY: -120});
  env.fireWindow('wheel', reverse);
  assert.equal(reverse.defaultPrevented, true, 'Reverse wheel mid-tween is prevented');
  assert.equal(env.state().animating, true, 'Reverse wheel does not cancel tween');
  assert.equal(env.rafQueue.length, 1, 'Reverse wheel schedules no extra frames');
  env.frame(t + 2496 * 0.5);
  approx(env.scrollY, 480, 'Original trajectory continues without accumulated events');
  env.frame(t + 2496 - 0.5);
  assert.equal(env.state().animating, true, 'Original tween still active just before landing');
  const end = t + 2496 + 0.001;
  env.frame(end);
  assert.equal(env.scrollY, 960, 'Original tween still lands on hero2');
  assert.equal(env.state().scene, 'hero2');
  assert.equal(env.state().animating, false);
  assert.equal(env.rafQueue.length, 0);
  t = end + 600;
  event = wheelAt(env, t, 120);
  assert.equal(event.defaultPrevented, true, 'Wheel works after landing');
  assert.equal(env.state().animating, true);
  env.frame(t + 3040 * 0.5);
  approx(env.scrollY, 960 + 800 * 0.5, 'Post-landing transition midpoint');
  env.frame(t + 3040 + 0.001);
  assert.equal(env.scrollY, 1760, 'Post-landing transition lands on services');
  assert.equal(env.state().scene, 'services');
  assert.equal(env.rafQueue.length, 0);
  pass('reverse mid-tween wheel ignored then works after landing');
}

// A continuous wheel gesture ending after landing must not chain into the next stop.
{
  const env = await createScenesEnv();
  env.setTime(1000);
  env.fireWindow('wheel', env.event({deltaY: 120}));
  assert.equal(env.state().animating, true, 'Wheel gesture starts the first stop');
  let sawLanding = false;
  for (let ms = 1125; ms <= 4600; ms += 125) {
    if (env.rafQueue.length) env.frame(ms);
    const landed = !env.state().animating;
    if (landed) sawLanding = true;
    const before = env.scrollY;
    env.setTime(ms);
    const event = env.event({deltaY: 120});
    env.fireWindow('wheel', event);
    if (landed) {
      assert.equal(env.state().animating, false, `Continuous wheel stays landed at ${ms}`);
      assert.equal(env.scrollY, before, `Continuous wheel does not move after landing at ${ms}`);
    }
  }
  assert.equal(sawLanding, true, 'First stop landed while the gesture was still active');
  assert.equal(env.scrollY, env.state().anchors.hero2, 'Continuous wheel gesture stops at hero2');
  assert.equal(env.state().scene, 'hero2', 'Scene remains hero2 after the wheel stream ends');
  env.setTime(5200);
  const fresh = env.event({deltaY: 120});
  env.fireWindow('wheel', fresh);
  assert.equal(fresh.defaultPrevented, true, 'Fresh gesture after silence is handled');
  assert.equal(env.state().animating, true, 'Fresh gesture after silence advances to the next stop');
  pass('continuous wheel gesture does not chain stops');
}

// Slow continuous wheel notches (~300 ms apart) hold the landed tab until a real pause.
{
  const env = await createScenesEnv({scrollY: SEVEN_ANCHORS.services});
  assert.equal(env.state().scene, 'services');
  env.setTime(1000);
  env.fireWindow('wheel', env.event({deltaY: 120}));
  assert.equal(env.state().animating, true, 'Roll starts the services→web morph');
  let landed = false;
  for (let ms = 1250; ms <= 4600; ms += 300) {
    if (env.rafQueue.length) env.frame(ms);
    const nowLanded = !env.state().animating;
    if (nowLanded) landed = true;
    env.setTime(ms);
    const event = env.event({deltaY: 120});
    env.fireWindow('wheel', event);
    assert.equal(event.defaultPrevented, true, `Roll notch at ${ms} is prevented`);
    assert.equal(env.state().scene, 'web', `Roll notch at ${ms} stays on web`);
    if (nowLanded) assert.equal(env.state().animating, false, `Roll notch at ${ms} does not advance`);
  }
  assert.equal(landed, true, 'Morph landed while the roll continued');
  assert.equal(env.scrollY, env.state().anchors.web, 'Roll lands on web');
  assert.equal(env.state().scene, 'web', 'Roll stays on web after landing');
  env.setTime(5200);
  env.fireWindow('wheel', env.event({deltaY: 120}));
  assert.equal(env.state().animating, true, 'Fresh gesture after pause advances from web');
  assert.equal(env.state().scene, 'ia');

  const env2 = await createScenesEnv({scrollY: SEVEN_ANCHORS.ia});
  env2.setTime(1000);
  env2.fireWindow('wheel', env2.event({deltaY: -120}));
  assert.equal(env2.state().animating, true, 'Reverse roll starts the ia→web morph');
  let landed2 = false;
  for (let ms = 1250; ms <= 4300; ms += 300) {
    if (env2.rafQueue.length) env2.frame(ms);
    const nowLanded = !env2.state().animating;
    if (nowLanded) landed2 = true;
    env2.setTime(ms);
    const event = env2.event({deltaY: -120});
    env2.fireWindow('wheel', event);
    assert.equal(event.defaultPrevented, true, `Reverse roll notch at ${ms} is prevented`);
    assert.equal(env2.state().scene, 'web', `Reverse roll notch at ${ms} stays on web`);
    if (nowLanded) assert.equal(env2.state().animating, false, `Reverse roll notch at ${ms} does not advance`);
  }
  assert.equal(landed2, true, 'Reverse morph landed while the roll continued');
  assert.equal(env2.scrollY, env2.state().anchors.web, 'Reverse roll lands on web');
  env2.setTime(5000);
  env2.fireWindow('wheel', env2.event({deltaY: -120}));
  assert.equal(env2.state().animating, true, 'Fresh reverse gesture after pause advances from web');
  assert.equal(env2.state().scene, 'services');
  pass('slow wheel notches hold the landed tab');
}

// Service-subscene morphs use a fixed 1100 ms; other transitions keep production timings.
{
  const env = await createScenesEnv({scrollY: SEVEN_ANCHORS.services});
  assert.equal(env.state().scene, 'services');
  let t = 1000;
  t = wheelGo(env, t, 120, {
    from: 1760, to: 2460, scene: 'web', label: 'morph services→web', duration: 1100,
  });
  assert.equal(env.lastProgress().detail.services.index, 1, 'Morph lands with web snapshot index');
  approx(env.lastProgress().detail.services.fraction, 0.5, 'Morph lands with web snapshot fraction');
  t += 600;
  t = wheelGo(env, t, 120, {
    from: 2460, to: 3160, scene: 'ia', label: 'morph web→ia', duration: 1100,
  });
  assert.equal(env.lastProgress().detail.services.index, 2, 'Morph lands with ia snapshot index');
  approx(env.lastProgress().detail.services.fraction, 1, 'Morph lands with ia snapshot fraction');
  t += 600;

  // Non-morph services anchor → capabilities keeps clamp(distance*3.8,3000,9600).
  env.setTime(t);
  const nonMorph = wheelAt(env, t, 120);
  assert.equal(nonMorph.defaultPrevented, true, 'ia→capabilities prevented');
  assert.equal(env.state().animating, true, 'ia→capabilities tween starts');
  env.frame(t + 1100);
  assert.equal(env.state().animating, true, 'ia→capabilities still animating at 1100 ms');
  assert(env.scrollY < 3600, 'ia→capabilities has not landed at 1100 ms');
  env.frame(t + 1500);
  approx(env.scrollY, 3160 + 440 * smoothstep(0.5), 'ia→capabilities midpoint at 1500 ms');
  env.frame(t + 2999.5);
  assert.equal(env.state().animating, true, 'ia→capabilities animating just before 3000 ms');
  env.frame(t + 3000.001);
  assert.equal(env.scrollY, 3600, 'ia→capabilities lands at 3000 ms');
  assert.equal(env.state().scene, 'capabilities');
  assert.equal(env.state().animating, false);

  // hero2 → services is not a morph and keeps the 3040 ms main timing.
  const env2 = await createScenesEnv({scrollY: SEVEN_ANCHORS.hero2});
  env2.setTime(1000);
  const toServices = wheelAt(env2, 1000, 120);
  assert.equal(toServices.defaultPrevented, true, 'hero2→services prevented');
  assert.equal(env2.state().animating, true, 'hero2→services tween starts');
  env2.frame(1000 + 1100);
  assert.equal(env2.state().animating, true, 'hero2→services still animating at 1100 ms');
  assert(env2.scrollY < 1760, 'hero2→services has not landed at 1100 ms');
  env2.frame(1000 + 1520);
  approx(env2.scrollY, 960 + 800 * smoothstep(0.5), 'hero2→services midpoint at 1520 ms');
  env2.frame(1000 + 3039.5);
  assert.equal(env2.state().animating, true, 'hero2→services animating just before 3040 ms');
  env2.frame(1000 + 3040.001);
  assert.equal(env2.scrollY, 1760, 'hero2→services lands at 3040 ms');
  assert.equal(env2.state().scene, 'services');
  assert.equal(env2.state().animating, false);
  assert.equal(env2.lastProgress().detail.services.index, 0, 'hero2→services lands with services index');
  approx(env2.lastProgress().detail.services.fraction, 0, 'hero2→services lands with services fraction');

  // Anchor focus from outside the services anchors keeps focus timing, not 1100 ms.
  const env3 = await createScenesEnv();
  const anchorServices = {getAttribute: () => '#servicios', closest() { return this; }};
  const clickServices = env3.event({target: anchorServices, button: 0});
  env3.setTime(2000);
  env3.fireDocument('click', clickServices);
  assert.equal(clickServices.defaultPrevented, true, 'services anchor click intercepted');
  assert.equal(env3.state().animating, true, 'services anchor focus tween starts');
  assert.equal(env3.state().scene, 'services');
  env3.frame(2000 + 1100);
  assert.equal(env3.state().animating, true, 'anchor focus from outside services still animating at 1100 ms');
  assert(env3.scrollY < 1760, 'anchor focus from outside services has not landed at 1100 ms');
  env3.frame(2000 + 2816 * 0.5);
  approx(env3.scrollY, 1760 * smoothstep(0.5), 'anchor focus from outside services midpoint');
  env3.frame(2000 + 2816.001);
  assert.equal(env3.scrollY, 1760, 'anchor focus from outside services lands at 2816 ms');
  assert.equal(env3.state().scene, 'services');
  assert.equal(env3.state().animating, false);

  // Anchor focus between services anchors still uses the fixed 1100 ms morph.
  const env4 = await createScenesEnv({scrollY: SEVEN_ANCHORS.services});
  const anchorIa = {getAttribute: () => '#ia', closest() { return this; }};
  const clickIa = env4.event({target: anchorIa, button: 0});
  env4.setTime(2000);
  env4.fireDocument('click', clickIa);
  assert.equal(clickIa.defaultPrevented, true, 'ia anchor click intercepted');
  assert.equal(env4.state().animating, true, 'ia anchor focus tween starts');
  assert.equal(env4.state().scene, 'ia');
  runTween(env4, {
    start: 2000, duration: 1100, from: 1760, to: 3160, scene: 'ia',
    label: 'anchor focus services→ia morph',
  });
  assert.equal(env4.lastProgress().detail.services.index, 2, 'Anchor morph lands with ia index');
  approx(env4.lastProgress().detail.services.fraction, 1, 'Anchor morph lands with ia fraction');
  pass('service morph timing, production timings and anchor/focus boundaries');
}

// Settle uses easeOutCubic with clamp(distance*1.5, 480, 1000).
{
  const env = await createScenesEnv();
  env.setTime(3000);
  env.scrollNative(1500);
  assert.equal(env.timers.size, 1, 'Scroll schedules settle timer');
  env.flushTimers();
  assert.equal(env.state().animating, true, 'Settle starts tween');
  assert.equal(env.state().scene, 'services');
  let end = runTween(env, {
    start: 3000, duration: 480, from: 1500, to: 1760, scene: 'services',
    ease: 'easeOutCubic', label: 'settle minimum duration',
  });

  const start2 = end + 200;
  env.setTime(start2);
  env.scrollNative(6600);
  assert.equal(env.timers.size, 1, 'Second native scroll schedules settle timer');
  env.flushTimers();
  assert.equal(env.state().animating, true);
  end = runTween(env, {
    start: start2, duration: 600, from: 6600, to: 6200, scene: 'support',
    ease: 'easeOutCubic', label: 'settle scaled duration',
  });

  // Settling onto a service anchor keeps settle timing instead of the 1100 ms morph.
  const start3 = end + 200;
  env.setTime(start3);
  env.scrollNative(1761.6);
  assert.equal(env.timers.size, 1, 'Native scroll near service anchor schedules settle timer');
  env.flushTimers();
  assert.equal(env.state().animating, true, 'Settle near service anchor starts tween');
  end = runTween(env, {
    start: start3, duration: 480, from: 1761.6, to: 1760, scene: 'services',
    ease: 'easeOutCubic', label: 'settle near service anchor',
  });
  void end;
  pass('settle timing and easeOutCubic');
}

// Keyboard forward and reverse, Space/interactive/input exclusions.
{
  const env = await createScenesEnv();
  let t = 2000;
  const go = (key, expected, extra = {}) => {
    t = keyGo(env, t, key, expected, extra) + 200;
  };
  go('ArrowDown', {from: 0, to: 960, scene: 'hero2', label: 'key hero1→hero2'});
  go('PageDown', {from: 960, to: 1760, scene: 'services', label: 'key hero2→services'});
  go(' ', {from: 1760, to: 2460, scene: 'web', label: 'key space services→web'});
  go('ArrowDown', {from: 2460, to: 3160, scene: 'ia', label: 'key web→ia'});
  go('PageDown', {from: 3160, to: 3600, scene: 'capabilities', label: 'key ia→capabilities'});
  go('ArrowDown', {from: 3600, to: 4400, scene: 'studio', label: 'key capabilities→studio'});
  go(' ', {from: 4400, to: 4850, scene: 'proposal', label: 'key space studio→proposal'});
  go('ArrowDown', {from: 4850, to: 5300, scene: 'build', label: 'key proposal→build'});
  go('PageDown', {from: 5300, to: 5750, scene: 'launch', label: 'key build→launch'});
  go('ArrowDown', {from: 5750, to: 6200, scene: 'support', label: 'key launch→support'});
  go('PageDown', {from: 6200, to: 7000, scene: 'projects', label: 'key support→projects'});

  t = keyGo(env, t, 'ArrowDown', {label: 'key projects down native', native: true}) + 200;
  env.scrollY = 7600;
  t = keyGo(env, t, 'ArrowDown', {label: 'key stack down native', native: true}) + 200;
  env.scrollY = 8512;
  t = keyGo(env, t, ' ', {from: 8512, to: 9400, scene: 'contact', label: 'key space stackEnd→contact'}) + 200;
  t = keyGo(env, t, 'ArrowDown', {label: 'key contact down native', native: true}) + 200;

  t = keyGo(env, t, 'ArrowUp', {from: 9400, to: 8512, scene: 'projects', label: 'key contact→stackEnd'}) + 200;
  t = keyGo(env, t, 'ArrowUp', {label: 'key stackEnd up native', native: true}) + 200;
  env.scrollY = 7000;
  t = keyGo(env, t, 'ArrowUp', {from: 7000, to: 6200, scene: 'support', label: 'key projects→support'}) + 200;
  for (const [key, from, to, scene, label] of [
    ['ArrowUp', 6200, 5750, 'launch', 'key support→launch'],
    ['PageUp', 5750, 5300, 'build', 'key launch→build'],
    ['ArrowUp', 5300, 4850, 'proposal', 'key build→proposal'],
    ['PageUp', 4850, 4400, 'studio', 'key proposal→studio'],
    ['ArrowUp', 4400, 3600, 'capabilities', 'key studio→capabilities'],
    ['PageUp', 3600, 3160, 'ia', 'key capabilities→ia'],
    ['ArrowUp', 3160, 2460, 'web', 'key ia→web'],
    ['PageUp', 2460, 1760, 'services', 'key web→services'],
    ['ArrowUp', 1760, 960, 'hero2', 'key services→hero2'],
    ['PageUp', 960, 0, 'hero1', 'key hero2→hero1'],
  ]) {
    go(key, {from, to, scene, label});
  }
  t = keyGo(env, t, 'ArrowUp', {label: 'key hero1 up', prevented: true, native: true}) + 200;

  // Space avoids interactive/summary targets; keyboard ignores form fields.
  const interactive = {closest: (sel) => (/button|a|summary/.test(sel) ? {} : null)};
  const input = {closest: (sel) => (/input|textarea|select|contenteditable/.test(sel) ? {} : null)};
  const spaceButton = keyAt(env, t, ' ', {target: interactive});
  assert.equal(spaceButton.defaultPrevented, false, 'Space on button is not intercepted');
  const spaceSummary = keyAt(env, t + 10, ' ', {target: interactive});
  assert.equal(spaceSummary.defaultPrevented, false, 'Space on summary is not intercepted');
  const arrowInput = keyAt(env, t + 20, 'ArrowDown', {target: input});
  assert.equal(arrowInput.defaultPrevented, false, 'Keys inside form fields are not intercepted');
  assert.equal(env.state().animating, false);
  pass('keyboard forward/reverse sequence and interactive exclusions');
}

// Touch tap drift, swipe tween, stack boundary swipe and touch-action changes.
{
  const env = await createScenesEnv();
  let t = 5000;
  env.scrollNative(7000);
  env.flushTimers();
  assert.equal(env.documentElement.style.touchAction, 'pan-y', 'Stack touch-action pan-y');
  env.scrollNative(9400);
  env.flushTimers();
  assert.equal(env.documentElement.style.touchAction, 'pan-y', 'Contact touch-action pan-y');
  env.scrollNative(960);
  env.flushTimers();
  assert.equal(env.documentElement.style.touchAction, 'none', 'Scene zone touch-action none');

  env.setTime(t);
  env.fireWindow('touchstart', env.event({touches: [{clientX: 100, clientY: 500}]}));
  let move = env.event({touches: [{clientX: 102, clientY: 505}]});
  env.fireWindow('touchmove', move);
  assert.equal(move.defaultPrevented, false, 'Tap drift is not canceled');
  env.fireWindow('touchend', env.event({touches: []}));
  assert.equal(env.state().animating, false, 'Tap starts no tween');

  t += 500;
  env.setTime(t);
  env.fireWindow('touchstart', env.event({touches: [{clientX: 100, clientY: 520}]}));
  move = env.event({touches: [{clientX: 100, clientY: 440}]});
  env.fireWindow('touchmove', move);
  assert.equal(move.defaultPrevented, true, 'Vertical swipe is controlled');
  env.setTime(t + 1);
  env.fireWindow('touchend', env.event({touches: []}));
  assert.equal(env.state().animating, true, 'Swipe starts tween');
  let end = runTween(env, {start: t + 1, duration: 3040, from: 960, to: 1760, scene: 'services', label: 'touch swipe up'});

  t = end + 200;
  env.setTime(t);
  env.fireWindow('touchstart', env.event({touches: [{clientX: 100, clientY: 440}]}));
  move = env.event({touches: [{clientX: 100, clientY: 520}]});
  env.fireWindow('touchmove', move);
  assert.equal(move.defaultPrevented, true, 'Reverse vertical swipe is controlled');
  env.setTime(t + 1);
  env.fireWindow('touchend', env.event({touches: []}));
  end = runTween(env, {start: t + 1, duration: 2400, from: 1760, to: 960, scene: 'hero2', label: 'touch swipe down hero cut'});

  // Swipe starting inside the stack leaves to contact once it reaches stackEnd.
  t = end + 200;
  env.scrollY = 7000;
  env.setTime(t);
  env.fireWindow('touchstart', env.event({touches: [{clientX: 100, clientY: 500}]}));
  assert.equal(env.documentElement.style.touchAction, 'pan-y', 'Stack swipe starts in free zone');
  env.scrollY = 8512;
  move = env.event({touches: [{clientX: 100, clientY: 420}]});
  env.fireWindow('touchmove', move);
  assert.equal(move.defaultPrevented, true, 'Stack swipe reaching stackEnd is controlled');
  env.setTime(t + 1);
  env.fireWindow('touchend', env.event({touches: []}));
  assert.equal(env.state().animating, true, 'Stack swipe at stackEnd starts contact tween');
  end = runTween(env, {start: t + 1, duration: transitionDuration('contact', 888, 'main', 8512, 9400, env.state().anchors), from: 8512, to: 9400, scene: 'contact', label: 'stack swipe to contact'});
  assert.equal(env.documentElement.style.touchAction, 'pan-y', 'Contact touch-action after landing');

  // Reverse swipe from the stack start leaves to support.
  t = end + 200;
  env.scrollY = 7000;
  env.setTime(t);
  env.fireWindow('touchstart', env.event({touches: [{clientX: 100, clientY: 500}]}));
  move = env.event({touches: [{clientX: 100, clientY: 580}]});
  env.fireWindow('touchmove', move);
  assert.equal(move.defaultPrevented, true, 'Stack swipe down from projects start is controlled');
  env.setTime(t + 1);
  env.fireWindow('touchend', env.event({touches: []}));
  end = runTween(env, {start: t + 1, duration: 3040, from: 7000, to: 6200, scene: 'support', label: 'stack swipe down to support'});
  void end;
  assert.equal(env.documentElement.style.touchAction, 'none', 'Scene touch-action after landing');
  pass('touch tap drift, swipes, stack boundary and touch-action');
}

// Touch swipes traverse the full sequence forward and back.
{
  const env = await createScenesEnv();
  const swipe = (time, dir, expected) => {
    env.setTime(time);
    const startY = dir > 0 ? 520 : 440;
    env.fireWindow('touchstart', env.event({touches: [{clientX: 100, clientY: startY}]}));
    const move = env.event({touches: [{clientX: 100, clientY: startY - dir * 80}]});
    env.fireWindow('touchmove', move);
    assert.equal(move.defaultPrevented, expected.movePrevented ?? true, `${expected.label}: touchmove preventDefault`);
    env.setTime(time + 1);
    env.fireWindow('touchend', env.event({touches: []}));
    if (expected.native) {
      assert.equal(env.state().animating, false, `${expected.label}: native, no tween`);
      return time + 200;
    }
    assert.equal(env.state().animating, true, `${expected.label}: tween starts`);
    const distance = Math.abs(expected.to - expected.from);
    const duration = transitionDuration(expected.scene, distance, expected.kind ?? 'main', expected.from, expected.to, env.state().anchors);
    const end = runTween(env, {
      start: time + 1, duration, from: expected.from, to: expected.to,
      scene: expected.scene, label: expected.label,
    });
    return end + 200;
  };
  let t = 5000;
  for (const [from, to, scene, label] of [
    [0, 960, 'hero2', 'touch full hero1→hero2'],
    [960, 1760, 'services', 'touch full hero2→services'],
    [1760, 2460, 'web', 'touch full services→web'],
    [2460, 3160, 'ia', 'touch full web→ia'],
    [3160, 3600, 'capabilities', 'touch full ia→capabilities'],
    [3600, 4400, 'studio', 'touch full capabilities→studio'],
    [4400, 4850, 'proposal', 'touch full studio→proposal'],
    [4850, 5300, 'build', 'touch full proposal→build'],
    [5300, 5750, 'launch', 'touch full build→launch'],
    [5750, 6200, 'support', 'touch full launch→support'],
    [6200, 7000, 'projects', 'touch full support→projects'],
  ]) {
    t = swipe(t, 1, {from, to, scene, label});
  }
  // Native stack travel then swipe at stackEnd leaves to contact.
  env.scrollY = 8512;
  t = swipe(t, 1, {from: 8512, to: 9400, scene: 'contact', label: 'touch full stackEnd→contact'});
  t = swipe(t, 1, {native: true, movePrevented: false, label: 'touch full contact tail native'});

  // Reverse: contact → stackEnd native → projects start leaves to support.
  t = swipe(t, -1, {from: 9400, to: 8512, scene: 'projects', label: 'touch full contact→stackEnd'});
  t = swipe(t, -1, {native: true, movePrevented: false, label: 'touch full stackEnd down native'});
  env.scrollY = 7000;
  t = swipe(t, -1, {from: 7000, to: 6200, scene: 'support', label: 'touch full projects→support'});
  for (const [from, to, scene, label] of [
    [6200, 5750, 'launch', 'touch full support→launch'],
    [5750, 5300, 'build', 'touch full launch→build'],
    [5300, 4850, 'proposal', 'touch full build→proposal'],
    [4850, 4400, 'studio', 'touch full proposal→studio'],
    [4400, 3600, 'capabilities', 'touch full studio→capabilities'],
    [3600, 3160, 'ia', 'touch full capabilities→ia'],
    [3160, 2460, 'web', 'touch full ia→web'],
    [2460, 1760, 'services', 'touch full web→services'],
    [1760, 960, 'hero2', 'touch full services→hero2'],
    [960, 0, 'hero1', 'touch full hero2→hero1'],
  ]) {
    t = swipe(t, -1, {from, to, scene, label});
  }
  swipe(t, -1, {native: true, movePrevented: true, label: 'touch full hero1 reverse edge'});
  pass('touch full forward/reverse swipe sequence');
}

// Hash anchors, deep link, popstate mid-tween and focus timing.
{
  const env = await createScenesEnv();
  const anchor = {getAttribute: () => '#estudio', closest() { return this; }};
  const click = env.event({target: anchor, button: 0});
  const t = 2000;
  env.setTime(t);
  env.fireDocument('click', click);
  assert.equal(click.defaultPrevented, true, 'Anchor click is intercepted');
  assert.equal(env.pushed.length, 1, 'History entry pushed');
  assert.equal(env.pushed[0][0], null);
  assert.equal(env.pushed[0][1], '');
  assert.equal(env.pushed[0][2], '#estudio');
  assert.equal(env.state().animating, true, 'Anchor click tween starts');
  assert.equal(env.state().scene, 'studio');
  const end = runTween(env, {
    start: t, duration: transitionDuration('studio', 4400, 'focus', 0, 4400, env.state().anchors),
    from: 0, to: 4400, scene: 'studio', label: 'hash anchor focus tween',
  });
  void end;
  assert(env.dispatched.document.some((event) => event.type === 'hc-scene-change' && event.detail.scene === 'studio'));
}
{
  const env = await createScenesEnv({initialHash: '#contacto', initialSearch: '?servicio=web'});
  assert.equal(env.scrollY, 9400, '#servicio deep link with hash lands on contact');
  assert.equal(env.state().scene, 'contact');
  assert.equal(env.document.body.dataset.scene, 'contact');
  assert.equal(env.documentElement.style.touchAction, 'pan-y');
  assert.equal(env.win.location.search, '?servicio=web');
}
{
  const env = await createScenesEnv();
  const t = 1000;
  let event = wheelAt(env, t, 120);
  assert.equal(event.defaultPrevented, true);
  env.frame(t + 600);
  const fromBeforePop = env.scrollY;
  assert(fromBeforePop > 0 && fromBeforePop < 960);
  env.win.location.hash = '#estudio';
  env.setTime(2000);
  env.fireWindow('popstate', env.event());
  assert.equal(env.state().animating, true, 'Popstate starts new tween');
  assert.equal(env.rafQueue.length, 1, 'Old tween frame canceled');
  const duration = transitionDuration('studio', Math.abs(4400 - fromBeforePop), 'focus', fromBeforePop, 4400, env.state().anchors);
  runTween(env, {start: 2000, duration, from: fromBeforePop, to: 4400, scene: 'studio', label: 'popstate mid-tween'});
  assert.equal(env.scrollY, 4400, 'Popstate honors new hash instead of old target');
}
pass('hash anchors, deep link, popstate and focus timing');

// Feature events, layout changes preserving reading point, pause and disabled modes.
{
  const env = await createScenesEnv();
  env.setTime(3000);
  env.dispatchDocument(new env.win.CustomEvent('feature', {detail: 5}));
  assert.equal(env.snapshot().capabilities.selected, 5, 'feature event updates snapshot selection');
  assert.equal(env.scrollY, 0, 'feature event does not scroll');
  assert.equal(env.state().animating, false);
  env.dispatchDocument(new env.win.CustomEvent('feature', {detail: {selected: 11}}));
  assert.equal(env.snapshot().capabilities.selected, 11, 'feature object detail supported');
  assert.equal(env.scrollY, 0);
}
{
  const env = await createScenesEnv({initialHash: '#estudio'});
  assert.equal(env.scrollY, 4400);
  assert.equal(env.state().scene, 'studio');
  env.geom.tops.estudio = 5000;
  env.setTime(4000);
  env.dispatchDocument(new env.win.CustomEvent('hc-layout-change', {detail: {}}));
  assert.equal(env.state().anchors.studio, 5000, 'Layout change recomputes anchors');
  assert.equal(env.state().anchors.proposal, 5450);
  assert.equal(env.scrollY, 5000, 'Layout change restores anchor reading point');
  assert.equal(env.state().scene, 'studio');
  assert.equal(env.state().animating, false);

  env.scrollY = 7756; // half of the old projects→stackEnd reading range
  env.geom.tops.proyectos = 7100;
  env.dispatchDocument(new env.win.CustomEvent('hc-layout-change', {detail: {}}));
  assert.equal(env.state().anchors.projects, 7100);
  assert.equal(env.state().stackEnd, 8612);
  assert.equal(env.scrollY, 7856, 'Layout change preserves stack reading fraction');
}
{
  const env = await createScenesEnv();
  const anchorsBefore = plain(env.state().anchors);
  assert.equal(env.documentElement.style.touchAction, 'none');
  env.pause.setAttribute('aria-pressed', 'true');
  env.triggerMutations();
  assert.equal(env.state().enabled, false, 'Pause disables scene controller');
  assert.equal(env.documentElement.style.touchAction, '', 'Pause releases native touch panning');
  let t = 1000;
  let event = wheelAt(env, t, 120);
  assert.equal(event.defaultPrevented, false, 'Paused wheel is not prevented');
  assert.equal(env.state().animating, false, 'Paused wheel starts no tween');
  assert.equal(env.rafQueue.length, 0);
  env.pause.setAttribute('aria-pressed', 'false');
  env.triggerMutations();
  assert.equal(env.state().enabled, true, 'Pause re-enable restores controller');
  assert.deepEqual(plain(env.state().anchors), anchorsBefore, 'Anchors preserved across pause');
  assert.equal(env.documentElement.style.touchAction, 'none', 'Re-enable guards touch panning again');
  t = 1200;
  event = wheelAt(env, t, 120);
  assert.equal(event.defaultPrevented, true, 'Wheel works after re-enable');
  runTween(env, {start: t, duration: 2496, from: 0, to: 960, scene: 'hero2', label: 'post-pause tween'});
}
{
  const env = await createScenesEnv({reduced: true});
  assert.equal(env.state().enabled, false, 'Reduced motion disables controller');
  assert.equal(env.documentElement.style.touchAction, '', 'Reduced motion releases touch panning');
  assert.equal(env.snapshot().enabled, false);
  const event = wheelAt(env, 1000, 120);
  assert.equal(event.defaultPrevented, false, 'Reduced motion wheel is native');
  assert.equal(env.state().animating, false);
  assert.deepEqual(plain(env.state().anchors), SEVEN_ANCHORS);
}
{
  const env = await createScenesEnv({sequence: false});
  assert.equal(env.state().enabled, false, 'Missing sequence disables controller');
  assert.equal(env.documentElement.style.touchAction, '', 'Missing sequence releases touch panning');
  assert.equal(env.snapshot().enabled, false);
  const event = wheelAt(env, 1000, 120);
  assert.equal(event.defaultPrevented, false);
  assert.equal(env.state().animating, false);
  env.classes.add('sequence');
  env.triggerMutations();
  assert.equal(env.state().enabled, true, 'Adding sequence re-enables controller');
  assert.equal(env.documentElement.style.touchAction, 'none');
}
pass('feature event, layout change, pause, reduced motion and missing sequence');

// Six-anchor compatibility mode without #capacidades.
{
  const env = await createScenesEnv({seven: false, sequence: false});
  const st = env.state();
  assert.equal(st.enabled, true, 'Six-anchor compatibility enabled');
  assert.deepEqual([...st.order], ['hero1', 'hero2', 'services', 'studio', 'projects', 'contact']);
  assert.deepEqual(plain(st.anchors), SIX_ANCHORS, 'Six-anchor geometry preserved');
  assert.equal(st.stackEnd, 7592);
  assert.equal(st.maxScroll, 9560);
  assert.equal(env.document.body.dataset.scene, 'hero1');
  assert.equal(env.documentElement.style.touchAction, 'none');
  let t = 1000;
  t = wheelGo(env, t, 120, {from: 0, to: 960, scene: 'hero2', label: 'six hero1→hero2'}) + 600;
  t = wheelGo(env, t, 120, {from: 960, to: 2624, scene: 'services', label: 'six hero2→services'}) + 600;
  env.scrollNative(6080);
  env.flushTimers();
  t = wheelGo(env, t, 120, {label: 'six projects deck down native', native: true}) + 600;
  env.scrollY = 7592;
  t = wheelGo(env, t, 120, {from: 7592, to: 8480, scene: 'contact', label: 'six stackEnd→contact'}) + 600;
  t = wheelGo(env, t, -120, {from: 8480, to: 7592, scene: 'projects', label: 'six contact→stackEnd'}) + 600;
  env.scrollY = 6080;
  env.scrollNative(6080);
  env.flushTimers();
  t = wheelGo(env, t, -120, {from: 6080, to: 5022, scene: 'studio', label: 'six projects→studio'}) + 600;
  const up = wheelAt(env, t, -120);
  assert.equal(up.defaultPrevented, true);
  pass('six-anchor compatibility mode');
}

// --- siete.js interactions runtime -----------------------------------------
async function createSieteEnv(opts = {}) {
  let lang = opts.lang ?? 'es';
  const location = {search: opts.initialSearch ?? '', hash: opts.initialHash ?? ''};
  const docEvents = {};
  const windowEvents = {};
  const dispatched = {document: [], window: []};
  const classes = makeClassList(['sequence']);
  if (opts.noWebgl) classes.add('no-webgl');
  if (opts.sequence === false) classes.remove('sequence');
  const body = {classList: classes, dataset: {}};
  const choices = Array.from({length: 14}, (_, index) => {
    const button = makeEl('BUTTON', {es: `Opción ${index + 1}`, en: `Option ${index + 1}`});
    button.attributes.type = 'button';
    button.attributes['aria-pressed'] = index === 0 ? 'true' : 'false';
    return button;
  });
  const examples = Array.from({length: 14}, (_, index) => {
    const item = makeEl('P', {es: `Ejemplo ${index + 1}`, en: `Example ${index + 1}`});
    item.hidden = index !== 0;
    return item;
  });
  const offers = [0, 1, 2].map((index) => makeEl('ARTICLE', {offer: String(index)}));
  const selectors = [0, 1, 2].map((index) => {
    const link = makeEl('A');
    link.attributes.href = ['#servicios', '#web', '#ia'][index];
    return link;
  });
  const methodLinks = APPROVED_METHOD.map((label) => {
    const link = makeEl('A', {es: label, en: label});
    link.attributes.href = '#estudio';
    return link;
  });
  const methods = methodLinks.map((link) => {
    const row = makeEl('DIV');
    row.firstElementChild = link;
    row.querySelector = (sel) => (sel === 'a' ? link : null);
    return row;
  });
  const serviceTrack = {offsetHeight: 0, getBoundingClientRect: () => ({top: 0})};
  const studioTrack = {offsetHeight: 0, getBoundingClientRect: () => ({top: 0})};
  const brief = makeEl('FORM');
  const intent = makeEl('SELECT');
  intent.value = 'propuesta';
  const service = makeEl('SELECT');
  service.value = 'orientacion';
  const result = makeEl('DIV');
  result.hidden = true;
  const name = makeEl('INPUT');
  name.focusCalls = [];
  name.focus = (arg) => name.focusCalls.push(arg);
  brief.scrollIntoViewCalls = [];
  brief.scrollIntoView = (arg) => brief.scrollIntoViewCalls.push(arg);
  const intentButtons = [
    {el: makeEl('BUTTON', {intent: 'reunion'})},
    {el: makeEl('BUTTON', {intent: 'propuesta'})},
  ];
  const details = Array.from({length: 7}, () => makeEl('DETAILS'));
  const observers = [];
  const document = {
    documentElement: {lang},
    body,
    fonts: {ready: Promise.resolve(), addEventListener() {}},
    querySelector(sel) {
      return {
        '#brief': brief,
        '#intent': intent,
        '#service': service,
        '#brief-result': result,
        '#name': name,
        '.service-track': serviceTrack,
        '.studio-track': studioTrack,
      }[sel] ?? null;
    },
    querySelectorAll(sel) {
      return {
        '.choices button': choices,
        '.examples p': examples,
        '[data-intent]': intentButtons.map((entry) => entry.el),
        '.faq details': details,
        '[data-offer]': offers,
        '.selectors a': selectors,
        '.method > div': methods,
      }[sel] ?? [];
    },
    addEventListener(type, fn) {(docEvents[type] ??= []).push(fn);},
    removeEventListener() {},
    dispatchEvent(event) {
      dispatched.document.push(event);
      for (const fn of docEvents[event.type] ?? []) fn(event);
      return true;
    },
    createElement: (tag) => makeEl(tag.toUpperCase()),
  };
  let clock = 0;
  const win = {
    location,
    CustomEvent: class {constructor(type, init) { this.type = type; this.detail = init?.detail; }},
    MutationObserver: class {
      constructor(fn) { this.fn = fn; observers.push(fn); }
      observe() {}
      disconnect() {}
    },
    addEventListener: addListener(windowEvents),
    removeEventListener() {},
  };
  const context = {
    window: win,
    document,
    location,
    URLSearchParams,
    CustomEvent: win.CustomEvent,
    Event: class { constructor(type) { this.type = type; } },
    performance: {now: () => clock},
    setTimeout: () => 1,
    clearTimeout: () => {},
    requestAnimationFrame: (fn) => {fn(); return 1;},
    matchMedia: () => ({matches: false, addEventListener() {}}),
  };
  vm.createContext(context);
  vm.runInContext(await readFile(path.join(dist, 'siete.js'), 'utf8'), context);
  return {
    context, win, document, location, classes, body, choices, examples, offers, selectors,
    methods, methodLinks, serviceTrack, studioTrack, brief, intent, service, result, name,
    intentButtons: intentButtons.map((entry) => entry.el), details, dispatched, docEvents, windowEvents,
    setTime(value) { clock = value; },
    setLanguage(value) { lang = value; document.documentElement.lang = value; },
    fireWindow(type, event) { fireBag(windowEvents, type, event); },
    dispatchDocument(event) { document.dispatchEvent(event); },
  };
}

function activate(button, keyName = 'Enter') {
  // Native buttons dispatch click on Enter and Space; the mock fires that click path.
  return fireEl(button, 'click', {type: 'click', key: keyName, detail: keyName === ' ' ? 1 : 0});
}

{
  const env = await createSieteEnv({initialSearch: '?servicio=web'});
  assert.equal(env.service.value, 'web', '?servicio=web preselects on init');
  env.location.search = '?servicio=ia';
  env.fireWindow('popstate', {type: 'popstate'});
  assert.equal(env.service.value, 'ia', 'popstate preselects ?servicio=ia');
  env.location.search = '?servicio=otro';
  env.fireWindow('popstate', {type: 'popstate'});
  assert.equal(env.service.value, 'ia', 'Unknown servicio value is ignored');

  assert.equal(env.choices[0].attributes['aria-pressed'], 'true', 'Initial choice 0 pressed');
  for (let i = 1; i < env.choices.length; i++) assert.equal(env.choices[i].attributes['aria-pressed'], 'false');
  assert.equal(env.examples[0].hidden, false, 'Initial example 0 visible');
  for (let i = 1; i < env.examples.length; i++) assert.equal(env.examples[i].hidden, true);
  assert.equal(env.dispatched.document.filter((event) => event.type === 'feature').length, 0, 'Initial choice does not emit');

  activate(env.choices[5], 'Enter');
  env.choices.forEach((button, index) => {
    assert.equal(button.attributes['aria-pressed'], index === 5 ? 'true' : 'false', `Enter choice ${index} pressed`);
  });
  env.examples.forEach((item, index) => {
    assert.equal(item.hidden, index !== 5, `Enter example ${index} visibility`);
  });
  let features = env.dispatched.document.filter((event) => event.type === 'feature');
  assert.equal(features.at(-1).detail, 5, 'Keyboard Enter emits feature detail=5');

  activate(env.choices[11], ' ');
  env.choices.forEach((button, index) => {
    assert.equal(button.attributes['aria-pressed'], index === 11 ? 'true' : 'false', `Space choice ${index} pressed`);
  });
  env.examples.forEach((item, index) => {
    assert.equal(item.hidden, index !== 11, `Space example ${index} visibility`);
  });
  features = env.dispatched.document.filter((event) => event.type === 'feature');
  assert.equal(features.at(-1).detail, 11, 'Keyboard Space emits feature detail=11');

  // Hover and focus use the same selection source as click and keyboard.
  fireEl(env.choices[3], 'focus', {type: 'focus'});
  assert.equal(env.choices[3].attributes['aria-pressed'], 'true', 'Focus selects choice 3');
  env.examples.forEach((item, index) => {
    assert.equal(item.hidden, index !== 3, `Focus example ${index} visibility`);
  });
  fireEl(env.choices[7], 'pointerenter', {type: 'pointerenter', pointerType: 'mouse'});
  assert.equal(env.choices[7].attributes['aria-pressed'], 'true', 'Mouse hover selects choice 7');
  features = env.dispatched.document.filter((event) => event.type === 'feature');
  assert.equal(features.at(-1).detail, 7, 'Mouse hover emits feature detail=7');
  const hoverFeatureCount = features.length;
  fireEl(env.choices[8], 'pointerenter', {type: 'pointerenter', pointerType: 'touch'});
  assert.equal(env.choices[7].attributes['aria-pressed'], 'true', 'Touch hover does not select');
  fireEl(env.choices[7], 'focus', {type: 'focus'});
  assert.equal(env.dispatched.document.filter((event) => event.type === 'feature').length, hoverFeatureCount, 'Touch hover and same focus emit no duplicate feature');

  // Initial sequence-mode offers and methods.
  assert.equal(env.offers[0].inert, false);
  assert.equal(env.offers[1].inert, true);
  assert.equal(env.offers[2].inert, true);
  assert.equal(env.selectors[0].attributes['aria-current'], 'true');
  assert.equal(env.methods[0].dataset.active, 'true');
  assert.equal(env.methodLinks[0].attributes['aria-current'], 'true');

  env.dispatchDocument(new env.win.CustomEvent('hc-progress', {detail: {
    services: {index: 1, fraction: 0.5},
    methods: {index: 3, fraction: 0.75},
  }}));
  assert.equal(env.offers[0].inert, true, 'Offer 0 inert in sequence');
  assert.equal(env.offers[1].inert, false, 'Offer 1 active non-inert');
  assert.equal(env.offers[2].inert, true, 'Offer 2 inert in sequence');
  assert.equal(env.offers[1].dataset.active, 'true');
  assert.equal(env.selectors[1].attributes['aria-current'], 'true');
  assert.equal(env.selectors[0].attributes['aria-current'], 'false');
  assert.equal(env.methods[3].dataset.active, 'true');
  assert.equal(env.methodLinks[3].attributes['aria-current'], 'true');
  assert.equal(env.methods[0].dataset.active, 'false');
  assert.equal(env.methodLinks[0].attributes['aria-current'], 'false');

  // no-webgl releases every offer while keeping snapshot selection.
  env.classes.add('no-webgl');
  env.dispatchDocument(new env.win.CustomEvent('hc-progress', {detail: {
    services: {index: 2, fraction: 1},
    methods: {index: 4, fraction: 1},
  }}));
  assert.equal(env.offers.every((offer) => offer.inert === false), true, 'no-webgl leaves all offers non-inert');
  assert.equal(env.offers[2].dataset.active, 'true');
  assert.equal(env.selectors[2].attributes['aria-current'], 'true');
  assert.equal(env.methods[4].dataset.active, 'true');

  // Non-sequence mode also leaves all offers non-inert.
  env.classes.remove('sequence');
  env.classes.remove('no-webgl');
  env.dispatchDocument(new env.win.CustomEvent('hc-progress', {detail: {
    services: {index: 0, fraction: 0},
    methods: {index: 0, fraction: 0},
  }}));
  assert.equal(env.offers.every((offer) => offer.inert === false), true, 'Non-sequence leaves all offers non-inert');
  assert.equal(env.offers[0].dataset.active, 'true');
  assert.equal(env.methods[0].dataset.active, 'true');

  // Snapshot fallback when hc-progress carries no detail.
  env.classes.add('sequence');
  env.win.hcScenes = {snapshot: {
    services: {index: 2, fraction: 1},
    methods: {index: 2, fraction: 0.5},
  }};
  env.dispatchDocument(new env.win.CustomEvent('hc-progress', {}));
  assert.equal(env.offers[2].dataset.active, 'true');
  assert.equal(env.offers[0].inert, true);
  assert.equal(env.offers[2].inert, false);
  assert.equal(env.methods[2].dataset.active, 'true');
  assert.equal(env.methodLinks[2].attributes['aria-current'], 'true');

  // Intent CTAs set #intent, hide result, focus #name without scroll.
  env.result.hidden = false;
  fireEl(env.intentButtons[0], 'click', {type: 'click'});
  assert.equal(env.intent.value, 'reunion', 'Intent CTA sets #intent');
  assert.equal(env.result.hidden, true, 'Intent CTA hides previous result');
  assert.equal(env.name.focusCalls.length, 1);
  assert.equal(env.name.focusCalls[0].preventScroll, true, 'Focus #name without scroll');
  assert.equal(env.brief.scrollIntoViewCalls.length, 1);
  assert.equal(env.brief.scrollIntoViewCalls[0].block, 'start');
  assert.equal(env.brief.scrollIntoViewCalls[0].behavior, 'instant');
  fireEl(env.intentButtons[1], 'click', {type: 'click'});
  assert.equal(env.intent.value, 'propuesta');

  // FAQ details toggle emits hc-layout-change.
  const layoutBefore = env.dispatched.document.filter((event) => event.type === 'hc-layout-change').length;
  fireEl(env.details[0], 'toggle', {type: 'toggle'});
  const layoutAfter = env.dispatched.document.filter((event) => event.type === 'hc-layout-change').length;
  assert.equal(layoutAfter, layoutBefore + 1, 'FAQ toggle dispatches hc-layout-change');
  pass('siete.js choices, snapshot offers/methods, preselect, intent and FAQ');
}

// --- orbita-3d runtime (fallback without WebGL) -----------------------------
{
  const {createOrbit} = await import(pathToFileURL(path.join(landingSrc, 'orbita-3d.js')).href);
  function createOrbitEnv(opts = {}) {
    const docEvents = {};
    const choiceClicks = Array(14).fill(0);
    const nodes = APPROVED_ORBIT_PATHS.map((pathText, index) => {
      const path = {getAttribute: (name) => (name === 'd' ? pathText : null)};
      const svg = {style: {}};
      const node = makeEl('BUTTON', {i: String(index)});
      node.classList = makeClassList();
      node.querySelector = (sel) => (sel === 'svg path' ? path : sel === 'svg' ? svg : null);
      node.style = {};
      return {node, svg};
    });
    const wires = {innerHTML: ''};
    const orbit = makeEl('DIV');
    orbit.classList = makeClassList();
    orbit.querySelector = (sel) => (sel === '#wires' ? wires : null);
    orbit.querySelectorAll = (sel) => (sel === '.orbit-node' ? nodes.map((entry) => entry.node) : []);
    orbit.getBoundingClientRect = () => (opts.offscreen
      ? {top: -600, bottom: -300, left: 0, width: 300, height: 300}
      : {top: 100, bottom: 400, left: 0, width: 300, height: 300});
    orbit.matches = () => false;
    nodes.forEach((entry) => { entry.node.parentNode = orbit; });
    const choices = Array.from({length: 14}, (_, index) => {
      const button = makeEl('BUTTON');
      button.attributes.type = 'button';
      button.attributes['aria-pressed'] = index === 0 ? 'true' : 'false';
      button.classList = makeClassList();
      button.click = () => {
        choiceClicks[index] += 1;
        choices.forEach((item, itemIndex) => item.setAttribute('aria-pressed', itemIndex === index ? 'true' : 'false'));
        doc.dispatchEvent({type: 'feature', detail: index});
      };
      return button;
    });
    const pause = makeEl('BUTTON');
    pause.attributes['aria-pressed'] = 'false';
    const reduce = {matches: Boolean(opts.reduced), addEventListener() {}};
    let rafCalls = 0;
    let rafCallback = null;
    let cancels = 0;
    const doc = {
      body: {classList: makeClassList(opts.noWebgl ? ['no-webgl'] : [])},
      hidden: false,
      querySelector(sel) {
        return {'#orbit': orbit, '#pause': pause, '#wires': wires}[sel] ?? null;
      },
      querySelectorAll(sel) {
        if (sel === '.orbit-node') return nodes.map((entry) => entry.node);
        if (sel === '.choices button') return choices;
        return [];
      },
      addEventListener(type, fn) {(docEvents[type] ??= []).push(fn);},
      dispatchEvent(event) {
        for (const fn of docEvents[event.type] ?? []) fn(event);
        return true;
      },
      createElementNS: () => makeEl('PATH'),
    };
    const win = {
      innerHeight: 800,
      performance: {now: () => 1000},
      matchMedia: () => reduce,
      addEventListener() {},
      requestAnimationFrame(fn) {
        rafCalls += 1;
        rafCallback = fn;
        return rafCalls;
      },
      cancelAnimationFrame() { cancels += 1; },
      Event: class { constructor(type) { this.type = type; } },
    };
    const THREE = {WebGLRenderer: class { constructor() { throw new Error('no webgl'); } }};
    return {
      doc, win, THREE, orbit, wires, nodes, choices, choiceClicks, reduce,
      rafCalls: () => rafCalls,
      cancels: () => cancels,
      runFrame: (now) => { if (rafCallback) rafCallback(now); },
    };
  }
  const warn = console.warn;
  console.warn = () => {};
  try {
    {
      const env = createOrbitEnv({reduced: true});
      const controller = createOrbit({THREE: env.THREE, document: env.doc, window: env.win});
      assert(controller, 'createOrbit returns controller');
      assert.equal(env.orbit.classList.contains('is-fallback'), true, 'WebGL failure marks orbit fallback');
      assert.equal(env.rafCalls(), 0, 'Reduced motion uses no animation loop');
      assert(env.wires.innerHTML.includes('<path'), 'Fallback draws static wires');
      assert(env.nodes[0].node.style.transform.includes('translate'), 'Nodes get orbit transforms');
      assert.equal(env.nodes[0].node.dataset.active, 'true', 'Initial active orbit node');
      assert.equal(env.nodes[1].node.dataset.active, 'false', 'Inactive orbit node');
      env.doc.dispatchEvent({type: 'feature', detail: 5});
      assert.equal(env.nodes[5].node.dataset.active, 'true', 'Feature event highlights orbit node');
      assert.equal(env.nodes[0].node.dataset.active, 'false', 'Previous orbit node inactive');
      env.nodes[9].node.dispatchEvent({type: 'click'});
      assert.equal(env.choiceClicks[9], 1, 'Orbit node click triggers matching choice click');
      assert.equal(env.nodes[9].node.dataset.active, 'true', 'Choice click routes back through feature event');
      env.nodes[3].node.dispatchEvent({type: 'pointerenter', pointerType: 'mouse'});
      assert.equal(env.choiceClicks[3], 1, 'Orbit node mouse hover triggers matching choice click');
      assert.equal(env.nodes[3].node.dataset.active, 'true', 'Hover updates active node through feature');
      const beforeTouch = env.choiceClicks[7];
      env.nodes[7].node.dispatchEvent({type: 'pointerenter', pointerType: 'touch'});
      assert.equal(env.choiceClicks[7], beforeTouch, 'Touch hover does not trigger orbit selection');
    }
    {
      const env = createOrbitEnv({offscreen: true});
      createOrbit({THREE: env.THREE, document: env.doc, window: env.win});
      assert.equal(env.rafCalls(), 0, 'Offscreen orbit never requests animation frames');
      assert.equal(env.wires.innerHTML, '', 'Offscreen orbit does not render wires');
      env.doc.dispatchEvent({type: 'feature', detail: 4});
      assert.equal(env.wires.innerHTML, '', 'Offscreen selection does not render');
    }
    {
      const env = createOrbitEnv({});
      const controller = createOrbit({THREE: env.THREE, document: env.doc, window: env.win});
      assert.equal(env.rafCalls(), 1, 'Visible orbit starts animation loop');
      controller.setPaused(true);
      assert(env.cancels() >= 1, 'Pause cancels orbit animation loop');
      assert(env.wires.innerHTML.includes('<path'), 'Pause draws a static orbit frame');
      controller.setPaused(false);
      assert(env.rafCalls() >= 2, 'Resume restarts orbit animation loop');
    }
  } finally {
    console.warn = warn;
  }
  pass('orbita-3d fallback, selection routing, reduced motion, offscreen and pause');
}

// --- stack.js runtime -------------------------------------------------------
async function createStackEnv(opts = {}) {
  const classes = makeClassList();
  if (opts.sequence !== false) classes.add('sequence');
  if (opts.noWebgl) classes.add('no-webgl');
  const docClasses = makeClassList();
  const windowEvents = {};
  const docEvents = {};
  const observers = [];
  const takeovers = [];
  const appended = [];
  const scrollCalls = [];
  const store = {};
  const timers = [];
  let scrollY = 0;
  let lang = opts.lang ?? 'es';
  const reduce = {
    matches: Boolean(opts.reduced),
    listeners: [],
    addEventListener(type, fn) { if (type === 'change') this.listeners.push(fn); },
    removeEventListener() {},
  };
  const pause = makeEl('BUTTON', {});
  pause.attributes['aria-pressed'] = 'false';
  const names = ['Pájaro Maca', 'MIDI', 'Post-Cronos'];
  const cards = names.map((label, index) => {
    const heading = {textContent: label};
    const cover = {src: `proyectos/${index + 1}.png`, currentSrc: `proyectos/${index + 1}.png`};
    const art = {
      getBoundingClientRect: () => ({left: 10, top: 20, width: 300, height: 200}),
      querySelector: (sel) => (sel === 'img' ? cover : null),
      cloneNode: () => ({clone: true}),
      animate: () => ({finished: new Promise(() => {})}),
    };
    const card = makeEl('A');
    card.attributes.href = `proyectos/${label}/index.html`;
    card.inert = false;
    card.querySelector = (sel) => {
      if (sel === '.project-art') return art;
      if (sel === 'h3') return heading;
      if (sel === 'img') return cover;
      return null;
    };
    card.removeAttribute = (key) => {
      if (key === 'style') card.style = {};
      else delete card.attributes[key];
    };
    return card;
  });
  const buttons = [];
  const count = {textContent: ''};
  const controls = {
    querySelector(sel) { return sel === 'output' ? count : null; },
    querySelectorAll(sel) { return sel === 'button' ? buttons : []; },
    insertBefore(button) { buttons.push(button); },
  };
  const grid = {
    querySelectorAll(sel) { return sel === 'a' ? cards : []; },
  };
  const stage = {
    offsetHeight: 664,
    querySelector(sel) { return sel === '.stack-controls' ? controls : null; },
  };
  const track = {
    offsetTop: 400,
    offsetHeight: 1912,
    style: {setProperty(name, value) { this[name] = value; }},
    querySelector(sel) {
      if (sel === '.stack-stage') return stage;
      if (sel === '.project-grid') return grid;
      return null;
    },
  };
  const section = {
    classList: makeClassList(),
    querySelector(sel) { return sel === '.stack-track' ? track : null; },
    closest(sel) { return sel === '.chapter' ? chapter : null; },
  };
  const chapter = {
    getBoundingClientRect: () => ({top: 7000 - scrollY, left: 0, width: 1200, height: 800}),
    closest: (sel) => (sel === '.chapter' ? chapter : null),
  };
  const document = {
    documentElement: {lang, classList: docClasses},
    fonts: {ready: Promise.resolve(), addEventListener() {}},
    body: {
      classList: classes,
      append(node) {
        appended.push(node);
        if (node.className === 'hc-takeover') takeovers.push(node);
      },
    },
    querySelector(sel) {
      if (sel === '#proyectos .projects') return section;
      if (sel === '#pause') return pause;
      return null;
    },
    querySelectorAll(sel) {
      if (sel === '.hc-takeover') return takeovers.filter((node) => !node.removed);
      return [];
    },
    createElement(tag) {
      const node = makeEl(tag.toUpperCase());
      node.children = [];
      node.append = (child) => node.children.push(child);
      if (tag === 'div' || tag === 'img') {
        node.className = '';
        node.animate = () => ({finished: new Promise(() => {})});
        node.remove = () => { node.removed = true; };
      }
      return node;
    },
    addEventListener(type, fn) {(docEvents[type] ??= []).push(fn);},
    removeEventListener() {},
    dispatchEvent(event) {
      fireBag(docEvents, event.type, event);
      return true;
    },
  };
  const win = {
    hcI18n: {t: (es, en) => (lang === 'en' ? en : es)},
    hcScenes: opts.hcScenes ?? null,
    scrollTo(arg) { scrollCalls.push(arg); },
    MutationObserver: class {
      constructor(fn) { this.fn = fn; observers.push({fn, target: null}); }
      observe(target) {
        const entry = observers.find((item) => item.fn === this.fn);
        if (entry) entry.target = target;
      }
      disconnect() {}
    },
    addEventListener: addListener(windowEvents),
    removeEventListener() {},
  };
  const context = {
    window: win,
    document,
    matchMedia: (query) => (/prefers-reduced-motion/.test(query) ? reduce : {matches: false, addEventListener() {}}),
    getComputedStyle(el) {
      if (el === stage) return {top: '136px'};
      if (el && el.querySelector && el.getBoundingClientRect) return {borderRadius: '24px'};
      return {};
    },
    sessionStorage: {setItem: (k, v) => {store[k] = String(v);}, getItem: (k) => store[k] ?? null},
    innerWidth: 1200,
    innerHeight: 800,
    scrollY: 0,
    location: {href: ''},
    addEventListener: win.addEventListener,
    setTimeout: (fn, ms) => {timers.push({fn, ms}); return timers.length;},
    clearTimeout: () => {},
    requestAnimationFrame: (fn) => {fn(); return 1;},
    cancelAnimationFrame: () => {},
  };
  context.window.location = context.location;
  vm.createContext(context);
  vm.runInContext(await readFile(path.join(dist, 'stack.js'), 'utf8'), context);
  return {
    context, win, document, section, track, stage, controls, count, buttons, cards, chapter,
    classes, docClasses, reduce, pause, takeovers, appended, scrollCalls, store, timers, observers,
    names, docEvents, windowEvents,
    get scrollY() { return scrollY; },
    setScroll(value) { scrollY = value; context.scrollY = value; },
    fireWindow(type, event) { fireBag(windowEvents, type, event); },
    fireDocument(type, event) { fireBag(docEvents, type, event); },
    triggerBodyClassMutation() {
      for (const entry of observers) {
        if (entry.target === document.body) entry.fn([]);
      }
    },
    setLanguage(value) {
      lang = value;
      document.documentElement.lang = value;
    },
    setSnapshot(snapshot) {
      win.hcScenes = snapshot ? {snapshot} : null;
    },
  };
}

{
  const stackCss = await readFile(path.join(dist, 'stack.css'), 'utf8');
  assert(/\.stack-controls\{display:none\}/.test(stackCss), 'Stack controls hidden outside stacked mode');
  assert(/\.stacked \.stack-controls\{display:flex/.test(stackCss), 'Stack controls flex in stacked mode');

  const env = await createStackEnv();
  assert.equal(env.section.classList.contains('stacked'), true, 'Sequence mode adds stacked class');
  assert.equal(env.track.style['--steps'], 2, 'Track publishes --steps');
  assert.equal(env.buttons.length, 3, 'Three stack controls created');
  assert.equal(env.buttons[0].attributes['aria-label'], 'Ver Pájaro Maca');
  assert.equal(env.buttons[1].attributes['aria-label'], 'Ver MIDI');
  assert.equal(env.buttons[2].attributes['aria-label'], 'Ver Post-Cronos');
  assert.equal(env.count.textContent, '01 / 03');
  env.buttons.forEach((button, index) => {
    assert.equal(button.attributes['aria-pressed'], index === 0 ? 'true' : 'false');
  });
  env.cards.forEach((card, index) => {
    assert.equal(card.inert, index !== 0, `Initial card ${index} inert`);
    assert(typeof card.style.transform === 'string' && card.style.transform.includes('translate3d'), `Card ${index} transform`);
    assert(card.style.opacity !== undefined, `Card ${index} opacity`);
  });

  // Snapshot stack drives active card, transforms, inert and counter.
  env.setSnapshot({stack: {raw: 1.4, current: 1, index: 1, start: 7264, end: 8512, fraction: 0.7}});
  env.setScroll(8000);
  env.fireWindow('scroll', {type: 'scroll'});
  assert.equal(env.cards[0].inert, true);
  assert.equal(env.cards[1].inert, false, 'Only active card is non-inert');
  assert.equal(env.cards[2].inert, true);
  assert.equal(env.count.textContent, '02 / 03');
  assert.equal(env.buttons[1].attributes['aria-pressed'], 'true');
  assert.equal(env.buttons[0].attributes['aria-pressed'], 'false');
  assert.equal(env.cards[1].style.transform.includes('translate3d'), true);

  // Snapshot raw beyond 1 keeps interpolating the second transition.
  env.setSnapshot({stack: {raw: 1.6, current: 2, index: 1, start: 7264, end: 8512, fraction: 0.8}});
  env.fireWindow('scroll', {type: 'scroll'});
  const midOpacity = Number(env.cards[1].style.opacity);
  assert.ok(midOpacity > 0 && midOpacity < 1, `Second card mid-leaves on second transition, got ${midOpacity}`);
  assert.equal(env.cards[1].style.transform.includes('rotateX(-'), true, 'Second card tilts while leaving');
  assert.equal(env.cards[2].style.transform.includes('-138px'), false, 'Third card advances out of depth while second leaves');

  // Control click uses snapshot.start/end and smooth scroll.
  env.buttons[2].onclick();
  assert.equal(env.scrollCalls.at(-1).top, 8512, 'Control button scrolls to snapshot stack position');
  assert.equal(env.scrollCalls.at(-1).behavior, 'smooth');

  // Snapshot fallback uses geometry when window.hcScenes is absent.
  env.setSnapshot(null);
  env.setScroll(7264);
  env.fireWindow('scroll', {type: 'scroll'});
  assert.equal(env.cards[0].inert, false, 'Fallback selects first card');
  assert.equal(env.count.textContent, '01 / 03');
  env.setScroll(7888);
  env.fireWindow('scroll', {type: 'scroll'});
  assert.equal(env.cards[0].inert, true);
  assert.equal(env.cards[1].inert, false, 'Fallback selects middle card');
  assert.equal(env.cards[2].inert, true);
  assert.equal(env.count.textContent, '02 / 03');

  // Language change updates control labels.
  env.setLanguage('en');
  env.fireDocument('hc-language-change', {type: 'hc-language-change'});
  assert.equal(env.buttons[0].attributes['aria-label'], 'View Pájaro Maca');
  assert.equal(env.buttons[1].attributes['aria-label'], 'View MIDI');
  assert.equal(env.buttons[2].attributes['aria-label'], 'View Post-Cronos');

  // Project card click creates takeover and leaving state; pageshow persisted resets it.
  const click = clickEvent({target: env.cards[0]});
  fireEl(env.cards[0], 'click', click);
  assert.equal(click.defaultPrevented, true, 'Stacked card click starts takeover');
  assert.equal(env.docClasses.contains('hc-leaving'), true, 'Leaving class added');
  assert.equal(env.takeovers.length, 1, 'Takeover overlay appended');
  assert.equal(env.appended.at(-1).className, 'hc-takeover');
  assert(env.store['hc-proyecto-transition'].includes('proyectos/Pájaro Maca/index.html'), 'Transition stored');
  env.fireWindow('pageshow', {type: 'pageshow', persisted: true});
  assert.equal(env.docClasses.contains('hc-leaving'), false, 'pageshow persisted removes leaving class');
  assert.equal(env.document.querySelectorAll('.hc-takeover').length, 0, 'pageshow persisted removes takeover');
  const secondClick = clickEvent({target: env.cards[0]});
  fireEl(env.cards[0], 'click', secondClick);
  assert.equal(secondClick.defaultPrevented, true, 'Takeover works again after pageshow reset');
  assert.equal(env.takeovers.filter((node) => !node.removed).length, 1);
  pass('stack.js sequence mode, snapshot, labels and takeover reset');
}
{
  const env = await createStackEnv({sequence: false});
  assert.equal(env.section.classList.contains('stacked'), false, 'No sequence means not stacked');
  assert.equal(env.cards.every((card) => card.inert === false), true, 'No sequence leaves all cards non-inert');
  assert.equal(env.cards.every((card) => card.style.transform === undefined), true, 'No sequence leaves no transforms');
  assert.equal(env.count.textContent, '', 'Controls output inactive outside stacked mode');
  env.classes.add('sequence');
  env.triggerBodyClassMutation();
  assert.equal(env.section.classList.contains('stacked'), true, 'Body class change re-syncs stacked mode');
  assert.equal(env.cards[0].inert, false);
  assert.equal(env.cards[1].inert, true);
  assert.equal(env.cards[0].style.transform.includes('translate3d'), true);
  assert.equal(env.count.textContent, '01 / 03');
  env.classes.remove('sequence');
  env.triggerBodyClassMutation();
  assert.equal(env.section.classList.contains('stacked'), false, 'Removing sequence re-syncs out of stacked mode');
  assert.equal(env.cards.every((card) => card.inert === false), true);
  assert.equal(env.cards.every((card) => card.style.transform === undefined), true);
}
{
  const env = await createStackEnv({sequence: true, noWebgl: true});
  assert.equal(env.section.classList.contains('stacked'), false, 'no-webgl disables stacked mode');
  assert.equal(env.cards.every((card) => card.inert === false), true, 'no-webgl leaves all cards non-inert');
  assert.equal(env.cards.every((card) => card.style.transform === undefined), true, 'no-webgl leaves no transforms');
}
{
  const env = await createStackEnv({sequence: true, reduced: true});
  assert.equal(env.section.classList.contains('stacked'), false, 'Reduced motion disables stacked mode');
  assert.equal(env.cards.every((card) => card.inert === false), true);
  assert.equal(env.cards.every((card) => card.style.transform === undefined), true);
  pass('stack.js no-sequence, no-webgl and reduced-motion modes');
}

console.log(`PASS: seven-scene landing checks — ${summary.length} groups`);
for (const line of summary) console.log(`  ✓ ${line}`);
