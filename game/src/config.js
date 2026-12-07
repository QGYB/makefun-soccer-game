export const field = { left: 152, right: 1128, top: 176, bottom: 602, cx: 640, cy: 389, mouth: 57, depth: 36 };
export const teams = [
  { name: 'HARBOUR LIGHTS', short: 'HL', kit: '#ffc36a', trim: '#6f392c', dark: '#ee9d49' },
  { name: 'DOCKSIDE ROVERS', short: 'DR', kit: '#66e2dc', trim: '#163e50', dark: '#34aeb5' },
];
export const halfSeconds = 90;
export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const direction = (state, team) => (team === 0 ? 1 : -1) * (state.half === 1 ? 1 : -1);
export function unit(x, y) {
  const length = Math.hypot(x, y);
  return length ? { x: x / length, y: y / length } : { x: 0, y: 0 };
}
export const buttons = {
  amateur: { x: 432, y: 428, w: 202, h: 45 },
  pro: { x: 646, y: 428, w: 202, h: 45 },
  start: { x: 432, y: 488, w: 416, h: 53 },
  resume: { x: 473, y: 444, w: 334, h: 53 },
  restart: { x: 473, y: 470, w: 334, h: 53 },
};
