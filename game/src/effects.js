// EMBER CLASH — effects.js
// One job: everything that makes a hit feel like a hit. Particles burst
// where a blow lands, the screen kicks on heavy blows, and hit-stop freezes
// both fighters for a few frames so the impact reads before play resumes.

export class Effects {
  constructor() {
    this.particles = [];
    this.floaters = []; // floating damage numbers
    this.shakeFrames = 0;
    this.shakePower = 0;
    this.hitStopFrames = 0;
    this.flashFrames = 0; // white flash on a KO blow
  }

  // A burst of sparks at (x, y) in the attacker's accent colour.
  sparks(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 1.5,
        life: 14 + Math.floor(Math.random() * 10),
        maxLife: 24,
        size: 2 + Math.random() * 4,
        color,
      });
    }
  }

  // A soft ring that expands from a blocked blow.
  blockRing(x, y) {
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * 2.2,
        vy: Math.sin(angle) * 2.2,
        life: 10,
        maxLife: 10,
        size: 3,
        color: '#cfe8ff',
      });
    }
  }

  // Ember motes drifting up from the lanterns, for the stage's idle life.
  ember(x, y) {
    this.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.4 - Math.random() * 0.5,
      life: 90,
      maxLife: 90,
      size: 1.5 + Math.random() * 1.5,
      color: '#ffb347',
    });
  }

  damageNumber(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 40 });
  }

  // Called on a landed hit: freeze the action and kick the camera.
  onHit(data, blocked) {
    this.hitStopFrames = blocked ? 2 : data.hitStop;
    if (!blocked && data.shake > 0) {
      this.shakeFrames = data.shake;
      this.shakePower = data.shake;
    }
  }

  onKnockout() {
    this.flashFrames = 8;
    this.shakeFrames = 14;
    this.shakePower = 9;
  }

  // Freeze the match while hit-stop runs; the match loop checks this.
  get frozen() {
    return this.hitStopFrames > 0;
  }

  update() {
    if (this.hitStopFrames > 0) this.hitStopFrames--;
    if (this.shakeFrames > 0) this.shakeFrames--;
    if (this.flashFrames > 0) this.flashFrames--;
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) {
      f.y -= 1.1;
      f.life--;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
  }

  // The camera offset for this frame: a decaying random kick while shaking.
  shakeOffset() {
    if (this.shakeFrames <= 0) return { x: 0, y: 0 };
    const power = (this.shakeFrames / this.shakePower) * 3.5;
    return {
      x: (Math.random() - 0.5) * 2 * power,
      y: (Math.random() - 0.5) * 2 * power,
    };
  }
}
