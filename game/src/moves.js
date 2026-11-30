// Attacks and hits: turning a button press into a move, testing whether
// a move's active frames connect, and resolving what a connect does —
// damage, launch, chip on block, meter, hit-stop and the spark that marks
// where the blow landed.

import { MOVES } from './config.js';
import { applyChip, applyHit, fighterHurtbox, gainMeter, startAttack } from './fighter.js';

// Pick the move a press means, or null when the fighter cannot act.
// Specials cost meter: the plain special costs 25, the enhanced version
// costs a full bar and only fires when the meter is full.
export function moveForPress(f, id) {
  const move = MOVES[id];
  if (!move) return null;
  if (move.air && !f.airborne) return null;
  if (!move.air && f.airborne) return null;
  if (id === 'special' && f.meter < 25) return null;
  if (id === 'enhanced' && f.meter < 100) return null;
  return move;
}

export function tryAttack(f, id) {
  const move = moveForPress(f, id);
  if (!move) return false;
  if (id === 'special') f.meter -= 25;
  if (id === 'enhanced') f.meter = 0;
  startAttack(f, id, move);
  return true;
}

// The hitting rectangle of an attack while it is in its active frames:
// in front of the attacker's chest, as far as the move's reach.
export function attackHitbox(f) {
  if (!f.attack) return null;
  const move = MOVES[f.attack.id];
  const t = f.attack.t;
  if (t < move.startup || t >= move.startup + move.active) return null;
  const reach = move.reach;
  const front = f.x + (f.facing * f.width) / 2;
  return {
    x: f.facing === 1 ? front : front - reach,
    y: f.y - f.height + 18,
    w: reach,
    h: 84,
  };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Resolve one attack against one defender. Returns a hit record the game
// turns into sparks, numbers and sound, or null when nothing connected.
export function resolveAttack(attacker, defender, onHit) {
  if (!attacker.attack || attacker.attackHit) return null;
  const box = attackHitbox(attacker);
  if (!box) return null;
  if (!boxesOverlap(box, fighterHurtbox(defender))) return null;
  attacker.attackHit = true;
  const move = MOVES[attacker.attack.id];
  const sparkX = defender.x + defender.facing * defender.width * 0.4;
  const sparkY = defender.y - defender.height * 0.55;
  if (defender.blocking && defender.state !== 'attack') {
    applyChip(defender, move.chip, 5, attacker);
    const hit = { kind: 'chip', damage: move.chip, x: sparkX, y: sparkY, hitstop: 2, move: attacker.attack.id };
    if (onHit) onHit(hit);
    return hit;
  }
  let damage = move.damage;
  if (attacker.attack.id === 'heavy') damage = attacker.def.heavyDamage;
  applyHit(defender, damage, move.launch, 6, attacker);
  gainMeter(attacker, move.meter);
  const hit = { kind: 'hit', damage, x: sparkX, y: sparkY, hitstop: move.hitstop, move: attacker.attack.id };
  if (onHit) onHit(hit);
  return hit;
}
