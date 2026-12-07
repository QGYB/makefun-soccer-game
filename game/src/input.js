export function bindInput(canvas) {
  const held = new Set(), down = new Set(), up = new Set();
  const tracked = /^(Arrow\w+|Key[WASDJPRFX]|Space|Shift(Left|Right)|Escape|Enter)$/;
  const pointer = { x: 0, y: 0, active: false, pressed: false, released: false, secondary: false };
  const point = event => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX-rect.left)*1280/rect.width;
    pointer.y = (event.clientY-rect.top)*720/rect.height;
  };
  window.addEventListener('keydown', event => {
    if (!tracked.test(event.code)) return;
    event.preventDefault();
    if (!held.has(event.code)) down.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', event => {
    if (held.delete(event.code)) up.add(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear(); down.clear(); up.clear();
    pointer.active = pointer.pressed = pointer.released = pointer.secondary = false;
  });
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    point(event);
    canvas.focus();
    canvas.setPointerCapture(event.pointerId);
    if (event.button === 2) pointer.secondary = true;
    if (event.button === 0) pointer.active = pointer.pressed = true;
  });
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('pointerup', event => {
    if (!event.isPrimary) return;
    point(event);
    if (event.button === 0) { pointer.active = false; pointer.released = true; }
    if (event.button === 2) pointer.secondary = false;
  });
  canvas.addEventListener('pointercancel', () => {
    pointer.active = pointer.pressed = pointer.released = pointer.secondary = false;
  });
  return {
    held, down, up, pointer,
    move() {
      const on = (...keys) => keys.some(key => held.has(key));
      return { x: +on('KeyD','ArrowRight') - +on('KeyA','ArrowLeft'),
        y: +on('KeyS','ArrowDown') - +on('KeyW','ArrowUp') };
    },
    clear() {
      down.clear(); up.clear();
      pointer.pressed = pointer.released = false;
    },
  };
}
