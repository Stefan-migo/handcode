import {progress} from '../motion';
import {C} from './design';
import {Headline} from './Primitives';
import {useStoryCopy} from './copy';

const orders = [
  {id: '#018', x: 748, y: 422, tilt: -7, ready: false},
  {id: '#019', x: 1118, y: 390, tilt: 6, ready: true},
  {id: '#020', x: 1465, y: 444, tilt: -5, ready: false},
  {id: '#021', x: 1225, y: 534, tilt: 4, ready: false},
  {id: '#022', x: 1522, y: 597, tilt: 8, ready: true},
  {id: '#023', x: 704, y: 687, tilt: 5, ready: true},
  {id: '#025', x: 1080, y: 720, tilt: -6, ready: false},
  {id: '#026', x: 1410, y: 763, tilt: 4, ready: true},
];

export const Connection = ({f}: {f: number}) => {
  const t = useStoryCopy();
  const appear = progress(f, 276, 291);
  const focus = progress(f, 289, 307);
  const organize = progress(f, 305, 330);
  const assign = progress(f, 339, 356);
  const move = progress(f, 352, 374);
  const handoff = progress(f, 375, 390);
  const x = 772 + move * 474;
  const y = 552 - move * 42;
  const width = 372 + focus * 58;
  const height = 96 + organize * 112;

  return <>
    <Headline f={f} at={277} lines={['Primero, entendamos', 'cómo trabajás.']} light y={225} size={96}/>
    <g fontFamily="Arial, sans-serif" opacity={appear}>
      <rect x={744} y={398} width={986} height={469} rx={34} fill="#fffef8"
        stroke={C.forest} strokeWidth={2} opacity={organize * (1 - handoff)}/>
      <g opacity={organize * (1 - handoff)}>
        <rect x={766} y={425} width={451} height={409} rx={27} fill={C.paper}/>
        <rect x={1240} y={425} width={463} height={409} rx={27} fill={C.mint} fillOpacity={0.3}/>
        <text x={792} y={478} fontSize={27} fill={C.forest}>{t('Pendientes')}</text>
        <text x={1268} y={478} fontSize={27} fill={C.forest}>{t('En curso')}</text>
        <circle cx={1180} cy={470} r={7} fill={C.moss}/>
        <circle cx={1667} cy={470} r={7} fill={C.forest}/>
      </g>
      {orders.map(({id, x, y, tilt, ready}, i) => {
        const enter = progress(f, 277 + i, 289 + i);
        return <g key={id} transform={`translate(${x} ${y + (1 - enter) * 24}) rotate(${tilt} 136 47)`}
          opacity={enter * (1 - focus * 0.35) * (1 - organize)}>
          <rect width={272} height={94} rx={22} fill={ready ? '#fffef8' : C.paper} stroke={C.moss} strokeOpacity={0.55}/>
          <text x={23} y={38} fontSize={26} fill={C.forest}>{id}</text>
          <text x={23} y={68} fontSize={21} fill={C.forest}>{t(ready ? 'Pedido listo' : 'Pendiente')}</text>
          {ready ? <path d="M222 49 l9 9 16 -17" fill="none" stroke={C.forest} strokeWidth={4} strokeLinecap="round"/>
            : <circle cx={235} cy={47} r={7} fill="#b8793a"/>}
        </g>;
      })}
      <g transform={`translate(${x} ${y})`} opacity={1 - handoff}>
        <rect x={5} y={9} width={width} height={height} rx={29} fill={C.forest} opacity={0.12 * focus}/>
        <rect width={width} height={height} rx={29} fill={C.mint} stroke={C.forest} strokeWidth={2 * focus}/>
        <text x={24} y={42} fontSize={28} fontWeight={600} fill={C.ink}>{t('Pedido #024')}</text>
        <text x={24} y={73} fontSize={21} fill={C.forest}>{t('Ana')}</text>
        <g opacity={organize}>
          <rect x={17} y={91} width={width - 34} height={99} rx={19} fill="#fffef8"/>
          <text x={35} y={123} fontSize={18} fill={C.moss}>{t('Estado')}</text>
          <text x={35} y={160} fontSize={22} fill={C.forest}>{t(assign < 0.5 ? 'Pendiente' : 'En curso')}</text>
          <path d="M195 108 V174" stroke={C.moss} strokeOpacity={0.25}/>
          <text x={216} y={123} fontSize={18} fill={C.moss}>{t('Responsable')}</text>
          <text x={216} y={160} fontSize={22} fill={C.forest}>{t(assign < 0.5 ? 'Sin asignar' : 'Lucía')}</text>
          <circle cx={width - 41} cy={152} r={8 + assign * 9} fill="none" stroke={C.forest}
            strokeWidth={3} opacity={Math.sin(Math.PI * assign)}/>
        </g>
      </g>
    </g>
  </>;
};
