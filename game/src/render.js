import { buttons, field, teams } from './config.js';
import { matchClock } from './match.js';
import { seeded } from './shots.js';

const cream = '#ffeed3';
const muted = '#aab9c5';
const navy = '#131e2c';

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const random = seeded(seed);
  const stand = document.createElement('canvas');
  stand.width = 1280;
  stand.height = 720;
  const bg = stand.getContext('2d');
  const crowd = [];
  const confetti = [];
  const colors = ['#d99356', '#62a8a8', '#576d80', '#8295a3', '#e2c098', '#b36c6b'];

  function box(c, x, y, w, h, color, radius = 0, border) {
    c.beginPath();
    c.roundRect(x, y, w, h, radius);
    c.fillStyle = color;
    c.fill();
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = 1;
      c.stroke();
    }
  }

  function oval(c, x, y, rx, ry, fill, stroke, width = 1) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }

  function type(value, x, y, size, color = cream, weight = 700, align = 'left', font = 'system-ui') {
    ctx.font = weight + ' ' + size + 'px ' + font;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }

  function line(c, x, y, toX, toY, color, width = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(toX, toY);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  const { left, right, top, bottom, cx, cy, mouth, depth } = field;
  const grass = bg.createLinearGradient(0, top, 0, bottom);
  grass.addColorStop(0, '#286b59');
  grass.addColorStop(0.53, '#215e50');
  grass.addColorStop(1, '#19483e');
  box(bg, 0, 0, 1280, 720, '#0f1825');
  box(bg, 26, 112, 1228, 554, '#1c2937', 30, '#3b4651');
  box(bg, 36, 119, 1208, 537, '#233442', 25);
  for (const [startX, startY, columns, rows, gapX, gapY] of [
    [56, 128, 130, 4, 9, 8], [56, 617, 130, 4, 9, 8],
    [48, 174, 8, 52, 8, 8.3], [1170, 174, 8, 52, 8, 8.3],
  ]) {
    for (let row = 0; row < rows; row++) {
      line(bg, startX - 4, startY + row * gapY + 5, startX + columns * gapX - 5,
        startY + row * gapY + 5, '#182733');
      for (let column = 0; column < columns; column++) {
        if (random() < 0.13) continue;
        const x = startX + column * gapX + random() * 3;
        const y = startY + row * gapY + random() * 2;
        crowd.push({ x, y, color: colors[Math.floor(random() * colors.length)], phase: random() * 10 });
      }
    }
  }
  box(bg, 111, 159, 1058, 456, '#101e2a', 8, '#435c59');
  box(bg, 121, 166, 1038, 442, grass, 5);
  for (let i = 0; i < 12; i += 2) box(bg, left + i * (right - left) / 12, 166, (right - left) / 12, 442, '#a6ecc414');
  for (let i = 0; i < 4200; i++) {
    const x = 123 + random() * 1034;
    const y = 168 + random() * 437;
    bg.fillStyle = i % 2 ? '#b1e9b616' : '#12291f28';
    bg.fillRect(x, y, 1 + random() * 3, 1);
  }

  const chalk = '#c3e5cbb8';
  bg.strokeStyle = chalk;
  bg.lineWidth = 2;
  bg.strokeRect(left, top, right - left, bottom - top);
  line(bg, cx, top, cx, bottom, chalk, 2);
  oval(bg, cx, cy, 65, 65, null, chalk, 2);
  oval(bg, cx, cy, 3.6, 3.6, chalk);
  for (const side of [1, -1]) {
    const x = side === 1 ? left : right;
    const net = x - side * depth;
    bg.strokeStyle = chalk;
    bg.lineWidth = 2;
    bg.strokeRect(x, cy - 121, side * 139, 242);
    bg.strokeRect(x, cy - 68, side * 50, 136);
    oval(bg, x + side * 96, cy, 3, 3, chalk);
    bg.beginPath();
    bg.arc(x + side * 96, cy, 64, side === 1 ? -0.83 : Math.PI - 0.83,
      side === 1 ? 0.83 : Math.PI + 0.83);
    bg.stroke();
    for (const [y, angle] of [[top, side === 1 ? 0 : Math.PI / 2], [bottom, side === 1 ? -Math.PI / 2 : Math.PI]]) {
      bg.beginPath();
      bg.arc(x, y, 13, angle, angle + Math.PI / 2);
      bg.stroke();
    }
    box(bg, Math.min(x, net), cy - mouth, depth, mouth * 2, '#213b426d');
    for (let y = cy - mouth; y <= cy + mouth; y += 9) line(bg, x, y, net, y, '#bad6d38e');
    for (let d = 0; d <= depth; d += 8) line(bg, x - side * d, cy - mouth, x - side * d, cy + mouth, '#bad6d388');
    line(bg, net, cy - mouth, net, cy + mouth, '#c6ded8', 2);
    for (const y of [cy - mouth, cy + mouth]) {
      line(bg, net, y, x, y, '#e5eee6', 3);
      oval(bg, x, y, 4.1, 4.1, '#fff5dd');
    }
  }
  for (let i = 0; i < 130; i++) {
    confetti.push({ x: 155 + random() * 970, y: 144 + random() * 475,
      angle: random() * Math.PI, speed: 27 + random() * 61,
      width: 3 + random() * 7, color: [cream, '#ffc36a', '#5bded2', '#f17e72'][i % 4] });
  }

  function scoreboard(state) {
    type('HARBOUR LIGHTS FC', 42, 44, 20);
    type('QUAYSIDE GROUND', 43, 72, 12, muted, 800, 'left', 'monospace');
    type('DOCKLAND LEAGUE', 1238, 44, 16, cream, 750, 'right');
    type(state.difficulty.toUpperCase(), 1238, 72, 13, muted, 800, 'right', 'monospace');
    box(ctx, 276, 20, 728, 78, '#1b2939', 13, '#3e5263');
    box(ctx, 281, 25, 347, 68, '#252f3b', 10);
    box(ctx, 652, 25, 347, 68, '#20333d', 10);
    box(ctx, 293, 42, 8, 32, teams[0].kit, 3);
    box(ctx, 979, 42, 8, 32, teams[1].kit, 3);
    type(teams[0].name, 313, 59, 19);
    type(teams[1].name, 967, 59, 19, cream, 700, 'right');
    type(state.score[0], 551, 59, 35, teams[0].kit, 850, 'center');
    type(state.score[1], 729, 59, 35, teams[1].kit, 850, 'center');
    box(ctx, 580, 26, 120, 66, '#101926', 8, '#384758');
    type(matchClock(state), 640, 52, 28, cream, 800, 'center', 'monospace');
    type(state.half === 1 ? '1ST HALF' : '2ND HALF', 640, 78, 11, muted, 750, 'center', 'monospace');
  }

  function footballer(player, selected) {
    const { x, y, number, team, fx, fy } = player;
    const kit = teams[team];
    oval(ctx, x + 5, y + 8, 17, 8, '#071b23a8');
    if (selected) {
      oval(ctx, x, y + 4, 21, 17, '#ffe0a526', '#ffe4ac', 2);
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 27);
      ctx.lineTo(x + 6, y - 27);
      ctx.lineTo(x, y - 20);
      ctx.fillStyle = cream;
      ctx.fill();
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(fy, fx) + Math.PI / 2);
    box(ctx, -8, 4, 6, 8, '#111b26', 2);
    box(ctx, 2, 4, 6, 8, '#111b26', 2);
    box(ctx, -13, -7, 26, 15, number ? kit.dark : cream, 5, '#13212c');
    box(ctx, -8, -9, 16, 18, number ? kit.kit : '#dbf1bb', 4);
    oval(ctx, 0, -9, 5.4, 5.4, ['#f0be8f', '#9c6249', '#cb8c67'][(player.slot + team) % 3], '#30262b');
    ctx.restore();
    type(number || 'G', x, y + 2, 9, kit.trim, 900, 'center');
    if (selected) {
      box(ctx, x - 15, y + 25, 30, 4, '#152331', 2);
      box(ctx, x - 15, y + 25, 30 * player.stamina, 4, kit.kit, 2);
    }
  }

  function football(ball) {
    for (const [i, p] of ball.trail.entries()) {
      oval(ctx, p.x, p.y - p.z, 4.7 - i * 0.23, 4.7 - i * 0.23,
        'rgba(255,239,191,' + (0.43 - i * 0.031) + ')');
    }
    oval(ctx, ball.x + 3, ball.y + 4, 8, 4, '#061824aa');
    oval(ctx, ball.x, ball.y - ball.z, 6.4, 6.4, '#fff8e9', '#202d33', 1.6);
    oval(ctx, ball.x + 1, ball.y - ball.z - 1, 2.4, 2.4, '#283843');
  }

  function button(rect, label, active = false) {
    box(ctx, rect.x, rect.y, rect.w, rect.h, active ? '#ffc36a' : '#263746', 7, active ? '#ffdca4' : '#546574');
    type(label, rect.x + rect.w / 2, rect.y + rect.h / 2, 17, active ? '#222430' : cream, 850, 'center');
  }

  function overlay(state) {
    if (state.screen === 'playing' && state.phase === 'live') return;
    if (state.screen === 'playing') {
      const goal = state.phase === 'goal';
      if (goal) {
        for (const piece of confetti) {
          ctx.save();
          ctx.translate(piece.x, piece.y + (2.6 - state.timer) * piece.speed);
          ctx.rotate(piece.angle + state.timer * piece.speed * 0.04);
          box(ctx, 0, 0, piece.width, 3, piece.color);
          ctx.restore();
        }
      }
      box(ctx, 449, 297, 382, 149, '#152332f5', 15, goal ? teams[state.scoring].kit : '#a5b5ba');
      type(goal ? 'GOAL!' : 'HALF-TIME', 640, 352, 54, goal ? teams[state.scoring].kit : cream, 950, 'center');
      type(goal ? teams[state.scoring].name : 'THE TEAMS SWITCH ENDS', 640, 412, 15, cream, 800, 'center', 'monospace');
      return;
    }
    box(ctx, 111, 159, 1058, 456, '#0f192a55', 8);
    const title = state.screen === 'title';
    const finished = state.screen === 'end';
    box(ctx, 388, 212, 504, 366, '#09132165', 17);
    box(ctx, 388, 201, 504, 366, navy, 17, '#64726f');
    line(ctx, 413, 202, 867, 202, '#f3b771', 2);
    type(title ? 'QUAYSIDE GROUND  /  MATCHDAY' : finished ? 'FINAL SCORE  /  90:00' : 'MATCH PAUSED', 640, 240, 13,
      '#efbc81', 800, 'center', 'monospace');
    if (title) {
      type('HARBOUR', 640, 295, 70, cream, 950, 'center');
      type('LIGHTS FC', 640, 363, 70, '#ffc36a', 950, 'center');
      button(buttons.amateur, '1   AMATEUR', state.difficulty === 'Amateur');
      button(buttons.pro, '2   PRO', state.difficulty === 'Pro');
      button(buttons.start, 'START MATCH   ↵', true);
    } else if (finished) {
      type('FULL TIME', 640, 300, 53, cream, 950, 'center');
      type(state.score[0] + ' – ' + state.score[1], 640, 379, 74, '#ffc36a', 950, 'center');
      const winner = state.score[0] === state.score[1] ? 'MATCH DRAWN' : teams[state.score[0] > state.score[1] ? 0 : 1].name + ' WIN';
      type(winner, 640, 443, 15, cream, 800, 'center', 'monospace');
      button(buttons.restart, 'PLAY AGAIN   R', true);
    } else {
      type('PAUSED', 640, 347, 66, cream, 950, 'center');
      button(buttons.resume, 'RESUME   P / ESC', true);
    }
  }

  return state => {
    ctx.drawImage(stand, 0, 0);
    const cheering = state.phase === 'goal';
    for (const person of crowd) {
      const jump = cheering ? Math.max(0, Math.sin(state.timer * 13 + person.phase)) * 6 : 0;
      oval(ctx, person.x, person.y + 2 - jump, 3.4, 2.1, '#14212c');
      oval(ctx, person.x, person.y - jump, 2.45, 2.1, person.color);
    }
    for (const player of [...state.players].sort((a, b) => a.y - b.y)) footballer(player, player === state.controlled);
    football(state.ball);
    overlay(state);
    scoreboard(state);
    type('WASD / ARROWS  MOVE     SPACE / CLICK  PASS     SHIFT / HOLD CLICK  CHIP + SHOOT', 43, 687, 13, cream, 700, 'left', 'monospace');
    type('J / RIGHT CLICK  TACKLE     P / ESC  PAUSE', 1237, 687, 13, muted, 700, 'right', 'monospace');
  };
}
