import { createMatch } from './match.js';
import { selectPlayer } from './players.js';

export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function stageShot(name, seed = 1) {
  if (!['start', 'play', 'goal', 'end'].includes(name)) return null;
  const random = seeded(seed);
  const state = createMatch('Amateur', name === 'start' ? 'title' : name === 'end' ? 'end' : 'playing');
  if (name === 'start') return state;

  const action = [
    [192, 378], [326, 277], [405, 493], [620, 253], [590, 540], [707, 412],
    [1094, 384], [937, 497], [975, 306], [762, 528], [760, 279], [849, 365],
  ];
  const finish = [
    [191, 376], [339, 267], [429, 479], [701, 260], [861, 522], [1012, 397],
    [1082, 416], [925, 477], [1000, 302], [695, 525], [775, 288], [942, 362],
  ];
  for (const [index, player] of state.players.entries()) {
    const [x, y] = (name === 'play' ? action : finish)[index];
    player.x = x + (random() - 0.5) * 14;
    player.y = y + (random() - 0.5) * 14;
    player.stamina = 0.59 + random() * 0.41;
  }
  const goal = name === 'goal';
  Object.assign(state.ball, { owner: null, x: goal ? 1144 : 813, y: goal ? 366 : 326,
    z: goal ? 11 : 0, vx: goal ? 0 : 365, vy: goal ? 0 : -115 });
  state.ball.trail = Array.from({ length: 11 }, (_, i) => ({
    x: state.ball.x - (i + 1) * 6, y: state.ball.y + (i + 1) * 2, z: state.ball.z,
  }));
  state.controlled = selectPlayer(state);
  state.score = name === 'play' ? [1, 0] : goal ? [2, 1] : [3, 2];
  state.half = name === 'end' ? 2 : 1;
  state.elapsed = name === 'play' ? 68.4 : goal ? 84.6 : 90;
  state.time = 2 + random();
  if (goal) {
    state.phase = 'goal';
    state.timer = 1.62;
  }
  return state;
}
