import { pitch, clamp, gap } from './config.js';

export function newBall(x = 53, y = 34) {
  return { x,y,z:0,vx:0,vy:0,vz:0,owner:null,last:null,lock:0,trail:[],shot:false };
}

export function kick(ball, player, to, speed, lift = 0, shot = false) {
  const angle = Math.atan2(to.y-ball.y,to.x-ball.x);
  Object.assign(ball, { owner:null,last:player,lock:0.25,vx:Math.cos(angle)*speed,
    vy:Math.sin(angle)*speed,vz:lift,z:Math.max(ball.z,0.16),shot,trail:[] });
}

export function moveBall(ball, dt, direction) {
  ball.lock = Math.max(0,ball.lock-dt);
  if (ball.owner) {
    const { x,y,team,fx,fy } = ball.owner;
    ball.x = clamp(x+(fx || direction(team))*1.05,0.35,pitch.width-0.35);
    ball.y = clamp(y+fy*1.05,0.35,pitch.height-0.35);
    ball.z = 0;
    ball.trail.length = 0;
    return;
  }
  const previousX = ball.x, previousY = ball.y;
  if (Math.hypot(ball.vx,ball.vy)>8) {
    ball.trail.unshift({x:ball.x,y:ball.y,z:ball.z});
    if (ball.trail.length>13) ball.trail.pop();
  } else ball.trail.pop();
  ball.x += ball.vx*dt;
  ball.y += ball.vy*dt;
  ball.z += ball.vz*dt;
  if (ball.z>0) ball.vz -= 15*dt;
  else {
    ball.z = 0;
    ball.vz = ball.vz < -2 ? -ball.vz*0.25 : 0;
  }
  const drag = Math.exp(-(ball.z>0 ? 0.18 : 0.67)*dt);
  ball.vx *= drag; ball.vy *= drag;
  if (ball.x<0 || ball.x>pitch.width) {
    const edge = ball.x<0 ? 0 : pitch.width;
    const crossing = previousY+(ball.y-previousY)*(edge-previousX)/(ball.x-previousX);
    const offset = Math.abs(crossing-pitch.height/2);
    const post = Math.abs(offset-pitch.mouth/2)<0.45 && ball.z<pitch.bar+0.22;
    const bar = offset<pitch.mouth/2 && Math.abs(ball.z-pitch.bar)<0.23;
    if (!post && !bar && offset<pitch.mouth/2 && ball.z<pitch.bar) {
      return { goal: edge===pitch.width ? 1 : -1 };
    }
    ball.x = clamp(ball.x,0,pitch.width);
    ball.vx *= post || bar ? -0.68 : -0.52;
    const missed = ball.shot;
    ball.shot = false;
    if (post || bar || missed) return { miss:true, woodwork:post || bar };
  }
  if (ball.y<0 || ball.y>pitch.height) {
    ball.y = clamp(ball.y,0,pitch.height);
    ball.vy *= -0.64;
    ball.shot = false;
  }
  return null;
}

export function canControl(ball, player) {
  if (ball.owner || (ball.lock>0 && ball.last===player)) return false;
  const keeper = player.slot===0;
  const speed = Math.hypot(ball.vx,ball.vy);
  if (ball.shot && speed>15 && !keeper) return false;
  return ball.z < (keeper ? 2.05 : 0.75) && gap(ball,player)<(keeper ? 1.5 : 1.25);
}
