// Bootstrap: the canvas, the 60fps loop, and the shot staging that puts
// the game into a chosen moment for a screenshot. The game itself never
// reads the query string during a real match — ?shot= only stages a scene
// for the maker's screenshots, using the same states real play reaches.

import { KEYS, VIEW_H, VIEW_W } from './config.js';
import { drawEffects, spawnNumber, spawnRing, spawnSparks, tickEffects } from './effects.js';
import { makeGame, tickGame } from './game.js';
import { drawBanner, drawFighter, drawHud, drawTitleScreen } from './render.js';
import { drawStage } from './stage.js';
import { initInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

initInput();
const game = makeGame();

// The play-test and the screenshot runs read the live state here.
window.__fight = game;
// A deterministic single step, for the headless play-test: one frame of
// game logic without waiting on the browser's animation clock.
window.__step = () => {
  tickGame(game, KEYS);
  tickEffects(game.fx);
};

function stageScene(name) {
  const params = new URLSearchParams(location.search);
  const stage = params.get('stage');
  if (stage === '2') game.stageIndex = 1;
  if (stage === '1') game.stageIndex = 0;
  if (name === 'start') {
    game.phase = 'intro';
    game.phaseT = 45;
    game.banner = 'ROUND 1';
    game.bannerSub = 'FIGHT!';
    game.bannerColour = '#ffe066';
    return;
  }
  if (name === 'clash') {
    // Mid-combo: Kite's heavy is mid-swing, Bram is reeling from the last
    // jab, sparks still in the air between them.
    game.phase = 'fight';
    game.phaseT = 0;
    game.p1.x = 560;
    game.p2.x = 690;
    game.p1.facing = 1;
    game.p2.facing = -1;
    game.p2.health = 62;
    game.p1.meter = 48;
    game.p2.meter = 30;
    game.p1.state = 'attack';
    game.p1.stateT = 0;
    game.p1.attack = { id: 'heavy', t: 11 };
    game.p2.state = 'hit';
    game.p2.stateT = 2;
    game.timeLeft = 41;
    spawnSparks(game.fx, 660, 520, '#ffffff', 22, 2.0);
    spawnSparks(game.fx, 660, 520, '#ffe066', 12, 2.4);
    spawnRing(game.fx, 660, 520, '#ffe066');
    spawnNumber(game.fx, 660, 480, '-9', '#ffffff', 30);
    return;
  }
  if (name === 'block') {
    // Bram holds a clean block on the Moonlit Quarry, Kite's jab sparking
    // off the shield arc; Kite already took round one.
    game.stageIndex = 1;
    game.phase = 'fight';
    game.phaseT = 0;
    game.round = 2;
    game.p1.roundsWon = 1;
    game.p1.x = 600;
    game.p2.x = 700;
    game.p1.facing = 1;
    game.p2.facing = -1;
    game.p2.blocking = true;
    game.p2.state = 'block';
    game.p2.stateT = 1;
    game.p1.state = 'attack';
    game.p1.stateT = 0;
    game.p1.attack = { id: 'jab', t: 5 };
    game.p1.meter = 55;
    game.p2.meter = 72;
    game.timeLeft = 33;
    spawnSparks(game.fx, 672, 520, '#8cdcff', 10, 0.8);
    spawnNumber(game.fx, 672, 480, 'CHIP -1', '#8cdcff', 20);
    return;
  }
  if (name === 'ko') {
    // The match is over: Bram is down, Kite stands in the winner's pose,
    // the pips show 2-0.
    game.phase = 'matchEnd';
    game.phaseT = 0;
    game.round = 2;
    game.p1.roundsWon = 2;
    game.p1.x = 600;
    game.p2.x = 760;
    game.p1.facing = 1;
    game.p2.facing = -1;
    game.p1.state = 'win';
    game.p1.stateT = 0;
    game.p2.state = 'ko';
    game.p2.stateT = 0;
    game.p2.health = 0;
    game.winner = game.p1;
    game.banner = 'KITE WINS';
    game.bannerSub = 'THE MATCH  •  PRESS R FOR A REMATCH';
    game.bannerColour = game.p1.def.colour;
    return;
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageScene(shot);
// A staged shot freezes the moment: the loop keeps rendering, but the
// fight does not advance, so the screenshot shows exactly the scene that
// was staged. A live game (no ?shot=) plays normally.
const frozen = !!shot;

function frame() {
  if (!frozen) {
    tickGame(game, KEYS);
    tickEffects(game.fx);
  }

  ctx.save();
  if (game.fx.shake > 0.4) {
    ctx.translate((Math.random() - 0.5) * game.fx.shake, (Math.random() - 0.5) * game.fx.shake);
  }
  drawStage(ctx, game.stageIndex);
  drawFighter(ctx, game.p2);
  drawFighter(ctx, game.p1);
  drawEffects(ctx, game.fx);
  drawHud(ctx, game);
  if (game.phase === 'title') drawTitleScreen(ctx, game);
  if (game.phase === 'intro' || game.phase === 'roundEnd' || game.phase === 'matchEnd') {
    drawBanner(ctx, game.banner, game.bannerSub, game.bannerColour);
  }
  ctx.restore();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
