// EMBER CLASH — physics.js
// One job: the contact rules between two fighters. It keeps bodies from
// overlapping, keeps each fighter facing the other, and resolves every live
// hitbox against the opponent's hurtbox exactly once per swing.

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Push two overlapping bodies apart so they stand shoulder to shoulder.
export function separateBodies(a, b) {
  const minGap = (a.width + b.width) / 2 - 6;
  const dx = b.x - a.x;
  const overlap = minGap - Math.abs(dx);
  if (overlap <= 0) return;
  const push = overlap / 2;
  if (dx >= 0) {
    a.x -= push;
    b.x += push;
  } else {
    a.x += push;
    b.x -= push;
  }
}

// Fighters always face each other while both are standing.
export function faceEachOther(a, b) {
  if (a.state === 'down' || b.state === 'down') return;
  a.facing = a.x < b.x ? 1 : -1;
  b.facing = b.x < a.x ? 1 : -1;
}

// Resolve one attacker's live hitbox against the defender. Returns a hit
// report (or null): the move, whether it was blocked, and the damage dealt.
export function resolveHit(attacker, defender) {
  const box = attacker.activeHitbox();
  if (!box || attacker.moveHasHit) return null;
  if (!boxesOverlap(box, defender.hurtbox())) return null;
  attacker.moveHasHit = true;
  const wasBlocking = defender.isBlocking && defender.facing !== attacker.facing;
  const damage = defender.takeHit(box.data, attacker);
  attacker.gainMeter(attacker.spec.meterGain);
  defender.gainMeter(attacker.spec.meterGain / 2);
  return {
    move: box.move,
    data: box.data,
    blocked: wasBlocking,
    damage,
    // Where the blow landed, for sparks and floating damage numbers.
    x: defender.x - (defender.facing * defender.width) / 2,
    y: defender.y - defender.height * 0.62,
  };
}
