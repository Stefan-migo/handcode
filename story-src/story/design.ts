import {interpolate, interpolateColors} from 'remotion';
import {progress} from '../motion';

export const C = {ink: '#101412', mint: '#A6DAB5', paper: '#F0EDE2', forest: '#193F32', moss: '#5D7D63'};
export const storyBackground = (frame: number) => interpolateColors(frame,
  [0, 260, 280, 589, 609, 799, 819, 949, 969, 1080],
  [C.ink, C.ink, C.paper, C.paper, C.forest, C.forest, C.paper, C.paper, C.ink, C.ink]);
export const storyFrameAt = (frame: number) => {
  const afterOrders = frame - Math.min(30, Math.max(0, frame - 298));
  return afterOrders - Math.min(30, Math.max(0, afterOrders - 374));
};
export const toScrollFrame = (frame: number) => frame + (frame >= 298 ? 30 : 0) + (frame >= 374 ? 30 : 0);
export const starts = [0, 120, 270, 390, 600, 810, 960];
export const ends = [120, 270, 390, 600, 810, 960, 1080];
export const sceneOpacity = (f: number, start: number, end: number) =>
  (start === 0 ? 1 : progress(f, start, start + 14)) *
  (end === 1080 ? 1 : 1 - progress(f, end - 10, end));
export const lerp = (f: number, a: number, b: number, x: number, y: number) =>
  interpolate(f, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const route = 'M260 620 C540 620 500 420 760 420 S1010 710 1240 620 S1480 400 1670 450';
