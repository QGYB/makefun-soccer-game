import { unit } from './config.js';

export function bindInput(canvas, menuClick) {
  const held = new Set();
  const pressed = new Set();
  let pointer = null;
  const keys = /^(Arrow(Up|Down|Left|Right)|Space|Shift(Left|Right)|Key[WASDJPR]|Escape|Enter|Digit[12])$/;
  window.addEventListener('keydown', event => {
    if (keys.test(event.code)) event.preventDefault();
    if (!held.has(event.code)) pressed.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', () => {
    held.clear();
    pressed.clear();
    pointer = null;
  });
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('pointerdown', event => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    if (menuClick(x, y)) return;
    canvas.setPointerCapture(event.pointerId);
    if (event.button === 2) pressed.add('KeyJ');
    else if (event.button === 0) pointer = performance.now();
  });
  canvas.addEventListener('pointerup', event => {
    if (event.button !== 0 || pointer === null) return;
    pressed.add(performance.now() - pointer >= 270 ? 'MouseShot' : 'MouseTap');
    pointer = null;
  });
  canvas.addEventListener('pointercancel', () => { pointer = null; });

  return () => {
    const down = (...codes) => codes.some(code => held.has(code));
    const tap = (...codes) => codes.some(code => pressed.has(code));
    const move = unit(
      Number(down('ArrowRight', 'KeyD')) - Number(down('ArrowLeft', 'KeyA')),
      Number(down('ArrowDown', 'KeyS')) - Number(down('ArrowUp', 'KeyW')),
    );
    const input = {
      move, pass: tap('Space'), mouseTap: tap('MouseTap'),
      shoot: tap('ShiftLeft', 'ShiftRight', 'MouseShot'),
      sprint: down('ShiftLeft', 'ShiftRight'), tackle: tap('KeyJ'),
      press: down('KeyJ'), pause: tap('Escape', 'KeyP'), start: tap('Enter'),
      restart: tap('KeyR'), amateur: tap('Digit1'), pro: tap('Digit2'),
    };
    pressed.clear();
    return input;
  };
}
