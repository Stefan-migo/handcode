(() => {
  const KEY = 'hc-proyecto-transition';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let payload = null;
  try {
    payload = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    sessionStorage.removeItem(KEY);
  } catch {}
  if (!root.classList.contains('hc-entering') || !payload || reduce.matches) {
    root.classList.remove('hc-entering');
    return;
  }
  const takeover = document.createElement('div');
  takeover.className = 'hc-takeover';
  takeover.setAttribute('aria-hidden', 'true');
  const image = document.createElement('img');
  image.alt = '';
  image.src = payload.image || new URL('inicio.png', location.href).href;
  takeover.append(image);
  document.body.append(takeover);
  let dissolved = false;
  const dissolve = () => {
    if (dissolved) return;
    dissolved = true;
    root.classList.remove('hc-entering');
    const remove = () => takeover.remove();
    if (typeof takeover.animate !== 'function') {
      remove();
      return;
    }
    const fade = takeover.animate(
      [{opacity: 1}, {opacity: 0}],
      {duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'}
    );
    fade.finished.then(remove, remove);
    setTimeout(remove, 700);
  };
  const ready = new Promise(resolve => {
    if (document.readyState === 'complete') {
      resolve();
      return;
    }
    addEventListener('load', resolve, {once: true});
    setTimeout(resolve, 1000);
  });
  const decoded = image.decode ? image.decode().catch(() => {}) : Promise.resolve();
  const painted = new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  Promise.all([ready, decoded, painted]).then(() => setTimeout(dissolve, 420));
  setTimeout(dissolve, 1900);
})();
