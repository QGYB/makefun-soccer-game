export const pitch = { width: 106, height: 68, mouth: 9, bar: 2.5 };
export const teams = [
  { name: 'Kingsford Athletic', short: 'KNG', shirt: '#ed345e', shade: '#8d143c', names: ['Vale','Kerr','Okoro','Silva','Ward','Reyes','Cole'] },
  { name: 'Northgate United', short: 'NGU', shirt: '#416fff', shade: '#2039a3', names: ['Shaw','Grant','Ito','Doyle','Adeyemi','Voss','Blake'] },
];
export const formation = [[5,34],[23,16],[24,50],[44,10],[43,34],[44,57],[59,34]];
export const numbers = [1, 4, 5, 7, 8, 11, 9];
export const clockRate = 12;
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const gap = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
export const other = team => 1-team;
export function randomFrom(seed) {
  let n = seed >>> 0;
  return () => ((n = (Math.imul(n,1664525)+1013904223) >>> 0) / 4294967296);
}
export function timeText(seconds) {
  const n = Math.floor(seconds);
  return [Math.floor(n/60), n%60].map(v => String(v).padStart(2,'0')).join(':');
}
