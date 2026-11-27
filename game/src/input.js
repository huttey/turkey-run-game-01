// Keyboard and mouse input. The game reads a plain object each step: left, right,
// up, down, jump (flap), dash and a list of fresh presses with their time stamps,
// so the loop, the autopilot and the screenshot scenes all drive the same input.
export function createInput() {
  return {
    left: false, right: false, up: false, down: false,
    jumpHeld: false, dashHeld: false,
    pressed: [], // { name: 'jump'|'dash'|'start'|'restart'|'mute', at: ms }
    pointerX: 0, pointerY: 0, pointerDown: false,
    anyKey: false,
  };
}

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyJ: 'jump',
  ShiftLeft: 'dash', ShiftRight: 'dash', KeyK: 'dash',
  Enter: 'start', KeyR: 'restart', KeyM: 'mute', KeyP: 'pause',
};

export function attachInput(input, target) {
  target.addEventListener('keydown', (event) => {
    const name = KEYMAP[event.code];
    if (!name) return;
    event.preventDefault();
    input.anyKey = true;
    if (name === 'jump' && !input.jumpHeld) input.pressed.push({ name: 'jump', at: performance.now() });
    if (name === 'dash' && !input.dashHeld) input.pressed.push({ name: 'dash', at: performance.now() });
    if (name === 'start' || name === 'restart' || name === 'mute' || name === 'pause') {
      input.pressed.push({ name, at: performance.now() });
    }
    if (name === 'left') input.left = true;
    if (name === 'right') input.right = true;
    if (name === 'up') input.up = true;
    if (name === 'down') input.down = true;
    if (name === 'jump') input.jumpHeld = true;
    if (name === 'dash') input.dashHeld = true;
  });
  target.addEventListener('keyup', (event) => {
    const name = KEYMAP[event.code];
    if (!name) return;
    if (name === 'left') input.left = false;
    if (name === 'right') input.right = false;
    if (name === 'up') input.up = false;
    if (name === 'down') input.down = false;
    if (name === 'jump') input.jumpHeld = false;
    if (name === 'dash') input.dashHeld = false;
  });
  target.addEventListener('pointerdown', (event) => {
    input.pointerDown = true;
    input.pointerX = event.clientX;
    input.pointerY = event.clientY;
    input.pressed.push({ name: 'jump', at: performance.now() });
    input.pressed.push({ name: 'start', at: performance.now() });
    input.pressed.push({ name: 'restart', at: performance.now() });
  });
  target.addEventListener('pointerup', () => { input.pointerDown = false; });
  target.addEventListener('blur', () => {
    input.left = input.right = input.up = input.down = false;
    input.jumpHeld = input.dashHeld = false;
  });
}

// Pull the presses out of the input (and clear them) for one step.
export function takePresses(input) {
  const out = input.pressed;
  input.pressed = [];
  return out;
}
