import { pitch, clockRate, clamp, gap, other } from './config.js';
import { spawnPlayers, closest, advancePlayer, passingTarget, runAI } from './players.js';
import { newBall, kick, moveBall, canControl } from './physics.js';

export class Match {
  constructor(audio) {
    this.audio = audio;
    this.reset('comeback');
    this.state = 'title';
  }

  direction(team) { return (team===0 ? 1 : -1)*this.ends; }

  reset(mode) {
    this.mode = mode;
    this.state = 'playing';
    this.clock = mode==='comeback' ? 4200 : 0;
    this.half = mode==='comeback' ? 2 : 1;
    this.ends = 1;
    this.elapsed = 0;
    this.result = mode==='comeback' ? [0,2] : [0,0];
    this.scorers = mode==='comeback' ? [{team:1,name:'Blake',clock:1380},{team:1,name:'Voss',clock:3540}] : [];
    this.belief = mode==='comeback' ? 0.34 : 0.5;
    this.subs = 2;
    this.timer = 0;
    this.notice = '';
    this.noticeTime = 0;
    this.kickoff(0);
  }

  kickoff(team) {
    const previous = this.players;
    this.players = spawnPlayers(p=>this.direction(p));
    if (previous) this.players.forEach((p,i) => {
      p.stamina = previous[i].stamina;
      p.name = previous[i].name;
      p.number = previous[i].number;
    });
    this.ball = newBall();
    for (const p of this.players) {
      const sign = this.direction(p.team);
      if (p.slot===6) p.x = 53-sign*10;
    }
    const taker = this.players.find(p=>p.team===team && p.slot===6);
    taker.x = 53-this.direction(team);
    taker.cooldown = 0.9;
    this.ball.owner = taker;
    this.ball.lock = 1.2;
    this.focus = team===0 ? taker : closest(this.players.filter(p=>p.team===0),this.ball);
    this.receive = null;
    this.charge = null;
  }

  start(mode) {
    this.players = null;
    this.reset(mode);
    this.audio.event('whistle');
  }

  message(label) { this.notice = label; this.noticeTime = 2.4; }

  changeBelief(amount) { this.belief = clamp(this.belief+amount,0,1); }

  substitute() {
    if (!this.subs) { this.message('NO SUBSTITUTIONS LEFT'); return; }
    const player = [...this.players].filter(p=>p.team===0 && p.slot!==0 && p.number<20)
      .sort((a,b)=>a.stamina-b.stamina)[0];
    const incoming = this.subs===2 ? 'Mensah' : 'Flynn';
    this.message(player.name.toUpperCase()+' OFF  /  '+incoming.toUpperCase()+' ON');
    player.name = incoming;
    player.number = this.subs===2 ? 21 : 23;
    player.stamina = 1;
    this.subs--;
  }

  pass(player) {
    const target = passingTarget(player,this.players,this.direction(player.team),{x:player.fx,y:player.fy});
    if (!target) return;
    const distance = gap(player,target);
    kick(this.ball,player,target,clamp(20+distance*0.7,24,46),0.4);
    this.receive = target;
    this.audio.event('kick');
  }

  shoot(p,power,aim) {
    const sign = this.direction(p.team);
    const x = sign>0 ? pitch.width : 0;
    const keeper = this.players.find(q=>q.team!==p.team && q.slot===0);
    const aimedSide = Math.abs(aim)>0.15 ? Math.sign(aim) : keeper.y<34 ? 1 : -1;
    const y = 34+aimedSide*(2.7+power*0.9);
    const speed = 24+power*26;
    const flight = Math.abs(x-this.ball.x)/speed;
    const lift = clamp(flight*7.5+(0.75+power*0.85)/Math.max(flight,0.27),2.2,10.5);
    kick(this.ball,p,{x,y},speed,lift,true);
    this.receive = null;
    this.audio.event('kick');
    if (p.team===0) this.changeBelief(0.055);
    else this.changeBelief(-0.10);
  }

  score(sign) {
    const team = this.direction(0)===sign ? 0 : 1;
    const last = this.ball.last;
    const name = last ? last.name+(last.team===team ? '' : ' (OG)') : 'Goal';
    this.result[team]++;
    this.scorers.push({team,name,clock:this.clock});
    this.celebration = {team,name};
    this.state = 'goal';
    this.timer = 3.1;
    this.charge = null;
    this.changeBelief(team===0 ? 0.29 : -0.26);
    this.audio.event('goal');
  }

  update(dt,input) {
    const {held,down,up,pointer} = input;
    this.elapsed += dt;
    if (down.has('KeyR') && this.state!=='title') { this.start(this.mode); return; }
    if (this.state==='title') {
      if (down.has('KeyF') || (pointer.pressed && pointer.x>=278 && pointer.x<=443 && pointer.y>=225 && pointer.y<=262)) this.start('full');
      else if (down.has('Enter') || (pointer.pressed && pointer.x>=104 && pointer.x<=266 && pointer.y>=225 && pointer.y<=262)) this.start('comeback');
      return;
    }
    const pause = down.has('KeyP') || down.has('Escape') || (pointer.pressed && pointer.x>1217 && pointer.y<80);
    if (this.state==='paused') {
      if (pause || down.has('Enter') || (pointer.pressed && pointer.y>154 && pointer.y<240)) this.state = 'playing';
      return;
    }
    if (this.state==='fulltime') {
      if (down.has('Enter') || (pointer.pressed && pointer.x>1008 && pointer.x<1230 && pointer.y>167 && pointer.y<227)) this.start(this.mode);
      return;
    }
    if (this.state==='halftime') {
      if (down.has('Enter') || (pointer.pressed && pointer.y>154 && pointer.y<235)) {
        this.half = 2; this.ends *= -1;
        this.players.forEach(p=>p.stamina = clamp(p.stamina+0.38,0,1));
        this.kickoff(1);
        this.state = 'playing';
        this.audio.event('whistle');
      }
      return;
    }
    if (this.state==='goal') {
      this.timer -= dt;
      if (this.timer<=0 || down.has('Enter')) {
        this.kickoff(other(this.celebration.team));
        this.state = 'playing';
        this.audio.event('whistle');
      }
      return;
    }
    if (pause) { this.state = 'paused'; this.charge = null; return; }
    if (down.has('KeyX') || (pointer.pressed && pointer.x>1050 && pointer.y>=153 && pointer.y<208)) {
      this.substitute();
      return;
    }

    const limit = this.half*2700;
    this.clock = Math.min(limit,this.clock+dt*clockRate);
    if (this.clock>=limit) {
      this.state = this.half===1 ? 'halftime' : 'fulltime';
      this.charge = null;
      this.audio.event('whistle');
      return;
    }
    this.noticeTime = Math.max(0,this.noticeTime-dt);
    this.changeBelief((0.43-this.belief)*dt*0.015);
    this.play(dt,input,held,down,up,pointer);
  }

  play(dt,input,held,down,up,pointer) {
    const {ball,players} = this;
    const pressers = [0,1].map(team=>closest(players.filter(p=>p.team===team && p.slot!==0),ball));
    if (ball.owner?.team===0) this.focus = ball.owner;
    else if (this.receive?.team===0 && !ball.owner) this.focus = this.receive;
    else if (gap(pressers[0],ball)+3 < gap(this.focus,ball)) this.focus = pressers[0];

    const p = this.focus;
    const onBall = ball.owner===p;
    const moving = input.move();
    const shift = held.has('ShiftLeft') || held.has('ShiftRight');
    const pressedShift = down.has('ShiftLeft') || down.has('ShiftRight');
    const releasedShift = !shift && (up.has('ShiftLeft') || up.has('ShiftRight'));
    const tackle = held.has('KeyJ') || pointer.secondary;
    if (tackle && !onBall && !moving.x && !moving.y) {
      moving.x = clamp(ball.x-p.x,-1,1);
      moving.y = clamp(ball.y-p.y,-1,1);
    }
    if (!onBall) this.charge = null;
    if (onBall && (pressedShift || (pointer.pressed && pointer.y>=216))) this.charge = { time:0, mouse:!pressedShift };
    if (this.charge) this.charge.time += dt;
    const mouseRelease = pointer.released && pointer.y>=216;
    if (onBall && (down.has('Space') || mouseRelease || releasedShift)) {
      const power = clamp((this.charge?.time || 0)/0.92,0,1);
      if (releasedShift && this.charge && !this.charge.mouse || mouseRelease && this.charge?.mouse && this.charge.time>=0.24) {
        this.shoot(p,power,moving.y);
      } else if (down.has('Space') || mouseRelease && this.charge?.mouse) this.pass(p);
      this.charge = null;
    }
    advancePlayer(p,moving,dt,shift || tackle,this.belief);
    for (const q of players) {
      if (q===p) continue;
      if (q===this.receive && !ball.owner) advancePlayer(q,{x:0,y:0},dt,false,0.53);
      else runAI(q,this,pressers,dt);
    }

    const owner = ball.owner;
    if (owner && ball.lock===0) {
      const rival = owner.team===1 && tackle ? p : pressers[other(owner.team)];
      const canTackle = rival.team===1 || (rival===p && tackle);
      if (canTackle && rival.cooldown===0 && gap(rival,owner)<(rival.team===0 ? 2.45 : 1.48)) {
        ball.owner = rival; ball.lock = 0.62; owner.cooldown = 0.8;
        this.changeBelief(rival.team===0 ? 0.115 : -0.075);
        this.message(rival.team===0 ? 'TACKLE WON' : 'NORTHGATE WIN IT BACK');
        this.audio.event('kick');
      }
    }
    if (ball.owner?.team===1 && ball.owner.cooldown===0) {
      const rival = ball.owner;
      const depth = this.direction(1)>0 ? pitch.width-rival.x : rival.x;
      if (depth<22 && Math.abs(rival.y-34)<20 && rival.slot!==0) this.shoot(rival,0.63,0);
      else if (rival.slot===0 || (gap(rival,pressers[0])<5.2 && depth>25)) this.pass(rival);
    }

    const event = moveBall(ball,dt,team=>this.direction(team));
    if (event?.goal) { this.score(event.goal); return; }
    if (event?.miss) {
      this.audio.event('miss');
      this.message(event.woodwork ? 'OFF THE FRAME!' : 'CHANCE GONE');
    }
    const catcher = closest(players.filter(q=>canControl(ball,q)),ball);
    if (!catcher) return;
    if (ball.shot) {
      this.message('KEEPER SAVES');
      this.audio.event('miss');
    } else if (ball.last?.team===0 && catcher.team===0 && ball.last!==catcher) {
      this.changeBelief(0.07);
      this.message('PASS COMPLETE');
    }
    ball.owner = catcher; ball.last = null; ball.shot = false;
    ball.lock = 0.48; catcher.cooldown = 0.4;
    ball.vx = ball.vy = ball.vz = 0;
    this.receive = null;
  }
}
