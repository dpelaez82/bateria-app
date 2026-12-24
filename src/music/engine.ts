import { Band } from './band';
import { DrumKit } from './drums';
import { buildForm, STYLES, type FormBar, type StyleId } from './styles';
import { INST_ORDER, type DrumBar, type Steps } from './types';

export interface PlayConfig {
  bpm: number;
  steps: Steps;
  countInBars: number;
  /** Patrón de batería guía (si no hay, se usa el del estilo). */
  drumBars?: DrumBar[];
  styleId?: StyleId;
  form?: 'loop' | 'song';
  drumsOn: boolean;
  clickOn: boolean;
  bandOn: boolean;
  /** Clics por pulso: 1 negras, 2 corcheas, 3 tresillos, 4 semicorcheas. */
  subdivision: number;
  accentOne: boolean;
  /** Entrenador de pulso interno: suena N compases, calla M. */
  gap?: { play: number; mute: number } | null;
  /** Subir tempo automáticamente. */
  autoTempo?: { everyBars: number; inc: number; max: number } | null;
}

export interface Tick {
  countIn: boolean;
  bar: number;
  step: number;
  steps: Steps;
  pattern?: DrumBar;
  form?: FormBar;
  formLength?: number;
  muted?: boolean;
}

export interface Callbacks {
  onTick?(t: Tick): void;
  onBpm?(bpm: number): void;
  onStop?(seconds: number): void;
}

type QueueItem = { time: number; tick?: Tick; bpm?: number; end?: boolean };

export type Bus = 'click' | 'drums' | 'band';

class Engine {
  private ctx: AudioContext | null = null;
  private buses = {} as Record<Bus, GainNode>;
  private kit!: DrumKit;
  private band!: Band;
  private cfg!: PlayConfig;
  private cb: Callbacks = {};
  private form: FormBar[] = [];
  private timer: number | null = null;
  private raf: number | null = null;
  private nextTime = 0;
  private stepIndex = 0;
  private queue: QueueItem[] = [];
  private startedAt = 0;
  private volumes: Record<Bus, number> = { click: 0.6, drums: 0.8, band: 0.8 };
  running = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    const master = ctx.createDynamicsCompressor();
    master.threshold.value = -10;
    master.ratio.value = 4;
    master.connect(ctx.destination);
    for (const b of ['click', 'drums', 'band'] as Bus[]) {
      const g = ctx.createGain();
      g.gain.value = this.volumes[b];
      g.connect(master);
      this.buses[b] = g;
    }
    this.kit = new DrumKit(ctx, this.buses.drums);
    this.band = new Band(ctx, this.buses.band);
    this.ctx = ctx;
    return ctx;
  }

  async start(cfg: PlayConfig, cb: Callbacks) {
    if (this.running) this.stop();
    const ctx = this.ensure();
    if (ctx.state !== 'running') await ctx.resume();
    this.cfg = { ...cfg };
    this.cb = cb;
    this.form = cfg.styleId ? buildForm(STYLES[cfg.styleId], cfg.form ?? 'loop') : [];
    this.stepIndex = 0;
    this.queue = [];
    this.nextTime = ctx.currentTime + 0.12;
    this.startedAt = performance.now();
    this.running = true;
    this.timer = window.setInterval(() => this.schedule(), 25);
    this.schedule();
    const loop = () => {
      this.drain();
      if (this.running || this.queue.length) this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    if (!this.running && this.timer === null && this.raf === null) return;
    this.running = false;
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.queue = [];
    // silencio inmediato de lo ya programado
    if (this.ctx) {
      const t = this.ctx.currentTime;
      for (const b of Object.keys(this.buses) as Bus[]) {
        const g = this.buses[b].gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(0, t + 0.05);
        g.setValueAtTime(this.volumes[b], t + 0.6);
      }
    }
    const secs = Math.round((performance.now() - this.startedAt) / 1000);
    const cb = this.cb;
    this.cb = {};
    cb.onStop?.(secs);
  }

  update(partial: Partial<PlayConfig>) {
    if (!this.cfg) return;
    Object.assign(this.cfg, partial);
  }

  setVolume(bus: Bus, v: number) {
    this.volumes[bus] = v;
    if (this.ctx) this.buses[bus].gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
  }

  getVolume(bus: Bus) {
    return this.volumes[bus];
  }

  /** Clic suelto (para el tap tempo o pruebas). */
  async ping() {
    const ctx = this.ensure();
    if (ctx.state !== 'running') await ctx.resume();
    this.click(ctx.currentTime + 0.01, 'accent');
  }

  private schedule() {
    const ctx = this.ctx!;
    while (this.running && this.nextTime < ctx.currentTime + 0.12) {
      this.scheduleStep(this.stepIndex, this.nextTime);
      const sd = 60 / this.cfg.bpm / (this.cfg.steps / 4);
      this.nextTime += sd;
      this.stepIndex++;
    }
  }

  private click(t: number, kind: 'accent' | 'beat' | 'sub') {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.value = kind === 'accent' ? 1760 : kind === 'beat' ? 1320 : 880;
    const g = ctx.createGain();
    const peak = kind === 'sub' ? 0.08 : kind === 'beat' ? 0.18 : 0.25;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    o.connect(g).connect(this.buses.click);
    o.start(t);
    o.stop(t + 0.05);
  }

  private scheduleStep(i: number, t: number) {
    const cfg = this.cfg;
    const steps = cfg.steps;
    const spb = steps / 4;
    const g = Math.floor(i / steps);
    const s = i % steps;

    if (g < cfg.countInBars) {
      if (s % spb === 0) this.click(t, s === 0 ? 'accent' : 'beat');
      this.queue.push({ time: t, tick: { countIn: true, bar: g - cfg.countInBars, step: s, steps } });
      return;
    }
    const b = g - cfg.countInBars;

    if (s === 0 && b > 0 && cfg.autoTempo && b % cfg.autoTempo.everyBars === 0 && cfg.bpm < cfg.autoTempo.max) {
      cfg.bpm = Math.min(cfg.autoTempo.max, cfg.bpm + cfg.autoTempo.inc);
      this.queue.push({ time: t, bpm: cfg.bpm });
    }

    let entry: FormBar | undefined;
    if (cfg.styleId && this.form.length) {
      if (cfg.form === 'song' && b >= this.form.length) {
        this.running = false;
        if (this.timer !== null) clearInterval(this.timer);
        this.timer = null;
        this.queue.push({ time: t + 1.5, end: true });
        return;
      }
      entry = this.form[b % this.form.length];
    }

    const pattern = cfg.drumBars?.length ? cfg.drumBars[b % cfg.drumBars.length] : entry?.drums;
    if (pattern && cfg.drumsOn) {
      for (const inst of INST_ORDER) {
        const ch = pattern[inst]?.[s];
        if (ch && ch !== '-') this.kit.play(inst, ch, t);
      }
    }

    const muted = !!cfg.gap && b % (cfg.gap.play + cfg.gap.mute) >= cfg.gap.play;
    if (cfg.clickOn && !muted) {
      const every = spb / cfg.subdivision;
      if (Number.isInteger(every) && s % every === 0) {
        this.click(t, s === 0 && cfg.accentOne ? 'accent' : s % spb === 0 ? 'beat' : 'sub');
      }
    }

    if (entry && cfg.bandOn && cfg.styleId) {
      STYLES[cfg.styleId].play(this.band, s, entry, t, 60 / cfg.bpm / spb);
    }

    this.queue.push({
      time: t,
      tick: { countIn: false, bar: b, step: s, steps, pattern, form: entry, formLength: this.form.length, muted },
    });
  }

  private drain() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime - 0.01;
    let last: Tick | undefined;
    while (this.queue.length && this.queue[0].time <= now) {
      const q = this.queue.shift()!;
      if (q.tick) last = q.tick;
      if (q.bpm) this.cb.onBpm?.(q.bpm);
      if (q.end) {
        this.stop();
        return;
      }
    }
    if (last) this.cb.onTick?.(last);
  }
}

export const engine = new Engine();
