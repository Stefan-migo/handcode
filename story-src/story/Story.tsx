import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {progress} from '../motion';
import {C, ends, lerp, sceneOpacity, starts, storyBackground, storyFrameAt} from './design';
import {Idea} from './Idea';
import {Challenge} from './Challenge';
import {Connection} from './Connection';
import {Product} from './Product';
import {Network} from './Network';
import {NextStep} from './NextStep';
import {StoryLanguageContext, translateStory, type StoryLanguage} from './copy';

const scenes = [Idea, Challenge, Connection, Product, Network, NextStep];
const transitionFrames = [120, 270, 390, 600, 810, 960];
const colors = [C.ink, C.ink, C.paper, C.paper, C.forest, C.paper, C.ink];

export const Story = ({language = 'es', immersive = false, compact = false}: {
  language?: StoryLanguage; immersive?: boolean; compact?: boolean;
}) => {
  const physicalFrame = useCurrentFrame();
  const f = storyFrameAt(physicalFrame);
  const background = storyBackground(f);
  return <StoryLanguageContext.Provider value={language}><AbsoluteFill
    style={{backgroundColor: immersive ? 'transparent' : background, overflow: 'hidden'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute'}}>
      {scenes.map((Scene, i) => f >= starts[i] && f < ends[i] ?
        <g key={i} opacity={sceneOpacity(f, starts[i], ends[i])}>
          {i === 1 ? <Challenge f={f} compact={compact}/> : <Scene f={f}/>}
        </g> : null)}
    </svg>
    {f >= 960 && <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center',
      opacity: progress(f, 966, 995), transform: `translateY(${(1 - progress(f, 966, 998)) * 32}px)`}}>
      <Img src={staticFile('assets/story/handcode-horizontal-color-dark.svg')} style={{width: 1120}}/>
      <div style={{fontFamily: 'Arial, sans-serif', fontSize: 30, color: C.paper,
        marginLeft: 160, marginTop: -8, letterSpacing: 0.5,
        opacity: progress(f, 985, 1008)}}>{translateStory('Construido con intención.', language)}</div>
    </AbsoluteFill>}
    {!immersive && <svg width={1920} height={1080} style={{position: 'absolute', pointerEvents: 'none'}}>
      {transitionFrames.map((at, i) => {
        if (f < at - 12 || f > at + 12) return null;
        const p = lerp(f, at - 12, at + 12, 0, 1);
        return <g key={at} transform={`translate(${-1800 + p * 5520} 540)`}>
          <circle r={1300} fill={colors[i + 1]}/>
          <circle cx={-1320} r={45} fill={i % 2 ? C.forest : C.mint}/>
        </g>;
      })}
    </svg>}
  </AbsoluteFill></StoryLanguageContext.Provider>;
};
