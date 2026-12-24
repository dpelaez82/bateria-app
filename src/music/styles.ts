import type { Band } from './band';
import { CHORD_TONES, chords, type Chord, type DrumBar, type Steps } from './types';

export type StyleId = 'rock' | 'pop' | 'balada' | 'blues' | 'funk';
export type SectionKind = 'intro' | 'verse' | 'chorus' | 'end';

export interface FormBar {
  section: string;
  kind: SectionKind;
  chord: Chord;
  barInSection: number;
  sectionBars: number;
  nextSection?: string;
  drums: DrumBar;
}

export interface Style {
  id: StyleId;
  name: string;
  description: string;
  steps: Steps;
  bpm: { min: number; def: number; max: number };
  key: string;
  verse: Chord[];
  chorus: Chord[];
  grooves: { verse: DrumBar; chorus: DrumBar; fill: DrumBar };
  /** Toca la banda en un paso del compás. sd = duración de un paso en segundos. */
  play(b: Band, step: number, bar: FormBar, t: number, sd: number): void;
}

const voicing = (c: Chord, base = 24) => CHORD_TONES[c.q].map((i) => c.bass + base + i);
const power = (c: Chord) => [c.bass + 12, c.bass + 19, c.bass + 24];

function finalHit(b: Band, bar: FormBar, step: number, t: number, sd: number, guitar = true) {
  if (step !== 0) return;
  const dur = sd * 16;
  b.bass(t, bar.chord.bass, dur);
  if (guitar) b.guitar(t, power(bar.chord), dur, 0.9);
  else b.pad(t, voicing(bar.chord), dur, 0.7);
}

const rock: Style = {
  id: 'rock',
  name: 'Rock',
  description: 'Guitarras distorsionadas en corcheas, estilo rock clásico de los 70-90.',
  steps: 16,
  bpm: { min: 60, def: 100, max: 160 },
  key: 'Mi',
  verse: chords('E5 E5 D5 A5'),
  chorus: chords('A5 E5 D5 E5'),
  grooves: {
    verse: { HH: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'x-------x-------' },
    chorus: { RD: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'x-------x-x-----' },
    fill: { HH: 'x-x-x-x---------', SN: '----x---xx------', T1: '----------xx----', T2: '------------xx--', FT: '--------------xx', BD: 'x---------------' },
  },
  play(b, s, bar, t, sd) {
    if (bar.kind === 'end') return finalHit(b, bar, s, t, sd);
    if (s % 2) return;
    b.bass(t, bar.chord.bass, sd * 1.8);
    if (bar.kind === 'chorus') b.guitar(t, power(bar.chord), sd * 2.05, 0.85);
    else b.guitar(t, power(bar.chord).slice(0, 2), sd * 1.2, 0.75, true);
  },
};

const pop: Style = {
  id: 'pop',
  name: 'Pop',
  description: 'La progresión más famosa del pop (I–V–vi–IV) con piano y bajo.',
  steps: 16,
  bpm: { min: 60, def: 96, max: 140 },
  key: 'Do',
  verse: chords('C G Am F'),
  chorus: chords('F G C Am'),
  grooves: {
    verse: { HH: 'x-x-x-x-x-x-x-o-', SN: '----x-------x---', BD: 'x-----x-x-------' },
    chorus: { HH: 'x-o-x-o-x-o-x-o-', SN: '----x-------x---', BD: 'x---x---x---x---' },
    fill: { HH: 'x-x-x-x---------', SN: '----x---x-x-xxxx', BD: 'x-----x---------' },
  },
  play(b, s, bar, t, sd) {
    if (bar.kind === 'end') return finalHit(b, bar, s, t, sd, false);
    const v = voicing(bar.chord);
    const root = bar.chord.bass;
    const bassHits: Record<number, [number, number]> = { 0: [root, 5], 6: [root, 2], 8: [root, 4], 12: [root + 7, 3] };
    if (bassHits[s]) b.bass(t, bassHits[s][0], sd * bassHits[s][1]);
    if (bar.kind === 'chorus') {
      if (s % 2 === 0) b.keys(t, v, sd * 1.8, 0.7);
      if (s === 0) b.pad(t, v.map((n) => n + 12), sd * 16, 0.5);
    } else {
      const keyHits: Record<number, number> = { 0: 6, 6: 2, 8: 6, 14: 2 };
      if (keyHits[s]) b.keys(t, v, sd * keyHits[s], 0.65);
      else if (s === 0) b.keys(t, v, sd * 6, 0.65);
    }
  },
};

const balada: Style = {
  id: 'balada',
  name: 'Balada',
  description: 'Tempo lento, pad y arpegios de piano. El estribillo dobla la intensidad.',
  steps: 16,
  bpm: { min: 55, def: 70, max: 90 },
  key: 'Sol',
  verse: chords('Em C G D'),
  chorus: chords('C D G Em'),
  grooves: {
    verse: { HH: 'x-x-x-x-x-x-x-x-', SN: '--------x-------', BD: 'x---------x-----' },
    chorus: { RD: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'x-----x-x-------' },
    fill: { HH: 'x-x-x-x---------', SN: '--------x-x-x-x-', T2: '-------------x--', FT: '--------------x-', BD: 'x---------------' },
  },
  play(b, s, bar, t, sd) {
    if (bar.kind === 'end') return finalHit(b, bar, s, t, sd, false);
    const v = voicing(bar.chord);
    if (s === 0) b.pad(t, v, sd * 16, bar.kind === 'chorus' ? 0.8 : 0.6);
    if (s === 0 || s === 8) b.bass(t, s === 0 ? bar.chord.bass + 12 : bar.chord.bass + 19, sd * 7.5, 0.7);
    if (s % 2 === 0) {
      const arp = [0, 1, 2, 1, 3, 1, 2, 1];
      const i = arp[s / 2];
      const n = i === 3 ? v[0] + 12 : v[i % v.length];
      b.keys(t, [n + 12], sd * 3, 0.55);
    }
  },
};

const blues: Style = {
  id: 'blues',
  name: 'Blues shuffle',
  description: 'Blues de 12 compases en La con ritmo de tresillos (shuffle). Base de mucho rock.',
  steps: 12,
  bpm: { min: 60, def: 90, max: 140 },
  key: 'La',
  verse: chords('A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7'),
  chorus: chords('A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7'),
  grooves: {
    verse: { HH: 'x-xx-xx-xx-x', SN: '---x-----x--', BD: 'x-----x-----' },
    chorus: { RD: 'x-xx-xx-xx-x', SN: '---x-----x--', BD: 'x-----x-----' },
    fill: { HH: 'x-xx-x------', SN: '---x--xxx---', T1: '---------xx-', FT: '-----------x', BD: 'x-----------' },
  },
  play(b, s, bar, t, sd) {
    if (bar.kind === 'end') return finalHit(b, bar, s, t, sd);
    const sub = s % 3;
    if (sub === 1) return;
    const beat = Math.floor(s / 3);
    const boogie = bar.barInSection % 2 === 0 ? [0, 4, 7, 9] : [10, 9, 7, 4];
    const root = bar.chord.bass;
    b.bass(t, root + boogie[beat], sub === 0 ? sd * 1.8 : sd * 0.9, sub === 0 ? 0.85 : 0.6);
    const top = beat % 2 === 0 ? 7 : 9;
    b.guitar(t, [root + 12, root + 12 + top], sub === 0 ? sd * 1.7 : sd * 0.9, sub === 0 ? 0.8 : 0.55, false, true);
  },
};

const funk: Style = {
  id: 'funk',
  name: 'Funk-pop',
  description: 'Semicorcheas, bajo sincopado y acordes cortos. Para practicar el charles en semicorcheas.',
  steps: 16,
  bpm: { min: 60, def: 95, max: 120 },
  key: 'La menor',
  verse: chords('Am7 D7 Am7 D7'),
  chorus: chords('Fmaj7 G Em7 Am7'),
  grooves: {
    verse: { HH: 'xxxxxxxxxxxxxxxx', SN: '----x-------x---', BD: 'x-----x-x-------' },
    chorus: { HH: 'x-x-x-x-x-x-x-o-', SN: '----x-------x---', BD: 'x--x--x-x-x-----' },
    fill: { HH: 'xxxxxxxx--------', SN: '----x---xxxxx-x-', BD: 'x-----x---------' },
  },
  play(b, s, bar, t, sd) {
    if (bar.kind === 'end') return finalHit(b, bar, s, t, sd, false);
    const root = bar.chord.bass + 12;
    const bassLine: Record<number, number> = { 0: 0, 3: 12, 6: 0, 8: 7, 10: 10, 14: 0 };
    if (s in bassLine) b.bass(t, root + bassLine[s], sd * 0.9, s === 0 ? 0.9 : 0.7);
    if ([0, 3, 6, 10, 14].includes(s)) b.keys(t, voicing(bar.chord, 36), sd * 0.7, 0.7);
  },
};

export const STYLES: Record<StyleId, Style> = { rock, pop, balada, blues, funk };
export const STYLE_LIST: Style[] = [rock, pop, balada, blues, funk];

function withCrash(bar: DrumBar): DrumBar {
  const out: DrumBar = { ...bar };
  const set = (s: string | undefined, i: number, c: string) => {
    const base = s ?? '-'.repeat((bar.SN ?? bar.BD ?? '').length);
    return base.slice(0, i) + c + base.slice(i + 1);
  };
  out.CR = set(bar.CR, 0, 'X');
  if (out.HH) out.HH = set(out.HH, 0, '-');
  if (out.RD) out.RD = set(out.RD, 0, '-');
  out.BD = set(out.BD, 0, 'x');
  return out;
}

interface Section { name: string; kind: SectionKind; prog: Chord[]; reps: number }

/** Construye la forma de la canción, compás a compás. */
export function buildForm(style: Style, mode: 'loop' | 'song'): FormBar[] {
  const isBlues = style.id === 'blues';
  const sections: Section[] =
    mode === 'loop'
      ? isBlues
        ? [{ name: 'Vuelta de blues', kind: 'verse', prog: style.verse, reps: 1 }, { name: 'Vuelta (ride)', kind: 'chorus', prog: style.chorus, reps: 1 }]
        : [{ name: 'Estrofa', kind: 'verse', prog: style.verse, reps: 2 }, { name: 'Estribillo', kind: 'chorus', prog: style.chorus, reps: 2 }]
      : isBlues
        ? [
            { name: 'Intro', kind: 'intro', prog: style.verse, reps: 1 },
            { name: 'Vuelta 1', kind: 'verse', prog: style.verse, reps: 1 },
            { name: 'Vuelta 2', kind: 'chorus', prog: style.chorus, reps: 1 },
            { name: 'Vuelta 3', kind: 'verse', prog: style.verse, reps: 1 },
            { name: 'Final', kind: 'end', prog: [style.verse[0]], reps: 1 },
          ]
        : [
            { name: 'Intro', kind: 'intro', prog: style.verse, reps: 1 },
            { name: 'Estrofa 1', kind: 'verse', prog: style.verse, reps: 2 },
            { name: 'Estribillo', kind: 'chorus', prog: style.chorus, reps: 2 },
            { name: 'Estrofa 2', kind: 'verse', prog: style.verse, reps: 2 },
            { name: 'Estribillo', kind: 'chorus', prog: style.chorus, reps: 2 },
            { name: 'Final', kind: 'end', prog: [style.verse[0]], reps: 1 },
          ];

  const bars: FormBar[] = [];
  sections.forEach((sec, si) => {
    const total = sec.prog.length * sec.reps;
    const next = sections[si + 1] ?? (mode === 'loop' ? sections[0] : undefined);
    for (let i = 0; i < total; i++) {
      let drums: DrumBar;
      if (sec.kind === 'end') {
        const n = style.steps;
        const one = 'X' + '-'.repeat(n - 1);
        drums = { CR: one, BD: 'x' + '-'.repeat(n - 1) };
      } else {
        drums = sec.kind === 'chorus' ? style.grooves.chorus : style.grooves.verse;
        if (i === total - 1 && next) drums = style.grooves.fill;
        else if (i === 0 && sec.kind !== 'intro') drums = withCrash(drums);
      }
      bars.push({
        section: sec.name,
        kind: sec.kind,
        chord: sec.prog[i % sec.prog.length],
        barInSection: i,
        sectionBars: total,
        nextSection: next?.name,
        drums,
      });
    }
  });
  return bars;
}
