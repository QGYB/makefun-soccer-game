export const field = { left: 102, right: 1178, top: 154, bottom: 590, mid: 372, mouth: 70 };
const stadium = document.createElement('canvas');
stadium.width = 1280;
stadium.height = 720;
const art = stadium.getContext('2d');

function buildStadium() {
  const night = art.createLinearGradient(0, 0, 0, 720);
  night.addColorStop(0, '#11172b');
  night.addColorStop(.56, '#22273a');
  night.addColorStop(1, '#0b1020');
  art.fillStyle = night;
  art.fillRect(0, 0, 1280, 720);
  let seed = 405;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const coats = ['#454c67', '#63708a', '#a05068', '#a28368', '#8d99ad', '#392c44'];
  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 169; col++) {
      const x = col * 7.7 + rand() * 4;
      const offset = row * 8 + rand() * 5;
      for (const y of [31 + offset, 603 + offset * .52]) {
        art.fillStyle = coats[Math.floor(rand() * coats.length)];
        art.fillRect(x, y + 2, 4, 3);
        art.fillRect(x + 1, y, 2, 2);
      }
    }
  }
  art.fillStyle = '#11182b';
  art.fillRect(0, 124, 1280, 20);
  art.fillRect(0, 598, 1280, 16);
  for (let x = 24; x < 1260; x += 156) {
    art.fillStyle = x % 3 ? '#ffcf73' : '#cad3dd';
    art.font = '800 10px system-ui';
    art.fillText(x % 4 === 0 ? 'KINGSFORD PARK' : 'ATHLETIC  •  EST. 1908', x, 138);
  }
  art.fillStyle = '#183e37';
  art.fillRect(68, 146, 1144, 450);
  for (let stripe = 0; stripe < 14; stripe++) {
    art.fillStyle = stripe % 2 ? '#225643' : '#285e49';
    art.fillRect(102 + stripe * 76.86, 154, 77, 436);
  }
  for (let i = 0; i < 10000; i++) {
    art.fillStyle = i % 2 ? '#bddba10b' : '#071a180f';
    art.fillRect(102 + rand() * 1075, 154 + rand() * 435, 1 + rand() * 2, 1);
  }
  for (const x of [116, 1164]) {
    const glow = art.createRadialGradient(x, 112, 0, x, 112, 540);
    glow.addColorStop(0, '#e3f5ff36');
    glow.addColorStop(1, '#c1d6ff00');
    art.fillStyle = glow;
    art.fillRect(0, 144, 1280, 452);
    art.fillStyle = '#e0edff';
    art.fillRect(x - 34, 112, 68, 3);
  }
  art.lineWidth = 2;
  art.strokeStyle = '#c4dec1b5';
  art.strokeRect(102, 154, 1076, 436);
  art.beginPath();
  art.moveTo(640, 154);
  art.lineTo(640, 590);
  art.stroke();
  art.beginPath();
  art.arc(640, 372, 66, 0, Math.PI * 2);
  art.stroke();
  for (const [x, direction] of [[102, 1], [1178, -1]]) {
    art.save();
    art.translate(x, 372);
    art.scale(direction, 1);
    art.strokeRect(0, -125, 151, 250);
    art.strokeRect(0, -79, 50, 158);
    art.beginPath();
    art.arc(100, 0, 67, -.7, .7);
    art.stroke();
    art.fillStyle = '#d3e8cc';
    art.fillRect(99, -2, 4, 4);
    art.fillStyle = '#d6e6f035';
    art.fillRect(-28, -70, 28, 140);
    art.lineWidth = 1;
    art.strokeStyle = '#d2e6f275';
    for (let y = -63; y < 70; y += 7) {
      art.beginPath();
      art.moveTo(-28, y);
      art.lineTo(0, y);
      art.stroke();
    }
    for (let net = -21; net < 0; net += 7) {
      art.beginPath();
      art.moveTo(net, -70);
      art.lineTo(net, 70);
      art.stroke();
    }
    art.strokeStyle = '#f4f4e9';
    art.lineWidth = 3;
    art.strokeRect(-28, -70, 28, 140);
    art.restore();
  }
  art.fillStyle = '#d3e8cc';
  art.fillRect(638, 370, 4, 4);
}

buildStadium();

export function drawStadium(ctx, celebration, time) {
  ctx.drawImage(stadium, 0, 0);
  if (celebration) {
    for (let i = 0; i < 100; i++) {
      const x = (i * 179 + time * (19 + i % 9)) % 1280;
      const y = (i * 59 + time * (44 + i % 14)) % 675;
      ctx.fillStyle = ['#ffcf73', '#f04b69', '#fff4db'][i % 3];
      ctx.fillRect(x, y, 3 + i % 4, 2);
    }
  }
}
