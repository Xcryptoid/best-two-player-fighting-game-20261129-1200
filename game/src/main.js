// EMBER CLASH — main.js
// One job: start the game. It sizes the canvas, builds the match, runs the
// 60fps loop, and exposes a read-only test hook the maker uses to play-test
// (window.__fight): the match snapshot plus a way to stage the four
// screenshot scenes. The hook reads state only; it never plays the game.

import { ARENA } from './config.js';
import { Match } from './game.js';

const canvas = document.getElementById('game');
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const match = new Match(canvas);

// ?shot=start|fight|spark|ko stages a screenshot scene through the game's
// own state machine, so the shot is a real render of the game's code.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  match.stageShot(shot);
  match.draw();
} else {
  const status = document.getElementById('status');
  const loop = () => {
    match.step();
    match.draw();
    if (status && match.phase === 'fight') {
      const [a, b] = match.fighters;
      status.textContent = `${a.name} ${a.health} health, ${b.name} ${b.health} health, ${match.timer} seconds left`;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// Test hook for the maker's own play-test script.
window.__fight = {
  snapshot: () => match.snapshot(),
  stage: (kind) => { match.stageShot(kind); match.draw(); },
  press: (code) => window.dispatchEvent(new KeyboardEvent('keydown', { code })),
  release: (code) => window.dispatchEvent(new KeyboardEvent('keyup', { code })),
};
