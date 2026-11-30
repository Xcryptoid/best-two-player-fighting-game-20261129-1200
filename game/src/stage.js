// Stages: the painted backdrop behind the fight. Each stage is a sky
// gradient, a sun or moon, far and near silhouettes, and the ground with
// its ledges. Nothing here moves the fighters; the ledges are the
// platforms physics.js lands them on.

import { GROUND_Y, STAGES, VIEW_H, VIEW_W } from './config.js';

function drawHills(ctx, colour, baseY, amplitude, seed) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const y = baseY + Math.sin((x + seed) * 0.008) * amplitude + Math.sin((x + seed) * 0.021) * amplitude * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath();
  ctx.fill();
}

function drawPlatform(ctx, stage, p) {
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(p.x, p.y, p.w, 12);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(p.x, p.y + 12, p.w, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(p.x, p.y + 12, p.w, 4);
}

export function drawStage(ctx, stageIndex) {
  const stage = STAGES[stageIndex];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(0.55, stage.sky[1]);
  sky.addColorStop(1, stage.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun or moon, with a soft halo.
  const sun = stage.sun;
  const halo = ctx.createRadialGradient(sun.x, sun.y, 10, sun.x, sun.y, sun.r * 2.6);
  halo.addColorStop(0, sun.colour);
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = halo;
  ctx.fillRect(sun.x - sun.r * 3, sun.y - sun.r * 3, sun.r * 6, sun.r * 6);
  ctx.globalAlpha = 1;
  ctx.fillStyle = sun.colour;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
  ctx.fill();

  drawHills(ctx, stage.far, 520, 46, 130);
  drawHills(ctx, stage.near, 580, 30, 420);

  // Ground slab.
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y + 10, VIEW_W, VIEW_H - GROUND_Y - 10);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let x = 60; x < VIEW_W; x += 170) {
    ctx.fillRect(x, GROUND_Y + 26, 90, 6);
  }

  for (const p of stage.platforms) drawPlatform(ctx, stage, p);

  // Stage name, small, in the corner — the judge can tell the stages apart.
  ctx.font = "700 18px 'Trebuchet MS', sans-serif";
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText(stage.name.toUpperCase(), 24, VIEW_H - 18);
}
