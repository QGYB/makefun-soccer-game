import { clamp, field, unit } from './config.js';

export function makeBall() {
  return { x: field.cx, y: field.cy, vx: 0, vy: 0, z: 0, vz: 0, owner: null, lock: 0, trail: [] };
}

export function kick(ball, x, y, power, lift = 0) {
  const aim = unit(x - ball.x, y - ball.y);
  ball.vx = aim.x * power;
  ball.vy = aim.y * power;
  ball.vz = lift;
  ball.owner = null;
  ball.lock = 0.14;
}

export function stepBall(ball, dt) {
  ball.lock = Math.max(0, ball.lock - dt);
  if (ball.owner) {
    const player = ball.owner;
    ball.x = clamp(player.x + player.fx * 14, field.left + 3, field.right - 3);
    ball.y = clamp(player.y + player.fy * 14, field.top + 3, field.bottom - 3);
    ball.vx = ball.vy = ball.z = ball.vz = 0;
    ball.trail.length = 0;
    return 0;
  }

  if (Math.hypot(ball.vx, ball.vy) > 160) {
    ball.trail.unshift({ x: ball.x, y: ball.y, z: ball.z });
    ball.trail.length = Math.min(ball.trail.length, 12);
  } else ball.trail.pop();

  const oldX = ball.x;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z = Math.max(0, ball.z + ball.vz * dt);
  ball.vz = ball.z > 0 ? ball.vz - 360 * dt : 0;
  const drag = Math.pow(ball.z > 0 ? 0.76 : 0.39, dt);
  ball.vx *= drag;
  ball.vy *= drag;

  for (const x of [field.left, field.right]) {
    for (const y of [field.cy - field.mouth, field.cy + field.mouth]) {
      const gap = Math.hypot(ball.x - x, ball.y - y);
      if (gap >= 10) continue;
      const normal = gap ? unit(ball.x - x, ball.y - y) : unit(oldX - x, 0);
      ball.x = x + normal.x * 10;
      ball.y = y + normal.y * 10;
      const impact = ball.vx * normal.x + ball.vy * normal.y;
      if (impact < 0) {
        ball.vx -= 1.8 * impact * normal.x;
        ball.vy -= 1.8 * impact * normal.y;
      }
    }
  }
  if (ball.x < field.left || ball.x > field.right) {
    if (Math.abs(ball.y - field.cy) < field.mouth - 7 && ball.z < 35) {
      return ball.x > field.cx ? 1 : -1;
    }
    ball.x = clamp(ball.x, field.left, field.right);
    ball.vx *= -0.72;
  }
  if (ball.y < field.top || ball.y > field.bottom) {
    ball.y = clamp(ball.y, field.top, field.bottom);
    ball.vy *= -0.72;
  }
  return 0;
}
