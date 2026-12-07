import { drawStadium } from './pitch.js';
import { drawPlayers } from './players.js';
import { drawBall } from './ball.js';

const cream = '#fff5db';
const gold = '#ffce75';
const steel = '#aebbd3';
const panel = '#121a2c';

function text(ctx, value, x, y, size, color = cream, weight = 800, align = 'left') {
  ctx.font = weight + ' ' + size + 'px system-ui';
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function block(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function clock(seconds) {
  return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function scorebug(ctx, match) {
  block(ctx, 48, 23, 1184, 76, '#090e1bdc');
  block(ctx, 48, 23, 1184, 2, '#687189');
  block(ctx, 48, 23, 211, 2, gold);
  text(ctx, 'COMEBACK KINGS', 68, 54, 19);
  text(ctx, 'KINGSFORD PARK', 69, 78, 11, steel, 750);
  block(ctx, 319, 36, 228, 49, '#9f2145');
  block(ctx, 733, 36, 228, 49, '#2947a7');
  text(ctx, 'KINGSFORD', 340, 66, 20);
  text(ctx, 'NORTHGATE', 939, 66, 20, cream, 850, 'right');
  block(ctx, 544, 33, 192, 55, '#202b43');
  block(ctx, 597, 41, 86, 39, '#10182a');
  text(ctx, String(match.score[0]), 571, 73, 32, cream, 900, 'center');
  text(ctx, String(match.score[1]), 709, 73, 32, cream, 900, 'center');
  text(ctx, clock(match.seconds), 640, 68, 23, gold, 900, 'center');
  text(ctx, match.mode === 'full' ? 'FULL MATCH' : 'COMEBACK', 1207, 54, 15, gold, 850, 'right');
  text(ctx, match.direction > 0 ? 'KINGSFORD ATTACKS  →' : '←  KINGSFORD ATTACKS', 1207, 77, 11, steel, 750, 'right');
}

function meter(ctx, label, value, x, accent) {
  text(ctx, label, x, 651, 12, cream, 850);
  text(ctx, Math.round(value * 100) + '%', x + 230, 651, 12, accent, 900, 'right');
  for (let i = 0; i < 14; i++) {
    const fill = Math.max(0, Math.min(1, value * 14 - i));
    block(ctx, x + i * 16.5, 661, 13, 7, '#344059');
    if (fill) block(ctx, x + i * 16.5, 661, 13 * fill, 7, accent);
  }
}

function controlDeck(ctx, match, muted) {
  block(ctx, 48, 626, 1184, 69, '#10182a');
  block(ctx, 48, 626, 1184, 2, '#687189');
  meter(ctx, 'CROWD BELIEF', match.belief, 69, gold);
  meter(ctx, 'NO. ' + match.active.number + '  /  ' + (match.charge > 0 ? 'SHOT POWER' : 'STAMINA'), match.charge || match.active.stamina, 326, '#74dcc9');
  text(ctx, 'SUBS', 588, 651, 12, cream);
  text(ctx, match.subs + ' / 2', 588, 675, 19, gold);
  text(ctx, 'MOVE', 664, 649, 11, steel);
  text(ctx, 'PASS', 780, 649, 11, steel);
  text(ctx, 'CHARGE SHOT', 884, 649, 11, steel);
  text(ctx, 'PRESS', 1029, 649, 11, steel);
  text(ctx, muted ? 'SOUND OFF' : 'SOUND ON', 1173, 649, 11, steel, 800, 'center');
  text(ctx, 'ARROWS / WASD', 664, 674, 12);
  text(ctx, 'SPACE / X', 780, 674, 12);
  text(ctx, 'HOLD SHIFT / Z', 884, 674, 12);
  text(ctx, 'S', 1030, 674, 12);
  text(ctx, 'M', 1173, 674, 12, cream, 800, 'center');
}

function caption(ctx, label, detail) {
  const x = 443;
  block(ctx, x, 170, 394, 70, '#10182aee');
  block(ctx, x, 170, 394, 3, gold);
  text(ctx, label, 640, 201, 23, gold, 900, 'center');
  text(ctx, detail, 640, 223, 13, cream, 750, 'center');
}

function finalCard(ctx, match) {
  const [home, away] = match.score;
  block(ctx, 434, 244, 412, 235, '#070d1b86');
  block(ctx, 442, 236, 396, 230, panel);
  block(ctx, 442, 236, 396, 4, gold);
  text(ctx, 'FULL TIME  /  KINGSFORD PARK', 640, 270, 13, gold, 900, 'center');
  const result = home > away ? (match.mode === 'comeback' ? 'COMEBACK COMPLETE' : 'KINGSFORD WINS') : home === away ? 'HONOURS EVEN' : 'NORTHGATE WINS';
  text(ctx, result, 640, 316, 31, cream, 950, 'center');
  text(ctx, 'KINGSFORD  ' + home + '–' + away + '  NORTHGATE', 640, 350, 16, steel, 850, 'center');
  text(ctx, match.passes + ' PASSES  /  ' + match.tackles + ' TACKLES  /  ' + match.onTarget + ' ON TARGET', 640, 379, 12, cream, 720, 'center');
}

export function drawBroadcast(ctx, match, time, menu, muted) {
  drawStadium(ctx, !menu && match.phase === 'goal', time);
  drawPlayers(ctx, match.players, match.active, match.ball.owner, match.charge, match.aim);
  drawBall(ctx, match.ball);
  if (menu) block(ctx, 0, 103, 1280, 520, '#10172857');
  scorebug(ctx, match);
  controlDeck(ctx, match, muted);
  if (menu) return;
  if (match.phase === 'fulltime') finalCard(ctx, match);
  else if (match.phase === 'goal') caption(ctx, match.goalTeam ? 'NORTHGATE SCORES' : 'GOAL FOR KINGSFORD!', match.goalTeam ? 'UNITED EXTEND THEIR LEAD' : 'THE PARK ERUPTS');
  else if (match.phase === 'halftime') caption(ctx, 'HALF-TIME', 'TEAMS SWAP ENDS');
  else if (match.phase === 'kickoff') caption(ctx, 'KICK-OFF', match.mode === 'comeback' ? '20 MINUTES TO TURN IT AROUND' : 'KINGSFORD ATHLETIC v NORTHGATE UNITED');
  else if (match.phase === 'restart') caption(ctx, 'BALL OUT', 'PLAY RESTARTS FROM THE TOUCHLINE');
  else if (match.messageTime > 0) {
    block(ctx, 508, 566, 264, 22, '#121a2cda');
    text(ctx, match.message, 640, 582, 12, gold, 850, 'center');
  }
}
