// Movement and the world: gravity, jumping, walking, the ground, the
// stage platforms, the walls of the arena and the push that keeps the two
// fighters from standing inside each other.

import { GRAVITY, GROUND_Y, VIEW_W, WALK_SPEED } from './config.js';

export function applyGravity(f) {
  if (f.y < GROUND_Y || f.vy < 0) {
    f.vy += GRAVITY;
    f.y += f.vy;
    f.airborne = true;
  }
}

// Land on the ground or on a stage platform. Platforms are one-way: a
// fighter lands on one only while falling and while their feet were above
// the ledge last frame.
export function landOnSurfaces(f, platforms, previousY) {
  if (f.vy >= 0 && f.y >= GROUND_Y) {
    f.y = GROUND_Y;
    f.vy = 0;
    f.airborne = false;
    if (f.state === 'launched') {
      f.state = 'down';
      f.stateT = 0;
    } else if (f.state === 'attack' && f.attack && f.attack.id === 'air') {
      f.attack = null;
      f.state = 'idle';
    }
    return;
  }
  if (f.vy >= 0) {
    for (const p of platforms) {
      if (previousY <= p.y && f.y >= p.y && f.x > p.x - 10 && f.x < p.x + p.w + 10) {
        f.y = p.y;
        f.vy = 0;
        f.airborne = false;
        if (f.state === 'launched') {
          f.state = 'down';
          f.stateT = 0;
        } else if (f.state === 'attack' && f.attack && f.attack.id === 'air') {
          f.attack = null;
          f.state = 'idle';
        }
        return;
      }
    }
  }
}

export function moveFighter(f, dir, speed) {
  f.vx = dir * speed;
  f.x += f.vx;
  f.state = 'walk';
}

export function stopFighter(f) {
  f.vx = 0;
  if (f.state === 'walk') f.state = 'idle';
}

export function jumpFighter(f, speed) {
  if (f.y >= GROUND_Y - 1 || !f.airborne) {
    f.vy = speed;
    f.airborne = true;
    f.state = 'jump';
    f.stateT = 0;
  }
}

export function clampToArena(f) {
  const half = f.width / 2;
  if (f.x < 40 + half) f.x = 40 + half;
  if (f.x > VIEW_W - 40 - half) f.x = VIEW_W - 40 - half;
}

// The two fighters cannot overlap: shove them apart along the line
// between them, the one being pushed giving way more.
export function separateFighters(a, b) {
  const minGap = (a.width + b.width) / 2 - 6;
  const dx = b.x - a.x;
  if (Math.abs(dx) < minGap && Math.abs(a.y - b.y) < 120) {
    const push = (minGap - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x -= push * dir;
    b.x += push * dir;
    clampToArena(a);
    clampToArena(b);
  }
}

// Face each other whenever neither fighter is locked in an attack.
export function faceEachOther(a, b) {
  if (a.state !== 'attack' && b.state !== 'attack') {
    a.facing = a.x < b.x ? 1 : -1;
    b.facing = b.x < a.x ? 1 : -1;
  }
}

export { WALK_SPEED };
