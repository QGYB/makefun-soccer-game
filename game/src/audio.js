export function createAudio() {
  let context;
  const patterns = {
    pass: [[280, 0, 0.08]],
    shot: [[152, 0, 0.14], [310, 0.04, 0.08]],
    whistle: [[1440, 0, 0.12], [1710, 0.17, 0.21]],
    goal: [[392, 0, 0.17], [523, 0.13, 0.17], [659, 0.26, 0.19], [784, 0.39, 0.39]],
  };
  return {
    unlock() {
      if (!window.AudioContext) return;
      context ??= new AudioContext();
      if (context.state === 'suspended') context.resume().catch(() => {});
    },
    play(name) {
      if (!context || context.state !== 'running') return;
      for (const [frequency, delay, length] of patterns[name]) {
        const start = context.currentTime + delay;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = name === 'whistle' ? 'sine' : 'triangle';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.085, start + 0.013);
        gain.gain.exponentialRampToValueAtTime(0.001, start + length);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + length);
      }
    },
  };
}
