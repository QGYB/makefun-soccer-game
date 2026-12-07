import { field } from './pitch.js';
import { clamp, createTeams, distance, movePlayer } from './players.js';
import { advanceBall, createBall, kick } from './ball.js';
import { nearest, pickPass, runTeams } from './tactics.js';

export class Match {
  constructor(mode, audio) {
    this.mode = mode;
    this.audio = audio;
    this.seconds = mode === 'comeback' ? 4200 : 0;
    this.score = mode === 'comeback' ? [0, 2] : [0, 0];
    this.half = mode === 'comeback' ? 2 : 1;
    this.direction = 1;
    this.belief = .16;
    this.subs = 2;
    this.passes = 0;
    this.tackles = 0;
    this.onTarget = 0;
    this.restart(0, 'kickoff', 1.1);
  }

  restart(team, phase, delay) {
    const lineup = createTeams(this.direction, this.half === 2);
    if (this.players) {
      for (const player of lineup) {
        const old = this.players.find(p => p.team === player.team && p.number === player.number);
        player.stamina = phase === 'halftime' ? Math.min(1, (old?.stamina ?? .8) + .28) : old?.stamina ?? player.stamina;
      }
    }
    this.players = lineup;
    const owner = lineup.find(p => p.team === team && p.number === 8);
    owner.x = 640 - owner.faceX * 18;
    owner.y = field.mid;
    const opposingMidfielder = lineup.find(p => p.team !== team && p.number === 8);
    opposingMidfielder.x = 640 + owner.faceX * 36;
    opposingMidfielder.y = field.mid + 64;
    this.ball = createBall(owner);
    advanceBall(this.ball, 0);
    this.active = team ? lineup.find(p => !p.team && p.number === 8) : owner;
    this.aim = { x: this.direction, y: 0 };
    this.charge = 0;
    this.cooldown = .7;
    this.press = 0;
    this.shield = .6;
    this.phase = phase;
    this.delay = delay;
  }

  addBelief(amount, message) {
    this.belief = clamp(this.belief + amount, 0, 1);
    this.message = message;
    this.messageTime = 2;
  }

  substitute(slot) {
    if (!this.subs || this.phase === 'fulltime') return;
    const options = this.players.filter(p => !p.team && p.number !== 1)
      .sort((a, b) => a.stamina - b.stamina);
    const player = options[slot] ?? options[0];
    // The replacement inherits the shirt's tactical position and any live possession.
    player.stamina = 1;
    this.subs--;
    this.addBelief(.035, 'FRESH LEGS  /  NO. ' + player.number);
  }

  pass() {
    const receiver = pickPass(this.players, this.active, this.aim, this.direction);
    const dx = receiver.x + receiver.faceX * 11 - this.ball.x;
    const dy = receiver.y + receiver.faceY * 11 - this.ball.y;
    const strength = clamp(Math.hypot(dx, dy) * 1.12 + 190, 340, 680);
    kick(this.ball, dx, dy, strength, 0, 'pass');
    this.audio.kick();
  }

  shoot() {
    const { ball, charge, direction, aim } = this;
    const edge = direction > 0 ? field.right + 10 : field.left - 10;
    const goalDistance = Math.abs(edge - ball.x);
    const projected = ball.y + aim.y * goalDistance * .65;
    const target = clamp(projected, field.mid - 57, field.mid + 57);
    kick(ball, edge - ball.x, target - ball.y, 425 + charge * 460 + this.belief * 50, 47 + charge * 124, 'shot');
    this.audio.kick();
  }

  recoverBall() {
    const { ball } = this;
    if (ball.owner || ball.lock > 0 || ball.z > 17) return;
    const speed = Math.hypot(ball.vx, ball.vy);
    const reach = ball.kind === 'shot' && speed > 350 ? 10 : 22;
    const target = nearest(this.players.filter(p => p !== ball.source || speed < 85), ball);
    if (!target || distance(target, ball) >= reach) return;
    if (!target.team && ball.team === 0 && ball.kind === 'pass' && target !== ball.source) {
      this.passes++;
      this.addBelief(.12, 'PASS COMPLETED');
    }
    if (target.number === 1 && target.team !== ball.team && ball.kind === 'shot' && ball.team === 0) {
      this.onTarget++;
      this.addBelief(.19, 'SHOT ON TARGET');
    }
    ball.owner = target;
    this.shield = target.team ? .42 : 1.12;
  }

  handleBoundary(event) {
    if (event.goal) {
      const team = event.goal === this.direction ? 0 : 1;
      this.score[team]++;
      this.goalTeam = team;
      this.phase = 'goal';
      this.delay = 2.25;
      if (!team) {
        this.onTarget++;
        this.addBelief(.32, 'KINGSFORD SCORES');
      } else this.belief *= .64;
      this.audio.goal();
      return;
    }
    const side = 1 - this.ball.team;
    const spot = {
      x: clamp(this.ball.x, field.left + 32, field.right - 32),
      y: clamp(this.ball.y, field.top + 22, field.bottom - 22),
    };
    const receiver = nearest(this.players.filter(p => p.team === side), spot);
    Object.assign(receiver, spot);
    this.ball = createBall(receiver);
    advanceBall(this.ball, 0);
    this.phase = 'restart';
    this.delay = .74;
    this.shield = .65;
    this.audio.whistle();
  }

  update(dt, controls) {
    if (this.phase === 'fulltime') return;
    this.messageTime = Math.max(0, (this.messageTime ?? 0) - dt);
    if (this.phase !== 'play') {
      this.delay -= dt;
      if (this.delay > 0) return;
      if (this.phase === 'goal') this.restart(1 - this.goalTeam, 'play', 0);
      else this.phase = 'play';
    }
    this.seconds = Math.min(5400, this.seconds + dt * 36);
    if (this.seconds >= 5400) {
      this.phase = 'fulltime';
      this.audio.whistle();
      return;
    }
    if (this.half === 1 && this.seconds >= 2700) {
      this.seconds = 2700;
      this.half = 2;
      this.direction *= -1;
      this.restart(1, 'halftime', 2.4);
      this.audio.whistle();
      return;
    }
    this.cooldown -= dt;
    this.shield -= dt;
    this.press = Math.max(0, this.press - dt);
    const { ball } = this;
    this.active = ball.owner?.team === 0 ? ball.owner : nearest(this.players.filter(p => !p.team && p.number !== 1), ball);
    const p = this.active;
    const { x, y, pressing, charging, pass, release } = controls;
    if (x || y) {
      const length = Math.hypot(x, y);
      this.aim = { x: x / length, y: y / length };
    }
    if (pressing && ball.owner?.team === 1 && this.press <= 0 && distance(p, ball.owner) < 39 && this.shield <= 0) {
      ball.owner = p;
      this.shield = .78;
      this.press = .56;
      this.tackles++;
      this.addBelief(.19, 'TACKLE WON');
      this.audio.kick();
    }
    const carrying = ball.owner === p;
    const closing = pressing && !carrying && !x && (y === 0 || controls.sOnly);
    const dx = closing ? ball.x - p.x : x * 100;
    const dy = closing ? ball.y - p.y : y * 100;
    movePlayer(p, dx, dy, dt, (carrying ? 166 : pressing ? 228 : 202) * (charging && carrying ? .66 : 1));
    if (carrying) {
      if (charging) this.charge = Math.min(1, this.charge + dt / .86);
      if (release) {
        this.shoot();
        this.charge = 0;
      } else if (pass) {
        this.pass();
        this.charge = 0;
      }
    } else this.charge = 0;
    runTeams(this, dt);
    if (ball.owner?.team === 0 && this.shield <= 0) {
      const marker = nearest(this.players.filter(q => q.team === 1), ball.owner);
      if (distance(marker, ball.owner) < 21) {
        ball.owner = marker;
        this.shield = .48;
        this.cooldown = .78;
      }
    }
    const event = advanceBall(ball, dt);
    if (event) this.handleBoundary(event);
    else this.recoverBall();
  }
}
