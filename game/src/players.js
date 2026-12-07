import { formation, numbers, pitch, gap, clamp, teams } from './config.js';

export function spawnPlayers(direction) {
  return teams.flatMap((team,index) => formation.map(([x,y],slot) => ({
    team:index,slot,number:numbers[slot],name:team.names[slot],y,
    x:direction(index)>0 ? x : pitch.width-x,
    stamina:1,fx:direction(index),fy:0,step:slot,speed:0,cooldown:0,
  })));
}

export function closest(players, point) {
  return players.reduce((best,p) => !best || gap(p,point)<gap(best,point) ? p : best,null);
}

export function advancePlayer(p, vector, dt, sprint, belief) {
  const length = Math.hypot(vector.x,vector.y);
  const exerting = sprint && length>0.15;
  p.stamina = clamp(p.stamina+(exerting ? -0.22 : length>0.1 ? 0.1 : 0.16)*dt,0,1);
  p.cooldown = Math.max(0,p.cooldown-dt);
  p.speed = Math.min(1,length)*(exerting ? 13.7 : 8.8)*(0.65+0.35*p.stamina)*(0.84+0.34*belief);
  if (length>0.01) {
    p.fx = vector.x/length;
    p.fy = vector.y/length;
    p.x = clamp(p.x+p.fx*p.speed*dt,0.95,pitch.width-0.95);
    p.y = clamp(p.y+p.fy*p.speed*dt,0.95,pitch.height-0.95);
  }
  p.step += p.speed*dt*2.5;
}

export function passingTarget(player, players, direction, aim = null) {
  const opponents = players.filter(p => p.team!==player.team);
  let best = null, bestScore = -Infinity;
  for (const p of players) {
    if (p===player || p.team!==player.team || p.slot===0) continue;
    const distance = gap(p,player);
    const room = Math.min(...opponents.map(r => gap(p,r)));
    const dx = p.x-player.x, dy = p.y-player.y;
    const lane = Math.min(...opponents.map(r => {
      const t = clamp(((r.x-player.x)*dx+(r.y-player.y)*dy)/Math.max(1,distance**2),0.1,0.95);
      return Math.hypot(r.x-player.x-t*dx,r.y-player.y-t*dy);
    }));
    const alignment = aim ? (p.x-player.x)*aim.x+(p.y-player.y)*aim.y : 0;
    const score = Math.min(room,14)+Math.min(lane,10)*1.5+(p.x-player.x)*direction*0.16-Math.abs(distance-15)*0.38
      + alignment*0.14;
    if (score>bestScore) { best = p; bestScore = score; }
  }
  return best;
}

export function runAI(p, match, pressers, dt) {
  const {ball,players} = match;
  const sign = match.direction(p.team);
  const ownGoal = sign>0 ? 0 : pitch.width;
  const owns = ball.owner?.team===p.team;
  const advancing = p.team===0 ? match.belief : 0.53;
  let target, burst = false;
  if (p.slot===0) {
    const near = Math.abs(ball.x-ownGoal)<18;
    const rush = near && !owns && Math.abs(ball.x-ownGoal)<8 && Math.abs(ball.y-34)<10;
    target = { x:ownGoal+sign*(rush ? 4.5 : near ? 2.3 : 3.5),
      y:clamp(34+(ball.y-34)*(near ? 0.55 : 0.2),28,40) };
  } else if (ball.owner===p) {
    const rival = closest(players.filter(q=>q.team!==p.team && q.slot!==0),p);
    target = {x:p.x+sign*10,y:clamp(p.y+(34-p.y)*0.14+(gap(rival,p)<6 ? (p.y>rival.y ? 5 : -5) : 0),10,58)};
    burst = gap(rival,p)<8 && p.stamina>0.2;
  } else if (pressers[p.team]===p && !owns) {
    target = { x:ball.x+ball.vx*0.13, y:ball.y+ball.vy*0.13 };
    burst = p.stamina>0.25 && gap(p,ball)<16;
  } else {
    const [baseX,baseY] = formation[p.slot];
    const orientedBall = sign>0 ? ball.x : pitch.width-ball.x;
    const shift = (orientedBall-53)*0.57+(owns ? 9 : -5);
    const x = clamp(baseX+shift,8,96);
    target = {x:sign>0 ? x : pitch.width-x,
      y:clamp(baseY+(ball.y-34)*0.28 + Math.sin(match.elapsed*1.6+p.slot)*2.6,5,63)};
  }
  advancePlayer(p,{x:(target.x-p.x)*0.47,y:(target.y-p.y)*0.47},dt,burst,advancing);
}
