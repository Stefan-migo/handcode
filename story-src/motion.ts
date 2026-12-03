import {Easing, interpolate} from 'remotion';

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const progress = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease,
  });
export const visibility = (frame: number, start: number, end: number, fade = 9) =>
  interpolate(frame, [start, start + fade, end - fade, end], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
export const polar = (angle: number, radius: number) => {
  const radians = angle * Math.PI / 180;
  return `${Math.cos(radians) * radius},${Math.sin(radians) * radius}`;
};
