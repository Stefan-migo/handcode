import {useEffect, useRef, useState} from 'react';
import {Player, type PlayerRef} from '@remotion/player';
import {Story} from './story/Story';
import type {StoryLanguage} from './story/copy';
import {chapterFrames, chapters, summary} from './content';
import {starts, toScrollFrame} from './story/design';
import {listenForSceneInput} from './sceneInput';
import {applyStoryTheme, resetStoryTheme} from './theme';

const fps = 30;
const sceneStarts = starts.map(toScrollFrame);
const lastChapter = chapterFrames.length - 1;

export function ScrollStage({language}: {language: StoryLanguage}) {
  const section = useRef<HTMLElement>(null);
  const player = useRef<PlayerRef>(null);
  const step = useRef<(direction: -1 | 1) => void>(() => {});
  const [chapter, setChapter] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [compact, setCompact] = useState(() => window.innerWidth <= 760);
  const english = language === 'en';

  useEffect(() => {
    const stage = section.current;
    const instance = player.current;
    if (!stage || !instance) return;
    let animation: number | undefined;
    let currentChapter = 0;
    let frame = -1;
    let opening = true;
    let advanceAfterOpening = false;

    const show = (next: number) => {
      if (frame === next) return;
      frame = next;
      instance.seekTo(frame);
      stage.dataset.frame = String(frame);
      applyStoryTheme(frame);
    };
    const play = (from: number, target: number) => {
      const end = chapterFrames[target];
      let elapsed = 0;
      let previousTime: number | undefined;
      let entered = target === currentChapter;
      setPlaying(true);
      show(from);
      const tick = (time: number) => {
        // Resume from the same beat after a background tab or a long stall.
        if (previousTime !== undefined) elapsed += Math.min(time - previousTime, 100);
        previousTime = time;
        const next = Math.min(end, from + Math.floor(elapsed * fps / 1000));
        show(next);
        if (!entered && next >= sceneStarts[target]) {
          entered = true;
          setChapter(target);
        }
        if (next < end) {
          animation = requestAnimationFrame(tick);
          return;
        }
        currentChapter = target;
        animation = undefined;
        opening = false;
        setPlaying(false);
        if (advanceAfterOpening) {
          advanceAfterOpening = false;
          step.current(1);
        }
      };
      animation = requestAnimationFrame(tick);
    };
    step.current = direction => {
      if (animation !== undefined) {
        if (opening && direction === 1) advanceAfterOpening = true;
        return;
      }
      const target = currentChapter + direction;
      if (target < 0) return;
      if (target > lastChapter) {
        const contact = document.getElementById('story-contact');
        if (contact) {
          contact.focus({preventScroll: true});
          window.scrollTo({top: window.scrollY + contact.getBoundingClientRect().top, behavior: 'smooth'});
        }
        return;
      }
      play(direction === 1 ? frame : sceneStarts[target], target);
    };
    const stopListening = listenForSceneInput(stage, direction => step.current(direction));
    const resize = () => setCompact(window.innerWidth <= 760);
    window.addEventListener('resize', resize);
    play(0, 0);
    return () => {
      if (animation !== undefined) cancelAnimationFrame(animation);
      stopListening();
      window.removeEventListener('resize', resize);
      resetStoryTheme();
    };
  }, []);

  return <section ref={section} className="scene-stage" aria-label={english ? 'The HandCode story' : 'La historia de HandCode'}>
      <h1 className="sr-only">{english ? 'From an idea to what’s next.' : 'De una idea a lo que sigue.'}</h1>
      <div className="player-position" aria-hidden="true">
        <div className="player-window"><Player ref={player} component={Story} inputProps={{language, immersive: true, compact}}
          durationInFrames={1140} compositionWidth={1920} compositionHeight={1080} fps={fps}
          initialFrame={0} autoPlay={false} controls={false} clickToPlay={false}
          doubleClickToFullscreen={false} spaceKeyToPlayOrPause={false}
          style={{width: '100%', height: '100%'}}/></div>
      </div>
      <div className="story-bottom">
        <div className="chapter-status" aria-live="polite"><span>{String(chapter + 1).padStart(2, '0')} / {String(chapterFrames.length).padStart(2, '0')}</span>
          <span>{chapters[language][chapter]}</span></div>
        <nav className="step-controls" aria-label={english ? 'Story steps' : 'Pasos de la historia'}>
          <button aria-label={english ? 'Previous step' : 'Paso anterior'} aria-disabled={chapter === 0 || playing}
            onClick={() => step.current(-1)}>←</button>
          <button aria-label={chapter === lastChapter ? (english ? 'Go to contact' : 'Ir al contacto') :
            (english ? 'Next step' : 'Paso siguiente')} aria-disabled={playing && chapter !== 0}
            onClick={() => step.current(1)}>→</button>
        </nav>
        <output className="story-percentage" aria-live="off" aria-label={english ? 'Story progress' : 'Progreso de la historia'}>{Math.round(chapter / lastChapter * 100)}%</output>
      </div>
    <div className="sr-only">{summary[language].map(([heading, body]) => <p key={heading}>{heading} {body}</p>)}</div>
  </section>;
}
