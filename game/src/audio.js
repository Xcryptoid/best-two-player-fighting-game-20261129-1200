// EMBER CLASH — audio.js
// One job: every sound the game makes, synthesized live with WebAudio.
// No audio files are loaded, so the game stays fully offline and the gate's
// reference check has nothing to chase. Audio starts on the first key press,
// because browsers only unlock sound after a user gesture.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  // Create the audio context lazily, on the first gesture.
  ensure() {
    if (!this.ctx) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctor();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  // A short burst of filtered noise: whooshes, thuds and clinks.
  noise(when, duration, filterFreq, gainPeak, type = 'bandpass') {
    const ctx = this.ctx;
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(when);
    src.stop(when + duration);
  }

  // A pitched blip that slides from `from` Hz to `to` Hz.
  tone(when, duration, from, to, gainPeak, type = 'square') {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), when + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(when);
    osc.stop(when + duration);
  }

  play(name) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    switch (name) {
      case 'jab':
        this.noise(now, 0.08, 1800, 0.25);
        break;
      case 'heavy':
        this.noise(now, 0.16, 500, 0.5, 'lowpass');
        this.tone(now, 0.12, 160, 60, 0.3, 'sine');
        break;
      case 'special':
        this.noise(now, 0.2, 900, 0.35);
        this.tone(now, 0.18, 700, 180, 0.2, 'sawtooth');
        break;
      case 'hit':
        this.noise(now, 0.1, 1200, 0.4);
        this.tone(now, 0.08, 220, 90, 0.25, 'triangle');
        break;
      case 'block':
        this.tone(now, 0.09, 1400, 1100, 0.2, 'square');
        this.noise(now, 0.06, 3200, 0.15, 'highpass');
        break;
      case 'jump':
        this.noise(now, 0.12, 700, 0.12);
        break;
      case 'ko':
        this.noise(now, 0.5, 300, 0.6, 'lowpass');
        this.tone(now, 0.45, 120, 30, 0.4, 'sine');
        break;
      case 'round':
        this.tone(now, 0.1, 660, 660, 0.25, 'square');
        this.tone(now + 0.12, 0.22, 880, 880, 0.25, 'square');
        break;
      default:
        break;
    }
  }
}
