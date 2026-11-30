// Sound, synthesized live with WebAudio: no audio files, no network.
// A thud for hits, a metallic tick for blocks, a rising sweep for
// specials, a bell for round starts and a low boom for a K.O. Everything
// is wrapped so the game still runs where audio is unavailable.

let ctx = null;
let master = null;

function ensureAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.25;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, vol, slideTo) {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Audio is decoration; a failure here must never stop the fight.
  }
}

export function playHit(heavy) {
  tone(heavy ? 90 : 140, 0.12, 'sine', 0.9, 55);
  tone(heavy ? 60 : 90, 0.18, 'triangle', 0.6, 40);
}

export function playBlock() {
  tone(1200, 0.06, 'square', 0.25, 900);
}

export function playSpecial() {
  tone(220, 0.35, 'sawtooth', 0.5, 880);
  tone(440, 0.3, 'sine', 0.4, 1320);
}

export function playEnhanced() {
  tone(110, 0.6, 'sawtooth', 0.7, 1760);
  tone(55, 0.7, 'sine', 0.9, 30);
}

export function playBell() {
  tone(880, 0.5, 'sine', 0.5);
  tone(1318, 0.7, 'sine', 0.3);
}

export function playKo() {
  tone(70, 0.9, 'sine', 1.0, 28);
  tone(140, 0.5, 'triangle', 0.5, 50);
}

export function playJump() {
  tone(300, 0.1, 'sine', 0.2, 520);
}
