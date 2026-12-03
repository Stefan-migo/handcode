import {staticFile} from 'remotion';
import {progress} from '../motion';
import {C} from './design';
import {Headline} from './Primitives';

const satellites = [
  {angle: -2.35, radius: 276, color: C.paper, shape: 'M-31 8 C-39 -12 -18 -32 7 -25 C24 -20 37 6 23 19 C10 30 4 5 -12 17 C-20 23 -28 19 -31 8Z'},
  {angle: 0.36, radius: 282, color: C.mint, shape: 'M-30 19 C-43 6 -16 -28 12 -27 C29 -27 37 -15 27 -6 C18 1 4 -2 -2 10 C-8 24 -20 29 -30 19Z'},
  {angle: 1.95, radius: 310, color: C.paper, shape: 'M0 -27 C8 -11 28 -12 28 0 C28 12 8 11 0 27 C-8 11 -28 12 -28 0 C-28 -12 -8 -11 0 -27Z'},
];

export const Idea = ({f}: {f: number}) => {
  const grow = progress(f, 0, 40);
  const open = progress(f, 27, 91);
  const morph = progress(f, 43, 85);
  const light = progress(f, 75, 101);
  return <>
    <Headline f={f} at={8} lines={['Todo empieza con algo', 'que querés lanzar', 'o mejorar.']} y={420} size={74}/>
    <g transform={`translate(1350 500) scale(${0.65 + grow * 0.35})`} opacity={grow}>
      <path d="M-260 -66 C-244 -235 -30 -287 142 -216 C301 -153 301 8 226 136 C140 289 -122 281 -235 148 C-285 88 -282 11 -260 -66Z"
        fill="none" stroke={C.moss} strokeWidth={2} opacity={0.57}/>
      <path d="M-307 -108 C-234 -304 10 -339 206 -231 C363 -141 362 66 246 220 C113 361 -152 328 -265 183 C-336 93 -347 -6 -307 -108Z"
        fill="none" stroke={C.moss} strokeWidth={1.5} opacity={0.32}/>
      <circle cy={-28} r={160} fill={C.mint} opacity={light * 0.09}/>
      <g fill="none" stroke={C.mint} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-56 104 C-56 65 -115 43 -115 -31 C-115 -98 -65 -148 0 -148 C65 -148 115 -98 115 -31 C115 43 56 65 56 104 Z"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - morph} opacity={morph}/>
        <path d="M-49 125 H49 M-37 146 H37 M-20 166 H20" opacity={light}/>
        <path d="M0 -176 V-199 M-127 -132 L-146 -151 M127 -132 L146 -151" opacity={light * 0.8}/>
      </g>
      <image href={staticFile('assets/story/handcode-symbol-color-dark.svg')} x={-198} y={-198} width={396} height={396}
        transform={`translate(0 ${-28 * morph}) scale(${1 - 0.57 * morph})`}/>
      {satellites.map(({angle, radius, color, shape}) => {
        const phase = angle + (f - 27) * 0.008;
        return <path key={angle} d={shape}
          fill={color} opacity={open} transform={`translate(${Math.cos(phase) * radius * (0.68 + 0.32 * open)} ${Math.sin(phase) * radius * (0.68 + 0.32 * open)}) rotate(${phase * 57.3 + 60})`}/>;
      })}
    </g>
  </>;
};
