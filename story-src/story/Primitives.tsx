import type {ReactNode} from 'react';
import {progress} from '../motion';
import {C} from './design';
import {useStoryCopy} from './copy';

export const Spark = ({x, y, size = 80, color = C.mint, rotate = 0}: {
  x: number; y: number; size?: number; color?: string; rotate?: number;
}) => <path transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size / 100})`}
  d="M0 -100 C8 -20 20 -8 100 0 C20 8 8 20 0 100 C-8 20 -20 8 -100 0 C-20 -8 -8 -20 0 -100Z" fill={color}/>;

export const Tile = ({x, y, size = 120, fill = C.mint, rotate = 0, children}: {
  x: number; y: number; size?: number; fill?: string; rotate?: number; children?: ReactNode;
}) => <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
  <rect x={-size / 2} y={-size / 2 + 12} width={size} height={size} rx={size * 0.25} fill={C.ink} opacity={0.12}/>
  <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.25} fill={fill}/>
  {children}
</g>;

export const Headline = ({f, at, lines, light = false, x = 150, y = 260, size = 92}: {
  f: number; at: number; lines: string[]; light?: boolean; x?: number; y?: number; size?: number;
}) => {
  const t = useStoryCopy();
  return <g fill={light ? C.ink : C.paper} fontFamily="Arial, sans-serif" fontSize={size}
    fontWeight={600} letterSpacing={-4}>
  {lines.map((source, i) => {
    const line = t(source);
    const p = progress(f, at + i * 7, at + 22 + i * 7);
    return <text key={line} x={x} y={y + i * size * 1.12 + (1 - p) * 45} opacity={p}>{line}</text>;
  })}
  </g>;
};

export const CodeIcon = ({color = C.forest}: {color?: string}) => <g fill="none" stroke={color}
  strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
  <path d="M-19 -19 L-39 0 L-19 19 M19 -19 L39 0 L19 19 M7 -30 L-7 30"/>
</g>;

export const Check = ({color = C.forest}: {color?: string}) =>
  <path d="M-20 0 L-5 15 L23 -17" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round"/>;
