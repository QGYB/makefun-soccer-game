import { field } from './pitch.js';

const lineup = [[.035, .50, 1], [.24, .31, 4], [.24, .69, 5], [.43, .17, 7], [.50, .50, 8], [.43, .83, 11], [.65, .43, 9]];
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createTeams(direction, late) {
  return [0, 1].flatMap(team => lineup.map(([depth, lane, number]) => {
    const attack = team ? -direction : direction;
    const x = field.left + (field.right - field.left) * (attack > 0 ? depth : 1 - depth);
    const y = field.top + (field.bottom - field.top) * lane;
    return { team, number, x, y, homeX: x, homeY: y, stamina: late ? (team ? .76 : .64 + number % 4 * .07) : 1, faceX: attack, faceY: 0 };
  }));
}

export function movePlayer(player, dx, dy, dt, speed) {
  const length = Math.hypot(dx, dy);
  if (length < .01) return;
  const pace = speed * (.61 + player.stamina * .39);
  player.faceX = dx / length;
  player.faceY = dy / length;
  const step = Math.min(pace * dt, length);
  player.x = clamp(player.x + step * player.faceX, field.left + 10, field.right - 10);
  player.y = clamp(player.y + step * player.faceY, field.top + 10, field.bottom - 10);
  player.stamina = Math.max(.28, player.stamina - dt * .0045);
}

export function drawPlayers(ctx, players, active, carrier, charge, aim) {
  for (const p of [...players].sort((a, b) => a.y - b.y)) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = '#0b192577';
    ctx.beginPath();
    ctx.ellipse(7, 10, 16, 8, .34, 0, Math.PI * 2);
    ctx.fill();
    if (p === active) {
      ctx.strokeStyle = '#ffd480';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 6, 21, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd480';
      ctx.beginPath();
      ctx.moveTo(-6, -27);
      ctx.lineTo(6, -27);
      ctx.lineTo(0, -20);
      ctx.fill();
      if (carrier === p && charge > 0) {
        ctx.strokeStyle = '#ffe3a7';
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.moveTo(aim.x * 23, aim.y * 23);
        ctx.lineTo(aim.x * (48 + 70 * charge), aim.y * (48 + 70 * charge));
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.fillStyle = '#10172c';
    ctx.fillRect(-9, 7, 6, 9);
    ctx.fillRect(3, 7, 6, 9);
    const kit = ctx.createLinearGradient(0, -13, 0, 12);
    kit.addColorStop(0, p.number === 1 ? (p.team ? '#74dcc9' : '#e4b755') : (p.team ? '#618fff' : '#f95a77'));
    kit.addColorStop(1, p.number === 1 ? (p.team ? '#247463' : '#a86e2a') : (p.team ? '#233ba8' : '#a3193e'));
    ctx.fillStyle = kit;
    ctx.strokeStyle = p.team ? '#9db7ff' : '#ff9caa';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-13, -11, 26, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ['#e2a57d', '#b77854', '#835437'][p.number % 3];
    ctx.beginPath();
    ctx.arc(p.faceX * 3, -11 + p.faceY * 3, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '900 12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(p.number, 0, 8);
    ctx.restore();
  }
}
