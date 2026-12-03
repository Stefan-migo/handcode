import {staticFile} from 'remotion';
import {progress} from '../motion';
import {C} from './design';
import {Headline} from './Primitives';
import {useStoryCopy} from './copy';

export const apps = [
  {name: 'Gmail', icon: 'gmail', x: 1400, y: 420},
  {name: 'Notion', icon: 'notion', x: 1620, y: 540},
  {name: 'Excel', icon: 'excel', x: 1620, y: 665},
  {name: 'ChatGPT', icon: 'chatgpt', x: 1540, y: 790},
  {name: 'WhatsApp', icon: 'whatsapp', x: 1400, y: 915},
];

export const Challenge = ({f, compact = false}: {f: number; compact?: boolean}) => {
  const t = useStoryCopy();
  const appear = progress(f, 137, 169);
  const connect = progress(f, 152, 194);
  return <>
    <Headline f={f} at={124} lines={['Pero dar el próximo paso…']} y={225} size={82}/>
    <Headline f={f} at={161} lines={['puede ser complicado.']} y={325} size={82}/>
    <g opacity={appear} fontFamily="Arial, sans-serif">
      <path d="M610 620 C690 620 700 500 795 500 M610 720 C700 720 714 811 795 811"
        fill="none" stroke={C.moss} strokeWidth={4} strokeLinecap="round" pathLength={1}
        strokeDasharray={1} strokeDashoffset={1 - connect}/>
      <path d="M815 500 H850 M815 811 H850" stroke={C.mint} strokeWidth={3} strokeDasharray="3 8" opacity={connect}/>
      <rect x={315} y={555} width={295} height={230} rx={32} fill={C.forest} stroke={C.moss}/>
      <g transform="translate(462 634)" fill="none" stroke={C.mint} strokeWidth={5} strokeLinecap="round">
        <rect x={-49} y={-42} width={70} height={86} rx={9} opacity={0.4}/>
        <rect x={-22} y={-53} width={70} height={86} rx={9} fill={C.forest}/>
        <path d="M-6 -28 H31 M-6 -8 H31 M-6 12 H17"/>
      </g>
        <text x={462} y={746} textAnchor="middle" fontSize={compact ? 60 : 31} fill={C.paper}>
          {compact ? t('Tareas manuales').split(' ').map((word, j) => <tspan key={j} x={462} dy={j ? 66 : 0}>{word}</tspan>) : t('Tareas manuales')}
        </text>
      {[500, 811].map((y, i) => <g key={y} transform={`translate(950 ${y})`} opacity={progress(f, 149 + i * 9, 182 + i * 9)}>
        <rect x={-100} y={-95} width={200} height={190} rx={30} fill={C.forest} stroke={C.moss}/>
        <g transform="translate(0 -17)" fill="none" stroke={C.mint} strokeWidth={4}>
          <ellipse cy={-25} rx={38} ry={13}/>
          <path d="M-38 -25 V26 C-38 44 38 44 38 26 V-25 M-38 0 C-38 18 38 18 38 0"/>
        </g>
        <text y={65} textAnchor="middle" fontSize={compact ? 54 : 20} fill={C.paper}>
          {compact ? t(i === 0 ? 'Información aislada' : 'Datos duplicados').split(' ').map((word, j) => <tspan key={j} x={0} dy={j ? 60 : 0}>{word}</tspan>) : t(i === 0 ? 'Información aislada' : 'Datos duplicados')}
        </text>
      </g>)}
      {apps.map(({name, icon, x, y}, i) => {
        const show = progress(f, 169 + i * 7, 197 + i * 7);
        const fromY = i < 2 ? 500 : 811;
        return <g key={name} opacity={show}>
          <path d={`M1050 ${fromY} C1150 ${fromY} ${x - 220} ${y} ${x - 141} ${y}`}
            fill="none" stroke={C.moss} strokeWidth={3} strokeDasharray="6 10"/>
          <circle cx={x - 141} cy={y} r={5} fill={C.mint}/>
          <rect x={x - 119} y={y - 50} width={238} height={100} rx={23} fill="#182720" stroke={C.moss}/>
          <rect x={x - 99} y={y - 28} width={56} height={56} rx={14} fill={C.paper}/>
          <image href={staticFile(`assets/apps/${icon}.svg`)} x={x - 91} y={y - 20} width={40} height={40}/>
          <text x={x - 27} y={y + 10} fontSize={29} fill={C.paper}>{t(name)}</text>
        </g>;
      })}
    </g>
  </>;
};
