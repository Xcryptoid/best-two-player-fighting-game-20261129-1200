// One fighter: position, health, meter, rounds won and the state machine
// that drives everything a fighter can do. States are plain strings so the
// renderer and the match logic can read them directly:
// idle, walk, jump, attack, block, hit, launched, down, ko, win.

import { GROUND_Y, MAX_HEALTH, MAX_METER, MOVES } from './config.js';

export function makeFighter(def, side, x) {
  return {
    def,
    side, // 1 for player one (faces right), -1 for player two
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: side,
    width: 64,
    height: 168,
    health: MAX_HEALTH,
    meter: 0,
    roundsWon: 0,
    state: 'idle',
    stateT: 0,
    attack: null, // { id, t } while an attack is running
    attackHit: false,
    blocking: false,
    airborne: false,
    walkPhase: 0,
  };
}

export function fighterHurtbox(f) {
  return {
    x: f.x - f.width / 2,
    y: f.y - f.height,
    w: f.width,
    h: f.height,
  };
}

export function fighterIsBusy(f) {
  return f.state === 'attack' || f.state === 'hit' || f.state === 'launched'
    || f.state === 'down' || f.state === 'ko' || f.state === 'win';
}

export function startAttack(f, id, move) {
  f.state = 'attack';
  f.stateT = 0;
  f.attack = { id, t: 0 };
  f.attackHit = false;
  if (move.air) {
    // A dive attack keeps falling fast and steers slightly forward.
    f.vy = Math.max(f.vy, 6);
    f.vx = f.facing * 3.5;
  } else {
    f.vx = 0;
  }
}

export function applyHit(f, damage, launch, push, attacker) {
  f.health = Math.max(0, f.health - damage);
  f.blocking = false;
  f.vx = push * (attacker.facing || 1);
  if (launch > 0) {
    f.state = 'launched';
    f.stateT = 0;
    f.vy = -launch;
    f.airborne = true;
  } else {
    f.state = 'hit';
    f.stateT = 0;
  }
  f.attack = null;
}

export function applyChip(f, chip, push, attacker) {
  // A blocked hit still hurts a little, builds the defender's meter and
  // shoves them back — blocking is safe, never free.
  f.health = Math.max(0, f.health - chip);
  f.meter = Math.min(MAX_METER, f.meter + 4);
  f.blocking = false;
  f.vx = push * 0.6 * (attacker.facing || 1);
  f.state = 'block';
  f.stateT = 0;
  f.attack = null;
}

export function gainMeter(f, amount) {
  f.meter = Math.min(MAX_METER, f.meter + amount);
}

export function resetForRound(f, x, facing) {
  f.x = x;
  f.y = GROUND_Y;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.health = MAX_HEALTH;
  f.state = 'idle';
  f.stateT = 0;
  f.attack = null;
  f.attackHit = false;
  f.blocking = false;
  f.airborne = false;
}

// Advance the fighter's own timers by one frame. Movement and hit
// resolution live in physics.js and moves.js; this only ages states.
export function tickFighter(f) {
  f.stateT += 1;
  if (f.attack) f.attack.t += 1;
  if (f.state === 'walk') f.walkPhase += 0.25;
  if (f.state === 'attack' && f.attack) {
    const move = MOVES[f.attack.id];
    const total = move.startup + move.active + move.recovery;
    if (f.attack.t >= total) {
      f.attack = null;
      if (!f.airborne) f.state = 'idle';
    }
  } else if (f.state === 'hit' && f.stateT >= 12) {
    f.state = 'idle';
  } else if (f.state === 'block' && f.stateT >= 8) {
    f.state = 'idle';
  }
}
