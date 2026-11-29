// EMBER CLASH — fighter.js
// One job: a fighter's body and its state machine. A fighter is always in
// exactly one state — idle, walk, jump, attack, block, hit or down — and
// every transition lives here, so the match code never pokes at raw fields.

import { ARENA, FIGHTERS, MOVES } from './config.js';

export class Fighter {
  constructor(index) {
    const spec = FIGHTERS[index];
    this.index = index;
    this.spec = spec;
    this.name = spec.name;
    this.title = spec.title;
    // P1 starts left facing right, P2 starts right facing left.
    this.x = index === 0 ? 380 : 900;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = index === 0 ? 1 : -1;
    this.health = spec.health;
    this.maxHealth = spec.health;
    this.meter = 0;
    this.state = 'idle';
    this.stateFrame = 0; // frames spent in the current state
    this.move = null; // active move key: 'jab' | 'heavy' | 'special'
    this.moveHasHit = false; // the active move already connected once
    this.roundsWon = 0;
    this.walkCycle = 0; // leg-swing phase while walking
    this.lungeVx = 0; // extra forward speed during a special
  }

  get width() { return this.spec.width; }
  get height() { return this.spec.height; }
  get onGround() { return this.y >= ARENA.groundY; }
  get isAttacking() { return this.state === 'attack'; }
  get isBlocking() { return this.state === 'block'; }

  resetForRound() {
    this.x = this.index === 0 ? 380 : 900;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.index === 0 ? 1 : -1;
    this.health = this.maxHealth;
    this.meter = 0;
    this.state = 'idle';
    this.stateFrame = 0;
    this.move = null;
    this.moveHasHit = false;
    this.lungeVx = 0;
  }

  setState(state) {
    this.state = state;
    this.stateFrame = 0;
  }

  // Start a move if the fighter is free to act. Returns true when it starts.
  startMove(key) {
    if (this.state !== 'idle' && this.state !== 'walk' && this.state !== 'jump') return false;
    const data = MOVES[key];
    if (key === 'special' && this.meter < data.meterCost) return false;
    if (key === 'special') {
      this.meter -= data.meterCost;
      this.lungeVx = data.lunge * this.facing;
    }
    this.move = key;
    this.moveHasHit = false;
    this.setState('attack');
    return true;
  }

  // The move's hitbox while its active frames run, or null when it cannot hit.
  activeHitbox() {
    if (this.state !== 'attack' || !this.move) return null;
    const data = MOVES[this.move];
    const f = this.stateFrame;
    if (f < data.startup || f >= data.startup + data.active) return null;
    const front = this.x + (this.facing * this.width) / 2;
    return {
      x: this.facing === 1 ? front : front - data.reach,
      y: this.y - this.height * 0.85,
      w: data.reach,
      h: this.height * 0.7,
      move: this.move,
      data,
    };
  }

  // The fighter's hurtbox: the body an opponent's hitbox can touch.
  hurtbox() {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height,
      w: this.width,
      h: this.height,
    };
  }

  // Apply a landed hit. Blocking turns it into chip damage and no stun.
  takeHit(data, attacker) {
    if (this.state === 'down') return 0;
    if (this.isBlocking && this.facing !== attacker.facing) {
      this.health = Math.max(0, this.health - data.chip);
      this.vx = data.knockback * 0.4 * attacker.facing;
      return data.chip;
    }
    this.health = Math.max(0, this.health - data.damage);
    this.vx = data.knockback * attacker.facing;
    if (this.health <= 0) {
      this.setState('down');
    } else {
      this.setState('hit');
    }
    return data.damage;
  }

  gainMeter(amount) {
    this.meter = Math.min(100, this.meter + amount);
  }

  // One frame of the fighter, driven by this frame's intent.
  update(intent) {
    this.stateFrame++;
    const spec = this.spec;

    switch (this.state) {
      case 'idle':
      case 'walk': {
        if (intent.block && this.onGround) {
          this.setState('block');
          break;
        }
        if (intent.jump && this.onGround) {
          this.vy = spec.jumpSpeed;
          this.setState('jump');
          break;
        }
        if (intent.jab && this.startMove('jab')) break;
        if (intent.heavy && this.startMove('heavy')) break;
        if (intent.special && this.startMove('special')) break;
        if (intent.move !== 0) {
          this.setState('walk');
          this.vx = intent.move * spec.walkSpeed;
          this.walkCycle += 0.25;
        } else {
          this.setState('idle');
          this.vx = 0;
        }
        break;
      }
      case 'jump': {
        if (intent.jab && this.startMove('jab')) break;
        if (intent.heavy && this.startMove('heavy')) break;
        this.vx = intent.move * spec.walkSpeed * 0.8;
        break;
      }
      case 'attack': {
        const data = MOVES[this.move];
        // The special lunges forward through its startup and active frames.
        if (this.move === 'special' && this.stateFrame <= data.startup + data.active) {
          this.vx = this.lungeVx;
        } else {
          this.vx = 0;
        }
        if (this.stateFrame >= data.startup + data.active + data.recovery) {
          this.move = null;
          this.lungeVx = 0;
          this.setState(this.onGround ? 'idle' : 'jump');
        }
        break;
      }
      case 'block': {
        this.vx = 0;
        if (!intent.block || !this.onGround) this.setState('idle');
        break;
      }
      case 'hit': {
        this.vx *= 0.8;
        if (this.stateFrame >= 12) this.setState('idle');
        break;
      }
      case 'down': {
        this.vx = 0;
        break;
      }
      case 'win': {
        this.vx = 0;
        break;
      }
    }

    // Gravity and the floor.
    if (!this.onGround || this.vy < 0) {
      this.vy += ARENA.gravity;
      this.y += this.vy;
      if (this.y >= ARENA.groundY) {
        this.y = ARENA.groundY;
        this.vy = 0;
        if (this.state === 'jump') this.setState('idle');
      }
    }

    this.x += this.vx;
    if (this.x < ARENA.leftWall) this.x = ARENA.leftWall;
    if (this.x > ARENA.rightWall) this.x = ARENA.rightWall;
  }
}
