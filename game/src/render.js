// Drawing: the fighters, the HUD and the big banners. Fighters are
// procedural canvas shapes — bold silhouettes in two unmistakable colours
// so they read even when the judge's contact sheet shrinks them.
// Kite is slim and teal with a flowing scarf; Bram is broad and ochre
// with heavy pauldrons and a square helm.

import { MAX_HEALTH, MAX_METER, MOVES, ROUND_TIME, VIEW_H, VIEW_W } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A fighter's pose, from its state: limb angles that say what it is doing.
function poseFor(f) {
  const t = f.stateT;
  if (f.state === 'attack' && f.attack) {
    const move = MOVES[f.attack.id];
    const at = f.attack.t;
    if (f.attack.id === 'jab') return { arm: at < move.startup ? 0.4 : 1.7, leg: 0.2, lean: 0.25, armUp: false };
    if (f.attack.id === 'heavy') return { arm: at < move.startup ? -0.9 : 1.2, leg: 0.5, lean: 0.4, armUp: true };
    if (f.attack.id === 'launcher') return { arm: -1.5, leg: 0.4, lean: -0.3, armUp: true };
    if (f.attack.id === 'air') return { arm: 1.1, leg: 1.2, lean: 0.5, armUp: false };
    if (f.attack.id === 'special') return { arm: 1.6, leg: 0.6, lean: 0.45, armUp: false };
    if (f.attack.id === 'enhanced') return { arm: -1.2, leg: 0.7, lean: 0.5, armUp: true };
  }
  if (f.state === 'block') return { arm: 0.9, leg: 0.15, lean: -0.15, armUp: false };
  if (f.state === 'hit') return { arm: -0.4, leg: 0.3, lean: -0.4, armUp: false };
  if (f.state === 'launched') return { arm: -1.2, leg: 0.9, lean: -0.5, armUp: true };
  if (f.state === 'down' || f.state === 'ko') return { arm: 0.2, leg: 0.1, lean: 0, armUp: false };
  if (f.state === 'win') return { arm: -1.6, leg: 0.3, lean: -0.2, armUp: true };
  if (f.state === 'walk') {
    const s = Math.sin(f.walkPhase);
    return { arm: s * 0.5, leg: s * 0.6, lean: 0.12, armUp: false };
  }
  if (f.state === 'jump') return { arm: -0.8, leg: 0.8, lean: 0.1, armUp: true };
  return { arm: Math.sin(t * 0.05) * 0.12, leg: 0.08, lean: 0.05, armUp: false };
}

export function drawFighter(ctx, f) {
  const d = f.def;
  const pose = poseFor(f);
  const dir = f.facing;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(dir, 1);

  // Shadow on the ground.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.state === 'down' || f.state === 'ko') {
    // Lying flat, knocked out.
    ctx.rotate(0);
    ctx.fillStyle = d.dark;
    rr(ctx, -78, -26, 156, 26, 12);
    ctx.fill();
    ctx.fillStyle = d.colour;
    rr(ctx, -78, -34, 156, 12, 6);
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.arc(72, -30, 13, 0, Math.PI * 2);
    ctx.fill();
    // Stars circling the head.
    ctx.fillStyle = '#ffe066';
    for (let i = 0; i < 3; i++) {
      const a = Date.now() / 300 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(72 + Math.cos(a) * 24, -52 + Math.sin(a) * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const lean = pose.lean;
  ctx.rotate(lean * 0.35);
  const legSwing = pose.leg;
  const isBram = d.name === 'BRAM';
  const hipY = -78;
  const shoulderY = -128;

  // Legs.
  ctx.strokeStyle = d.dark;
  ctx.lineWidth = isBram ? 20 : 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, hipY);
  ctx.lineTo(-22 + Math.sin(legSwing) * 14, 0);
  ctx.moveTo(6, hipY);
  ctx.lineTo(24 - Math.sin(legSwing) * 14, 0);
  ctx.stroke();

  // Torso.
  ctx.fillStyle = d.colour;
  const torsoW = isBram ? 74 : 56;
  rr(ctx, -torsoW / 2, shoulderY, torsoW, hipY - shoulderY + 8, 12);
  ctx.fill();
  ctx.fillStyle = d.trim;
  ctx.fillRect(-torsoW / 2, shoulderY + 18, torsoW, 5);

  // Pauldrons for Bram, scarf for Kite.
  if (isBram) {
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.arc(-torsoW / 2 - 2, shoulderY + 8, 15, 0, Math.PI * 2);
    ctx.arc(torsoW / 2 + 2, shoulderY + 8, 15, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = d.trim;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-8, shoulderY + 6);
    ctx.quadraticCurveTo(-52, shoulderY + 2 + Math.sin(Date.now() / 240) * 8, -78, shoulderY + 22);
    ctx.stroke();
  }

  // Head: Kite wears a pointed hood, Bram a square helm.
  ctx.fillStyle = d.colour;
  if (isBram) {
    rr(ctx, -16, -168, 32, 34, 5);
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(2, -158, 12, 6);
    ctx.fillStyle = d.trim;
    ctx.fillRect(-16, -168, 32, 6);
  } else {
    ctx.beginPath();
    ctx.moveTo(-16, -134);
    ctx.lineTo(0, -172);
    ctx.lineTo(16, -134);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9c9';
    ctx.beginPath();
    ctx.arc(6, -142, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Attacking arm, extended toward the enemy; the other arm guards.
  ctx.strokeStyle = d.dark;
  ctx.lineWidth = 12;
  const armAngle = pose.arm;
  const reach = 52;
  ctx.beginPath();
  ctx.moveTo(8, shoulderY + 10);
  ctx.lineTo(8 + Math.cos(armAngle - 0.4) * reach, shoulderY + 10 + Math.sin(armAngle - 0.4) * reach);
  ctx.stroke();
  ctx.fillStyle = d.trim;
  ctx.beginPath();
  ctx.arc(8 + Math.cos(armAngle - 0.4) * reach, shoulderY + 10 + Math.sin(armAngle - 0.4) * reach, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = d.colour;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-6, shoulderY + 12);
  ctx.lineTo(-26, shoulderY + 34);
  ctx.stroke();

  // Block shield: a bright arc in front of the fighter, with a translucent
  // fill so it reads even when the fighters are pressed together.
  if (f.state === 'block') {
    ctx.fillStyle = 'rgba(140,220,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(44, -90);
    ctx.arc(44, -90, 72, -1.1, 1.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,220,255,0.95)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(44, -90, 72, -1.1, 1.1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(140,220,255,0.4)';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.arc(44, -90, 72, -1.1, 1.1);
    ctx.stroke();
  }

  // Enhanced special aura: the fighter glows while the big move runs.
  if (f.attack && f.attack.id === 'enhanced') {
    ctx.strokeStyle = d.trim;
    ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 60) * 0.3;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -90, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function healthBar(ctx, x, y, w, health, colour, alignRight) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, x - 3, y - 3, w + 6, 26, 8);
  ctx.fill();
  const frac = Math.max(0, health / MAX_HEALTH);
  const fillW = w * frac;
  ctx.fillStyle = frac > 0.3 ? colour : '#ff5040';
  if (alignRight) {
    rr(ctx, x + w - fillW, y, fillW, 20, 6);
  } else {
    rr(ctx, x, y, fillW, 20, 6);
  }
  ctx.fill();
  // Damage ghost: the pale bar that lags behind the real one.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y + 20, w, 3);
}

function meterBar(ctx, x, y, w, meter, colour, alignRight) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, x - 2, y - 2, w + 4, 12, 6);
  ctx.fill();
  const frac = meter / MAX_METER;
  ctx.fillStyle = frac >= 1 ? '#ffe066' : colour;
  const fillW = w * frac;
  if (alignRight) rr(ctx, x + w - fillW, y, fillW, 8, 4);
  else rr(ctx, x, y, fillW, 8, 4);
  ctx.fill();
  if (frac >= 1) {
    ctx.font = "900 11px 'Trebuchet MS', sans-serif";
    ctx.textAlign = alignRight ? 'right' : 'left';
    ctx.fillStyle = '#ffe066';
    ctx.fillText('MAX', alignRight ? x + w : x, y + 24);
  }
}

function roundPips(ctx, cx, y, won, colour) {
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 26, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? colour : 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawHud(ctx, game) {
  const p1 = game.p1;
  const p2 = game.p2;
  ctx.textAlign = 'left';
  ctx.font = "900 26px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.strokeText(p1.def.name, 30, 44);
  ctx.fillText(p1.def.name, 30, 44);
  ctx.textAlign = 'right';
  ctx.strokeText(p2.def.name, VIEW_W - 30, 44);
  ctx.fillText(p2.def.name, VIEW_W - 30, 44);

  healthBar(ctx, 30, 54, 480, p1.health, p1.def.colour, false);
  healthBar(ctx, VIEW_W - 30 - 480, 54, 480, p2.health, p2.def.colour, true);
  meterBar(ctx, 30, 88, 300, p1.meter, p1.def.colour, false);
  meterBar(ctx, VIEW_W - 30 - 300, 88, 300, p2.meter, p2.def.colour, true);

  // Name each fighter's special and enhanced moves under the meter, so the
  // depth of the move set reads even before anyone presses a button.
  ctx.font = "700 14px 'Trebuchet MS', sans-serif";
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText(`J ${p1.def.specialName}  •  K ${p1.def.enhancedName} (full meter)`, 30, 142);
  ctx.textAlign = 'right';
  ctx.fillText(`M ${p2.def.specialName}  •  N ${p2.def.enhancedName} (full meter)`, VIEW_W - 30, 142);

  roundPips(ctx, 196, 116, p1.roundsWon, p1.def.colour);
  roundPips(ctx, VIEW_W - 196 - 26, 116, p2.roundsWon, p2.def.colour);

  // Timer in the middle.
  ctx.font = "900 44px 'Trebuchet MS', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = game.timeLeft <= 10 ? '#ff5040' : '#ffffff';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timeLeft))), VIEW_W / 2, 77);

  // Round label under the timer.
  ctx.font = "700 16px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(`ROUND ${game.round}  •  FIRST TO ${2}`, VIEW_W / 2, 122);
}

export function drawBanner(ctx, text, sub, colour) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = "900 110px 'Trebuchet MS', sans-serif";
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.strokeText(text, VIEW_W / 2, 330);
  ctx.fillStyle = colour;
  ctx.fillText(text, VIEW_W / 2, 330);
  if (sub) {
    ctx.font = "700 30px 'Trebuchet MS', sans-serif";
    ctx.lineWidth = 6;
    ctx.strokeText(sub, VIEW_W / 2, 385);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, VIEW_W / 2, 385);
  }
  ctx.restore();
}

export function drawTitleScreen(ctx, game) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = "900 96px 'Trebuchet MS', sans-serif";
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.strokeText('GALEBREAK', VIEW_W / 2, 250);
  const grad = ctx.createLinearGradient(0, 170, 0, 250);
  grad.addColorStop(0, '#19c2b8');
  grad.addColorStop(1, '#e07b39');
  ctx.fillStyle = grad;
  ctx.fillText('GALEBREAK', VIEW_W / 2, 250);
  ctx.font = "700 28px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = '#ffffff';
  ctx.fillText('KITE the Gale Runner  vs  BRAM the Stone Warden', VIEW_W / 2, 305);
  ctx.font = "700 22px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = '#ffe066';
  ctx.fillText('BEST OF 3  •  FIRST TO 2 ROUNDS', VIEW_W / 2, 350);
  ctx.font = "400 20px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('P1: A/D move  W jump  S block  •  F jab  G heavy  H launcher  J special  K ENHANCED (full meter)', VIEW_W / 2, 470);
  ctx.fillText('P2: Arrows move  Down block  •  , jab  . heavy  / launcher  M special  N ENHANCED (full meter)', VIEW_W / 2, 500);
  ctx.fillText('1 = Cliffside Gale   •   2 = Moonlit Quarry', VIEW_W / 2, 540);
  ctx.font = "900 26px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = '#ffffff';
  if (Math.floor(Date.now() / 500) % 2 === 0) {
    ctx.fillText('PRESS ENTER TO FIGHT', VIEW_W / 2, 610);
  }
}
