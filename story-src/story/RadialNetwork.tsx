import {staticFile} from 'remotion';
import {progress} from '../motion';
import {C} from './design';
import {apps} from './Challenge';
import {useStoryCopy} from './copy';


const center = {x: 1250, y: 560};
const nodes = [
  {name: 'Tareas manuales', x: 462, y: 670, icon: 'tasks', angle: -90},
  {name: 'Información aislada', x: 950, y: 500, icon: 'data', angle: -135},
  {name: 'Datos duplicados', x: 950, y: 811, icon: 'data', angle: 180},
  ...apps.map((app, i) => ({...app, angle: [-45, 0, 45, 90, 135][i]})),
];

export const RadialNetwork = ({f}: {f: number}) => {
  const t = useStoryCopy();
  const align = progress(f, 608, 661);
  const connect = progress(f, 628, 677);
  const pulse = progress(f, 662, 700);
  const hub = progress(f, 614, 650);
  return <>
    <g fontFamily="Arial, sans-serif">
      <ellipse cx={center.x} cy={center.y} rx={385} ry={338} fill="none"
        stroke={C.moss} strokeWidth={2} opacity={align * 0.28}/>
      {nodes.map(node => {
        const angle = node.angle * Math.PI / 180;
        const x = node.x + (center.x + Math.cos(angle) * 385 - node.x) * align;
        const y = node.y + (center.y + Math.sin(angle) * 338 - node.y) * align;
        const dotX = x + (center.x - x) * pulse;
        const dotY = y + (center.y - y) * pulse;
        return <g key={node.name}>
          <line x1={x} y1={y} x2={x + (center.x - x) * connect} y2={y + (center.y - y) * connect}
            stroke={C.moss} strokeWidth={3} opacity={connect * 0.7}/>
          <circle cx={dotX} cy={dotY} r={7} fill={C.forest} opacity={connect * (1 - pulse)}/>
          <g transform={`translate(${x} ${y})`}>
            <rect x={-82} y={-50} width={164} height={100} rx={24} fill="#fffef8" stroke={C.moss} strokeOpacity={0.45}/>
            {node.icon === 'data' ? <g transform="translate(0 -10)" fill="none" stroke={C.forest} strokeWidth={3}>
              <ellipse cy={-12} rx={21} ry={8}/><path d="M-21 -12 V13 C-21 24 21 24 21 13 V-12 M-21 0 C-21 11 21 11 21 0"/>
            </g> : node.icon === 'tasks' ? <g fill="none" stroke={C.forest} strokeWidth={3} strokeLinecap="round">
              <rect x={-18} y={-30} width={36} height={41} rx={5}/><path d="M-9 -18 H9 M-9 -9 H9 M-9 0 H4"/>
            </g> : <image href={staticFile(`assets/apps/${node.icon}.svg`)} x={-23} y={-36} width={46} height={46}/>}
            <text y={34} textAnchor="middle" fill={C.ink} fontSize={node.icon === 'data' ? 16 : 20}>{t(node.name)}</text>
          </g>
        </g>;
      })}
      <g transform={`translate(${center.x} ${center.y}) scale(${0.75 + hub * 0.25})`} opacity={hub}>
        <circle r={143} fill={C.mint} opacity={0.42}/>
        <circle r={116} fill={C.forest}/>
        <image href={staticFile('assets/story/handcode-symbol-color-dark.svg')} x={-102} y={-102} width={204} height={204}/>
      </g>
    </g>
  </>;
};
