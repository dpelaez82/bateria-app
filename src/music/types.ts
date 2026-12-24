export type Inst = 'CR' | 'RD' | 'HH' | 'T1' | 'T2' | 'SN' | 'FT' | 'BD' | 'HP';

/** Un compás de batería: una cadena por instrumento, un carácter por paso.
 *  'x' golpe normal, 'X' acento, 'g' nota fantasma, 'o' charles abierto, '-' silencio. */
export type DrumBar = Partial<Record<Inst, string>> & { stick?: string };

export const INST_ORDER: Inst[] = ['CR', 'RD', 'HH', 'T1', 'T2', 'SN', 'FT', 'BD', 'HP'];

export const INST_NAMES: Record<Inst, string> = {
  CR: 'Crash',
  RD: 'Ride',
  HH: 'Charles',
  T1: 'Tom 1',
  T2: 'Tom 2',
  SN: 'Caja',
  FT: 'Tom base',
  BD: 'Bombo',
  HP: 'Pie charles',
};

export type Steps = 12 | 16;

export type ChordQuality = '5' | 'M' | 'm' | '7' | 'm7' | 'M7';

export interface Chord {
  name: string;
  /** Nota MIDI del bajo (E1 = 28 … D#2 = 39). */
  bass: number;
  q: ChordQuality;
}

export const CHORD_TONES: Record<ChordQuality, number[]> = {
  '5': [0, 7, 12],
  M: [0, 4, 7],
  m: [0, 3, 7],
  '7': [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  M7: [0, 4, 7, 11],
};

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Convierte un nombre como "E5", "Am", "D7", "Am7", "Fmaj7", "Bb" en acorde. */
export function chord(name: string): Chord {
  const m = /^([A-G])([#b]?)(.*)$/.exec(name);
  if (!m) throw new Error(`Acorde no válido: ${name}`);
  let pc = PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  pc = (pc + 12) % 12;
  const rest = m[3];
  const q: ChordQuality =
    rest === '5' ? '5' : rest === 'm' ? 'm' : rest === '7' ? '7' : rest === 'm7' ? 'm7' : rest === 'maj7' ? 'M7' : 'M';
  const bass = 28 + ((pc - 4 + 12) % 12);
  return { name, bass, q };
}

export const chords = (s: string) => s.split(/\s+/).filter(Boolean).map(chord);

export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
