import * as THREE from './three.module.js';
import {SVGLoader} from './SVGLoader.js';
import svg from './assets/handcode-symbol-color-dark.svg';

const canvas = typeof document !== 'undefined' ? document.getElementById('escena-3d') : null;
const body = typeof document !== 'undefined' ? document.body : null;
const reduceQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false, addEventListener() {} };

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const service = (body && body.dataset && body.dataset.servicio) || 'software';

const SERVICE_OBJECTS = {
  software: ['mark', 'window', 'apps', 'network', 'mark-orbit'],
  web: ['mark', 'landing', 'triptych', 'editor', 'devices', 'gallery', 'mark-orbit'],
  ia: ['mark', 'assistant', 'agents', 'flow', 'mark-orbit'],
};

let ready = false;
let webgl = false;
let currentChapter = 0;
let kinds = [];
let renderer = null;
let scene = null;
let camera = null;
let markGeometry = null;
let objects = [];
let weights = [];
let targets = [];
let time = 0;
let last = 0;
let rafId = null;
let staticPending = null;
let reduced = !!(reduceQuery && reduceQuery.matches);
const pointer = {x: 0, y: 0};
const pointerTarget = {x: 0, y: 0};

const escenasState = () => (typeof window !== 'undefined'
  && window.hcServicioEscenas
  && typeof window.hcServicioEscenas.state === 'function')
  ? window.hcServicioEscenas.state()
  : null;

function chapterNow() {
  const total = Math.max(1, objects.length);
  const s = escenasState();
  if (s && Number.isFinite(s.chapter)) return clamp(Math.round(s.chapter), 0, total - 1);
  const fromBody = Number(body && body.dataset ? body.dataset.ch : NaN);
  if (Number.isFinite(fromBody)) return clamp(Math.round(fromBody), 0, total - 1);
  return clamp(currentChapter, 0, total - 1);
}

window.hcServicio3d = {
  state: () => ({
    ready,
    chapter: currentChapter,
    kinds: kinds.slice(),
    weights: weights.map((v) => Math.round(v * 100) / 100),
    targets: targets.slice(),
    webgl,
    service,
  }),
};

function makeMats() {
  const mint = new THREE.MeshPhysicalMaterial({
    color: 0xa6dab5,
    metalness: 0.88,
    roughness: 0.19,
    clearcoat: 1,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.1,
    emissive: 0x193f32,
    emissiveIntensity: 0.18,
    transparent: true,
  });
  const ivory = new THREE.MeshPhysicalMaterial({
    color: 0xf0ede2,
    metalness: 0.32,
    roughness: 0.22,
    clearcoat: 0.8,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1,
    transparent: true,
  });
  const dark = new THREE.MeshPhysicalMaterial({
    color: 0x16241d,
    metalness: 0.5,
    roughness: 0.35,
    envMapIntensity: 0.9,
    transparent: true,
  });
  dark.userData.baseOpacity = 0.92;
  return {mint, ivory, dark, list: [mint, ivory, dark]};
}

function box(mat, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  return mesh;
}

function sphere(mat, r, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat);
  mesh.position.set(x, y, z);
  return mesh;
}

function octa(mat, r, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), mat);
  mesh.position.set(x, y, z);
  return mesh;
}

function rod(mat, a, b, radius = 0.03) {
  const start = new THREE.Vector3(a[0], a[1], a[2]);
  const end = new THREE.Vector3(b[0], b[1], b[2]);
  const dir = new THREE.Vector3().subVectors(end, start);
  const length = dir.length() || 0.001;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 12), mat);
  mesh.position.copy(start).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function ring(mat, radius, tube, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 14, 80), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  return mesh;
}

function buildMark(orbit) {
  const m = makeMats();
  const group = new THREE.Group();
  const mark = new THREE.Mesh(markGeometry, m.mint);
  mark.scale.setScalar(1.05);
  group.add(mark);
  if (orbit) {
    group.add(ring(m.ivory, 1.18, 0.028, 0, 0, 0, 1.15, 0.35, 0));
    group.add(ring(m.mint, 1.4, 0.016, 0, 0, 0, -0.9, 0, 0.55));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      group.add(sphere(m.ivory, 0.085, Math.cos(a) * 1.18, Math.sin(a * 0.9) * 0.7, Math.sin(a) * 1.18));
    }
  }
  return {group, mats: m.list, spinRate: orbit ? 0.16 : 0.22, bobAmp: 0.09, bobSpeed: 0.7};
}

function buildWindow() {
  const m = makeMats();
  const g = new THREE.Group();
  g.add(box(m.ivory, 1.9, 1.26, 0.14));
  g.add(box(m.dark, 1.68, 1.04, 0.17, 0, 0, 0.02));
  g.add(box(m.mint, 1.68, 0.12, 0.19, 0, 0.46, 0.03));
  g.add(box(m.mint, 0.74, 0.34, 0.2, -0.4, 0.16, 0.04));
  g.add(box(m.ivory, 0.74, 0.34, 0.2, 0.42, 0.16, 0.04));
  g.add(box(m.ivory, 0.74, 0.34, 0.2, -0.4, -0.26, 0.04));
  g.add(box(m.mint, 0.74, 0.34, 0.2, 0.42, -0.26, 0.04));
  return {group: g, mats: m.list, baseRotY: -0.28, bobAmp: 0.07, bobSpeed: 0.82};
}

function buildApps() {
  const m = makeMats();
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const z = -0.18 + i * 0.18;
    const x = (i - 1) * 0.18;
    const y = (1 - i) * 0.08;
    g.add(box(i === 1 ? m.mint : m.ivory, 1.45, 0.95, 0.075, x, y, z, 0, -0.32 + i * 0.05, 0));
  }
  g.add(box(m.dark, 0.72, 0.5, 0.05, 0.32, 0.02, 0.3, 0, -0.28, 0));
  g.add(box(m.mint, 0.34, 0.09, 0.06, 0.32, 0.18, 0.33, 0, -0.28, 0));
  g.add(box(m.ivory, 0.34, 0.09, 0.06, 0.32, 0.04, 0.33, 0, -0.28, 0));
  g.add(box(m.mint, 0.32, 0.62, 0.07, -0.62, -0.08, 0.36, 0, -0.26, 0));
  g.add(box(m.dark, 0.24, 0.48, 0.075, -0.62, -0.08, 0.37, 0, -0.26, 0));
  return {group: g, mats: m.list, baseRotY: -0.2, bobAmp: 0.07, bobSpeed: 0.76};
}

function buildNetwork() {
  const m = makeMats();
  const g = new THREE.Group();
  const center = [0, 0.02, 0];
  const points = [[1.02, 0.28, 0], [-0.96, 0.46, 0.12], [0.72, -0.72, -0.1], [-0.82, -0.5, 0.16]];
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), m.mint));
  points.forEach((p, i) => {
    g.add(rod(m.ivory, center, p, 0.028));
    g.add(sphere(i % 2 ? m.ivory : m.mint, 0.17, p[0], p[1], p[2]));
  });
  g.add(ring(m.mint, 0.95, 0.018, 0, 0, 0, 1.2, 0, 0));
  return {group: g, mats: m.list, baseRotY: 0, bobAmp: 0.06, bobSpeed: 0.9};
}

function buildLanding() {
  const m = makeMats();
  const g = new THREE.Group();
  g.add(box(m.ivory, 1.85, 1.2, 0.12));
  g.add(box(m.dark, 1.66, 1.02, 0.14, 0, 0, 0.02));
  g.add(box(m.mint, 0.84, 0.16, 0.16, -0.35, 0.28, 0.05));
  g.add(box(m.ivory, 0.98, 0.07, 0.16, -0.28, 0.1, 0.05));
  g.add(box(m.ivory, 0.72, 0.07, 0.16, -0.41, -0.02, 0.05));
  g.add(box(m.mint, 0.46, 0.16, 0.18, -0.53, -0.28, 0.06));
  g.add(box(m.ivory, 0.5, 0.5, 0.16, 0.42, -0.03, 0.05));
  return {group: g, mats: m.list, baseRotY: -0.24, bobAmp: 0.07, bobSpeed: 0.78};
}

function buildTriptych() {
  const m = makeMats();
  const g = new THREE.Group();
  g.add(box(m.mint, 0.78, 1.05, 0.08, -0.78, 0.02, -0.12, 0, 0.52, 0));
  g.add(box(m.mint, 0.78, 1.05, 0.08, 0.78, 0.02, -0.12, 0, -0.52, 0));
  g.add(box(m.ivory, 1.15, 1.35, 0.1, 0, 0, 0.08));
  g.add(box(m.dark, 0.95, 1.14, 0.12, 0, 0, 0.12));
  g.add(box(m.mint, 0.52, 0.12, 0.14, -0.12, 0.32, 0.15));
  g.add(box(m.ivory, 0.66, 0.08, 0.14, -0.06, 0.12, 0.15));
  g.add(box(m.ivory, 0.48, 0.08, 0.14, -0.15, -0.04, 0.15));
  return {group: g, mats: m.list, baseRotY: -0.18, bobAmp: 0.06, bobSpeed: 0.74};
}

function buildEditor() {
  const m = makeMats();
  const g = new THREE.Group();
  g.add(box(m.ivory, 1.85, 1.25, 0.12));
  g.add(box(m.dark, 1.64, 1.04, 0.14, 0, 0, 0.03));
  g.add(box(m.mint, 0.46, 0.06, 0.17, -0.5, 0.44, 0.09));
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      g.add(box((row + col) % 2 ? m.mint : m.ivory, 0.44, 0.36, 0.15, -0.5 + col * 0.5, 0.2 - row * 0.44, 0.06));
    }
  }
  return {group: g, mats: m.list, baseRotY: -0.26, bobAmp: 0.07, bobSpeed: 0.8};
}

function buildDevices() {
  const m = makeMats();
  const g = new THREE.Group();
  g.add(box(m.ivory, 1.55, 1.0, 0.09, -0.12, 0.12, 0, 0, -0.25, 0));
  g.add(box(m.dark, 1.37, 0.82, 0.11, -0.12, 0.12, 0.02, 0, -0.25, 0));
  g.add(box(m.mint, 0.72, 0.1, 0.13, -0.26, 0.3, 0.05, 0, -0.25, 0));
  g.add(box(m.ivory, 0.86, 0.07, 0.13, -0.23, 0.1, 0.05, 0, -0.25, 0));
  g.add(box(m.mint, 0.56, 0.74, 0.08, 0.68, -0.16, 0.32, 0, -0.22, 0));
  g.add(box(m.dark, 0.44, 0.6, 0.1, 0.68, -0.16, 0.34, 0, -0.22, 0));
  g.add(box(m.ivory, 0.28, 0.52, 0.06, -0.88, -0.36, 0.35, 0, -0.3, 0));
  g.add(box(m.dark, 0.22, 0.42, 0.08, -0.88, -0.36, 0.36, 0, -0.3, 0));
  g.add(ring(m.mint, 0.26, 0.035, 0.62, 0.55, 0.25, 1.1, 0, 0));
  return {group: g, mats: m.list, baseRotY: -0.22, bobAmp: 0.065, bobSpeed: 0.72};
}

function buildGallery() {
  const m = makeMats();
  const g = new THREE.Group();
  const cards = [[-0.42, 0.34], [0.42, 0.34], [-0.42, -0.34], [0.42, -0.34]];
  cards.forEach(([x, y], i) => {
    const card = new THREE.Group();
    card.position.set(x, y, i % 2 ? 0.06 : 0);
    card.rotation.set(-0.14 + (i % 2) * 0.22, -0.24, 0);
    card.add(box(i % 2 ? m.ivory : m.mint, 0.74, 0.56, 0.07));
    card.add(box(m.dark, 0.58, 0.4, 0.085, 0, 0, 0.01));
    card.add(box(m.ivory, 0.32, 0.05, 0.1, -0.08, -0.08, 0.03));
    g.add(card);
  });
  return {group: g, mats: m.list, baseRotY: -0.28, bobAmp: 0.075, bobSpeed: 0.76};
}

function buildAssistant() {
  const m = makeMats();
  const g = new THREE.Group();
  g.add(sphere(m.mint, 0.52));
  g.add(ring(m.ivory, 0.86, 0.028, 0, 0, 0, 1.15, 0.2, 0));
  g.add(ring(m.mint, 1.08, 0.018, 0, 0, 0, -0.9, 0, 0.5));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.add(octa(m.ivory, 0.12, Math.cos(a) * 1.02, Math.sin(a * 1.3) * 0.45, Math.sin(a) * 0.62));
  }
  return {group: g, mats: m.list, baseRotY: 0, bobAmp: 0.08, bobSpeed: 0.66};
}

function buildAgents() {
  const m = makeMats();
  const g = new THREE.Group();
  g.add(sphere(m.mint, 0.32));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const p = [Math.cos(a) * 0.86, Math.sin(i * 2.1) * 0.38, Math.sin(a) * 0.86];
    g.add(rod(m.ivory, [0, 0, 0], p, 0.026));
    g.add(sphere(i === 0 ? m.ivory : m.mint, 0.19, p[0], p[1], p[2]));
  }
  g.add(ring(m.ivory, 1.04, 0.02, 0, 0, 0, 0.9, 0.3, 0));
  return {group: g, mats: m.list, baseRotY: 0, bobAmp: 0.07, bobSpeed: 0.88};
}

function buildFlow() {
  const m = makeMats();
  const g = new THREE.Group();
  const points = [[-1.0, -0.28, 0.1], [-0.34, 0.34, -0.08], [0.36, -0.3, 0.1], [1.0, 0.28, -0.06]];
  for (let i = 0; i < points.length - 1; i++) g.add(rod(m.ivory, points[i], points[i + 1], 0.03));
  points.forEach((p, i) => {
    if (i % 2) g.add(sphere(m.ivory, 0.2, p[0], p[1], p[2]));
    else g.add(octa(m.mint, 0.24, p[0], p[1], p[2]));
  });
  g.add(ring(m.mint, 0.98, 0.016, 0, 0, 0, 1.25, 0.15, 0));
  return {group: g, mats: m.list, baseRotY: 0, bobAmp: 0.065, bobSpeed: 0.84};
}

const BUILDERS = {
  mark: () => buildMark(false),
  'mark-orbit': () => buildMark(true),
  window: buildWindow,
  apps: buildApps,
  network: buildNetwork,
  landing: buildLanding,
  triptych: buildTriptych,
  editor: buildEditor,
  devices: buildDevices,
  gallery: buildGallery,
  assistant: buildAssistant,
  agents: buildAgents,
  flow: buildFlow,
};

let width = 0;
let height = 0;

function resize() {
  if (!renderer || !camera || !canvas) return;
  width = canvas.clientWidth || window.innerWidth || 1;
  height = canvas.clientHeight || window.innerHeight || 1;
  if (width < 2 || height < 2) {
    width = window.innerWidth || 1;
    height = window.innerHeight || 1;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(1, height);
  camera.updateProjectionMatrix();
}

function sceneCoordinate(y) {
  const total = objects.length;
  if (total <= 1) return 0;
  const s = escenasState();
  let anchors = s && Array.isArray(s.anchors) && s.anchors.length === total ? s.anchors : null;
  if (!anchors) {
    const dist = (window.innerHeight || 1) * 1.72;
    anchors = [];
    for (let n = 0; n < total; n++) anchors.push(n <= 0 ? 0 : dist * (n + 0.41));
  }
  if (y <= anchors[0]) return 0;
  for (let i = 0; i < total - 1; i++) {
    if (y <= anchors[i + 1]) {
      const span = (anchors[i + 1] - anchors[i]) || 1;
      return i + (y - anchors[i]) / span;
    }
  }
  return total - 1;
}

function targetWeights(q) {
  for (let k = 0; k < objects.length; k++) {
    targets[k] = clamp(1 - Math.abs(q - k), 0, 1);
  }
}

function applyScene(animate, dt) {
  const total = objects.length;
  if (!total) return;
  if (animate) {
    targetWeights(sceneCoordinate(window.scrollY || 0));
    const follow = 1 - Math.exp(-Math.max(0, dt) * 7);
    const easePointer = 1 - Math.exp(-Math.max(0, dt) * 5);
    for (let k = 0; k < total; k++) weights[k] += (targets[k] - weights[k]) * follow;
    pointer.x += (pointerTarget.x - pointer.x) * easePointer;
    pointer.y += (pointerTarget.y - pointer.y) * easePointer;
  }
  const mobile = width <= 760;
  const halfHeight = Math.tan((17 * Math.PI) / 180) * camera.position.z;
  const halfWidth = halfHeight * (width / Math.max(1, height));
  const baseX = mobile ? 0 : halfWidth * 0.6;
  const baseY = mobile ? halfHeight * 0.76 : 0;
  const baseScale = mobile ? (height < 700 ? 0.35 : 0.4) : 0.95;
  for (let k = 0; k < total; k++) {
    const obj = objects[k];
    const w = weights[k];
    const active = w > 0.01;
    obj.group.visible = active;
    if (!active) continue;
    const px = animate ? pointer.x : 0;
    const py = animate ? pointer.y : 0;
    const t = time;
    const bob = animate ? Math.sin(t * obj.bobSpeed + obj.phase) * obj.bobAmp : 0;
    const drift = animate ? Math.sin(t * 0.35 + obj.phase) * 0.045 : 0;
    obj.group.position.set(baseX + px * 0.13 + drift, baseY + bob - py * 0.09, 0);
    const turn = obj.spinRate
      ? (obj.baseRotY || 0) + (animate ? t * obj.spinRate : 0)
      : (obj.baseRotY || 0) + (animate ? Math.sin(t * (obj.swaySpeed || 0.55) + obj.phase) * 0.32 : 0);
    obj.group.rotation.set(
      0.06 + py * 0.08 + (animate ? Math.sin(t * 0.5 + obj.phase) * 0.04 : 0),
      turn + px * 0.18 + k * 0.27,
      animate ? Math.sin(t * 0.4 + obj.phase) * 0.025 : 0
    );
    obj.group.scale.setScalar(baseScale * (0.93 + 0.07 * w));
    for (const mat of obj.mats) {
      mat.opacity = w * (mat.userData.baseOpacity ?? 1);
    }
  }
  currentChapter = chapterNow();
}

function draw() {
  if (!renderer || !scene || !camera) return;
  renderer.render(scene, camera);
  currentChapter = chapterNow();
}

function ambientOn() {
  if (typeof document !== 'undefined' && document.hidden) return false;
  if (reduced) return false;
  const s = escenasState();
  return !(s && s.enabled === false);
}

function renderStatic() {
  if (!renderer) return;
  currentChapter = chapterNow();
  for (let k = 0; k < objects.length; k++) weights[k] = k === currentChapter ? 1 : 0;
  pointer.x = 0;
  pointer.y = 0;
  applyScene(false, 0);
  draw();
}

function scheduleStatic() {
  if (rafId !== null || staticPending !== null) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (typeof requestAnimationFrame !== 'function') {
    renderStatic();
    return;
  }
  staticPending = requestAnimationFrame(() => {
    staticPending = null;
    if (ambientOn()) return;
    renderStatic();
  });
}

function loop(now) {
  rafId = null;
  if (!ambientOn()) {
    if (typeof document !== 'undefined' && !document.hidden) renderStatic();
    return;
  }
  const stamp = typeof now === 'number'
    ? now
    : (window.performance && typeof window.performance.now === 'function' ? window.performance.now() : Date.now());
  const dt = last ? Math.min(Math.max((stamp - last) / 1000, 0), 0.05) : 1 / 60;
  last = stamp;
  time += dt;
  applyScene(true, dt);
  draw();
  rafId = requestAnimationFrame(loop);
}

function syncMode() {
  if (!renderer) return;
  if (ambientOn()) {
    if (rafId === null) {
      last = 0;
      rafId = requestAnimationFrame(loop);
    }
    return;
  }
  if (rafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (staticPending !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(staticPending);
    staticPending = null;
  }
  if (typeof document === 'undefined' || !document.hidden) renderStatic();
}

function setup() {
  if (!canvas) throw new Error('missing #escena-3d canvas');
  renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x101412, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.z = 8;

  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x5d7d63);
  for (const [x, y, z, w, h, color] of [[-4, 3, 3, 5, 7, 0xf0ede2], [4, 1, 2, 3, 6, 0xa6dab5], [0, 5, -2, 7, 2, 0xf0ede2]]) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide})
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0.02);
  scene.environment = environment.texture;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xf0ede2, 0x193f32, 2.2));
  for (const [color, intensity, x, y, z] of [[0xf0ede2, 5, -3, 4, 5], [0xa6dab5, 4, 4, 1, 2], [0x5d7d63, 3, -2, -3, -2]]) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }

  const data = new SVGLoader().parse(svg);
  const shape = SVGLoader.createShapes(data.paths[0])[0];
  markGeometry = new THREE.ExtrudeGeometry(shape, {
    depth: 24,
    bevelEnabled: true,
    bevelThickness: 7,
    bevelSize: 6,
    bevelSegments: 8,
    steps: 1,
    curveSegments: 24,
  });
  markGeometry.center();
  markGeometry.rotateX(Math.PI);
  markGeometry.scale(0.008, 0.008, 0.008);
  markGeometry.computeVertexNormals();

  const definitions = SERVICE_OBJECTS[service] || SERVICE_OBJECTS.software;
  kinds = definitions.slice();
  definitions.forEach((kind, index) => {
    const item = (BUILDERS[kind] || BUILDERS.mark)();
    item.kind = kind;
    item.phase = index * 1.7 + (index % 2) * 0.6;
    scene.add(item.group);
    objects.push(item);
    weights.push(0);
    targets.push(0);
  });

  resize();
  renderStatic();
  ready = true;
  webgl = true;

  window.addEventListener('resize', () => {
    resize();
    if (rafId === null) scheduleStatic();
  });
  window.addEventListener('scroll', () => {
    if (rafId === null) scheduleStatic();
  }, {passive: true});
  window.addEventListener('pointermove', (event) => {
    if (!ambientOn()) return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    pointerTarget.x = clamp((event.clientX / w - 0.5) * 2, -1, 1);
    pointerTarget.y = clamp((event.clientY / h - 0.5) * 2, -1, 1);
  }, {passive: true});
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', syncMode);
    const pause = document.getElementById('pause');
    if (pause) pause.addEventListener('click', syncMode);
  }
  if (reduceQuery) {
    const onReduce = () => {
      reduced = !!reduceQuery.matches;
      syncMode();
    };
    if (typeof reduceQuery.addEventListener === 'function') reduceQuery.addEventListener('change', onReduce);
    else if (typeof reduceQuery.addListener === 'function') reduceQuery.addListener(onReduce);
  }
  syncMode();
}

try {
  setup();
} catch (error) {
  ready = false;
  webgl = false;
  if (rafId !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
  if (staticPending !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(staticPending);
  if (body && body.classList) body.classList.add('no-webgl');
  if (typeof window !== 'undefined' && window.console && typeof window.console.warn === 'function') {
    window.console.warn('servicios-3d: WebGL unavailable', error);
  }
}
