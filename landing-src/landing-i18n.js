(() => {
  const KEY = 'handcode-language';
  let lang = 'es';
  try {
    if (localStorage.getItem(KEY) === 'en') lang = 'en';
  } catch {}
  const t = (es, en) => (lang === 'en' ? en : es);
  function applyLanguage(next) {
    lang = next === 'en' ? 'en' : 'es';
    document.documentElement.lang = lang;
    for (const el of document.querySelectorAll('[data-es][data-en]')) {
      const value = el.dataset[lang];
      if (el.tagName === 'META') el.setAttribute('content', value);
      else if (el.tagName === 'TITLE') el.textContent = value;
      else el.innerHTML = value;
    }
    for (const el of document.querySelectorAll('[data-es-aria][data-en-aria]')) {
      el.setAttribute('aria-label', el.dataset[lang + 'Aria']);
    }
    for (const el of document.querySelectorAll('[data-es-placeholder][data-en-placeholder]')) {
      el.placeholder = el.dataset[lang + 'Placeholder'];
    }
    for (const el of document.querySelectorAll('[data-lang]')) {
      el.setAttribute('aria-pressed', String(el.dataset.lang === lang));
    }
    try {
      localStorage.setItem(KEY, lang);
    } catch {}
    document.dispatchEvent(new CustomEvent('hc-language-change', {detail: {lang}}));
    window.dispatchEvent(new Event('resize'));
  }
  for (const el of document.querySelectorAll('[data-lang]')) {
    el.addEventListener('click', () => applyLanguage(el.dataset.lang));
  }
  window.hcI18n = {get lang() { return lang; }, t, setLanguage: applyLanguage};
  applyLanguage(lang);
})();
