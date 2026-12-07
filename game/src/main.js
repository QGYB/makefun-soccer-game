import { bindInput } from './input.js';
import { createAudio } from './audio.js';
import { Match } from './match.js';
import { makeRenderer } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('match');
const input = bindInput(canvas);
const audio = createAudio();
const match = new Match(audio);
const render = makeRenderer(canvas.getContext('2d'));
const params = new URLSearchParams(location.search);
const staged = stageShot(params.get('shot'),match,Number(params.get('seed') || 1));

if (staged) render(match);
else {
  window.addEventListener('keydown', () => audio.unlock(),{once:true});
  canvas.addEventListener('pointerdown', () => audio.unlock(),{once:true});
  let last = performance.now(), accumulator = 0;
  function frame(now) {
    accumulator += Math.min(Math.max(0,now-last)/1000,0.12);
    last = now;
    while (accumulator>=1/120) {
      match.update(1/120,input);
      input.clear();
      accumulator -= 1/120;
    }
    render(match);
    audio.update(1/60,match.belief,match.state==='playing' || match.state==='goal');
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
