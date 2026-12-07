import { buttons } from './config.js';
import { bindInput } from './input.js';
import { createMatch, advanceMatch } from './match.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('canvas');
const query = new URLSearchParams(location.search);
const seed = Number(query.get('seed') ?? 1);
const staged = stageShot(query.get('shot'), seed);
let state = staged ?? createMatch();
const render = createRenderer(canvas, seed);
const audio = createAudio();

function start() {
  state = createMatch(state.difficulty, 'playing');
  audio.unlock();
  audio.play('whistle');
}

const readInput = bindInput(canvas, (x, y) => {
  const inside = ({ x: left, y: top, w, h }) => x >= left && x <= left + w && y >= top && y <= top + h;
  if (staged) return true;
  if (state.screen === 'title') {
    if (inside(buttons.amateur)) state.difficulty = 'Amateur';
    if (inside(buttons.pro)) state.difficulty = 'Pro';
    if (inside(buttons.start)) start();
    return true;
  }
  if (state.screen === 'end') {
    if (inside(buttons.restart)) start();
    return true;
  }
  if (state.screen === 'paused') {
    if (inside(buttons.resume)) state.screen = 'playing';
    return true;
  }
  return false;
});

const step = 1 / 120;
let previous;
let accumulator = 0;
let pending = {};
function frame(now) {
  const input = readInput();
  accumulator += Math.min(0.08, (now - (previous ?? now)) / 1000);
  previous = now;
  if (state.screen === 'title') {
    if (input.amateur) state.difficulty = 'Amateur';
    if (input.pro) state.difficulty = 'Pro';
    if (input.start) start();
  } else if (state.screen === 'end' && (input.restart || input.start)) {
    start();
  } else if (input.pause && ['playing', 'paused'].includes(state.screen)) {
    state.screen = state.screen === 'playing' ? 'paused' : 'playing';
  }
  for (const action of ['pass', 'mouseTap', 'shoot', 'tackle']) {
    pending[action] = state.screen === 'playing' && (input[action] || pending[action]);
  }
  while (accumulator >= step) {
    advanceMatch(state, { move: input.move, sprint: input.sprint, press: input.press, ...pending }, step, audio.play);
    pending = {};
    accumulator -= step;
  }
  render(state);
  requestAnimationFrame(frame);
}

render(state);
if (!staged) requestAnimationFrame(frame);
