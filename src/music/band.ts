import { mtof } from './types';

function distortionCurve(k: number) {
  const n = 2048;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    c[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
  }
  return c;
}

/** Banda sintetizada: bajo, guitarra eléctrica distorsionada, teclado y pad. */
export class Band {
  private ctx: AudioContext;
  private out: AudioNode;
  private guitarIn: GainNode;
  private crunchIn: GainNode;

  constructor(ctx: AudioContext, out: AudioNode) {
    this.ctx = ctx;
    this.out = out;
    this.guitarIn = this.makeAmp(60, 2800, 0.22);
    this.crunchIn = this.makeAmp(8, 3500, 0.3);
  }

  private makeAmp(drive: number, cutoff: number, level: number) {
    const input = this.ctx.createGain();
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = distortionCurve(drive);
    shaper.oversample = '2x';
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = cutoff;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 90;
    const g = this.ctx.createGain();
    g.gain.value = level;
    input.connect(shaper).connect(hp).connect(lp).connect(g).connect(this.out);
    return input;
  }

  private env(t: number, peak: number, dur: number, attack: number, release: number, dest: AudioNode) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + Math.max(attack, dur - release));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    g.connect(dest);
    return g;
  }

  private osc(type: OscillatorType, midi: number, t: number, dur: number, dest: AudioNode, detune = 0) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = mtof(midi);
    o.detune.value = detune;
    o.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  bass(t: number, midi: number, dur: number, vel = 0.8) {
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(350, t + Math.min(dur, 0.3));
    lp.connect(this.env(t, vel * 0.5, dur, 0.005, 0.04, this.out));
    this.osc('sawtooth', midi, t, dur, lp);
    this.osc('sine', midi, t, dur, lp);
  }

  /** Guitarra distorsionada (power chords). notes = notas MIDI. */
  guitar(t: number, notes: number[], dur: number, vel = 0.8, muted = false, crunch = false) {
    const dest = crunch ? this.crunchIn : this.guitarIn;
    const g = this.env(t, vel * 0.5, dur, 0.004, muted ? 0.03 : 0.15, dest);
    let target: AudioNode = g;
    if (muted) {
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      lp.connect(g);
      target = lp;
    }
    for (const n of notes) {
      this.osc('sawtooth', n, t, dur, target, -6);
      this.osc('sawtooth', n, t, dur, target, 6);
    }
  }

  /** Teclado/piano eléctrico sencillo. */
  keys(t: number, notes: number[], dur: number, vel = 0.6) {
    const g = this.env(t, vel * 0.12, dur, 0.005, Math.min(0.2, dur / 2), this.out);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4000, t);
    lp.frequency.exponentialRampToValueAtTime(1200, t + 0.4);
    lp.connect(g);
    for (const n of notes) {
      this.osc('triangle', n, t, dur, lp);
      this.osc('sine', n + 12, t, dur, lp);
    }
  }

  /** Pad de cuerdas/sintetizador. */
  pad(t: number, notes: number[], dur: number, vel = 0.5) {
    const g = this.env(t, vel * 0.07, dur, Math.min(0.4, dur / 3), Math.min(0.5, dur / 3), this.out);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    lp.connect(g);
    for (const n of notes) {
      this.osc('sawtooth', n, t, dur, lp, -8);
      this.osc('sawtooth', n, t, dur, lp, 8);
    }
  }
}
