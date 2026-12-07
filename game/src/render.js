import { pitch, teams, clamp, timeText, randomFrom } from './config.js';

const gold = '#f5d377', paper = '#f6f2e6', subtle = '#a8b8bb', ink = '#0a151b';
const W = 1280, H = 720;
const display = 'Impact, "Arial Black", sans-serif';
const mono = '"Courier New", monospace';
const sans = 'system-ui, sans-serif';

function project(x,y,z=0) {
  const depth = y/pitch.height;
  const perspective = 0.78+0.22*depth;
  return [640+(x-53)*10.15*perspective,277+366*depth-z*9.5*perspective];
}

export function makeRenderer(ctx) {
  const stadium = document.createElement('canvas');
  stadium.width = W; stadium.height = H;
  const bg = stadium.getContext('2d');
  const rand = randomFrom(982301);
  const fans = [];
  const confetti = [];

  function label(c, string,x,y,size,color=paper,style=sans,align='left',weight=700) {
    c.fillStyle = color;
    c.font = `${weight} ${size}px ${style}`;
    c.textAlign = align;
    c.textBaseline = 'alphabetic';
    c.fillText(string,x,y);
  }
  function rect(c,x,y,w,h,color) {
    c.fillStyle = color;
    c.fillRect(x,y,w,h);
  }
  function polygon(c,points,color) {
    c.beginPath();
    points.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.closePath(); c.fillStyle = color; c.fill();
  }
  function line(c,points,color,width=1) {
    c.beginPath();
    points.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function oval(c,x,y,rx,ry,color) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    c.fillStyle = color; c.fill();
  }
  function fieldLine(points,color='rgba(222,248,211,.79)',width=1.75) {
    line(bg,points.map(([x,y])=>project(x,y)),color,width);
  }
  function markArc(x,y,r,from,to) {
    const points = Array.from({length:45},(_,i)=>{
      const a = from+(to-from)*i/44;
      return [x+Math.cos(a)*r,y+Math.sin(a)*r];
    });
    fieldLine(points);
  }

  function buildStadium() {
    const sky = bg.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#060d16'); sky.addColorStop(0.38,'#283338'); sky.addColorStop(1,'#081116');
    rect(bg,0,0,W,H,sky);
    for (let i=0;i<35;i++) {
      const x = i*38, h = 14+rand()*37;
      rect(bg,x,174-h,34+rand()*17,h,'#111e25');
      if (rand()>0.5) rect(bg,x+9,180-h,2,2,'#a77d4d');
    }
    polygon(bg,[[0,161],[1280,161],[1280,316],[0,316]],'#132127');
    for (let row=0;row<10;row++) {
      const y = 164+row*10.1;
      rect(bg,0,y+5,W,6,row%2 ? '#111b22' : '#21303a');
      for (let col=0;col<170;col++) {
        const x = col*7.8+(row%2)*3+rand()*5;
        if (Math.abs((x%174)-86)<6) continue;
        const offset = rand()*5;
        const color = ['#d4415c','#f3c983','#9f3248','#718b98','#385aa8','#bac3b7','#4a4846'][Math.floor(rand()*7)];
        const fan = {x,y:y+offset,color,phase:rand()*7,skin:['#dec294','#9b654e','#664136'][Math.floor(rand()*3)]};
        fans.push(fan);
        rect(bg,x-1.7,y+offset-0.5,3.8,4.1,color);
        rect(bg,x-0.8,y+offset-2.2,2,2,fan.skin);
      }
    }
    for (let col=0;col<8;col++) rect(bg,84+col*174,161,4,107,'#3f4a46');
    for (let i=0;i<6;i++) {
      const x=i*218-14;
      rect(bg,x,264,208,11,i%2 ? '#4f2731' : '#273c3d');
      label(bg,['KINGSFORD PARK','THE SOUTH STAND','KINGSFORD ATHLETIC'][i%3],x+104,272,7,'#eddbab',mono,'center');
    }
    for (const x of [32,1198]) {
      rect(bg,x+23,101,4,194,'#364449');
      const halo = bg.createRadialGradient(x+25,115,3,x+25,142,145);
      halo.addColorStop(0,'rgba(255,214,126,.43)');
      halo.addColorStop(.3,'rgba(235,197,104,.15)');
      halo.addColorStop(1,'rgba(247,205,111,0)');
      rect(bg,x-130,0,320,288,halo);
      rect(bg,x-2,105,53,23,'#2f3331');
      for (let j=0;j<8;j++) for (let k=0;k<3;k++) rect(bg,x+j*6,108+k*6,4,4,k===0 ? '#fff7ca' : '#ffe194');
    }
    polygon(bg,[project(-7,-1),project(113,-1),project(113,71),project(-7,71)],'#102c27');
    for (let i=0;i<16;i++) {
      const low=i*pitch.width/16, high=(i+1)*pitch.width/16;
      const turf = bg.createLinearGradient(0,277,0,643);
      turf.addColorStop(0,i%2 ? '#285837' : '#326441');
      turf.addColorStop(1,i%2 ? '#174b35' : '#1e583c');
      polygon(bg,[project(low,0),project(high,0),project(high,68),project(low,68)],turf);
    }
    for (let i=0;i<9500;i++) {
      const [x,y] = project(rand()*106,rand()*68);
      rect(bg,x,y,1.8,0.75,rand()>.5 ? '#d7e5b31b' : '#0617132e');
    }
    const flood = bg.createRadialGradient(650,319,1,650,319,680);
    flood.addColorStop(0,'#e5db751f'); flood.addColorStop(1,'#c7ba5900');
    polygon(bg,[project(0,0),project(106,0),project(106,68),project(0,68)],flood);
    fieldLine([[0,0],[106,0],[106,68],[0,68],[0,0]]);
    fieldLine([[53,0],[53,68]]);
    markArc(53,34,9.15,0,Math.PI*2);
    for (const [x,y] of [[53,34],[11,34],[95,34]]) {
      const [sx,sy]=project(x,y);
      oval(bg,sx,sy,2.3,1.55,'#cbe7bd');
    }
    for (const x of [0,106]) {
      const direction = x===0 ? 1 : -1;
      for (const [depth,span] of [[16.5,20.15],[5.5,9.15]]) {
        const edge = x+depth*direction;
        fieldLine([[x,34-span],[edge,34-span],[edge,34+span],[x,34+span]]);
      }
      const a = Math.acos(5.5/9.15);
      markArc(x+11*direction,34,9.15,direction===1 ? -a : Math.PI-a,direction===1 ? a : Math.PI+a);
      for (const y of [0,68]) {
        const [sx,sy] = project(x,y);
        line(bg,[[sx,sy],[sx,sy-15]],'#f4ebbc',1.2);
        polygon(bg,[[sx,sy-15],[sx+7,sy-13],[sx,sy-10]],gold);
      }
    }
    for (let i=0;i<106;i++) confetti.push([rand()*1280,rand()*355,rand()*7,rand()*6]);
  }

  function drawGoal(x) {
    const back = x===0 ? -3.5 : 109.5, near = 38.5, far = 29.5, top = 2.5;
    polygon(ctx,[project(x,far),project(back,far),project(back,near),project(x,near)],'#08171270');
    polygon(ctx,[project(x,far,top),project(back,far,top),project(back,near,top),project(x,near,top)],'#c6d7c82b');
    polygon(ctx,[project(back,far),project(back,far,top),project(back,near,top),project(back,near)],'#bacfc33b');
    for (let i=0;i<=12;i++) {
      const y = far+i*(near-far)/12;
      line(ctx,[project(back,y),project(back,y,top),project(x,y,top)],'#e1eee390',0.75);
    }
    for (let i=0;i<=5;i++) {
      const z=i*0.5;
      line(ctx,[project(x,near,z),project(back,near,z),project(back,far,z),project(x,far,z)],'#bbcfc8aa',0.8);
    }
    line(ctx,[project(x,far),project(x,far,top),project(x,near,top),project(x,near)],'#fff6dd',3.3);
    line(ctx,[project(x,near,top),project(back,near,top),project(back,near)],'#adcec1',1.6);
    line(ctx,[project(x,far,top),project(back,far,top),project(back,near,top)],'#d6e8da',1.2);
  }

  function player(p,focus,goal,elapsed,owner) {
    const [x,y] = project(p.x,p.y);
    const scale = 0.76+p.y/165;
    ctx.save();
    ctx.translate(x,y); ctx.scale(scale,scale);
    oval(ctx,4,1,13,4,'#05171283');
    if (focus) {
      ctx.beginPath(); ctx.ellipse(0,0,17,6.2,0,0,7); ctx.lineWidth=2.4; ctx.strokeStyle=gold; ctx.stroke();
      polygon(ctx,[[-5,-43],[5,-43],[0,-36]],gold);
    }
    const run = Math.sin(p.step)*Math.min(4,p.speed*0.55);
    const skin = ['#e5b187','#a9674b','#834830','#c78b67'][p.slot%4];
    const team = teams[p.team];
    const keeper = p.slot===0;
    const shirt = keeper ? (p.team===0 ? '#f5a84f' : '#61deba') : team.shirt;
    const dark = keeper ? '#285454' : team.shade;
    for (const side of [-1,1]) {
      const stride = side*run;
      line(ctx,[[side*3,-10],[side*4+stride*0.6,-5],[side*5+stride,0]],shirt,3.6);
      oval(ctx,side*5+stride+1,0,3.3,1.7,'#061219');
    }
    rect(ctx,-6,-14,12,6,'#f2eee3');
    rect(ctx,-6,-10,5,3,'#d4dbd6');
    rect(ctx,1,-10,5,3,'#d4dbd6');
    const raised = goal && p.team===0 && !keeper;
    line(ctx,[[-5,-24],[-9,-20],[-11,raised ? -34 : -15-run]],shirt,4);
    line(ctx,[[5,-24],[9,-20],[11,raised ? -34 : -15+run]],shirt,4);
    oval(ctx,-11,raised ? -34 : -15-run,2.1,2.3,skin);
    oval(ctx,11,raised ? -34 : -15+run,2.1,2.3,skin);
    polygon(ctx,[[-7,-25],[-4,-28],[4,-28],[7,-25],[6,-13],[-6,-13]],shirt);
    polygon(ctx,[[3,-27],[7,-25],[6,-13],[2,-13]],dark);
    rect(ctx,-5,-25,2,9,'#ffffff45');
    oval(ctx,0,-30,4.5,5.3,skin);
    oval(ctx,-0.6,-33,4.2,2.4,'#22232a');
    label(ctx,p.number,0,-17,8,keeper ? '#123435' : paper,mono,'center');
    if (owner && !focus && Math.sin(elapsed*8)>-0.3) oval(ctx,0,-39,2.2,2.2,paper);
    ctx.restore();
  }

  function drawBall(ball) {
    const [sx,sy] = project(ball.x,ball.y);
    oval(ctx,sx+1,sy+1,5.8+ball.z,2.4+ball.z*0.42,'#041812a0');
    for (let i=ball.trail.length-1;i>=0;i--) {
      const p=ball.trail[i], [x,y]=project(p.x,p.y,p.z);
      const opacity = (1-i/ball.trail.length)*0.45;
      oval(ctx,x,y,2.2+opacity*4,1.7+opacity*2,`rgba(255,229,133,${opacity})`);
    }
    const [x,y] = project(ball.x,ball.y,ball.z);
    oval(ctx,x,y,8,8,'#ffe7893b');
    oval(ctx,x,y,5.1,5.1,'#fff7d6');
    oval(ctx,x-0.8,y+0.4,1.75,1.55,'#42464a');
    oval(ctx,x+2.4,y-2,0.8,0.9,'#806d4d');
  }

  function scoreboard(m) {
    rect(ctx,0,0,W,83,'#081218f5');
    rect(ctx,0,82,W,1,'#a0905f55');
    rect(ctx,33,22,38,38,'#eaca72');
    polygon(ctx,[[41,47],[39,32],[47,39],[52,30],[57,39],[65,32],[62,47]],ink);
    rect(ctx,43,50,18,2,ink);
    label(ctx,'KINGSFORD PARK',84,38,15,paper,mono);
    label(ctx,'NIGHT MATCH',84,57,12,gold,mono);
    rect(ctx,314,18,652,47,'#142229');
    rect(ctx,314,18,5,47,teams[0].shirt);
    rect(ctx,961,18,5,47,teams[1].shirt);
    label(ctx,'KINGSFORD ATHLETIC',466,47,15,paper,mono,'center');
    label(ctx,'NORTHGATE UNITED',811,47,15,paper,mono,'center');
    rect(ctx,565,18,149,47,'#e9e6d8');
    label(ctx,`${m.result[0]}  –  ${m.result[1]}`,640,51,29,ink,mono,'center');
    rect(ctx,993,18,124,47,'#eaca72');
    label(ctx,timeText(m.clock),1055,49,25,ink,mono,'center');
    label(ctx,m.half===2 ? '2ND HALF' : '1ST HALF',1170,47,12,subtle,mono,'center');
    rect(ctx,1220,20,38,43,'#233137');
    label(ctx,'Ⅱ',1239,48,20,paper,sans,'center');
  }

  function button(x,y,w,h,labelText,key,primary=false) {
    rect(ctx,x,y,w,h,primary ? gold : '#1d2c33');
    if (!primary) line(ctx,[[x,y+h],[x,y],[x+w,y],[x+w,y+h],[x,y+h]],'#647477');
    label(ctx,labelText,x+13,y+h*0.65,15,primary ? ink : paper,mono);
    label(ctx,key,x+w-13,y+h*0.65,11,primary ? '#5b4825' : '#b7c7c6',mono,'right');
  }

  function headerBase() {
    const wash = ctx.createLinearGradient(0,83,0,273);
    wash.addColorStop(0,'#0a151bf9'); wash.addColorStop(0.74,'#0a151beb'); wash.addColorStop(1,'#0b1e2240');
    rect(ctx,83,83,1114,190,wash);
  }

  function title() {
    headerBase();
    rect(ctx,106,106,28,3,gold);
    label(ctx,'THE 70TH MINUTE',144,112,13,gold,mono);
    label(ctx,'COMEBACK KINGS',102,188,76,paper,display);
    label(ctx,'Two goals down. Twenty minutes left.',107,211,16,'#d4dfda',sans);
    button(104,225,162,37,'COMEBACK','ENTER',true);
    button(278,225,165,37,'FULL MATCH','F');
    rect(ctx,831,115,311,121,'#111f25');
    rect(ctx,831,115,3,121,gold);
    label(ctx,'THE COMEBACK',851,144,15,gold,mono);
    label(ctx,'70:00',851,185,36,paper,mono);
    label(ctx,'0–2',1119,185,36,paper,mono,'right');
    label(ctx,'Build belief. Turn the match around.',851,214,13,subtle,sans);
  }

  function live(m) {
    rect(ctx,89,102,397,102,'#0d1a20f2');
    rect(ctx,89,102,3,102,gold);
    label(ctx,'MOMENTUM / BELIEF',106,128,14,gold,mono);
    label(ctx,Math.round(m.belief*100)+'%',469,128,15,paper,mono,'right');
    for (let i=0;i<20;i++) rect(ctx,107+i*18,140,15,13,i<Math.round(m.belief*20) ? (i>13 ? '#f7e5a9' : '#e4ab57') : '#364247');
    label(ctx,m.belief>=0.68 ? 'THE CROWD IS ROARING' : m.belief<0.28 ? 'LEGS ARE HEAVY' : 'BUILDING BELIEF',107,178,12,subtle,mono);
    rect(ctx,930,102,262,102,'#0d1a20f2');
    const p=m.focus;
    label(ctx,String(p.number).padStart(2,'0')+'  '+p.name.toUpperCase(),944,128,15,paper,mono);
    label(ctx,'STAMINA',944,151,10,subtle,mono);
    rect(ctx,1010,142,166,8,'#344348');
    rect(ctx,1010,142,166*p.stamina,8,p.stamina>0.3 ? '#9ad9ad' : '#eb8a71');
    button(1052,161,124,31,'SUB '+m.subs+'/2','X');
    if (m.noticeTime>0) {
      rect(ctx,500,117,280,40,'#192a2fe8');
      label(ctx,m.notice,640,142,14,paper,mono,'center');
    }
    if (m.charge) {
      rect(ctx,522,169,236,12,'#081218');
      rect(ctx,524,171,232*clamp(m.charge.time/0.92,0,1),8,gold);
      label(ctx,'SHOT POWER',640,199,11,paper,mono,'center');
    }
  }

  function breakScreen(m) {
    headerBase();
    const paused = m.state==='paused';
    label(ctx,paused ? 'MATCH PAUSED' : 'HALF-TIME',105,166,57,paper,display);
    label(ctx,paused ? 'The clock is stopped.' : 'Teams switch ends for the second half.',107,199,15,subtle,sans);
    button(821,165,300,49,paused ? 'RESUME MATCH' : 'SECOND HALF',paused ? 'P / ENTER' : 'ENTER',true);
  }

  function celebration(m) {
    headerBase();
    const home = m.celebration.team===0;
    const color = home ? '#f55a77' : '#829bff';
    for (const [x,y,size,phase] of confetti) {
      const yy=95+(y+m.elapsed*35)%310;
      const xx=x+Math.sin(m.elapsed+phase)*17;
      rect(ctx,xx,yy,size+1,2,phase>3 ? gold : color);
    }
    label(ctx,teams[m.celebration.team].name.toUpperCase(),105,121,15,gold,mono);
    label(ctx,'GOAL!',99,219,104,paper,display);
    rect(ctx,425,139,379,80,'#101e23');
    rect(ctx,425,139,4,80,color);
    label(ctx,m.celebration.name.toUpperCase(),445,171,26,paper,mono);
    label(ctx,Math.min(90,Math.floor(m.clock/60)+1)+"'  •  "+(home ? 'KINGSFORD PARK ERUPTS' : 'NORTHGATE CELEBRATE'),445,198,12,gold,mono);
  }

  function fulltime(m) {
    headerBase();
    const [a,b] = m.result;
    const headline = a>b ? (m.mode==='comeback' ? 'COMEBACK COMPLETE' : 'KINGSFORD WIN') : a===b ? 'HONOURS EVEN' : 'NORTHGATE WIN';
    label(ctx,'FULL-TIME  /  KINGSFORD PARK',105,120,14,gold,mono);
    label(ctx,headline,100,172,45,paper,display);
    const recent = m.scorers.slice(-6);
    for (let team=0;team<2;team++) {
      const x=105+team*410;
      label(ctx,teams[team].name.toUpperCase(),x,201,12,teams[team].shirt==='#ed345e' ? '#ff7893' : '#9bb1ff',mono);
      const entries = recent.filter(s=>s.team===team).map(s=>s.name+' '+Math.min(90,Math.floor(s.clock/60)+1)+"′");
      label(ctx,entries.join('   ·   ') || '—',x,225,13,paper,sans);
    }
    button(1014,173,177,46,'PLAY AGAIN','R',true);
  }

  function footer(m) {
    rect(ctx,0,664,W,56,'#081218');
    rect(ctx,0,664,W,1,'#ac99624d');
    const items = [
      ['WASD / ARROWS','MOVE',33],
      ['SPACE / CLICK','PASS',276],
      ['SHIFT / HOLD CLICK','SHOOT',487],
      ['SHIFT + MOVE','SPRINT',743],
      ['J / RIGHT CLICK','PRESS',939],
      ['P / ESC','PAUSE',1155],
    ];
    items.forEach(([key,action,x])=>{
      label(ctx,key,x,687,12,gold,mono);
      label(ctx,action,x,706,11,subtle,mono);
    });
  }

  buildStadium();
  return function render(m) {
    ctx.drawImage(stadium,0,0);
    if (m.state==='goal' || (m.state==='playing' && m.belief>0.68)) {
      for (const f of fans) {
        if (m.state!=='goal' && Math.sin(f.phase+m.elapsed*7)<0.25) continue;
        const bounce = Math.sin(f.phase+m.elapsed*10)*2;
        line(ctx,[[f.x-3,f.y-6-bounce],[f.x,f.y+bounce],[f.x+4,f.y-6-bounce]],f.color,1.3);
        oval(ctx,f.x,f.y-2+bounce,1.35,1.3,f.skin);
      }
    }
    drawGoal(0); drawGoal(106);
    const order = [...m.players].sort((a,b)=>a.y-b.y);
    const ballIndex = order.findIndex(p=>p.y>m.ball.y);
    order.forEach((p,i)=>{
      if (i===ballIndex && m.ball.z<0.9) drawBall(m.ball);
      player(p,p===m.focus && m.state!=='title',m.state==='goal' && m.celebration.team===0,m.elapsed,p===m.ball.owner);
    });
    if (ballIndex<0 || m.ball.z>=0.9) drawBall(m.ball);
    scoreboard(m);
    if (m.state==='title') title();
    if (m.state==='playing') live(m);
    if (m.state==='goal') celebration(m);
    if (m.state==='paused' || m.state==='halftime') breakScreen(m);
    if (m.state==='fulltime') fulltime(m);
    footer(m);
  };
}
