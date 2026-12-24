import { useState } from 'react';
import { handsAt, handsHome, type Hands } from '../../music/limbs';
import { INST_NAMES, INST_ORDER, type DrumBar, type Inst, type Steps } from '../../music/types';
import { KitMap } from './KitMap';
import { Figure } from './parts';

const INFO: Record<Inst, { limb: string; hands?: Required<Hands>; text: string }> = {
  SN: { limb: 'Mano izquierda', text: 'Entre tus rodillas y casi plana. Es el centro de todo: colócala primero y ordena el resto a su alrededor. Golpea en el centro.' },
  HH: { limb: 'Mano derecha', hands: { right: 'HH', left: 'SN' }, text: 'A tu izquierda, algo más alto que la caja. La mano derecha cruza por encima de la izquierda, así que deja hueco entre los dos.' },
  BD: { limb: 'Pie derecho', text: 'Delante de tu pierna derecha. El pedal debe quedar en la dirección en la que apunta tu pie, sin girar la cadera.' },
  HP: { limb: 'Pie izquierdo', text: 'El pedal del charles. Pisado suena cerrado y suelto suena abierto. Colócalo donde caiga tu pie izquierdo de forma natural.' },
  T1: { limb: 'Cualquier mano', hands: { right: 'T1', left: 'SN' }, text: 'Justo delante de la caja, un poco inclinado hacia ti. Es el tom más agudo.' },
  T2: { limb: 'Cualquier mano', hands: { right: 'T2', left: 'SN' }, text: 'Al lado del primero, con la misma altura e inclinación, para pasar de uno a otro sin esfuerzo.' },
  FT: { limb: 'Mano derecha', hands: { right: 'FT', left: 'SN' }, text: 'A tu derecha, a una altura parecida a la de la caja. Es el tom más grave.' },
  CR: { limb: 'Cualquier mano', hands: { right: 'HH', left: 'CR' }, text: 'Arriba a la izquierda. Se usa para marcar el comienzo de una sección. Debes llegar sin estirar el brazo del todo.' },
  RD: { limb: 'Mano derecha', hands: { right: 'RD', left: 'SN' }, text: 'A tu derecha. Sustituye al charles en muchos estribillos. Debes llegar sin levantar el codo.' },
};

export function Kit() {
  const [sel, setSel] = useState<Inst>('SN');
  const info = INFO[sel];
  return (
    <Figure title="Tu batería desde arriba" >
      <p className="small muted fig-hint">Toca una pieza para ver dónde va y con qué se golpea.</p>
      <KitMap selected={sel} onSelect={setSel} hands={info.hands ?? { right: 'SN', left: 'SN' }} label="Mapa de la batería vista desde arriba" />
      <div className="fig-info" aria-live="polite">
        <strong>{INST_NAMES[sel]}</strong> <span className="pill">{info.limb}</span>
        <p>{info.text}</p>
      </div>
      <p className="small muted fig-hint">R es la mano derecha y L la izquierda. Tu batería puede tener menos piezas o estar en otro orden. Si eres zurdo y la montas al revés, míralo como en un espejo.</p>
    </Figure>
  );
}

export function Cruce() {
  return (
    <Figure
      title="Manos cruzadas: charles y caja a la vez"
      numbered={false}
      notes={['La derecha (R) va al charles pasando por encima.', 'La izquierda (L) toca la caja por debajo, con un golpe más bajo.', 'Si las baquetas chocan, sube un poco el charles o baja la caja.']}
    >
      <KitMap used={['HH', 'SN', 'BD', 'HP']} hands={{ right: 'HH', left: 'SN' }} label="La mano derecha en el charles cruza por encima de la izquierda en la caja" />
    </Figure>
  );
}

/** Mapa que sigue el ejercicio: enciende cada pieza cuando suena y mueve las manos. */
export function ExerciseKit({ bar, steps, current }: { bar: DrumBar; steps: Steps; current: number }) {
  const used = INST_ORDER.filter((i) => /[^-]/.test(bar[i] ?? ''));
  const live = current >= 0;
  const now = live ? handsAt(bar, current) : undefined;
  const home = handsHome(bar, steps);
  return (
    <KitMap
      used={used}
      hits={live ? used.filter((i) => (bar[i]![current] ?? '-') !== '-') : []}
      hands={{ right: now?.right ?? home.right, left: now?.left ?? home.left }}
      striking={now}
      hatOpen={live && bar.HH?.[current] === 'o'}
      label={`Piezas de este ejercicio: ${used.map((i) => INST_NAMES[i]).join(', ')}`}
    />
  );
}
