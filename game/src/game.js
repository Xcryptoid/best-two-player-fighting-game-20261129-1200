// EMBER CLASH — game.js
// One job: the match itself. It owns the phase machine (title → intro →
// fight → ko → over), the round timer, and the per-frame wiring: read both
// players' intents, step the fighters, resolve hits, and feed the effects.
// It also stages the four screenshot scenes the maker asked for via ?shot=.

import { ARENA } from './config.js';
import { Fighter } from './fighter.js';
import { Effects } from './effects.js';
import { SoundBank } from './audio.js';
import { faceEachOther, resolveHit, separateBodies } from './physics.js';
import { attachInput, anyKeyPressed, consumePresses, readPlayer } from './input.js';
import { drawScene } from './render.js';

export class Match {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.fighters = [new Fighter(0), new Fighter(1)];
    this.effects = new Effects();
    this.sounds = new SoundBank();
    this.phase = 'title'; // title | intro | fight | ko | over | time
    this.phaseFrame = 0;
    this.frame = 0;
    this.timer = ARENA.roundSeconds;
    this.winner = null;
    this.bannerText = '';
    this.bannerFrames = 0;
    attachInput();
  }

  // A staged scene for screenshots, driven by ?shot= in the page URL.
  // Each scene is a real state of the game, rendered through the normal path.
  stageShot(kind) {
    const [a, b] = this.fighters;
    if (kind === 'start') {
      this.phase = 'fight';
      this.phaseFrame = 30; // just past the intro banner
      a.x = 420; b.x = 860;
      a.setState('idle'); b.setState('idle');
      this.bannerText = 'FIGHT!';
      this.bannerFrames = 50;
    } else if (kind === 'fight') {
      this.phase = 'fight';
      a.x = 560; b.x = 660;
      a.setState('attack'); a.move = 'jab'; a.stateFrame = 6; a.moveHasHit = false;
      b.setState('idle');
      b.health = 82; // a few exchanges have already happened
      a.health = 94;
      a.meter = 40; b.meter = 25;
      this.timer = 41;
    } else if (kind === 'spark') {
      this.phase = 'fight';
      a.x = 560; b.x = 660;
      a.setState('attack'); a.move = 'heavy'; a.stateFrame = 14; a.moveHasHit = true;
      b.setState('hit'); b.stateFrame = 2;
      b.health = 63;
      b.vx = 6;
      this.effects.sparks(660, 480, '#ffd98a', 26, 6);
      this.effects.damageNumber(660, 430, '12', '#ffd166');
      this.effects.hitStopFrames = 6;
      // Let the burst spread a few frames so the sparks read as a burst
      // rather than a single clump at the impact point.
      for (let i = 0; i < 6; i++) this.effects.update();
      this.timer = 33;
    } else if (kind === 'ko') {
      this.phase = 'over';
      a.setState('win');
      b.setState('down');
      b.health = 0;
      a.health = 58;
      this.winner = a;
      this.timer = 12;
    }
  }

  startFight() {
    this.fighters[0].resetForRound();
    this.fighters[1].resetForRound();
    this.timer = ARENA.roundSeconds;
    this.winner = null;
    this.bannerText = '';
    this.phase = 'intro';
    this.phaseFrame = 0;
    this.sounds.play('round');
  }

  endRound(winner, phase) {
    this.winner = winner;
    this.phase = phase;
    this.phaseFrame = 0;
    if (winner) winner.roundsWon++;
    if (winner) winner.setState('win');
    const loser = this.fighters.find((f) => f !== winner);
    if (loser && phase === 'ko') loser.setState('down');
    if (phase === 'ko') {
      this.sounds.play('ko');
      this.effects.onKnockout();
    }
  }

  step() {
    this.frame++;
    this.phaseFrame++;
    if (this.bannerFrames > 0) this.bannerFrames--;

    // Embers drift up from the lanterns through the whole match.
    if (this.frame % 12 === 0) {
      const lx = 140 + (Math.floor(this.frame / 12) % 5) * 250;
      this.effects.ember(lx, ARENA.groundY - 100);
    }

    if (this.phase === 'title') {
      if (anyKeyPressed()) this.startFight();
      this.effects.update();
      consumePresses();
      return;
    }

    if (this.phase === 'intro') {
      if (this.phaseFrame >= 75) {
        this.phase = 'fight';
        this.phaseFrame = 0;
        this.bannerText = 'FIGHT!';
        this.bannerFrames = 45;
      }
      this.effects.update();
      consumePresses();
      return;
    }

    if (this.phase === 'over' || this.phase === 'time') {
      if (this.phaseFrame > 30 && anyKeyPressed()) this.startFight();
      this.effects.update();
      consumePresses();
      return;
    }

    if (this.phase === 'ko') {
      // Let the loser fall and the banner breathe before the winner screen.
      if (this.phaseFrame >= 110) this.phase = 'over';
      this.effects.update();
      consumePresses();
      return;
    }

    // --- the fight itself ---
    if (this.effects.frozen) {
      // Hit-stop: nothing moves, the impact frame holds.
      this.effects.update();
      consumePresses();
      return;
    }

    const intents = [readPlayer(0), readPlayer(1)];
    const [a, b] = this.fighters;
    // Sounds for attacks that start this frame.
    for (let i = 0; i < 2; i++) {
      const it = intents[i];
      if (it.jab) this.sounds.play('jab');
      else if (it.heavy) this.sounds.play('heavy');
      else if (it.special) this.sounds.play('special');
      if (it.jump) this.sounds.play('jump');
    }
    a.update(intents[0]);
    b.update(intents[1]);
    faceEachOther(a, b);
    separateBodies(a, b);

    for (const [attacker, defender] of [[a, b], [b, a]]) {
      const hit = resolveHit(attacker, defender);
      if (!hit) continue;
      this.effects.onHit(hit.data, hit.blocked);
      if (hit.blocked) {
        this.effects.blockRing(hit.x, hit.y);
        this.effects.damageNumber(hit.x, hit.y - 20, `${hit.damage}`, '#cfe8ff');
        this.sounds.play('block');
      } else {
        this.effects.sparks(hit.x, hit.y, attacker.spec.accent, hit.move === 'jab' ? 14 : 26, hit.move === 'jab' ? 4 : 6);
        this.effects.damageNumber(hit.x, hit.y - 20, `${hit.damage}`, '#ffd166');
        this.sounds.play('hit');
      }
      if (defender.health <= 0) {
        this.endRound(attacker, 'ko');
        break;
      }
    }

    // The round clock ticks once a second.
    if (this.frame % 60 === 0) this.timer--;
    if (this.timer <= 0) {
      const [x, y] = this.fighters;
      if (x.health === y.health) this.endRound(null, 'time');
      else this.endRound(x.health > y.health ? x : y, 'time');
    }

    this.effects.update();
    consumePresses();
  }

  draw() {
    this.ctx.clearRect(0, 0, ARENA.width, ARENA.height);
    drawScene(this.ctx, {
      frame: this.frame,
      fighters: this.fighters,
      effects: this.effects,
      timer: this.timer,
      phase: this.phase,
      bannerText: this.bannerFrames > 0 ? this.bannerText : '',
      winnerName: this.winner ? this.winner.name : null,
    });
  }

  // Read-only snapshot for the play-test harness.
  snapshot() {
    return {
      phase: this.phase,
      timer: this.timer,
      winner: this.winner ? this.winner.name : null,
      fighters: this.fighters.map((f) => ({
        name: f.name, x: Math.round(f.x), y: Math.round(f.y),
        health: f.health, meter: Math.round(f.meter),
        state: f.state, move: f.move, facing: f.facing,
      })),
      particles: this.effects.particles.length,
    };
  }
}
