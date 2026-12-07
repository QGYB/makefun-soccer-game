export function createAudio() {
  let context, crowd, filter, volume, master;
  let swell = 0;
  function unlock() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio();
      const buffer = context.createBuffer(1,context.sampleRate*3,context.sampleRate);
      const samples = buffer.getChannelData(0);
      let smooth = 0;
      for (let i=0;i<samples.length;i++) {
        smooth = smooth*0.88+(Math.random()*2-1)*0.12;
        samples[i] = smooth;
      }
      crowd = context.createBufferSource();
      filter = context.createBiquadFilter();
      volume = context.createGain();
      master = context.createGain();
      master.gain.value = 0.8;
      filter.type = 'lowpass'; filter.frequency.value = 500;
      crowd.buffer = buffer; crowd.loop = true;
      crowd.connect(filter).connect(volume).connect(master).connect(context.destination);
      crowd.start();
    }
    if (context.state==='suspended') context.resume().catch(() => {});
  }
  function tone(from,to,duration,level,type='sine') {
    if (!context) return;
    const note = context.createOscillator(), gain = context.createGain(), now = context.currentTime;
    note.type = type; note.frequency.setValueAtTime(from,now);
    note.frequency.exponentialRampToValueAtTime(to,now+duration);
    gain.gain.setValueAtTime(level,now);
    gain.gain.exponentialRampToValueAtTime(0.001,now+duration);
    note.connect(gain).connect(master); note.start(); note.stop(now+duration);
  }
  return {
    unlock,
    event(name) {
      if (name==='goal') { swell = 1.1; tone(240,410,0.5,0.08,'triangle'); }
      if (name==='miss') { swell = 0.52; tone(127,62,0.48,0.08,'triangle'); }
      if (name==='kick') tone(120,52,0.13,0.13,'triangle');
      if (name==='whistle') tone(1610,1840,0.3,0.055);
    },
    update(dt,belief,live) {
      swell = Math.max(0,swell-dt*0.46);
      if (!context) return;
      volume.gain.setTargetAtTime(live ? 0.14+belief*0.35+swell*1.2 : 0.055,context.currentTime,0.12);
      filter.frequency.setTargetAtTime(430+belief*400+swell*680,context.currentTime,0.15);
    },
  };
}
