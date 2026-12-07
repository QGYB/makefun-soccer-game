import { field } from './pitch.js';

export function createBall(owner) {
  return { x: owner.x, y: owner.y, z: 0, vx: 0, vy: 0, vz: 0, owner, lock: 0, trail: [], kind: '', team: owner.team };
}

export function kick(ball, dx, dy, strength, lift, kind) {
  const length = Math.hypot(dx, dy) || 1;
  ball.team = ball.owner.team;
  ball.source = ball.owner;
  ball.owner = null;
  ball.kind = kind;
  ball.vx = dx / length * strength;
  ball.vy = dy / length * strength;
  ball.vz = lift;
  ball.lock = .13;
  ball.trail = [];
}

export function advanceBall(ball, dt) {
  ball.lock -= dt;
  if (ball.owner) {
    const p = ball.owner;
    ball.x = p.x + p.faceX * 17;
    ball.y = p.y + p.faceY * 17;
    ball.z = 0;
    ball.trail.length = 0;
    return null;
  }
  ball.trail.unshift({ x: ball.x, y: ball.y - ball.z });
  if (ball.trail.length > 12) ball.trail.pop();
  const oldX = ball.x;
  const oldY = ball.y;
  const oldZ = ball.z;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  if (ball.z > 0 || ball.vz > 0) {
    ball.z += ball.vz * dt;
    ball.vz -= 430 * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      ball.vz = ball.vz < -44 ? -ball.vz * .32 : 0;
    }
  }
  const drag = Math.exp(-dt * (ball.z > 0 ? .23 : 1.05));
  ball.vx *= drag;
  ball.vy *= drag;
  if (ball.x < field.left || ball.x > field.right) {
    const edge = ball.x < field.left ? field.left : field.right;
    const progress = (edge - oldX) / (ball.x - oldX);
    const y = oldY + (ball.y - oldY) * progress;
    const z = oldZ + (ball.z - oldZ) * progress;
    if (Math.abs(y - field.mid) < field.mouth - 5 && z <= 42) {
      ball.x = edge + (edge === field.left ? -13 : 13);
      ball.y = y;
      ball.z = z;
      return { goal: edge === field.right ? 1 : -1 };
    }
    return { out: true };
  }
  if (ball.y < field.top || ball.y > field.bottom) return { out: true };
  return null;
}

export function drawBall(ctx, ball) {
  for (let i = ball.trail.length - 1; i >= 0; i--) {
    const point = ball.trail[i];
    ctx.fillStyle = 'rgba(255,228,164,' + (.35 * (1 - i / 13)) + ')';
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4.8 - i * .27, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#081923a0';
  ctx.beginPath();
  ctx.ellipse(ball.x + 3 + ball.z * .17, ball.y + 5, 7, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(ball.x, ball.y - ball.z);
  ctx.shadowColor = '#fff4b9';
  ctx.shadowBlur = 11;
  ctx.fillStyle = '#fff9da';
  ctx.strokeStyle = '#241c2b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 6.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#333043';
  ctx.fillRect(-2, -2, 4, 4);
  ctx.fillRect(3, 2, 2, 2);
  ctx.restore();
}
