(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
  const emit = (type, detail) => {
    if (!document || typeof document.dispatchEvent !== 'function') return;
    const Ctor = (typeof window !== 'undefined' && typeof window.CustomEvent === 'function')
      ? window.CustomEvent
      : (typeof CustomEvent === 'function' ? CustomEvent : null);
    const event = Ctor
      ? new Ctor(type, detail === undefined ? undefined : {detail})
      : {type, detail};
    document.dispatchEvent(event);
  };
  const onWindow = (type, handler, options) => {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener(type, handler, options);
    } else if (typeof addEventListener === 'function') {
      addEventListener(type, handler, options);
    }
  };

  // Escena 4: 14 funcionalidades, selección exclusiva y ejemplo visible.
  const choices = all('.choices button');
  const examples = all('.examples p');
  let selectedFeature = 0;
  function selectFeature(index, notify) {
    if (!choices.length) return;
    selectedFeature = clamp(Number(index) || 0, 0, choices.length - 1);
    choices.forEach((button, i) => {
      button.setAttribute('aria-pressed', i === selectedFeature ? 'true' : 'false');
    });
    examples.forEach((item, i) => {
      item.hidden = i !== selectedFeature;
    });
    if (notify) emit('feature', selectedFeature);
  }
  choices.forEach((button, index) => {
    button.addEventListener('click', () => selectFeature(index, true));
    const hoverSelect = () => {
      if (selectedFeature !== index) selectFeature(index, true);
    };
    button.addEventListener('pointerenter', event => {
      if (event && event.pointerType === 'mouse') hoverSelect();
    });
    button.addEventListener('focus', hoverSelect);
  });
  if (choices.length) selectFeature(0, false);

  // Escena 7: intención, preselección de servicio y preguntas frecuentes.
  const brief = $('#brief');
  const intent = $('#intent');
  const service = $('#service');
  const result = $('#brief-result');
  const hideResult = () => { if (result) result.hidden = true; };
  if (brief) brief.addEventListener('input', hideResult);
  all('[data-intent]').forEach(button => {
    button.addEventListener('click', () => {
      if (intent && button.dataset.intent) intent.value = button.dataset.intent;
      if (brief && typeof brief.dispatchEvent === 'function' && typeof Event === 'function') {
        brief.dispatchEvent(new Event('input'));
      }
      if (result) result.hidden = true;
      const name = $('#name');
      if (name && typeof name.focus === 'function') name.focus({preventScroll: true});
      if (brief && typeof brief.scrollIntoView === 'function') {
        brief.scrollIntoView({block: 'start', behavior: 'instant'});
      }
    });
  });

  const SERVICES = ['web', 'software', 'ia'];
  function syncServiceFromUrl() {
    if (!service) return;
    let value = null;
    try {
      const loc = typeof location !== 'undefined'
        ? location
        : (typeof window !== 'undefined' ? window.location : null);
      if (loc && typeof URLSearchParams === 'function') {
        value = new URLSearchParams(loc.search).get('servicio');
      }
    } catch { value = null; }
    if (SERVICES.includes(value) && service.value !== value) service.value = value;
  }
  syncServiceFromUrl();
  onWindow('popstate', syncServiceFromUrl);
  onWindow('pageshow', syncServiceFromUrl);
  onWindow('hashchange', syncServiceFromUrl);

  all('.faq details').forEach(details => {
    details.addEventListener('toggle', () => emit('hc-layout-change'));
    const summary = typeof details.querySelector === 'function' ? details.querySelector('summary') : null;
    const content = typeof details.querySelector === 'function' ? details.querySelector('p') : null;
    if (!summary || !content || typeof details.animate !== 'function' || typeof summary.addEventListener !== 'function') return;
    summary.addEventListener('click', event => {
      if (reduce.matches) return;
      event.preventDefault();
      if (details.dataset.faqAnimating === 'true') return;
      const opening = !details.open;
      const startHeight = details.offsetHeight;
      details.style.overflow = 'hidden';
      if (opening) details.open = true;
      const endHeight = opening ? details.offsetHeight : summary.offsetHeight;
      details.dataset.faqAnimating = 'true';
      const heightAnim = details.animate(
        [{height: startHeight + 'px'}, {height: endHeight + 'px'}],
        opening
          ? {duration: 560, easing: 'cubic-bezier(.22,.8,.22,1)'}
          : {duration: 460, easing: 'cubic-bezier(.4,0,.2,1)'}
      );
      const contentAnim = content.animate(
        opening
          ? [{opacity: 0, transform: 'translateY(-8px)'}, {opacity: 1, transform: 'none'}]
          : [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(-8px)'}],
        opening
          ? {duration: 500, delay: 40, easing: 'cubic-bezier(.22,.8,.22,1)'}
          : {duration: 340, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'}
      );
      heightAnim.onfinish = () => {
        if (!opening) details.open = false;
        details.style.overflow = '';
        try { contentAnim.cancel(); } catch {}
        delete details.dataset.faqAnimating;
      };
    });
  });

  // Escenas 3 y 5: ofertas y método sincronizados con el snapshot de escenas.
  const offers = all('[data-offer]');
  const selectors = all('.selectors a');
  const methods = all('.method > div');
  const serviceTrack = $('.service-track');
  const studioTrack = $('.studio-track');

  function trackFraction(track) {
    if (!track) return 0;
    const parent = track.parentElement;
    const target = parent || track;
    const top = target && typeof target.getBoundingClientRect === 'function'
      ? Number(target.getBoundingClientRect().top) || 0
      : 0;
    const first = track.firstElementChild;
    const trackHeight = Number(track.offsetHeight) || 0;
    const firstHeight = first ? Number(first.offsetHeight) || 0 : 0;
    const range = Math.max(1, trackHeight - firstHeight);
    return clamp(-top / range, 0, 1);
  }
  function snapshotIndex(index, fraction, count) {
    if (count <= 1) return 0;
    if (typeof index === 'number' && Number.isFinite(index)) {
      return clamp(Math.round(index), 0, count - 1);
    }
    if (typeof fraction === 'number' && Number.isFinite(fraction)) {
      return clamp(Math.round(fraction * (count - 1)), 0, count - 1);
    }
    return null;
  }
  let latestSnapshot = null;
  let lastState = '';
  function readSnapshot(detail) {
    const snapshot = detail
      || (typeof window !== 'undefined' && window.hcScenes && window.hcScenes.snapshot)
      || latestSnapshot;
    if (snapshot) latestSnapshot = snapshot;
    return snapshot;
  }
  function update(detail) {
    const snapshot = readSnapshot(detail);
    const services = snapshot && snapshot.services;
    const methodData = snapshot && snapshot.methods;
    let offerIndex = snapshotIndex(services && services.index, services && services.fraction, offers.length);
    let methodIndex = snapshotIndex(methodData && methodData.index, methodData && methodData.fraction, methods.length);
    if (offerIndex === null) {
      offerIndex = offers.length > 1
        ? clamp(Math.round(trackFraction(serviceTrack) * (offers.length - 1)), 0, offers.length - 1)
        : 0;
    }
    if (methodIndex === null) {
      methodIndex = methods.length > 1
        ? clamp(Math.round(trackFraction(studioTrack) * (methods.length - 1)), 0, methods.length - 1)
        : 0;
    }
    const body = document.body;
    const classes = body && body.classList ? body.classList : null;
    const free = !classes || !classes.contains('sequence') || classes.contains('no-webgl');
    const key = [free ? 1 : 0, offerIndex, methodIndex].join(':');
    if (key === lastState) return;
    lastState = key;
    offers.forEach((article, index) => {
      const active = index === offerIndex;
      article.inert = !free && !active;
      article.dataset.active = active ? 'true' : 'false';
    });
    selectors.forEach((link, index) => {
      link.setAttribute('aria-current', index === offerIndex ? 'true' : 'false');
    });
    methods.forEach((row, index) => {
      const active = index === methodIndex;
      row.dataset.active = active ? 'true' : 'false';
      const link = row.firstElementChild || (row.querySelector ? row.querySelector('a') : null);
      if (link) link.setAttribute('aria-current', active ? 'true' : 'false');
    });
  }

  document.addEventListener('hc-progress', event => update(event && event.detail));
  document.addEventListener('hc-scene-change', () => update());
  document.addEventListener('hc-language-change', () => update());
  onWindow('scroll', () => update(), {passive: true});
  onWindow('resize', () => update());
  onWindow('pageshow', () => update());
  const Observer = (typeof window !== 'undefined' && window.MutationObserver)
    || (typeof MutationObserver !== 'undefined' ? MutationObserver : null);
  if (typeof Observer === 'function' && document.body) {
    try {
      new Observer(() => update()).observe(document.body, {attributes: true, attributeFilter: ['class']});
    } catch {}
  }
  update();
})();
