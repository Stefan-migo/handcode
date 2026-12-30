import * as THREE from './three.module.js';

const {
  WebGLRenderer, Scene, PerspectiveCamera, Group, HemisphereLight, DirectionalLight,
  Mesh, MeshStandardMaterial, Shape, ExtrudeGeometry, CanvasTexture, SRGBColorSpace,
  MeshBasicMaterial, PlaneGeometry, CurvePath, Vector3, LineCurve3, TubeGeometry,
  CylinderGeometry, SphereGeometry, BufferGeometry, Float32BufferAttribute, Points,
  PointsMaterial, MathUtils, DoubleSide,
} = THREE;

const serviceKeys = ['web', 'software', 'ia'];

const COPY = {
  es: {
    labels: ['Desarrollo web', 'Software a medida', 'Inteligencia artificial'],
    captions: [
      ['Arquitectura web', 'Una sola acción', 'Navegación', 'Edición de contenido', 'Interacción', 'Publicación'],
      ['Sistema modular', 'Asignación', 'Roles y permisos', 'Sincronización', 'Primera versión'],
      ['Procesamiento de datos', 'Consulta', 'Planificación', 'Clasificación', 'Validación'],
    ],
    titles: [
      ['Una web que|crece contigo.', 'Una página,|una acción.', 'Cada servicio|en su lugar.', 'Tu equipo|publica.', 'A tu|medida.', 'Todo listo|para publicar.'],
      ['Del proceso|al software.', 'Cada pedido|tiene dueño.', 'Una app,|varios roles.', 'Tus sistemas,|conectados.', '¿Dónde se traba|tu proceso?'],
      ['Una tarea menos|en tu rutina.', 'Respuestas|con contexto.', 'Un agente|prepara.', 'De documento|a tarea.', 'Primero,|una prueba.'],
    ],
    pages: [
      [
        ['Una web que puedas hacer crecer.', 'Desde una landing hasta un sitio que tu equipo pueda actualizar. Elige según lo que quieran hacer tus visitantes y la frecuencia con que cambie tu contenido.'],
        ['Landing page', 'Una página para explicar una propuesta, mostrar ejemplos y orientar a quien quiere consultar. Incluye una acción principal y un formulario de contacto.'],
        ['Web profesional', 'Páginas propias para servicios, proyectos y contacto. Organizamos el contenido y preparamos la navegación y el SEO inicial de cada página.'],
        ['Web autoadministrable', 'Tu equipo publica novedades, obras o productos sin depender de quien programa. Armamos el panel con Sanity, una plantilla de WordPress o el gestor que ya uses, sobre el stack que convenga: Next.js, Astro, React o Vite. Acordamos qué se puede modificar y enseñamos a usar el panel.'],
        ['Desarrollo personalizado', 'Diseñamos interacciones propias, animaciones 3D o recorridos por scroll. Podemos integrar reservas, pagos, cotizadores o áreas privadas.'],
        ['¿Qué incluye el desarrollo?', 'Incluimos diseño adaptable, pruebas en celular, SEO técnico inicial y publicación. El presupuesto separa desarrollo, dominio, alojamiento y mantención.'],
      ],
      [
        ['Del proceso a la primera versión.', 'Trabajamos con las personas que hacen la tarea. Seguimos un caso real, identificamos dónde se pierde tiempo y definimos una primera entrega que el equipo pueda probar.'],
        ['Herramientas internas', 'Un sistema de pedidos puede registrar cada solicitud, asignarla a una persona y avisar si lleva demasiado tiempo pendiente.'],
        ['Aplicaciones y plataformas', 'Definimos qué puede hacer cada usuario. Por ejemplo, un cliente reserva una hora, el equipo confirma y administración consulta la disponibilidad.'],
        ['Integración de sistemas', 'Conectamos las herramientas que ya utilizas. Una venta puede actualizar inventario, generar un comprobante y quedar registrada en el informe mensual.'],
        ['Para preparar una propuesta', 'Cuéntanos quién usa el sistema, qué hace hoy y dónde se traba. Acordamos una primera versión, sus pruebas, las etapas y el presupuesto.'],
      ],
      [
        ['De una tarea repetida a un flujo asistido.', 'Elegimos una tarea concreta y reunimos ejemplos reales. Antes de conectar una automatización, acordamos qué datos puede consultar y cuándo debe intervenir una persona.'],
        ['Asistentes inteligentes', 'Un asistente consulta tu catálogo y tus condiciones de servicio para responder preguntas frecuentes. Si falta información, deriva la consulta a una persona.'],
        ['Agentes de IA', 'Un agente puede consultar disponibilidad, preparar una propuesta y dejarla lista para que tu equipo la revise antes de enviarla.'],
        ['Automatización de procesos', 'Clasifica solicitudes, extrae datos de documentos y crea tareas en tus sistemas. Definimos qué casos requieren confirmación.'],
        ['Primero, una prueba acotada', 'Probamos con ejemplos habituales y casos difíciles. Revisamos calidad de las respuestas, tiempo ahorrado y costo por uso antes de ampliar el alcance.'],
      ],
    ],
    cta: { end: 'Volver al inicio　↺', next: 'Siguiente escena　↓', start: 'Explorar servicio　↓' },
    pauseLabels: { pause: 'Pausar movimiento', resume: 'Reanudar movimiento' },
    views: {
      cards: ['HandCode', 'Landing', 'Servicios', 'Editor', 'A medida', 'Publicar'],
      ai: 'IA',
      demos: [
        ['flujo', 'iniciar', 'solicitud', 'Tu aplicación', 'En desarrollo', 'Versión 01'],
        ['pedidos', 'asignar', 'equipo', 'Pedido #024', 'Asignado', 'Ana López'],
        ['reservas', 'confirmar', 'horario', 'Reserva', 'Confirmada', '16:30 h'],
        ['ventas', 'actualizar', 'inventario', 'Inventario', 'Sincronizado', '128 uds.'],
        ['pruebas', 'validar', 'entrega', 'Versión 01', 'Lista para probar', '5 de 5'],
      ],
    },
  },
  en: {
    labels: ['Web development', 'Custom software', 'Artificial intelligence'],
    captions: [
      ['Web architecture', 'A single action', 'Navigation', 'Content editing', 'Interaction', 'Publishing'],
      ['Modular system', 'Assignment', 'Roles and permissions', 'Synchronisation', 'First release'],
      ['Data processing', 'Query', 'Planning', 'Classification', 'Validation'],
    ],
    titles: [
      ['A website that|grows with you.', 'One page,|one action.', 'Each service|in its place.', 'Your team|publishes.', 'Made to|measure.', 'Ready to|go live.'],
      ['From workflow|to software.', 'Every request|has an owner.', 'One app,|many roles.', 'Your systems,|connected.', 'Where does|it get stuck?'],
      ['One less task|in your routine.', 'Answers|with context.', 'An agent|prepares it.', 'From document|to task.', 'First,|a small trial.'],
    ],
    pages: [
      [
        ['A website that can grow with you.', 'From a landing page to a site your team can update. Choose based on what your visitors need to do and how often your content changes.'],
        ['Landing page', 'One page to explain an offer, show examples and guide anyone who wants to get in touch. It includes one main action and a contact form.'],
        ['Professional website', 'Dedicated pages for services, projects and contact. We organize the content and set up navigation and initial SEO for each page.'],
        ['Editable website', 'Your team publishes news, works or products without relying on whoever codes. We build the panel with Sanity, a WordPress template or the manager you already use, on the stack that fits best: Next.js, Astro, React or Vite. We agree on what can be changed and show your team how to use the panel.'],
        ['Custom development', 'We design custom interactions, 3D animation and scroll experiences. We can add booking, payments, quote calculators or private areas.'],
        ['What does the development include?', 'It includes responsive design, mobile testing, initial technical SEO and launch. The quote separates development, domain, hosting and maintenance.'],
      ],
      [
        ['From workflow to first release.', 'We work with the people doing the task. We follow a real case, identify where time is lost and define a first release the team can test.'],
        ['Internal tools', 'An order system can log each request, assign it to a person and flag when it has been pending too long.'],
        ['Apps and platforms', 'We define what each user can do. For example, a client books a slot, the team confirms it and admin checks availability.'],
        ['System integration', 'We connect the tools you already use. A sale can update inventory, generate a receipt and appear in the monthly report.'],
        ['Preparing a proposal', 'Tell us who uses the system, what they do today and where it gets stuck. We agree on a first release, its tests, the milestones and the budget.'],
      ],
      [
        ['From repetitive tasks to an assisted workflow.', 'We pick a concrete task and collect real examples. Before connecting an automation, we agree on what data it can read and when a person must step in.'],
        ['AI assistants', 'An assistant reads your catalog and terms to answer common questions. When information is missing, it hands the query to a person.'],
        ['AI agents', 'An agent can check availability, prepare a proposal and leave it ready for your team to review before sending.'],
        ['Process automation', 'It classifies requests, extracts data from documents and creates tasks in your tools. We define which cases need confirmation.'],
        ['Start with a small trial', 'We test typical and hard cases. We review response quality, time saved and cost per use before expanding the scope.'],
      ],
    ],
    cta: { end: 'Back to start　↺', next: 'Next scene　↓', start: 'Explore service　↓' },
    pauseLabels: { pause: 'Pause motion', resume: 'Resume motion' },
    views: {
      cards: ['HandCode', 'Landing', 'Services', 'Editor', 'Custom', 'Publish'],
      ai: 'AI',
      demos: [
        ['flow', 'start', 'request', 'Your application', 'In development', 'Version 01'],
        ['orders', 'assign', 'team', 'Order #024', 'Assigned', 'Ana López'],
        ['bookings', 'confirm', 'slot', 'Booking', 'Confirmed', '16:30 h'],
        ['sales', 'update', 'inventory', 'Inventory', 'Synced', '128 units'],
        ['tests', 'validate', 'release', 'Version 01', 'Ready to test', '5 of 5'],
      ],
    },
  },
};

const $ = (s) => document.querySelector(s);
const currentLang = () => (String(document.documentElement.lang || 'es').slice(0, 2) === 'en' ? 'en' : 'es');
let D = COPY[currentLang()];

const canvas = $('canvas');
const r = new WebGLRenderer({ canvas, alpha: true, antialias: true });
const world = new Scene();
const cam = new PerspectiveCamera(33, 1, 0.1, 100);
cam.position.z = 10;
r.setPixelRatio(Math.min(devicePixelRatio, 1.7));
function resize() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  r.setSize(w, h, false);
  cam.aspect = w / h;
  cam.position.z = 10 / Math.min(1, w / h);
  cam.updateProjectionMatrix();
}
resize();
window.addEventListener('resize', resize);
world.add(new HemisphereLight(0xf3fff5, 0x527662, 1.65));
for (const [x, y, z, c, i] of [[-4, 6, 4, 0xffffff, 2.3], [4, 1, -3, 0x77ffbc, 4], [3, -4, 2, 0x9affda, 1]]) {
  const l = new DirectionalLight(c, i);
  l.position.set(x, y, z);
  world.add(l);
}
const groups = serviceKeys.map(() => new Group());
world.add(...groups);

function mesh(parent, g, c, x = 0, y = 0, z = 0, a = 1) {
  const m = new Mesh(g, new MeshStandardMaterial({ color: c, roughness: 0.24, metalness: 0.27, transparent: a < 1, opacity: a, side: DoubleSide }));
  parent.add(m);
  m.position.set(x, y, z);
  return m;
}
function slab(w, h, d, b = 0.07) {
  const s = new Shape();
  const x = w / 2 - b;
  const y = h / 2 - b;
  s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
  return new ExtrudeGeometry(s, { depth: d, bevelSegments: 6, bevelSize: b, bevelThickness: b }).center();
}
const mint = 0x84ffbb;
const ivory = 0xf3ffe7;
const green = 0x158358;

const repaints = [];
function printFace(parent, w, h, z, draw) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = Math.round(1024 * h / w);
  const ctx = c.getContext('2d');
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  const surface = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: tex, transparent: true }));
  surface.position.z = z;
  parent.add(surface);
  const paint = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.save();
    draw(ctx, c.height);
    ctx.restore();
    tex.needsUpdate = true;
  };
  repaints.push(paint);
  paint();
}
function repaintFaces() {
  for (const paint of repaints) paint();
}

// Web: six textured plates stacked like a deck.
const plates = [];
for (let j = 0; j < 6; j++) {
  const card = new Group();
  groups[0].add(card);
  plates.push(card);
  const light = j % 2;
  const ink = light ? '#113e31' : '#c5ffda';
  const accent = light ? '#28785d' : '#79efab';
  mesh(card, slab(3.64, 2.48, 0.025, 0.084), light ? 0xaaf5c5 : 0x134739);
  printFace(card, 3.6, 2.44, 0.102, (c, H) => {
    function rect(x, y, w, h, b = 7, color = ink) {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(x, y, w, h, b);
      c.fill();
    }
    for (let k = 0; k < 3; k++) rect(40 + 36 * k, 42, 18, 18, 9);
    c.font = 'bold 28px Consolas';
    c.fillText('HANDCODE    /    0' + (j + 1), 678, 63);
    rect(38, 99, 948, 3);
    c.font = '600 57px Segoe UI';
    c.fillText(D.views.cards[j], 38, 265);
    for (let k = 0; k < 3; k++) rect(42, 329 + k * 39, [362, 310, 231][k], 13);
    rect(42, 504, 215, 78, 39, accent);
    c.fillStyle = light ? 'white' : '#123e31';
    c.font = '50px Segoe UI';
    c.fillText('⟶', 115, 557);
    c.translate(740, 394);
    c.strokeStyle = ink;
    c.lineWidth = 5;
    for (let k = 0; k < 26; k++) {
      c.save();
      c.rotate(k * Math.PI / 26);
      c.beginPath();
      if (j === 0) c.ellipse(0, 0, 197, 83, 0, 0, 7);
      if (j === 1) c.roundRect(-150, -150, 300, 300, 26);
      if (j === 2) c.arc(103, 0, 99, 0, 7);
      if (j === 3) c.roundRect(-185, -60, 370, 120, 58);
      if (j === 4) c.ellipse(60, 0, 145, 54, 0, 0, 7);
      if (j === 5) c.arc(0, 0, 52 + k * 6, 0, Math.PI * 1.6);
      c.stroke();
      c.restore();
    }
  });
}

// Software: a laptop with a code editor on the lid and a floating status panel.
const laptop = groups[1];
const lid = new Group();
const base = new Group();
const screens = [];
laptop.add(lid, base);
lid.position.set(-0.24, 0.41, -0.77);
base.position.set(-0.24, -0.87, 0.39);
base.rotation.x = -Math.PI / 2;
mesh(base, slab(4.14, 2.38, 0.052, 0.06), 0x75af97);
mesh(base, slab(3.85, 1.32, 0.01, 0.026), 0x102820, 0, 0.39, 0.09);
const keyShape = slab(0.248, 0.208, 0.018, 0.023);
for (let row = 0; row < 5; row++) {
  for (let col = 0; col < 13; col++) {
    if (row === 0 && col > 3 && col < 9) continue;
    mesh(base, row === 0 && col === 3 ? slab(1.69, 0.208, 0.018, 0.023) : keyShape, col === 12 && row === 2 ? mint : 0x245042, (col - 6) * 0.291 + (row === 0 && col === 3 ? 0.727 : 0), row * 0.254 - 0.12, 0.132);
  }
}
mesh(base, slab(1.33, 0.64, 0.006, 0.02), 0x538971, 0, -0.68, 0.088);
mesh(lid, slab(4.11, 2.6, 0.035, 0.084), 0x89beaa);
mesh(lid, slab(4.08, 2.56, 0.026, 0.064), 0x09251e, 0, 0, 0.055);
for (let k = 0; k < 5; k++) {
  const editor = new Group();
  const panel = new Group();
  lid.add(editor);
  laptop.add(panel);
  screens.push([editor, panel]);
  printFace(editor, 3.93, 2.39, 0.14, (c, H) => {
    const [file, fn, arg] = D.views.demos[k];
    c.fillStyle = '#071b17';
    c.fillRect(0, 0, 1024, H);
    c.fillStyle = '#19352e';
    c.fillRect(0, 0, 1024, 80);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#ffab83', '#ffe3a0', '#8ff5bb'][i];
      c.beginPath();
      c.arc(42 + i * 35, 40, 10, 0, 7);
      c.fill();
    }
    c.font = '32px Consolas';
    c.fillStyle = '#c5f9da';
    c.fillText('src / ' + file + '.ts', 195, 51);
    const lines = ['async function ' + fn + '(', '  ' + arg + ': Datos', ') {', '  const res = await', '    api.guardar(' + arg + ')', '  return res', '}'];
    lines.forEach((line, i) => {
      c.font = '33px Consolas';
      c.fillStyle = '#65907f';
      c.fillText(i + 1, 33, 145 + i * 57);
      c.fillStyle = ['#85ffc0', '#ffdda9', '#edf9f2', '#92dfff', '#fff2d1', '#92dfff', '#edf9f2'][i];
      c.fillText(line, 97, 145 + i * 57);
    });
    c.fillStyle = '#85ffc0';
    c.fillText('>_  npm run dev', 40, H - 33);
  });
  mesh(panel, slab(1.84, 1.63, 0.04, 0.085), 0xb6ffd1);
  printFace(panel, 1.79, 1.57, 0.11, (c) => {
    const [, , , title, status, value] = D.views.demos[k];
    c.fillStyle = '#124637';
    c.font = 'bold 74px Segoe UI';
    c.fillText(title, 63, 125);
    c.fillRect(63, 192, 890, 5);
    c.font = '600 152px Segoe UI';
    c.fillText(value, 55, 435, 910);
    c.fillStyle = '#166344';
    c.beginPath();
    c.roundRect(52, 577, 912, 232, 116);
    c.fill();
    c.fillStyle = '#d9ffe8';
    c.font = '600 76px Segoe UI';
    c.fillText('✓  ' + status, 122, 718, 790);
  });
}

// IA: a chip with pins, traces and moving signals.
const chip = groups[2];
const signals = [];
const pins = slab(0.064, 0.32, 0.025, 0.012);
mesh(chip, slab(3.59, 3.59, 0.08, 0.075), 0x145842, 0, 0, -0.26);
mesh(chip, slab(3.6, 3.6, 0.05, 0.07), 0x082c26, 0, 0, -0.12);
mesh(chip, slab(2.06, 2.06, 0.23, 0.085), 0x071d19, 0, 0, 0.16);
mesh(chip, slab(1.98, 1.98, 0.04, 0.063), mint, 0, 0, 0.39);
mesh(chip, slab(1.94, 1.94, 0.05, 0.06), 0x12332b, 0, 0, 0.47);
const core = new Group();
chip.add(core);
mesh(core, slab(1.63, 1.63, 0.055, 0.072), 0x23845f, 0, 0, 0.65);
printFace(core, 1.6, 1.6, 0.755, (c) => {
  c.textAlign = 'center';
  c.fillStyle = '#ddffe8';
  c.shadowBlur = 40;
  c.shadowColor = '#4eff91';
  c.font = 'bold 520px Segoe UI';
  c.fillText(D.views.ai, 512, 646);
  c.font = '44px Consolas';
  c.fillText('H A N D C O D E', 512, 791);
  c.lineWidth = 4;
  c.strokeStyle = '#adffd6';
  c.beginPath();
  c.roundRect(15, 15, 994, 994, 56);
  c.stroke();
});
for (let j = 0; j < 4; j++) {
  const face = new Group();
  chip.add(face);
  face.rotation.z = j * Math.PI / 2;
  for (let k = -6; k <= 6; k++) {
    const x = k * 0.149;
    const y = 1.74 - 0.035 * (Math.abs(k) % 3);
    mesh(face, pins, 0xfad899, x, 1.18, 0.09);
    const path = new CurvePath();
    const points = [[x, 1.28], [x, 1.36], [x * 1.21, 1.52], [x * 1.21, y]].map(([a, b]) => new Vector3(a, b, 0.014));
    for (let q = 1; q < 4; q++) path.add(new LineCurve3(points[q - 1], points[q]));
    mesh(face, new TubeGeometry(path, 12, 0.012, 6, false), 0x54c687);
    const pin = mesh(face, new CylinderGeometry(0.032, 0.032, 0.023, 12), mint, x * 1.21, y, 0.015);
    pin.rotation.x = Math.PI / 2;
    if (k % 2 === 0) {
      const dot = mesh(face, new SphereGeometry(0.036, 10, 8), ivory);
      dot.material.emissive.setHex(0x8affba);
      signals.push([dot, path, j, k]);
    }
  }
  for (let k = 0; k < 4; k++) mesh(face, slab(0.09, 0.18, 0.04, 0.02), k % 2 ? green : ivory, 1.53, 1.11 + k * 0.165, 0.045);
}

// Floating dust shared by the three services.
const pts = [];
for (let j = 0; j < 1200; j++) {
  const a = j * 2.4;
  const b = Math.acos(1 - 2 * j / 1200);
  const s = 2.22 + 0.31 * Math.sin(7 * a);
  pts.push(s * Math.sin(b) * Math.cos(a), s * Math.cos(b), s * Math.sin(b) * Math.sin(a));
}
const bg = new BufferGeometry();
bg.setAttribute('position', new Float32BufferAttribute(pts, 3));
const dust = new Points(bg, new PointsMaterial({ color: mint, size: 0.012, transparent: true, opacity: 0.55 }));
world.add(dust);

let service = 0;
let index = -1;
let phase = 0;
let t = 0;
let px = 0;
let py = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused = still;
let last = 0;

const nav = [...document.querySelectorAll('nav button')];
const pad = (n) => String(n).padStart(2, '0');
const go = (i) => {
  const rows = D.pages[service].length;
  const target = Math.max(0, Math.min(rows - 1, i));
  window.scrollTo({ top: target * innerHeight, behavior: still ? 'instant' : 'smooth' });
};

function show(i) {
  if (i === index) return;
  index = i;
  const rows = D.pages[service];
  const end = i === rows.length - 1;
  const [name, copy] = rows[i];
  $('small').textContent = i ? name : D.labels[service];
  $('h1').innerHTML = D.titles[service][i].replace('|', '<br><em>') + '</em>';
  $('p').textContent = copy;
  $('.cta').innerHTML = end ? D.cta.end : i ? D.cta.next : D.cta.start;
  $('.cta').onclick = () => go(end ? 0 : i + 1);
  $('#num').textContent = pad(i + 1) + ' / ' + pad(rows.length);
  $('figcaption').textContent = pad(i + 1) + '　/　' + D.captions[service][i];
  $('#prev').disabled = !i;
  $('#next').disabled = end;
  Array.from($('#rail').children).forEach((el, k) => el.classList.toggle('on', k === i));
}

function select(s) {
  service = s;
  index = -1;
  phase = 0;
  nav.forEach((b, j) => {
    b.classList.toggle('on', j === s);
    b.setAttribute('aria-pressed', String(j === s));
  });
  groups.forEach((g, j) => { g.visible = s === j; });
  $('#steps').innerHTML = '<section></section>'.repeat(D.pages[s].length);
  $('#rail').replaceChildren(...D.pages[s].map(([n], k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = n;
    b.onclick = () => go(k);
    return b;
  }));
  window.scrollTo({ top: 0, behavior: 'instant' });
  show(0);
  if (!still) for (const el of [$('figure'), $('article')]) el.animate([{ opacity: 0, transform: 'translateY(10px)', composite: 'add' }, { opacity: 1, transform: 'translateY(0)', composite: 'add' }], { duration: 600 });
  try { history.replaceState(null, '', '?servicio=' + serviceKeys[s]); } catch (e) {}
}

nav.forEach((b, j) => { b.onclick = () => select(j); });
$('#prev').onclick = () => go(index - 1);
$('#next').onclick = () => go(index + 1);

function updatePauseLabel() {
  const b = $('#pause');
  b.textContent = paused ? '▷' : 'Ⅱ';
  b.setAttribute('aria-label', paused ? D.pauseLabels.resume : D.pauseLabels.pause);
}
function toggle() {
  paused = !paused;
  updatePauseLabel();
}
$('#pause').onclick = toggle;
if (paused) {
  paused = false;
  updatePauseLabel();
}
window.addEventListener('keydown', (e) => {
  if (['ArrowRight', 'ArrowLeft'].includes(e.key)) go(index + (e.key === 'ArrowRight' ? 1 : -1));
});
window.addEventListener('pointermove', (e) => {
  if (!paused) {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
  }
});
history.scrollRestoration = 'manual';

document.addEventListener('hc-language-change', () => {
  D = COPY[currentLang()];
  repaintFaces();
  const cur = index;
  Array.from($('#rail').children).forEach((b, k) => {
    const row = D.pages[service][k];
    if (row) b.title = row[0];
  });
  index = -1;
  show(cur >= 0 ? cur : 0);
  updatePauseLabel();
});

const requested = new URLSearchParams(location.search).get('servicio');
select(Math.max(0, serviceKeys.indexOf(requested)));

window.hcRecorrido = {
  state: () => ({
    service,
    serviceKey: serviceKeys[service],
    index,
    phase,
    paused,
    still,
    lang: currentLang(),
    steps: document.querySelectorAll('#steps section').length,
    webgl: !!r,
  }),
  select,
  go,
};

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!paused) t += dt;
  const rows = D.pages[service];
  const target = Math.max(0, Math.min(rows.length - 1, scrollY / innerHeight));
  phase = still ? Math.round(target) : phase + (target - phase) * (1 - Math.exp(-dt * (service === 0 ? 5 : 9)));
  const i = Math.round(phase);
  const d = phase - i;
  const f = Math.abs(d) * 2;
  const u = Math.sin(t * 0.55);
  show(i);
  Array.from($('article').children).forEach((el, j) => {
    const v = Math.min(1, Math.max(0, (f - 0.04) * (1.22 + (d < 0 ? j : 3 - j) * 0.16)));
    el.style.opacity = 1 - v;
    el.style.transform = 'translateY(' + (-d * 44) + 'px)';
  });
  canvas.style.opacity = 1 - 0.64 * f * f;
  $('figcaption').style.opacity = 1 - f;
  const g = groups[service];
  g.position.y = u * 0.065;
  g.scale.setScalar(1 - 0.12 * f);
  dust.rotation.y = t * 0.045 + phase * 0.35;
  if (service === 0) {
    canvas.style.opacity = 1 - 0.09 * f;
    const step = Math.floor(phase);
    const v = phase - step;
    const s = v * v * (3 - 2 * v);
    const lift = Math.sin(Math.PI * s);
    g.rotation.set(-0.22 + py * 0.15, -0.36 + px * 0.22 + u * 0.05, 0.07);
    g.scale.setScalar(0.96 - 0.24 * lift);
    plates.forEach((card, j) => {
      const rank = (j - step + 6) % 6;
      const front = rank === 0;
      const depth = front ? 5 * MathUtils.smoothstep(s, 0.32, 0.68) : rank - s;
      card.position.set((depth - 2.5) * 0.105 + (front ? 1.35 * lift : 0), (depth - 2.5) * 0.125 + (front ? 2.45 * lift : 0) - lift * 0.69, (2.5 - depth) * 0.265);
      card.rotation.set(front ? -0.32 * lift : 0, front ? 0.18 * lift : 0, 0.022 * depth - (front ? 0.37 * lift : 0));
    });
  } else if (service === 1) {
    g.rotation.set(0.29 + py * 0.14, -0.29 + px * 0.18 + 0.12 * Math.sin(phase * 2) + u * 0.045, 0.035);
    g.scale.setScalar(0.91 - 0.05 * f);
    lid.rotation.x = -0.12 - 0.19 * f;
    screens.forEach(([editor, panel], k) => {
      editor.visible = panel.visible = k === i;
      panel.position.set(1.64 + 0.16 * f, 0.36 + 0.09 * u - d * 0.8, 0.92 - 0.45 * f);
      panel.rotation.set(-0.23, 0.19 + 0.35 * d, -0.06);
      panel.scale.setScalar(0.94 - 0.25 * f);
    });
  } else {
    g.rotation.set(-0.53 + py * 0.22 + 0.14 * Math.sin(phase * 1.7), -0.26 + px * 0.32 + u * 0.08, 0.44 + 0.2 * Math.sin(phase * 1.6));
    g.scale.setScalar(0.89 - 0.06 * f);
    core.position.z = 0.048 * u + 0.34 * f + 0.065 * phase;
    for (const [dot, path, j, k] of signals) {
      const progress = (t * 0.9 + phase * 0.8 + j * 0.23 + (k + 6) * 0.167) % 1;
      dot.position.copy(path.getPoint(j === 0 || j === 3 ? progress : 1 - progress));
      dot.position.z = 0.046;
      dot.scale.setScalar(0.7 + 0.65 * Math.sin(progress * Math.PI));
    }
  }
  r.render(world, cam);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
