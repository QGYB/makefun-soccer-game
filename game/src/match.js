import { direction, field, halfSeconds } from './config.js';
import { makeBall, stepBall } from './physics.js';
import { makePlayers, selectPlayer, stepPlayers } from './players.js';

export function kickoff(state, team = state.half - 1) {
  state.ball = makeBall();
  state.players = makePlayers(state);
  const taker = state.players.find(player => player.team === team && player.number === 9);
  taker.x = field.cx - taker.fx * 15;
  state.ball.owner = taker;
  state.controlled = selectPlayer(state);
  state.possessionGrace = 1;
}

export function createMatch(difficulty = 'Amateur', screen = 'title') {
  const state = { difficulty, screen, phase: 'live', half: 1, elapsed: 0,
    score: [0, 0], timer: 0, scoring: 0, time: 0 };
  kickoff(state);
  return state;
}

export function advanceMatch(state, input, dt, sound) {
  if (state.screen !== 'playing') return;
  state.time += dt;
  if (state.phase !== 'live') {
    state.timer -= dt;
    if (state.timer > 0) return;
    if (state.phase === 'halftime') {
      state.half = 2;
      state.elapsed = 0;
    }
    kickoff(state, state.phase === 'goal' ? 1 - state.scoring : state.half - 1);
    state.phase = 'live';
    return;
  }
  state.elapsed = Math.min(halfSeconds, state.elapsed + dt);
  stepPlayers(state, input, dt, sound);
  const goal = stepBall(state.ball, dt);
  if (goal) {
    state.scoring = direction(state, 0) === goal ? 0 : 1;
    state.score[state.scoring]++;
    state.phase = 'goal';
    state.timer = 2.6;
    state.ball.vx = state.ball.vy = 0;
    sound('goal');
  } else if (state.elapsed >= halfSeconds) {
    sound('whistle');
    if (state.half === 2) state.screen = 'end';
    else {
      state.phase = 'halftime';
      state.timer = 3;
    }
  }
}

export function matchClock(state) {
  const seconds = Math.min(5400, Math.floor(((state.half - 1) * halfSeconds + state.elapsed) * 30 + 1e-7));
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}
