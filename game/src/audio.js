export class StadiumAudio {
  muted = false;

  start() {
    if (this.context) {
      void this.context.resume();
      return;
    }
    const context = new AudioContext();
    this.context = context;
    this.master = context.createGain();
    this.master.gain.value = this.muted ? 0 : .55;
    this.master.connect(context.destination);
    const noise = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const samples = noise.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < samples.length; i++) {
      previous = .89 * previous + (Math.random() - .5) * .19;
      samples[i] = previous * (.72 + .17 * Math.sin(i / 5100) + .11 * Math.sin(i / 1660));
    }
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    filter.Q.value = .48;
    this.roar = context.createGain();
    this.roar.gain.value = .15;
    source.connect(filter).connect(this.roar).connect(this.master);
    source.start();
  }

  crowd(belief, goal, playing) {
    if (!this.context) return;
    this.roar.gain.setTargetAtTime(playing ? .22 + belief * .96 + (goal ? 1.9 : 0) : .11, this.context.currentTime, .19);
  }

  toggle() {
    this.muted = !this.muted;
    if (this.context) this.master.gain.setTargetAtTime(this.muted ? 0 : .55, this.context.currentTime, .025);
  }

  tone(type, start, end, time, level) {
    if (!this.context || this.muted) return;
    const t = this.context.currentTime;
    const voice = this.context.createOscillator();
    const volume = this.context.createGain();
    voice.type = type;
    voice.frequency.setValueAtTime(start, t);
    voice.frequency.exponentialRampToValueAtTime(end, t + time);
    volume.gain.setValueAtTime(level, t);
    volume.gain.exponentialRampToValueAtTime(.001, t + time);
    voice.connect(volume).connect(this.master);
    voice.start(t);
    voice.stop(t + time);
  }

  kick() { this.tone('triangle', 134, 38, .13, .48); }
  whistle() { this.tone('sine', 2280, 1920, .34, .21); }
  goal() {
    this.tone('sine', 510, 710, .38, .18);
    this.tone('triangle', 338, 480, .46, .14);
  }
}
