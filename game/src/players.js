import { clamp, direction, distance, field, unit } from './config.js';
import { kick } from './physics.js';

const formation = [
  [39, 54, 0], [164, -115, 4], [174, 115, 5],
  [300, -148, 7], [304, 150, 11], [420, 0, 9],
];

export function makePlayers(state) {
  return [0, 1].flatMap(team => formation.map(([depth, lane, number], slot) => {
    const facing = direction(state, team);
    const homeX = (facing === 1 ? field.left : field.right) + depth * facing;
    const homeY = field.cy + lane * (team ? -1 : 1);
    return { team, slot, number, homeX, homeY, x: homeX, y: homeY,
      fx: facing, fy: 0, stamina: 1, cooldown: 0 };
  }));
}

function nearest(players, target) {
  return players.reduce((best, player) => !best || distance(player, target) < distance(best, target) ? player : best, null);
}

export function selectPlayer(state) {
  const outfield = state.players.filter(player => player.team === 0 && player.slot);
  return state.ball.owner?.team === 0 && state.ball.owner.slot
    ? state.ball.owner : nearest(outfield, state.ball);
}

function movePlayer(player, aim, speed, dt, sprint = false) {
  const effort = Math.hypot(aim.x, aim.y);
  player.stamina = clamp(player.stamina + (sprint && effort ? -0.24 : 0.15) * dt, 0, 1);
  const pace = speed * (0.69 + 0.31 * player.stamina) * (sprint ? 1 + 0.42 * player.stamina : 1);
  player.x = clamp(player.x + aim.x * pace * dt, field.left + 11, field.right - 11);
  player.y = clamp(player.y + aim.y * pace * dt, field.top + 11, field.bottom - 11);
  if (effort) {
    player.fx = aim.x;
    player.fy = aim.y;
  }
}

function pass(state, player) {
  const opponents = state.players.filter(other => other.team !== player.team);
  const facing = direction(state, player.team);
  let best = null;
  let high = -Infinity;
  for (const other of state.players) {
    if (other === player || other.team !== player.team || !other.slot) continue;
    const length = distance(player, other);
    const space = distance(other, nearest(opponents, other));
    const score = (other.x - player.x) * facing * 0.42 + Math.min(space, 130) * 0.68
      - Math.abs(length - 165) * 0.54 - (length < 33 ? 100 : 0);
    if (score > high) {
      high = score;
      best = other;
    }
  }
  if (best) kick(state.ball, best.x + best.fx * 9, best.y + best.fy * 9,
    clamp(215 + distance(player, best) * 0.91, 265, 630));
}

function shoot(state, player, lift) {
  const facing = direction(state, player.team);
  const x = facing === 1 ? field.right + 19 : field.left - 19;
  const keeper = state.players.find(other => other.team !== player.team && !other.slot);
  const y = field.cy + (keeper.y >= field.cy ? -37 : 37);
  kick(state.ball, x, y, 565 + player.stamina * 85, lift);
}

function tackle(state, player, reach) {
  const carrier = state.ball.owner;
  if (!carrier || player.team === carrier.team || player.cooldown || distance(player, carrier) > reach) return false;
  state.ball.owner = player;
  state.possessionGrace = 0.48;
  player.cooldown = 0.82;
  carrier.cooldown = 0.42;
  return true;
}

export function stepPlayers(state, input, dt, sound) {
  const { ball, players } = state;
  const controlled = state.controlled = selectPlayer(state);
  const hunters = [controlled, nearest(players.filter(player => player.team === 1 && player.slot), ball)];
  const pro = state.difficulty === 'Pro';
  state.possessionGrace = Math.max(0, state.possessionGrace - dt);
  for (const player of players) {
    player.cooldown = Math.max(0, player.cooldown - dt);
    if (player === controlled) {
      const aim = input.press && !Math.hypot(input.move.x, input.move.y) && ball.owner !== player
        ? unit(ball.x - player.x, ball.y - player.y) : input.move;
      movePlayer(player, aim, 193, dt, input.sprint || input.press);
      if (ball.owner === player) {
        if (input.shoot) {
          shoot(state, player, 124);
          sound('shot');
        } else if (input.pass || input.mouseTap) {
          pass(state, player);
          sound('pass');
        }
      } else if ((input.tackle || input.mouseTap || input.press) && !state.possessionGrace && tackle(state, player, 34)) {
        sound('pass');
      }
      continue;
    }

    const facing = direction(state, player.team);
    const enemyGoal = facing === 1 ? field.right : field.left;
    let x = player.homeX + (ball.x - field.cx) * 0.32;
    let y = player.homeY + (ball.y - field.cy) * 0.23;
    if (!player.slot) {
      x = player.homeX;
      y = clamp(ball.y, field.cy - 42, field.cy + 42);
      if (!ball.owner && distance(player, ball) < 60) {
        x = ball.x;
        y = ball.y;
      }
      if (ball.owner === player) pass(state, player);
    } else if (ball.owner === player) {
      x = enemyGoal;
      y = field.cy + Math.sin(player.slot) * 38;
      if (Math.abs(enemyGoal - player.x) < (pro ? 275 : 210)
          && Math.abs(player.y - field.cy) < 133 && !state.possessionGrace) {
        shoot(state, player, pro ? 90 : 51);
        sound('shot');
      } else if (!state.possessionGrace && players.some(other => other.team !== player.team && distance(other, player) < 29)) {
        pass(state, player);
        sound('pass');
      }
    } else if (player === hunters[player.team] && ball.owner?.team !== player.team) {
      x = ball.x + ball.vx * 0.13;
      y = ball.y + ball.vy * 0.13;
      if (!state.possessionGrace && tackle(state, player, pro ? 25 : 19)) sound('pass');
    } else if (ball.owner?.team === player.team) {
      x += facing * (player.slot > 2 ? 102 : 48);
      y += Math.sin(state.elapsed * 1.8 + player.slot) * 30;
    }
    const speed = player.team ? (pro ? 179 : 132) : 153;
    movePlayer(player, distance(player, { x, y }) > 6 ? unit(x - player.x, y - player.y)
      : { x: 0, y: 0 }, speed, dt, player === hunters[player.team]);
  }

  if (!ball.owner && !ball.lock && ball.z < 14) {
    const candidate = nearest(players.filter(player => !player.cooldown), ball);
    if (candidate && distance(candidate, ball) < (candidate.slot ? 17 : 22)) {
      ball.owner = candidate;
      state.possessionGrace = candidate.team ? (pro ? 0.35 : 0.68) : 0.42;
    }
  }
}
