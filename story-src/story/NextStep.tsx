import {staticFile} from 'remotion';
import {progress} from '../motion';
import {C} from './design';
import {Headline, Tile} from './Primitives';

export const NextStep = ({f}: {f: number}) => {
  const advance = progress(f, 832, 933);
  const x = 310 + advance * 1150;
  // Match the two quadratic bends in the visible road exactly.
  const y = x < 440 ? 820 : x < 640 ? 820 - 100 * ((x - 440) / 200) ** 2 :
    x < 840 ? 620 + 100 * (1 - (x - 640) / 200) ** 2 : 620;
  return <>
    <Headline f={f} at={817} lines={['Después del lanzamiento,', 'el trabajo sigue.']} light y={290} size={94}/>
    <path d="M-200 820 H440 Q540 820 640 720 T840 620 H2100" stroke={C.forest} strokeWidth={3} fill="none" opacity={0.2}/>
    <path d="M-200 820 H440 Q540 820 640 720 T840 620 H2100" stroke={C.forest} strokeWidth={4} fill="none"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress(f, 817, 878)}/>
    <g transform={`translate(${x} ${y})`}>
      <circle r={120} fill={C.mint} opacity={0.3}/>
      <Tile x={0} y={0} size={150} fill={C.forest} rotate={advance * 180}>
        <image href={staticFile('assets/story/handcode-symbol-color-dark.svg')} x={-55} y={-55}
          width={110} height={110} transform={`rotate(${-advance * 180})`}/>
      </Tile>
    </g>
    {[0, 1, 2].map(i => <g key={i} transform={`translate(${1150 + i * 170} ${340 - progress(f, 850 + i * 10, 900 + i * 10) * 65})`} opacity={1 - progress(f, 900, 945)}>
      <circle r={10 + i * 7} fill={C.forest} opacity={0.2}/>
    </g>)}
    <path d="M1700 592 L1728 620 L1700 648" stroke={C.forest} strokeWidth={5} fill="none"/>
  </>;
};
