// EMBER CLASH — input.js
// One job: turn raw keyboard events into per-player intents. It tracks which
// keys are held right now and which were pressed on this exact frame, so a
// held attack key never repeats a move and a tap is always one attack.

import { CONTROLS } from './config.js';

// Keys currently held down, by KeyboardEvent.code.
const held = new Set();
// Keys pressed since the last frame was consumed, by code.
const pressed = new Set();

export function attachInput() {
  window.addEventListener('keydown', (event) => {
    // Let the browser keep F5 / F12 / tab alone; swallow game keys only.
    if (event.repeat) return;
    pressed.add(event.code);
    held.add(event.code);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
    pressed.clear();
  });
}

// Read one player's intents for this frame, then forget the presses.
export function readPlayer(index) {
  const map = CONTROLS[index];
  const axis = (held.has(map.right) ? 1 : 0) - (held.has(map.left) ? 1 : 0);
  const intent = {
    move: axis, // -1 walk left, 0 stand, +1 walk right
    jump: pressed.has(map.jump),
    block: held.has(map.block),
    jab: pressed.has(map.jab),
    heavy: pressed.has(map.heavy),
    special: pressed.has(map.special),
  };
  return intent;
}

// Called once per frame after both players read: presses live one frame.
export function consumePresses() {
  pressed.clear();
}

// Any key at all, for "press any key to start" and rematch prompts.
export function anyKeyPressed() {
  return pressed.size > 0;
}

export function isHeld(code) {
  return held.has(code);
}

export function wasPressed(code) {
  return pressed.has(code);
}
