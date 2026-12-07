import { newBall } from './physics.js';
import { randomFrom } from './config.js';

export function stageShot(name, match, seed = 1) {
  if (name==='start') return true;
  if (!['play','goal','end'].includes(name)) return false;
  match.start('comeback');
  const random = randomFrom(seed);
  const home = [[6,36],[28,14],[30,52],[61,10],[56,36],[65,58],[76,31]];
  const away = [[102,34],[84,16],[90,47],[72,18],[69,40],[78,59],[49,28]];
  for (const p of match.players) {
    const [x,y] = (p.team===0 ? home : away)[p.slot];
    p.x = x+random()-0.5;
    p.y = y+random()-0.5;
    p.step = random()*6;
    p.speed = p.slot===0 ? 0 : 7;
  }
  match.focus = match.players[6];
  match.clock = 4452;
  match.belief = 0.58;
  match.ball = newBall(81,31);
  match.ball.z = 1.25;
  match.ball.trail = Array.from({length:12},(_,i)=>({x:81-i*0.6,y:31+i*0.16,z:1.25-i*0.065}));
  match.notice = 'PASS COMPLETE';
  match.noticeTime = 2;
  if (name==='goal') {
    match.clock = 4762;
    match.ball = newBall(107.2,32);
    match.ball.last = match.focus;
    match.focus.x = 89; match.focus.y = 32;
    match.score(1);
  }
  if (name==='end') {
    match.ball = newBall(53,34);
    match.clock = 5400;
    match.result = [3,2];
    match.belief = 0.97;
    match.scorers.push({team:0,name:'Cole',clock:4762},{team:0,name:'Reyes',clock:5048},{team:0,name:'Ward',clock:5334});
    match.state = 'fulltime';
  }
  return true;
}
