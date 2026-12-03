import {staticFile} from 'remotion';
import {progress} from '../motion';
import {C} from './design';
import {Check, Headline} from './Primitives';
import {RadialNetwork} from './RadialNetwork';
import {useStoryCopy} from './copy';

export const Network = ({f}: {f: number}) => {
  const t = useStoryCopy();
  const second = f >= 705;
  const shift = progress(f, 696, 717);
  const delivery = progress(f, 716, 759);
  const registered = progress(f, 759, 777);
  return <>
    <Headline f={f} at={second ? 705 : 605} lines={second ? ['Menos pasos', 'manuales.'] : ['Herramientas', 'que se conectan.']} y={220} size={85}/>
    {shift < 1 && <g opacity={progress(f, 604, 622) * (1 - shift)}><RadialNetwork f={f}/></g>}
    {shift > 0 && <g opacity={shift} fontFamily="Arial, sans-serif">
      <path d="M456 647 H1260" stroke={C.moss} strokeWidth={4} strokeDasharray="8 13"/>
      <g transform={`translate(${456 + delivery * 872} 647)`}>
        <rect x={-93} y={-32} width={186} height={64} rx={20} fill={C.mint}/>
        <text y={9} textAnchor="middle" fontSize={24} fill={C.forest}>{t('Pedido #024')}</text>
      </g>
      <rect x={170} y={528} width={286} height={236} rx={30} fill={C.ink}/>
      <image href={staticFile('assets/apps/whatsapp.svg')} x={269} y={554} width={88} height={88}/>
      <text x={313} y={698} textAnchor="middle" fontSize={30} fill={C.paper}>WhatsApp</text>
      <rect x={1215} y={475} width={540} height={345} rx={34} fill={C.paper}/>
      <rect x={1239} y={500} width={492} height={70} rx={16} fill={C.forest}/>
      <image href={staticFile('assets/story/handcode-horizontal-color-dark.svg')} x={1252} y={505} width={166} height={56}/>
      <text x={1252} y={624} fill={C.forest} fontSize={29}>{t('Solicitudes')}</text>
      <g opacity={registered}>
        <rect x={1240} y={644} width={489} height={83} rx={16} fill={C.mint}/>
        <text x={1260} y={693} fill={C.ink} fontSize={26}>#024 · {t('Ana')}</text>
        <text x={1507} y={693} fill={C.forest} fontSize={23}>{t('Registrado')}</text>
        <g transform="translate(1680 684) scale(.5)"><Check color={C.forest}/></g>
      </g>

    </g>}
  </>;
};
