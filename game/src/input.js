export function connectInput(actions) {
  const held = new Set();
  const shots = ['ShiftLeft', 'ShiftRight', 'KeyZ'];
  const hasShot = () => shots.some(key => held.has(key));
  const bound = new Set([
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD',
    'Space', 'KeyX', ...shots, 'Tab', 'Digit1', 'Digit2', 'KeyM', 'KeyR',
  ]);
  let pass = false;
  let release = false;
  addEventListener('keydown', event => {
    if (!bound.has(event.code) || !actions.playing() && (event.code === 'Tab' || event.code === 'Space')) return;
    event.preventDefault();
    held.add(event.code);
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'KeyX') pass = true;
    if (event.code === 'KeyM') actions.mute();
    if (event.code === 'KeyR') actions.restart();
    if (event.code === 'Tab' || event.code === 'Digit1') actions.sub(0);
    if (event.code === 'Digit2') actions.sub(1);
  });
  addEventListener('keyup', event => {
    held.delete(event.code);
    if (shots.includes(event.code) && !hasShot()) release = true;
  });
  const clear = () => {
    held.clear();
    pass = false;
    release = false;
  };
  addEventListener('blur', clear);
  return {
    clear,
    sample() {
      const left = held.has('ArrowLeft') || held.has('KeyA');
      const right = held.has('ArrowRight') || held.has('KeyD');
      const up = held.has('ArrowUp') || held.has('KeyW');
      const pressing = held.has('KeyS');
      const down = held.has('ArrowDown') || pressing;
      const sample = {
        x: Number(right) - Number(left), y: Number(down) - Number(up),
        pressing, sOnly: pressing && !held.has('ArrowDown') && !up && !left && !right,
        charging: hasShot(), pass, release,
      };
      pass = false;
      release = false;
      return sample;
    },
  };
}
