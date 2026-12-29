const LOGO_PATH = 'M15 117 C-5 104 18 82 27 68 C40 48 31 11 52 4 C72 -3 79 16 66 32 C55 46 45 55 44 72 C68 41 101 39 110 72 C121 114 75 129 76 95 C78 72 74 63 60 72 C38 87 47 131 15 117Z';
const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createOrbit(options = {}) {
  const doc = options.document ?? (typeof document !== 'undefined' ? document : null);
  const win = options.window ?? (typeof window !== 'undefined' ? window : null);
  const THREE = options.THREE;
  if (!doc || !win) return null;
  const orbit = doc.querySelector('#orbit');
  if (!orbit) return null;
  const wires = orbit.querySelector('#wires');
  const nodeEls = [...orbit.querySelectorAll('.orbit-node')];
  const choices = [...doc.querySelectorAll('.choices button')];
  const pauseEl = doc.querySelector('#pause');
  const performance = options.performance ?? win.performance ?? {now: () => Date.now()};
  const reduce = options.reduce ?? (typeof win.matchMedia === 'function'
    ? win.matchMedia('(prefers-reduced-motion: reduce)')
    : {matches: false, addEventListener() {}});
  const requestFrame = options.requestAnimationFrame ?? (typeof win.requestAnimationFrame === 'function'
    ? win.requestAnimationFrame.bind(win)
    : () => 0);
  const cancelFrame = options.cancelAnimationFrame ?? (typeof win.cancelAnimationFrame === 'function'
    ? win.cancelAnimationFrame.bind(win)
    : () => {});

  let active = choices.findIndex((button) => button.getAttribute('aria-pressed') === 'true');
  if (!Number.isFinite(active) || active < 0) active = 0;
  let paused = pauseEl ? pauseEl.getAttribute('aria-pressed') === 'true' : false;
  let last = performance.now();
  let px = 0;
  let py = 0;
  let freeze = false;
  let angle = 0;
  let time = 0;
  let visible = false;
  let rafId = null;
  let prev = 0;
  let renderer = null;
  let scene = null;
  let camera = null;
  let logo = null;
  let observer = null;

  const iconPaths = nodeEls.map((el) => {
    const path = el.querySelector('svg path');
    return path ? path.getAttribute('d') || '' : '';
  });
  const nodes = nodeEls.map((el, index) => {
    const raw = Number(el.dataset && el.dataset.i);
    const i = Number.isFinite(raw) ? raw : index;
    return {el, i, k: i === active ? 1 : 0, model: null, paint: null};
  });

  function markActive() {
    nodes.forEach((node) => {
      const value = node.i === active ? 'true' : 'false';
      if (node.el.dataset) node.el.dataset.active = value;
      else if (typeof node.el.setAttribute === 'function') node.el.setAttribute('data-active', value);
    });
  }
  markActive();

  try {
    if (!THREE) throw new Error('THREE is required for the orbit');
    if (doc.body && doc.body.classList && doc.body.classList.contains('no-webgl')) throw new Error('WebGL disabled');
    renderer = new THREE.WebGLRenderer({alpha: true, antialias: true});
    renderer.setSize(1100, 1100, false);
    const canvas = renderer.domElement;
    if (canvas) {
      canvas.className = 'orbit-canvas';
      const firstNode = nodeEls[0];
      if (firstNode && firstNode.parentNode === orbit) orbit.insertBefore(canvas, firstNode);
      else orbit.appendChild(canvas);
    }
    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-300, 300, 300, -300, 1, 1000);
    camera.position.z = 340;

    const shape = new THREE.Shape();
    shape.moveTo(15, -117);
    for (const part of LOGO_PATH.split('C').slice(1)) {
      const values = part.trim().replace('Z', '').split(/ +/).map(Number);
      shape.bezierCurveTo(...values.map((value, index) => (index % 2 ? -value : value)));
    }
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 14,
      curveSegments: 32,
      bevelSegments: 10,
      bevelThickness: 3.5,
      bevelSize: 2.6,
    });
    geometry.center();

    const room = new THREE.Scene();
    room.background = new THREE.Color('#6c8378');
    function panel(x, y, z, w, h, power) {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(1, 1, 1).multiplyScalar(power),
          side: THREE.DoubleSide,
        }),
      );
      mesh.position.set(x, y, z);
      mesh.lookAt(0, 0, 0);
      room.add(mesh);
    }
    panel(-5, 4, 5, 7, 6, 3.6);
    panel(5, 2, 4, 2.2, 5, 2.6);
    panel(1, 6, -5, 4, 3, 4.0);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(room, 0.03, 0.1, 40);
    scene.environment = environment.texture;
    pmrem.dispose();
    room.traverse((object) => {
      if (object.isMesh) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });

    logo = new THREE.Mesh(geometry, [
      new THREE.MeshPhysicalMaterial({color: 0x8cd9a6, metalness: 0.32, roughness: 0.27, clearcoat: 0.8}),
      new THREE.MeshStandardMaterial({color: 0x398860, metalness: 0.68, roughness: 0.19}),
    ]);
    scene.add(logo, new THREE.HemisphereLight(0xeaffee, 0x325940, 1.55));
    for (const [x, y, z, intensity] of [[-4, 5, 4, 1.6], [3, 1, -2, 3], [4, -2, 2, 0.65]]) {
      const light = new THREE.DirectionalLight(0xffffff, intensity);
      light.position.set(x, y, z);
      scene.add(light);
    }

    const tip = new THREE.SphereGeometry(1, 12, 8);
    const ivory = new THREE.Color(0xffedcb);
    const mint = new THREE.Color(0x83ffc1);
    nodes.forEach((node, index) => {
      const group = new THREE.Group();
      const material = new THREE.MeshStandardMaterial({
        color: ivory.clone(),
        metalness: 0.48,
        roughness: 0.26,
        envMapIntensity: 1.4,
      });
      const sourcePath = nodeEls[index] && typeof nodeEls[index].querySelector === 'function'
        ? nodeEls[index].querySelector('svg path')
        : null;
      const pathNode = sourcePath && typeof sourcePath.cloneNode === 'function'
        ? sourcePath.cloneNode(true)
        : doc.createElementNS(SVG_NS, 'path');
      const source = iconPaths[index] || '';
      for (const part of source.split('M').slice(1)) {
        pathNode.setAttribute('d', 'M' + part);
        const length = typeof pathNode.getTotalLength === 'function' ? pathNode.getTotalLength() : 0;
        const steps = Math.max(1, Math.ceil(length * 2));
        let points = [];
        function finish() {
          if (points.length > 1) {
            const curve = new THREE.CatmullRomCurve3(points);
            group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, points.length, 1, 12, false), material));
          }
          for (const point of [points[0], points[points.length - 1]]) {
            if (!point) continue;
            const cap = new THREE.Mesh(tip, material);
            cap.position.copy(point);
            group.add(cap);
          }
          points = [];
        }
        for (let step = 0; step <= steps; step += 1) {
          const point = pathNode.getPointAtLength(step * length / steps);
          const vector = new THREE.Vector3(point.x - 12, 12 - point.y, 0);
          if (points.length && points[points.length - 1].distanceTo(vector) > 1.2) finish();
          points.push(vector);
        }
        finish();
      }
      scene.add(group);
      node.model = group;
      node.paint = (k) => {
        material.color.copy(ivory).lerp(mint, k);
        material.emissive.setRGB(0.04 + 0.03 * k, 0.035 + 0.31 * k, 0.02 + 0.14 * k);
      };
    });
    nodes.forEach((node) => {
      const svg = node.el.querySelector('svg');
      if (svg && svg.style) svg.style.visibility = 'hidden';
    });
    if (orbit.classList) orbit.classList.add('has-webgl');
  } catch (error) {
    console.warn(error);
    if (renderer && renderer.domElement && renderer.domElement.parentNode === orbit) {
      orbit.removeChild(renderer.domElement);
    }
    renderer = null;
    scene = null;
    camera = null;
    logo = null;
    nodes.forEach((node) => {
      node.model = null;
      node.paint = null;
    });
    if (orbit.classList) orbit.classList.add('is-fallback');
  }

  function draw(now, dt, snap) {
    const reduced = Boolean(reduce.matches);
    const t = reduced ? 0 : time;
    const pulse = reduced ? 1 : Math.min(1, (now - last) / 940);
    const wave = Math.sin(pulse * Math.PI);
    let svg = '';
    nodes.forEach((node) => {
      const i = node.i;
      const target = active === i ? 1 : 0;
      node.k += (target - node.k) * (snap ? 1 : 1 - Math.exp(-7 * dt));
      const a = angle - i * Math.PI / 7;
      const z = Math.sin(a + 0.65 + t * 0.26);
      const k = node.k;
      const r = 218 + z * 21 + k * 15;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r * 0.88 + 14 * Math.cos(a + t * 0.27);
      const sc = 0.93 + 0.15 * z + 0.42 * k;
      if (node.el && node.el.style) {
        node.el.style.transform = `translate(-50%,-50%) translate(${x / 0.6}%,${y / 0.6}%) scale(${sc})`;
        node.el.style.opacity = String(0.76 + 0.18 * z + 0.24 * k);
      }
      if (node.model) {
        node.model.position.set(x, -y, 22 * z + 25 * k);
        node.model.rotation.set(
          0.18 * Math.cos(a + t * 0.64) + py * 0.22,
          -0.34 + 0.19 * Math.sin(t * 0.8 + a) + px * 0.25 + 0.52 * k * wave,
          0.045 * Math.sin(a + t),
        );
        node.model.scale.setScalar(1.51 + 0.17 * z + 0.69 * k);
        if (node.paint) node.paint(k);
      }
      const qx = x * 0.5 - y * 0.095;
      const qy = y * 0.5 + x * 0.095;
      const d = `M0 0 Q${qx} ${qy} ${x * 0.855} ${y * 0.855}`;
      svg += `<path d="${d}" fill="none" stroke="#b5fbd0" stroke-opacity="${0.22 + 0.07 * z + 0.6 * k}" stroke-width="${0.8 + k * 0.65}"/>`;
      if (active === i) {
        const u = 0.3 + pulse * 0.7;
        svg += `<circle fill="#d9ffe9" cx="${2 * u * (1 - u) * qx + u * u * x * 0.855}" cy="${2 * u * (1 - u) * qy + u * u * y * 0.855}" r="${wave * 3}"/>`;
      }
    });
    if (wires) wires.innerHTML = svg;
    if (logo && renderer && scene && camera) {
      logo.rotation.set(
        0.19 + 0.10 * Math.cos(t * 0.66) + py * 0.38,
        -0.54 + 0.14 * Math.sin(t * 0.69) + px * 0.55 + 0.19 * wave,
        0.04 * Math.sin(t * 0.5),
      );
      logo.scale.setScalar(1.24 + 0.04 * wave);
      renderer.render(scene, camera);
    }
  }

  function canAnimate() {
    return Boolean(visible && !paused && !reduce.matches && !doc.hidden && (wires || renderer));
  }
  function stopLoop() {
    if (rafId !== null) {
      cancelFrame(rafId);
      rafId = null;
    }
  }
  function sync() {
    if (canAnimate()) {
      if (rafId === null) {
        prev = 0;
        rafId = requestFrame(frame);
      }
      return;
    }
    stopLoop();
    if (visible && !doc.hidden) draw(performance.now(), 0, true);
  }
  function frame(now) {
    rafId = null;
    if (!visible || paused || reduce.matches || doc.hidden) {
      sync();
      return;
    }
    if (!prev) prev = now;
    const dt = Math.min(0.06, (now - prev) / 1000);
    prev = now;
    time += dt;
    const focused = typeof orbit.matches === 'function' && orbit.matches(':focus-within');
    if (!freeze && !focused) angle += dt * 0.065;
    draw(now, dt, false);
    if (canAnimate()) rafId = requestFrame(frame);
  }

  function setActive(index) {
    const next = clamp(Math.round(Number(index) || 0), 0, Math.max(0, choices.length - 1));
    if (next === active) return;
    active = next;
    last = performance.now();
    markActive();
    if (visible && rafId === null) draw(last, 0, true);
  }
  function choose(index) {
    const button = choices[index];
    if (!button) return;
    if (button.getAttribute('aria-pressed') === 'true') return;
    if (typeof button.click === 'function') button.click();
    else if (typeof button.dispatchEvent === 'function' && typeof win.Event === 'function') {
      button.dispatchEvent(new win.Event('click', {bubbles: true}));
    }
  }

  doc.addEventListener('feature', (event) => {
    const raw = event && event.detail;
    const value = raw && typeof raw === 'object' ? (raw.selected ?? raw.index ?? raw.value) : raw;
    const number = Number(value);
    if (Number.isFinite(number)) setActive(number);
  });
  nodes.forEach((node) => {
    node.el.addEventListener('click', () => choose(node.i));
    node.el.addEventListener('pointerenter', (event) => {
      if (event && event.pointerType === 'mouse') choose(node.i);
    });
    node.el.addEventListener('mousedown', (event) => {
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
    });
  });
  orbit.addEventListener('pointermove', (event) => {
    const rect = orbit.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    px = (event.clientX - rect.left) / rect.width - 0.5;
    py = (event.clientY - rect.top) / rect.height - 0.5;
    freeze = true;
  });
  orbit.addEventListener('pointerleave', () => {
    px = 0;
    py = 0;
    freeze = false;
  });
  if (typeof doc.addEventListener === 'function') {
    doc.addEventListener('visibilitychange', () => {
      prev = 0;
      sync();
    });
  }
  if (reduce && typeof reduce.addEventListener === 'function') {
    reduce.addEventListener('change', () => {
      prev = 0;
      last = performance.now();
      sync();
    });
  }

  if (typeof win.IntersectionObserver === 'function') {
    try {
      observer = new win.IntersectionObserver((entries) => {
        const next = entries.some((entry) => entry && entry.isIntersecting);
        if (next !== visible) {
          visible = next;
          prev = 0;
          sync();
        } else if (visible) {
          sync();
        }
      }, {rootMargin: '0px'});
      observer.observe(orbit);
    } catch {
      observer = null;
    }
  }
  if (!observer) {
    const check = () => {
      const rect = typeof orbit.getBoundingClientRect === 'function' ? orbit.getBoundingClientRect() : null;
      const height = win.innerHeight || 0;
      const next = Boolean(rect && rect.bottom > 0 && rect.top < height);
      if (next !== visible) {
        visible = next;
        prev = 0;
        sync();
      }
    };
    if (typeof win.addEventListener === 'function') {
      win.addEventListener('scroll', check, {passive: true});
      win.addEventListener('resize', check);
    }
    check();
  }

  return {
    setPaused(value) {
      const next = Boolean(value);
      if (next === paused) return;
      paused = next;
      prev = 0;
      sync();
    },
    refresh() {
      prev = 0;
      sync();
    },
    get active() {
      return active;
    },
  };
}
