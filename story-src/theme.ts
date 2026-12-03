import {storyBackground, storyFrameAt} from './story/design';

const properties = ['--scene-bg', '--scene-fg', '--scene-muted', '--scene-line', '--scene-accent', '--scene-logo-filter'];
const rgb = (color: string): number[] => color.startsWith('#') ?
  [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)) :
  color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
const luminance = (color: string) => rgb(color).map(v => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a: string, b: string) => {
  const x = luminance(a); const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
export function storyTheme(frame: number) {
  const bg = storyBackground(storyFrameAt(frame));
  const dark = contrast(bg, '#101412') > contrast(bg, '#F0EDE2');
  let fg = dark ? '#101412' : '#F0EDE2';
  if (contrast(bg, fg) < 4.5) fg = contrast(bg, '#000000') > contrast(bg, '#ffffff') ? '#000000' : '#ffffff';
  const muted = dark ? '#4E6154' : '#A6AFA6';
  const accent = dark ? '#193F32' : '#A6DAB5';
  return [bg, fg, contrast(bg, muted) >= 4.5 ? muted : fg,
    dark ? '#10141225' : '#F0EDE225', contrast(bg, accent) >= 4.5 ? accent : fg, dark ? 'brightness(0)' : 'none'];
}
export function applyStoryTheme(frame: number) {
  const values = storyTheme(frame);
  properties.forEach((key, i) => document.documentElement.style.setProperty(key, values[i]));
}
export function resetStoryTheme() {
  properties.forEach(key => document.documentElement.style.removeProperty(key));
}
