import { field } from './pitch.js';
import { clamp, distance, movePlayer } from './players.js';
import { kick } from './ball.js';

export function nearest(players, point) {
  return players.reduce((best, player) => !best || distance(player, point) < distance(best, point) ? player : best, null);
}

export function pickPass(players, sender, aim, attack) {
  let best;
  let bestValue = -Infinity;
  for (const candidate of players) {
    if (candidate.team !== sender.team || candidate === sender) continue;
    const length = distance(candidate, sender);
    const agreement = ((candidate.x - sender.x) * aim.x + (candidate.y - sender.y) * aim.y) / (length || 1);
    const marker = nearest(players.filter(p => p.team !== sender.team), candidate);
    const space = distance(candidate, marker);
    const value = agreement * 145 + Math.min(space, 95) * .36 - Math.abs(length - 155) * .37 + (candidate.x - sender.x) * attack * .09;
    if (value > bestValue) {
      bestValue = value;
      best = candidate;
    }
  }
  return best;
}

export function runTeams(match, dt) {
  const { players, ball, active, direction } = match;
  const opposition = players.filter(p => p.team === 1 && p.number !== 1);
  const presser = ball.owner?.team !== 1 ? nearest(opposition, ball) : null;
  for (const p of players) {
    if (p === active) continue;
    const attack = p.team ? -direction : direction;
    if (p.number === 1 && p !== ball.owner) {
      const line = attack === 1 ? field.left + 28 : field.right - 28;
      const threatened = Math.abs(ball.x - line) < 76 && ball.owner?.team !== p.team;
      const y = clamp(ball.y, field.mid - 56, field.mid + 56);
      movePlayer(p, (threatened ? ball.x : line) - p.x, y - p.y, dt, 113);
      continue;
    }
    if (p === ball.owner) {
      const goal = attack > 0 ? field.right : field.left;
      const defender = nearest(players.filter(q => !q.team), p);
      if (match.cooldown <= 0 && Math.abs(goal - p.x) < 265 && Math.abs(p.y - field.mid) < 130) {
        const y = field.mid + Math.sin(match.seconds * .14) * 47;
        kick(ball, goal + attack * 12 - p.x, y - p.y, 490, 73, 'shot');
        match.cooldown = .9;
        match.audio.kick();
      } else if (match.cooldown <= 0 && distance(p, defender) < 55) {
        const receiver = pickPass(players, p, { x: attack, y: 0 }, attack);
        kick(ball, receiver.x - p.x, receiver.y - p.y, 470, 0, 'pass');
        match.cooldown = .8;
        match.audio.kick();
      } else movePlayer(p, attack * 65, (field.mid - p.y) * .48, dt, 105);
      continue;
    }
    if (p === presser) {
      movePlayer(p, ball.x - p.x, ball.y - p.y, dt, ball.owner ? 121 : 151);
      continue;
    }
    const possession = ball.owner?.team === p.team || (!ball.owner && ball.team === p.team);
    const shift = (ball.x - 640) * .32;
    const run = possession ? attack * (p.number === 9 ? 110 : 52) : -attack * 38;
    const x = clamp(p.homeX + shift + run, field.left + 45, field.right - 45);
    const y = p.homeY + (ball.y - field.mid) * .16 + Math.sin(match.seconds * .07 + p.number) * 23;
    movePlayer(p, x - p.x, y - p.y, dt, possession ? 126 : 105);
  }
}
