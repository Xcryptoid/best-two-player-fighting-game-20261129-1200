// The match: best-of-3 rounds. One round is an intro card, a fight with
// a 60-second clock, and a K.O. or time-up banner that hands a round pip
// to the winner. Two pips ends the match with a winner screen. The match
// owns the clock, the hit-stop freeze and the stage pick.

import { FIGHTERS, GROUND_Y, MAX_HEALTH, ROUNDS_TO_WIN, ROUND_TIME, STAGES } from './config.js';
import { addFlash, addShake, makeEffects, spawnNumber, spawnRing, spawnSparks, tickEffects } from './effects.js';
import { applyHit, fighterIsBusy, makeFighter, resetForRound, tickFighter } from './fighter.js';
import { endFrameInput, isDown, wasPressed } from './input.js';
import { applyGravity, clampToArena, faceEachOther, jumpFighter, landOnSurfaces, moveFighter, separateFighters, stopFighter } from './physics.js';
import { resolveAttack, tryAttack } from './moves.js';
import { playBell, playBlock, playEnhanced, playHit, playJump, playKo, playSpecial } from './audio.js';

export function makeGame() {
  const game = {
    phase: 'title', // title, intro, fight, roundEnd, matchEnd
    phaseT: 0,
    round: 1,
    timeLeft: ROUND_TIME,
    stageIndex: 0,
    p1: makeFighter(FIGHTERS.kite, 1, 420),
    p2: makeFighter(FIGHTERS.bram, -1, 860),
    fx: makeEffects(),
    hitstop: 0,
    winner: null,
    roundWinner: null,
    banner: '',
    bannerSub: '',
    bannerColour: '#ffffff',
    log: [], // plain-text record of what happened, for the play-test
  };
  return game;
}

function startRound(game) {
  game.phase = 'intro';
  game.phaseT = 0;
  game.timeLeft = ROUND_TIME;
  game.roundWinner = null;
  game.banner = `ROUND ${game.round}`;
  game.bannerSub = 'FIGHT!';
  game.bannerColour = '#ffe066';
  resetForRound(game.p1, 420, 1);
  resetForRound(game.p2, 860, -1);
  playBell();
}

function endRound(game, winner, reason) {
  game.phase = 'roundEnd';
  game.phaseT = 0;
  game.roundWinner = winner;
  if (winner) {
    winner.roundsWon += 1;
    game.banner = reason === 'timeout' ? 'TIME UP' : 'K.O.';
    game.bannerSub = `${winner.def.name} TAKES ROUND ${game.round}`;
    game.bannerColour = winner.def.colour;
    const loser = winner === game.p1 ? game.p2 : game.p1;
    loser.state = 'ko';
    loser.stateT = 0;
    loser.attack = null;
    winner.state = 'win';
    winner.stateT = 0;
    winner.attack = null;
    game.log.push(`round ${game.round}: ${winner.def.name} wins (${reason})`);
    playKo();
  } else {
    game.banner = 'DRAW';
    game.bannerSub = 'NO ROUND AWARDED — FIGHT AGAIN';
    game.bannerColour = '#ffffff';
    game.log.push(`round ${game.round}: draw (${reason})`);
  }
}

function endMatch(game) {
  game.phase = 'matchEnd';
  game.phaseT = 0;
  game.winner = game.p1.roundsWon >= ROUNDS_TO_WIN ? game.p1 : game.p2;
  game.banner = `${game.winner.def.name} WINS`;
  game.bannerSub = 'THE MATCH  •  PRESS R FOR A REMATCH';
  game.bannerColour = game.winner.def.colour;
  game.log.push(`match: ${game.winner.def.name} wins ${game.p1.roundsWon}-${game.p2.roundsWon}`);
}

function handleHit(game, attacker, defender, hit) {
  if (hit.kind === 'chip') {
    spawnSparks(game.fx, hit.x, hit.y, '#8cdcff', 8, 0.8);
    spawnNumber(game.fx, hit.x, hit.y - 20, `CHIP -${hit.damage}`, '#8cdcff', 20);
    addShake(game.fx, 2);
    playBlock();
    game.log.push(`${attacker.def.name} ${hit.move} blocked: chip ${hit.damage} (defender ${defender.health} hp)`);
  } else {
    const big = hit.move === 'special' || hit.move === 'enhanced';
    spawnSparks(game.fx, hit.x, hit.y, big ? '#ffe066' : '#ffffff', big ? 26 : 14, big ? 1.8 : 1.2);
    if (big) spawnRing(game.fx, hit.x, hit.y, attacker.def.trim);
    spawnNumber(game.fx, hit.x, hit.y - 20, `-${hit.damage}`, big ? '#ffe066' : '#ffffff', big ? 34 : 26);
    addShake(game.fx, big ? 10 : 4);
    if (hit.move === 'enhanced') addFlash(game.fx, attacker.def.trim);
    playHit(big);
    game.log.push(`${attacker.def.name} ${hit.move} hits: -${hit.damage} (defender ${defender.health} hp)`);
  }
  game.hitstop = hit.hitstop;
}

function driveFighter(game, f, keys, foe) {
  if (fighterIsBusy(f) || game.phase !== 'fight') return;
  const speed = f.def.walk;
  let dir = 0;
  if (isDown(keys.left)) dir -= 1;
  if (isDown(keys.right)) dir += 1;
  f.blocking = isDown(keys.block) && !f.airborne;
  if (f.blocking) {
    stopFighter(f);
    if (f.state !== 'block') f.state = 'block';
    return;
  }
  if (dir !== 0) {
    moveFighter(f, dir, speed);
    f.facing = dir;
  } else {
    stopFighter(f);
    if (f.state === 'idle' || f.state === 'walk') f.state = 'idle';
  }
  if (wasPressed(keys.jump)) {
    jumpFighter(f, f.def.jump);
    playJump();
  }
  if (wasPressed(keys.jab)) {
    // In the air the jab button is the dive attack instead.
    if (f.airborne) tryAttack(f, 'air');
    else tryAttack(f, 'jab');
  } else if (wasPressed(keys.heavy)) tryAttack(f, 'heavy');
  else if (wasPressed(keys.launcher)) tryAttack(f, 'launcher');
  else if (wasPressed(keys.special)) {
    if (tryAttack(f, 'special')) playSpecial();
  } else if (wasPressed(keys.enhanced)) {
    if (tryAttack(f, 'enhanced')) playEnhanced();
  }
}

export function tickGame(game, keys) {
  game.phaseT += 1;

  if (game.phase === 'title') {
    if (wasPressed('Enter')) {
      startRound(game);
    }
    if (wasPressed('Digit1')) game.stageIndex = 0;
    if (wasPressed('Digit2')) game.stageIndex = 1;
    endFrameInput();
    return;
  }

  if (game.phase === 'matchEnd') {
    if (wasPressed('KeyR')) {
      game.p1.roundsWon = 0;
      game.p2.roundsWon = 0;
      game.round = 1;
      game.winner = null;
      startRound(game);
    }
    endFrameInput();
    return;
  }

  if (game.phase === 'intro') {
    if (game.phaseT >= 90) {
      game.phase = 'fight';
      game.phaseT = 0;
    }
    endFrameInput();
    return;
  }

  if (game.phase === 'roundEnd') {
    if (game.phaseT >= 150) {
      if (game.p1.roundsWon >= ROUNDS_TO_WIN || game.p2.roundsWon >= ROUNDS_TO_WIN) {
        endMatch(game);
      } else {
        game.round += 1;
        startRound(game);
      }
    }
    endFrameInput();
    return;
  }

  // Fight phase.
  if (game.hitstop > 0) {
    game.hitstop -= 1;
    endFrameInput();
    return;
  }

  game.timeLeft -= 1 / 60;
  const stage = STAGES[game.stageIndex];
  driveFighter(game, game.p1, keys.p1, game.p2);
  driveFighter(game, game.p2, keys.p2, game.p1);

  // Physics: gravity, landing, arena walls, separation, facing.
  const prevY1 = game.p1.y;
  const prevY2 = game.p2.y;
  applyGravity(game.p1);
  applyGravity(game.p2);
  landOnSurfaces(game.p1, stage.platforms, prevY1);
  landOnSurfaces(game.p2, stage.platforms, prevY2);
  clampToArena(game.p1);
  clampToArena(game.p2);
  separateFighters(game.p1, game.p2);
  faceEachOther(game.p1, game.p2);

  // Hits resolve both ways each frame.
  resolveAttack(game.p1, game.p2, (hit) => handleHit(game, game.p1, game.p2, hit));
  resolveAttack(game.p2, game.p1, (hit) => handleHit(game, game.p2, game.p1, hit));

  tickFighter(game.p1);
  tickFighter(game.p2);

  // A fighter downed by a launch lies for a moment, then gets up.
  for (const f of [game.p1, game.p2]) {
    if (f.state === 'down' && f.stateT >= 30) {
      f.state = 'idle';
      f.stateT = 0;
    }
  }

  if (game.p1.health <= 0 && game.p2.health <= 0) {
    endRound(game, null, 'double ko');
  } else if (game.p1.health <= 0) {
    endRound(game, game.p2, 'ko');
  } else if (game.p2.health <= 0) {
    endRound(game, game.p1, 'ko');
  } else if (game.timeLeft <= 0) {
    if (game.p1.health > game.p2.health) endRound(game, game.p1, 'timeout');
    else if (game.p2.health > game.p1.health) endRound(game, game.p2, 'timeout');
    else endRound(game, null, 'timeout draw');
  }

  endFrameInput();
}

export { GROUND_Y };
