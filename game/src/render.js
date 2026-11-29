// EMBER CLASH — render.js
// One job: everything the player sees. The stage (a lantern bridge at dusk),
// both fighters drawn from their state as procedural vector art, the HUD
// (health, meter, timer, round pips) and the banners. No images are loaded:
// every pixel is drawn from code, so the game needs no network at all.

import { ARENA, STAGE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  // Builds the rounded-rectangle path AND fills it with the current style:
  // every caller sets its fillStyle first and expects a painted shape.
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function limb(ctx, x, y, len, thick, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  roundRect(ctx, -thick / 2, 0, thick, len, thick / 2);
  ctx.restore();
}

// The pose a fighter holds right now, as limb angles in radians.
// Angles are drawn facing right; the caller mirrors them with scale().
function poseFor(fighter) {
  const f = fighter.stateFrame;
  const pose = {
    lean: 0, // whole-body tilt
    frontArm: 0.5, backArm: -0.4, // arm angles from vertical
    frontLeg: 0.12, backLeg: -0.12,
    crouch: 0, // how far the knees bend
    armReach: 0, // 0 = arm at side, 1 = arm fully extended
  };
  switch (fighter.state) {
    case 'idle':
      pose.frontArm = 0.45 + Math.sin(f * 0.06) * 0.05;
      pose.backArm = -0.35;
      break;
    case 'walk': {
      const swing = Math.sin(fighter.walkCycle * 2) * 0.5;
      pose.frontLeg = swing;
      pose.backLeg = -swing;
      pose.frontArm = 0.5 - swing * 0.4;
      pose.backArm = -0.4 + swing * 0.4;
      break;
    }
    case 'jump':
      pose.frontLeg = 0.9;
      pose.backLeg = -0.7;
      pose.frontArm = -0.9;
      pose.backArm = 0.7;
      pose.crouch = 4;
      break;
    case 'attack': {
      const data = { jab: 1, heavy: 2, special: 3 }[fighter.move] || 1;
      if (fighter.move === 'jab') {
        pose.armReach = f < 4 ? f / 4 : f < 7 ? 1 : Math.max(0, 1 - (f - 7) / 8);
        pose.frontArm = 1.35;
        pose.lean = 0.12;
      } else if (fighter.move === 'heavy') {
        const windup = f < 13 ? f / 13 : 1;
        pose.frontArm = -2.2 * windup;
        pose.backArm = -2.0 * windup;
        pose.lean = -0.18 * windup + (f >= 13 ? 0.3 : 0);
        pose.armReach = f >= 13 ? 1 : 0;
      } else {
        pose.frontArm = 1.5;
        pose.backArm = 1.2;
        pose.lean = 0.28;
        pose.armReach = 1;
        pose.frontLeg = 0.7;
        pose.backLeg = -0.5;
      }
      void data;
      break;
    }
    case 'block':
      pose.frontArm = 1.1;
      pose.backArm = 0.9;
      pose.crouch = 8;
      pose.lean = -0.12;
      break;
    case 'hit':
      pose.lean = -0.35;
      pose.frontArm = -1.2;
      pose.backArm = -0.9;
      pose.frontLeg = -0.4;
      pose.backLeg = 0.3;
      break;
    case 'down':
      break;
    case 'win':
      pose.frontArm = -2.6;
      pose.backArm = 0.4;
      pose.lean = -0.08;
      break;
    default:
      break;
  }
  return pose;
}

function drawFighter(ctx, fighter) {
  const spec = fighter.spec;
  const h = spec.height;
  const w = spec.width;
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(fighter.facing, 1);
  if (fighter.state === 'down') {
    // Lying flat on the planks: a long low body, head at the front end.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(w * 0.4, -4, w * 0.85, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spec.dark;
    roundRect(ctx, -w * 0.5, -h * 0.3, w * 1.7, h * 0.26, 10);
    ctx.fillStyle = spec.body;
    roundRect(ctx, -w * 0.5, -h * 0.3, w * 1.7, h * 0.15, 10);
    ctx.fillStyle = spec.accent;
    ctx.fillRect(-w * 0.1, -h * 0.3, 6, h * 0.26);
    ctx.fillStyle = spec.light;
    ctx.beginPath();
    ctx.arc(w * 1.28, -h * 0.2, h * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const pose = poseFor(fighter);
  const bob = fighter.state === 'idle' ? Math.sin(fighter.stateFrame * 0.06) * 2 : 0;
  ctx.translate(0, -bob + pose.crouch);
  ctx.rotate(pose.lean * 0.4);

  // Shadow on the planks.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob - pose.crouch, w * 0.62, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back leg and back arm (darker, behind the torso).
  limb(ctx, -6, -h * 0.52, h * 0.5, 13, pose.backLeg + 0.15, spec.dark);
  limb(ctx, -4, -h * 0.82, h * 0.34, 11, pose.backArm, spec.dark);
  // Torso: a broad sash of the fighter's colour over dark cloth.
  ctx.fillStyle = spec.dark;
  roundRect(ctx, -w / 2, -h * 0.92, w, h * 0.46, 10);
  ctx.fillStyle = spec.body;
  roundRect(ctx, -w / 2 + 3, -h * 0.92, w - 6, h * 0.3, 8);
  // Sash and belt.
  ctx.fillStyle = spec.accent;
  ctx.fillRect(-w / 2, -h * 0.6, w, 5);
  ctx.fillStyle = spec.dark;
  ctx.fillRect(-w / 2, -h * 0.52, w, 6);
  // Front leg.
  limb(ctx, 6, -h * 0.52, h * 0.5, 14, pose.frontLeg - 0.1, spec.body);
  // Head with crest: Sola wears a sun-fan, Umbra a horned helm.
  const headY = -h * 0.98;
  ctx.fillStyle = spec.light;
  ctx.beginPath();
  ctx.arc(2, headY, h * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = spec.dark;
  ctx.beginPath();
  ctx.arc(2, headY, h * 0.11, Math.PI * 0.9, Math.PI * 1.9);
  ctx.fill();
  if (fighter.spec.id === 'sola') {
    // Sun-fan crest: five rays behind the head.
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.35;
      ctx.beginPath();
      ctx.moveTo(2, headY);
      ctx.lineTo(2 + Math.cos(a) * h * 0.24, headY + Math.sin(a) * h * 0.24);
      ctx.stroke();
    }
  } else {
    // Horned helm: two swept horns.
    ctx.strokeStyle = spec.light;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-4, headY - h * 0.06);
    ctx.quadraticCurveTo(-h * 0.22, headY - h * 0.2, -h * 0.26, headY - h * 0.34);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, headY - h * 0.06);
    ctx.quadraticCurveTo(h * 0.2, headY - h * 0.22, h * 0.24, headY - h * 0.36);
    ctx.stroke();
  }
  // Front arm: extended in attacks, folded in block.
  const reach = pose.armReach;
  const armLen = h * 0.34 + reach * h * 0.3;
  limb(ctx, 8, -h * 0.84, armLen, 12, pose.frontArm, spec.body);
  // Fist or gauntlet at the arm's end.
  const fistX = 8 + Math.sin(pose.frontArm) * armLen;
  const fistY = -h * 0.84 + Math.cos(pose.frontArm) * armLen;
  ctx.fillStyle = fighter.spec.id === 'umbra' ? spec.light : spec.accent;
  ctx.beginPath();
  ctx.arc(fistX, fistY, 9, 0, Math.PI * 2);
  ctx.fill();
  // Block shield: a translucent arc in front of a blocking fighter.
  if (fighter.state === 'block') {
    ctx.strokeStyle = 'rgba(207,232,255,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w * 0.55, -h * 0.55, h * 0.42, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.stroke();
    ctx.fillStyle = 'rgba(207,232,255,0.12)';
    ctx.beginPath();
    ctx.arc(w * 0.55, -h * 0.55, h * 0.42, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.fill();
  }
  ctx.restore();
}

function drawStage(ctx, frame) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  sky.addColorStop(0, STAGE.skyTop);
  sky.addColorStop(0.45, STAGE.skyMid);
  sky.addColorStop(0.8, STAGE.skyLow);
  sky.addColorStop(1, '#3a1f33');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Low sun.
  ctx.fillStyle = STAGE.sunColor;
  ctx.beginPath();
  ctx.arc(980, 330, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,209,102,0.25)';
  ctx.beginPath();
  ctx.arc(980, 330, 78, 0, Math.PI * 2);
  ctx.fill();
  // Far mountains, then near mountains.
  ctx.fillStyle = STAGE.mountainFar;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(180, 380); ctx.lineTo(360, 540); ctx.lineTo(560, 400);
  ctx.lineTo(760, 550); ctx.lineTo(940, 420); ctx.lineTo(1120, 540);
  ctx.lineTo(1280, 460); ctx.lineTo(1280, 720); ctx.lineTo(0, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = STAGE.mountainNear;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(140, 470); ctx.lineTo(300, 580); ctx.lineTo(520, 480);
  ctx.lineTo(700, 590); ctx.lineTo(900, 500); ctx.lineTo(1080, 580);
  ctx.lineTo(1280, 520); ctx.lineTo(1280, 720); ctx.lineTo(0, 720);
  ctx.closePath(); ctx.fill();
  // The bridge deck: planks and rope rails.
  ctx.fillStyle = STAGE.plankDark;
  ctx.fillRect(0, ARENA.groundY, ARENA.width, 120);
  for (let x = 0; x < ARENA.width; x += 46) {
    ctx.fillStyle = (x / 46) % 2 === 0 ? STAGE.plank : '#7d5535';
    ctx.fillRect(x + 2, ARENA.groundY, 42, 26);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 2, ARENA.groundY + 22, 42, 4);
  }
  // Rope rails on posts.
  ctx.strokeStyle = STAGE.rope;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, ARENA.groundY - 78);
  ctx.quadraticCurveTo(320, ARENA.groundY - 58, 640, ARENA.groundY - 78);
  ctx.quadraticCurveTo(960, ARENA.groundY - 58, 1280, ARENA.groundY - 78);
  ctx.stroke();
  ctx.fillStyle = STAGE.plankDark;
  for (let x = 60; x < ARENA.width; x += 220) {
    ctx.fillRect(x - 4, ARENA.groundY - 84, 8, 84);
  }
  // Hanging lanterns, swaying gently, glowing warm.
  for (let i = 0; i < 5; i++) {
    const lx = 140 + i * 250;
    const sway = Math.sin(frame * 0.02 + i * 1.7) * 4;
    const ly = ARENA.groundY - 118;
    ctx.strokeStyle = '#2c1f14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx + sway * 0.4, ARENA.groundY - 84);
    ctx.lineTo(lx + sway, ly);
    ctx.stroke();
    const glow = ctx.createRadialGradient(lx + sway, ly + 12, 2, lx + sway, ly + 12, 42);
    glow.addColorStop(0, 'rgba(255,179,71,0.55)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx + sway, ly + 12, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8892f';
    roundRect(ctx, lx + sway - 9, ly, 18, 26, 5);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(lx + sway - 5, ly + 5, 10, 16);
  }
}

function drawHud(ctx, view) {
  const { fighters, timer, phase } = view;
  const barW = 480;
  const barH = 26;
  const y = 26;
  // Health bars with a dark frame and a name plate.
  for (let i = 0; i < 2; i++) {
    const f = fighters[i];
    const x = i === 0 ? 40 : ARENA.width - 40 - barW;
    ctx.fillStyle = 'rgba(10,8,20,0.72)';
    roundRect(ctx, x - 4, y - 4, barW + 8, barH + 8, 6);
    ctx.fillStyle = '#3a1520';
    ctx.fillRect(x, y, barW, barH);
    const frac = Math.max(0, f.health / f.maxHealth);
    const grad = ctx.createLinearGradient(x, y, x + barW, y);
    grad.addColorStop(0, f.spec.light);
    grad.addColorStop(1, f.spec.body);
    ctx.fillStyle = grad;
    if (i === 0) ctx.fillRect(x, y, barW * frac, barH);
    else ctx.fillRect(x + barW * (1 - frac), y, barW * frac, barH);
    // Damage flash: a white strip over the lost part.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    if (i === 0) ctx.fillRect(x + barW * frac, y, barW * (1 - frac), 4);
    else ctx.fillRect(x, y, barW * (1 - frac), 4);
    // Meter bar under the health.
    ctx.fillStyle = 'rgba(10,8,20,0.72)';
    ctx.fillRect(x, y + barH + 6, barW, 9);
    ctx.fillStyle = '#1d2f4a';
    ctx.fillRect(x, y + barH + 6, barW, 9);
    ctx.fillStyle = '#7fd4ff';
    if (i === 0) ctx.fillRect(x, y + barH + 6, barW * (f.meter / 100), 9);
    else ctx.fillRect(x + barW * (1 - f.meter / 100), y + barH + 6, barW * (f.meter / 100), 9);
    // Name and round pips.
    ctx.fillStyle = '#f7f4ec';
    ctx.font = 'bold 22px "DejaVu Sans", sans-serif';
    ctx.textAlign = i === 0 ? 'left' : 'right';
    ctx.fillText(f.name, i === 0 ? x : x + barW, y + barH + 34);
    ctx.font = '13px "DejaVu Sans", sans-serif';
    ctx.fillStyle = '#cbb8a0';
    ctx.fillText(f.title, i === 0 ? x : x + barW, y + barH + 52);
    for (let p = 0; p < 1; p++) {
      ctx.fillStyle = f.roundsWon > p ? '#ffd166' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(i === 0 ? x + 14 + p * 26 : x + barW - 14 - p * 26, y - 16, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Timer in the middle.
  ctx.fillStyle = 'rgba(10,8,20,0.72)';
  ctx.beginPath();
  ctx.arc(ARENA.width / 2, 46, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f7f4ec';
  ctx.font = 'bold 30px "DejaVu Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timer))), ARENA.width / 2, 57);
  // Phase banners.
  if (phase === 'intro') {
    banner(ctx, 'ROUND 1', 'First to fall loses — FIGHT!');
  } else if (phase === 'fight' && view.bannerText) {
    banner(ctx, view.bannerText, '');
  } else if (phase === 'ko') {
    banner(ctx, 'K.O.!', view.winnerName ? `${view.winnerName} takes the round` : '');
  } else if (phase === 'over') {
    banner(ctx, `${view.winnerName} WINS`, 'Press R for a rematch');
  } else if (phase === 'time') {
    banner(ctx, 'TIME UP', view.winnerName ? `${view.winnerName} takes it on health` : 'A dead heat');
  }
}

function banner(ctx, big, small) {
  ctx.fillStyle = 'rgba(10,8,20,0.55)';
  ctx.fillRect(0, 250, ARENA.width, small ? 110 : 84);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 56px "DejaVu Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(big, ARENA.width / 2, 308);
  if (small) {
    ctx.fillStyle = '#f7f4ec';
    ctx.font = '22px "DejaVu Sans", sans-serif';
    ctx.fillText(small, ARENA.width / 2, 342);
  }
}

export function drawScene(ctx, view) {
  const { effects } = view;
  ctx.save();
  const shake = effects.shakeOffset();
  ctx.translate(shake.x, shake.y);
  drawStage(ctx, view.frame);
  for (const fighter of view.fighters) drawFighter(ctx, fighter);
  // Particles and floating damage numbers.
  for (const p of effects.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of effects.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / 40);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 24px "DejaVu Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  // KO flash.
  if (effects.flashFrames > 0) {
    ctx.fillStyle = `rgba(255,255,255,${effects.flashFrames / 8 * 0.6})`;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  }
  ctx.restore();
  drawHud(ctx, view);
  // Title-screen overlay: the game opens on the title until a key is pressed.
  if (view.phase === 'title') {
    ctx.fillStyle = 'rgba(16,10,28,0.72)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 84px "DejaVu Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMBER CLASH', ARENA.width / 2, 250);
    ctx.fillStyle = '#f7f4ec';
    ctx.font = '26px "DejaVu Sans", sans-serif';
    ctx.fillText('A duel on the Lantern Bridge', ARENA.width / 2, 300);
    ctx.font = 'bold 22px "DejaVu Sans", sans-serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('SOLA  vs  UMBRA', ARENA.width / 2, 360);
    ctx.fillStyle = '#cbb8a0';
    ctx.font = '18px "DejaVu Sans", sans-serif';
    ctx.fillText('P1  A/D move · W jump · S block · F jab · G heavy · H lunge', ARENA.width / 2, 430);
    ctx.fillText('P2  ←/→ move · ↑ jump · ↓ block · K jab · L heavy · ; lunge', ARENA.width / 2, 462);
    ctx.fillStyle = '#f7f4ec';
    ctx.font = 'bold 24px "DejaVu Sans", sans-serif';
    ctx.fillText('Press any key to fight', ARENA.width / 2, 530);
  }
}
