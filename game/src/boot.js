import { StadiumAudio } from './audio.js';
import { drawBroadcast, clock } from './broadcast.js';
import { connectInput } from './input.js';
import { Match } from './match.js';
import { setShowcase } from './showcase.js';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const menu = document.querySelector('#menu');
const again = document.querySelector('#again');
const audio = new StadiumAudio();
const shot = new URLSearchParams(location.search).get('shot');
let frozen = ['kickoff', 'action', 'goal', 'fulltime'].includes(shot);
let match = new Match('comeback', audio);
let selecting = !frozen;
if (frozen) setShowcase(match, shot);
menu.hidden = !selecting;

function start(mode) {
  selecting = false;
  frozen = false;
  menu.hidden = true;
  again.hidden = true;
  input.clear();
  match = new Match(mode, audio);
  audio.start();
  audio.whistle();
}

const input = connectInput({
  playing: () => !selecting && match.phase !== 'fulltime',
  restart: () => { if (!selecting && match.phase === 'fulltime') start(match.mode); },
  sub: slot => { if (!selecting && !frozen) match.substitute(slot); },
  mute: () => audio.toggle(),
});
menu.addEventListener('click', event => {
  const button = event.target.closest('button[data-mode]');
  if (button) start(button.dataset.mode);
});
again.addEventListener('click', () => start(match.mode));

let previous = performance.now();
let elapsed = 0;
function frame(now) {
  const dt = Math.min(.035, (now - previous) / 1000);
  previous = now;
  elapsed += dt;
  if (!selecting && !frozen) match.update(dt, input.sample());
  again.hidden = selecting || match.phase !== 'fulltime';
  audio.crowd(match.belief, match.phase === 'goal', !selecting && match.phase !== 'fulltime');
  drawBroadcast(ctx, match, frozen ? 1.6 : elapsed, selecting, audio.muted);
  canvas.dataset.phase = selecting ? 'menu' : match.phase;
  canvas.dataset.clock = clock(match.seconds);
  canvas.dataset.score = match.score.join('-');
  canvas.dataset.passes = match.passes;
  canvas.dataset.tackles = match.tackles;
  canvas.dataset.onTarget = match.onTarget;
  canvas.dataset.direction = match.direction;
  canvas.dataset.subs = match.subs;
  canvas.dataset.possession = match.ball.owner?.team ?? 'loose';
  canvas.dataset.position = [Math.round(match.active.x), Math.round(match.active.y)].join(',');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
