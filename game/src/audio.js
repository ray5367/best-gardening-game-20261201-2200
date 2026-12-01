// Sprout & Seasons — every sound is synthesised live with WebAudio.
// No audio files, no network: just oscillators and a noise buffer.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.22;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 1, slideTo = null, delay = 0) {
    if (!this.ensure() || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.5 * vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol = 1, lowpass = 1200, delay = 0) {
    if (!this.ensure() || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  plant() { this.tone(320, 0.12, 'triangle', 0.8, 520); this.noise(0.08, 0.25, 900); }
  water() { this.noise(0.35, 0.5, 2400); this.tone(620, 0.2, 'sine', 0.35, 340); }
  harvest() { this.tone(880, 0.1, 'triangle', 0.9); this.tone(1320, 0.14, 'triangle', 0.9, null, 0.08); }
  coin() { this.tone(1046, 0.09, 'square', 0.35); this.tone(1568, 0.16, 'square', 0.3, null, 0.07); }
  squash() { this.noise(0.12, 0.7, 700); this.tone(180, 0.12, 'sawtooth', 0.5, 60); }
  pestSpawn() { this.tone(220, 0.25, 'sawtooth', 0.35, 330); }
  hurt() { this.tone(140, 0.3, 'sawtooth', 0.7, 70); }
  dayEnd() { this.tone(523, 0.14, 'triangle', 0.7); this.tone(659, 0.14, 'triangle', 0.7, null, 0.12); this.tone(784, 0.22, 'triangle', 0.7, null, 0.24); }
  season() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.8, null, i * 0.11)); }
  storm() { this.noise(0.6, 0.6, 500); this.tone(90, 0.5, 'sine', 0.8, 45); }
  click() { this.tone(700, 0.05, 'triangle', 0.5); }
  deny() { this.tone(160, 0.12, 'square', 0.4, 110); }
  gameOver() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.7, null, i * 0.18)); }
}
