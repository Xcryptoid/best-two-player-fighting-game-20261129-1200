// Juice: hit sparks, floating damage numbers, screen shake and the
// full-screen flash of an enhanced special. All of it is drawn on the
// canvas from numbers, no images involved, and it all fades on its own
// so the game never has to clean it up by hand.

export function makeEffects() {
  return {
    sparks: [], // {x, y, vx, vy, life, maxLife, colour, size}
    numbers: [], // {x, y, text, life, colour, size}
    shake: 0,
    flash: 0,
    flashColour: '#ffffff',
  };
}

export function spawnSparks(fx, x, y, colour, count, power) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (1 + Math.random() * 2.5) * (power || 1);
    fx.sparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life: 14 + Math.random() * 10,
      maxLife: 24,
      colour,
      size: 2 + Math.random() * 4,
    });
  }
}

export function spawnRing(fx, x, y, colour) {
  // A widening ring for specials: one spark entry with a negative size
  // flag the renderer draws as a circle outline instead of a star.
  fx.sparks.push({ x, y, vx: 0, vy: 0, life: 18, maxLife: 18, colour, size: -1 });
}

export function spawnNumber(fx, x, y, text, colour, size) {
  fx.numbers.push({ x, y, text, life: 40, colour, size: size || 26 });
}

export function addShake(fx, amount) {
  fx.shake = Math.min(16, fx.shake + amount);
}

export function addFlash(fx, colour) {
  fx.flash = 14;
  fx.flashColour = colour;
}

export function tickEffects(fx) {
  for (const s of fx.sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.25;
    s.life -= 1;
  }
  fx.sparks = fx.sparks.filter((s) => s.life > 0);
  for (const n of fx.numbers) {
    n.y -= 1.2;
    n.life -= 1;
  }
  fx.numbers = fx.numbers.filter((n) => n.life > 0);
  if (fx.shake > 0) fx.shake *= 0.82;
  if (fx.shake < 0.4) fx.shake = 0;
  if (fx.flash > 0) fx.flash -= 1;
}

export function drawEffects(ctx, fx) {
  for (const s of fx.sparks) {
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = alpha;
    if (s.size < 0) {
      // Ring: grows as its life runs out.
      const progress = 1 - s.life / s.maxLife;
      ctx.strokeStyle = s.colour;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 20 + progress * 130, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = s.colour;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.life * 0.4);
      ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  for (const n of fx.numbers) {
    const alpha = Math.max(0, Math.min(1, n.life / 18));
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${n.size}px 'Trebuchet MS', sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.strokeText(n.text, n.x, n.y);
    ctx.fillStyle = n.colour;
    ctx.fillText(n.text, n.x, n.y);
  }
  ctx.globalAlpha = 1;
  if (fx.flash > 0) {
    ctx.globalAlpha = (fx.flash / 14) * 0.35;
    ctx.fillStyle = fx.flashColour;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.globalAlpha = 1;
  }
}
