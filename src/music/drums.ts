import type { Inst } from './types';

/** Batería sintetizada con Web Audio (sin muestras: todo se genera). */
export class DrumKit {
  private ctx: AudioContext;
  private out: AudioNode;
  private noise: AudioBuffer;
  private openHat: GainNode | null = null;

  constructor(ctx: AudioContext, out: AudioNode) {
    this.ctx = ctx;
    this.out = out;
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  play(inst: Inst, ch: string, t: number) {
    const vel = ch === 'X' ? 1 : ch === 'g' ? 0.25 : 0.75;
    switch (inst) {
      case 'BD': return this.kick(t, vel);
      case 'SN': return this.snare(t, vel);
      case 'HH': return ch === 'o' ? this.hat(t, 0.7, 0.45, true) : this.hat(t, vel * 0.6, 0.05, false);
      case 'HP': return this.hat(t, 0.3, 0.035, false);
      case 'CR': return this.cymbal(t, vel, 1.6, 4500);
      case 'RD': return this.ride(t, vel);
      case 'T1': return this.tom(t, vel, 220);
      case 'T2': return this.tom(t, vel, 165);
      case 'FT': return this.tom(t, vel, 110);
    }
  }

  private env(t: number, peak: number, decay: number, attack = 0.001) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(this.out);
    return g;
  }

  private noiseSrc(t: number, dur: number) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur);
    return s;
  }

  private kick(t: number, vel: number) {
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    const g = this.env(t, vel * 1.1, 0.4);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.45);
    // ataque del parche
    const n = this.noiseSrc(t, 0.02);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 3000;
    n.connect(f).connect(this.env(t, vel * 0.3, 0.02));
  }

  private snare(t: number, vel: number) {
    const n = this.noiseSrc(t, 0.25);
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1200;
    n.connect(f).connect(this.env(t, vel * 0.7, 0.2));
    const o = this.ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.08);
    o.connect(this.env(t, vel * 0.6, 0.1));
    o.start(t);
    o.stop(t + 0.12);
  }

  private hat(t: number, vel: number, decay: number, open: boolean) {
    if (this.openHat) {
      // el charles cerrado corta el abierto
      const g = this.openHat;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value || 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
      this.openHat = null;
    }
    const n = this.noiseSrc(t, decay + 0.05);
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7000;
    const g = this.env(t, vel * 0.5, decay);
    n.connect(f).connect(g);
    if (open) this.openHat = g;
  }

  private cymbal(t: number, vel: number, decay: number, hp: number) {
    const n = this.noiseSrc(t, decay + 0.1);
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp;
    n.connect(f).connect(this.env(t, vel * 0.45, decay, 0.003));
  }

  private ride(t: number, vel: number) {
    this.cymbal(t, vel * 0.5, 0.7, 8000);
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = 3200;
    o.connect(this.env(t, vel * 0.08, 0.5));
    o.start(t);
    o.stop(t + 0.55);
  }

  private tom(t: number, vel: number, freq: number) {
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.4, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.08);
    o.connect(this.env(t, vel * 0.9, 0.45));
    o.start(t);
    o.stop(t + 0.5);
  }
}
