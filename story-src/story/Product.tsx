import {staticFile} from 'remotion';
import {progress} from '../motion';
import {C, lerp} from './design';
import {Check, Headline} from './Primitives';
import {useStoryCopy} from './copy';

export const Product = ({f}: {f: number}) => {
  const t = useStoryCopy();
  const build = progress(f, 398, 451);
  const click = progress(f, 514, 538);
  return <>
    <Headline f={f} at={400} lines={['Ideas que', 'se vuelven', 'productos.']} light y={400} size={86}/>
    <g transform={`translate(${760 + (1 - build) * 120} ${245 + (1 - build) * 100}) rotate(${(1 - build) * 10} 490 300)`} opacity={build}>
      <rect x={12} y={22} width={1000} height={610} rx={34} fill={C.forest} opacity={0.09}/>
      <rect width={1000} height={610} rx={34} fill="#fffef8" stroke={C.forest} strokeWidth={2}/>
      <path d="M0 70 H1000" stroke={C.forest} strokeOpacity={0.14}/>
      {[0, 1, 2].map(i => <circle key={i} cx={34 + i * 22} cy={35} r={6} fill={C.moss} opacity={0.35}/>) }
      <rect x={390} y={23} width={220} height={24} rx={12} fill={C.paper}/>
      <rect x={26} y={96} width={195} height={486} rx={19} fill={C.forest}/>
      <image href={staticFile('assets/story/handcode-horizontal-color-dark.svg')} x={40} y={110} width={166} height={56}/>
      {[0, 1, 2, 3].map(i => <rect key={i} x={49} y={200 + i * 58} width={135 - i * 9} height={12} rx={6} fill={C.mint} opacity={i ? 0.25 : 0.9}/>)}
      <g opacity={progress(f, 436, 461)}>
        <rect x={255} y={110} width={300} height={22} rx={11} fill={C.forest}/>
        <rect x={255} y={151} width={220} height={10} rx={5} fill={C.moss} opacity={0.45}/>
        {[0, 1, 2].map(i => <g key={i} transform={`translate(${255 + i * 240},210)`}>
          <rect width={218} height={145} rx={18} fill={i === 0 ? C.mint : C.paper}/>
          <rect x={23} y={25} width={75} height={9} rx={4} fill={C.forest} opacity={0.4}/>
          <rect x={23} y={54} width={90 + i * 20} height={24} rx={8} fill={C.forest}/>
          <path d="M24 120 L65 105 L95 112 L132 94 L185 88" stroke={C.forest} strokeWidth={3} fill="none"/>
        </g>)}
      </g>
      <g opacity={progress(f, 458, 486)}>
        <rect x={255} y={385} width={460} height={192} rx={18} fill={C.paper}/>
        {[0, 1, 2, 3, 4, 5, 6].map(i => <rect key={i} x={285 + i * 59} y={540 - (50 + i * 11) * build} width={32}
          height={(50 + i * 11) * build} rx={6} fill={i === 6 ? C.forest : C.mint}/>)}
        <rect x={741} y={385} width={233} height={192} rx={18} fill={C.mint}/>
        <circle cx={857} cy={450} r={34} fill={C.forest}/>
        <g transform="translate(857 450)"><Check color={C.mint}/></g>
        <rect x={770} y={510} width={175} height={40} rx={20} fill={C.forest}/>
        <text x={857} y={536} textAnchor="middle" fontFamily="Arial" fontSize={17} fill={C.paper}>{t(click > 0.5 ? 'Listo' : 'Crear')}</text>
      </g>
      <g transform={`translate(${lerp(f, 483, 523, 1100, 860)} ${lerp(f, 483, 523, 700, 528)})`} opacity={progress(f, 482, 497)}>
        <circle r={14 + click * 30} fill="none" stroke={C.forest} strokeWidth={2} opacity={1 - click}/>
        <path d="M0 0 L0 33 L9 24 L18 43 L25 40 L15 20 L30 20 Z" fill={C.ink} stroke={C.paper} strokeWidth={2}/>
      </g>
    </g>
  </>;
};
