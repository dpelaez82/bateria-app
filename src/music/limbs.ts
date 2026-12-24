import type { DrumBar, Inst } from './types';

/** Qué toca cada mano en un paso del compás. */
export interface Hands {
  right?: Inst;
  left?: Inst;
}

/** Piezas en las que la mano derecha lleva el pulso mientras la izquierda va a la caja. */
const LEAD: Inst[] = ['CR', 'RD', 'HH'];
const DRUMS: Inst[] = ['SN', 'T1', 'T2', 'FT'];

const hits = (bar: DrumBar, inst: Inst, step: number) => (bar[inst]?.[step] ?? '-') !== '-';
const plays = (bar: DrumBar, inst: Inst) => /[^-]/.test(bar[inst] ?? '');

/** Reparto de manos: platos con la derecha y tambores con la izquierda.
 *  Si no hay platos, manda la digitación (R/L) y, sin ella, la izquierda. */
export function handsAt(bar: DrumBar, step: number): Hands {
  const lead = LEAD.find((i) => hits(bar, i, step));
  const drum = DRUMS.find((i) => hits(bar, i, step));
  if (LEAD.some((i) => plays(bar, i))) return { right: lead, left: drum };
  return bar.stick?.[step] === 'R' ? { right: drum } : { left: drum };
}

/** Dónde descansa cada mano en el compás: su primer golpe, o la caja si no toca. */
export function handsHome(bar: DrumBar, steps: number): Required<Hands> {
  const home: Hands = {};
  for (let s = 0; s < steps; s++) {
    const h = handsAt(bar, s);
    home.right ??= h.right;
    home.left ??= h.left;
  }
  return { right: home.right ?? 'SN', left: home.left ?? 'SN' };
}
