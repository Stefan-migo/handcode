import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ScrollStage} from './ScrollStage';
import type {StoryLanguage} from './story/copy';
import {summary} from './content';

function App() {
  const [language, setLanguage] = useState<StoryLanguage>(() => {
    try {return localStorage.getItem('handcode-language') === 'en' ? 'en' : 'es';} catch {return 'es';}
  });
  const [reading, setReading] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const english = language === 'en';
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = english ? 'What we do — HandCode' : 'Qué hacemos — HandCode';
    try {localStorage.setItem('handcode-language', language);} catch { /* Storage is optional. */ }
  }, [language, english]);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {setReading(media.matches); window.scrollTo(0, 0);};
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return <>
    <a className="skip-story" href="#story-contact">{english ? 'Skip to project brief' : 'Ir al resumen del proyecto'}</a>
    <header className="story-header">
      <a className="story-brand" href="/" aria-label={english ? 'HandCode home' : 'HandCode, inicio'}>
        <img src="/assets/mark.svg" width={28} height={28} alt=""/>HandCode</a>
      <a className="back-home" href="/">{english ? '← Back to the studio' : '← Volver al estudio'}</a>
      <div className="header-tools"><div className="language-buttons" aria-label="Idioma / Language">
        {(['es', 'en'] as const).map(lang => <button key={lang} aria-pressed={lang === language}
          onClick={() => setLanguage(lang)}>{lang.toUpperCase()}</button>)}</div>
        <a href="/#contact">{english ? 'Prepare your brief ↗' : 'Prepará tu resumen ↗'}</a></div>
    </header>
    <main>
      {reading ? <article className="static-story"><p className="eyebrow">{english ? 'WHAT WE DO' : 'QUÉ HACEMOS'}</p>
        <h1>{english ? 'From an idea to what’s next.' : 'De una idea a lo que sigue.'}</h1>
        {summary[language].map(([heading, body], i) => <section key={heading}><span>{String(i + 1).padStart(2, '0')} /</span>
          <div><h2>{heading}</h2><p>{body}</p></div></section>)}
      </article> : <ScrollStage language={language}/>}
      <section id="story-contact" className="story-contact" tabIndex={-1}>
        <p className="eyebrow">HANDCODE</p>
        <h2>{english ? 'What would you like to launch or improve?' : '¿Qué querés lanzar o mejorar?'}</h2>
        <p>{english ? 'Write a short brief about your idea or a task you’d like to improve.' : 'Prepará un resumen de tu idea o de la tarea que querés mejorar.'}</p>
        <a className="contact-link" href="/#contact">{english ? 'Prepare your brief ↗' : 'Prepará tu resumen ↗'}</a>
        <button className="reading-toggle" onClick={() => {setReading(!reading); window.scrollTo(0, 0);}}>
          {reading ? (english ? 'Explore the animation ↑' : 'Explorar la animación ↑') : (english ? 'Read the story without animation' : 'Leer la historia sin animación')}</button>
        <a className="return-link" href="/">{english ? 'Back to HandCode' : 'Volver a HandCode'}</a>
      </section>
    </main>
  </>;
}
createRoot(document.getElementById('story-root')!).render(<App/>);
