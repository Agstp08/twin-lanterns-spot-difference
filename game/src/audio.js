// Twin Lanterns — tiny synthesized sounds, made with WebAudio on first use.
'use strict';

const Sound = {
  ctx: null,
  muted: false,
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, at, dur, type, gain) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  },
  found(combo) {
    const base = 660 + Math.min(combo, 6) * 60;
    this.tone(base, 0, 0.16, 'sine', 0.14);
    this.tone(base * 1.5, 0.08, 0.22, 'sine', 0.12);
  },
  miss() { this.tone(170, 0, 0.22, 'triangle', 0.14); },
  hint() { this.tone(990, 0, 0.3, 'sine', 0.08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.13, 0.34, 'triangle', 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.16, 0.32, 'triangle', 0.12)); },
};
