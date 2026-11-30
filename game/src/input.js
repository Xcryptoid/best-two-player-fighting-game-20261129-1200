// Keyboard state: one place that knows which keys are down right now,
// which were just pressed this frame, and which were just released.
// The game polls pressed() once per frame, so a tap never gets lost
// between frames and a held key never re-triggers an attack.

const down = new Set();
const pressed = new Set();
const released = new Set();

export function initInput() {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (!down.has(event.code)) pressed.add(event.code);
    down.add(event.code);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    down.delete(event.code);
    released.add(event.code);
  });
  window.addEventListener('blur', () => {
    down.clear();
    pressed.clear();
    released.clear();
  });
}

export function isDown(code) {
  return down.has(code);
}

export function wasPressed(code) {
  return pressed.has(code);
}

export function wasReleased(code) {
  return released.has(code);
}

// Call once at the end of every frame: a press only counts for the frame
// it happened in.
export function endFrameInput() {
  pressed.clear();
  released.clear();
}

// Test helpers: the play-test drives the game by injecting key events
// through these, so a scripted match needs no human at the keyboard.
export function pressKey(code) {
  if (!down.has(code)) pressed.add(code);
  down.add(code);
}

export function releaseKey(code) {
  down.delete(code);
  released.add(code);
}
