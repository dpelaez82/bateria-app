import { useState } from 'react';
import { lerp, type Pt, useLoop } from './motion';
import { C, Figure, HandTop, Limb, Mark, PlayMotion, Seg, Stick } from './parts';

function Finger({ d, w = 19 }: { d: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={C.skinDark} strokeWidth={w + 3} />
      <path d={d} stroke={C.skin} strokeWidth={w} />
    </g>
  );
}

export function Agarre() {
  return (
    <Figure
      title="Cómo coger la baqueta (vista desde el lado del pulgar)"
      notes={[
        'Punto de pinza: el pulgar y la primera articulación del índice sujetan la baqueta. Es el eje sobre el que gira.',
        'Pulgar plano sobre la baqueta, apuntando hacia la punta.',
        'Los otros tres dedos la rodean sin apretar: acompañan, no estrujan.',
        'Pinza a un tercio del final: un tercio por detrás, dos tercios por delante.',
      ]}
    >
      <svg viewBox="0 0 360 232" role="img" aria-label="Mano sujetando una baqueta con pinza de pulgar e índice a un tercio del final">
        {/* antebrazo y dorso */}
        <path d="M-6,58 L50,62 Q92,42 128,58 Q142,66 140,86 L120,120 Q80,130 50,112 L-6,112 Z" fill={C.skin} stroke={C.skinDark} strokeWidth={2} strokeLinejoin="round" />
        {/* dedos que rodean por debajo, del meñique al corazón */}
        <Finger d="M76,104 Q70,138 90,138" w={16} />
        <Finger d="M94,104 Q88,145 110,143" w={18} />
        <Finger d="M114,100 Q110,148 131,144" />
        <Stick from={[20, 114]} to={[344, 114]} w={11} />
        {/* índice */}
        <Finger d="M126,74 Q152,82 151,104 Q150,124 134,123" />
        {/* pulgar */}
        <Finger d="M62,88 Q92,104 136,110" w={20} />
        <path d="M130,103 q12,1 13,7 q-4,5 -13,3" fill="#f3cdb3" stroke={C.skinDark} strokeWidth={1} />
        {/* tercios */}
        <g stroke={C.accent2} strokeWidth={2.5} fill="none">
          <path d="M22,178 v10 H130 v-10" />
          <path d="M134,178 v10 H342 v-10" />
        </g>
        <text x={76} y={210} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.accent2}>1/3</text>
        <text x={238} y={210} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.accent2}>2/3</text>
        <text x={330} y={98} textAnchor="end" fontSize={13} fill={C.muted}>punta</text>
        <line x1={132} y1={122} x2={132} y2={184} stroke={C.accent2} strokeWidth={2} strokeDasharray="4 4" />
        <Mark n={1} at={[196, 70]} to={[146, 108]} />
        <Mark n={2} at={[64, 24]} to={[96, 102]} />
        <Mark n={3} at={[52, 156]} to={[96, 138]} />
        <Mark n={4} at={[162, 160]} to={[134, 160]} />
      </svg>
    </Figure>
  );
}

const V: Record<'good' | 'bad', { tips: [Pt, Pt]; grips: [Pt, Pt]; elbows: [Pt, Pt] }> = {
  good: { tips: [[172, 112], [188, 112]], grips: [[92, 208], [268, 208]], elbows: [[34, 330], [326, 330]] },
  bad: { tips: [[122, 62], [238, 62]], grips: [[122, 196], [238, 196]], elbows: [[122, 340], [238, 340]] },
};

export function Angulo() {
  const [k, setK] = useState<'good' | 'bad'>('good');
  const color = k === 'good' ? C.good : C.bad;
  const { tips, grips, elbows } = V[k];
  return (
    <Figure
      title="Las baquetas sobre la caja (lo que ves tú desde arriba)"
      tone={k}
      controls={<Seg label="Baquetas" value={k} onChange={setK} options={[['good', '✓ Bien'], ['bad', '✗ Mal']]} />}
      notes={k === 'good'
        ? ['Las puntas caen juntas, cerca del centro.', 'Las baquetas forman una "V" abierta.', 'Palmas hacia abajo y las dos manos iguales, como en un espejo.']
        : ['Baquetas paralelas y puntas en el borde: cada mano suena distinta.', 'Manos demasiado adelantadas sobre el parche: es fácil golpear el aro.']}
    >
      <svg viewBox="0 0 360 290" role="img" aria-label={k === 'good' ? 'Dos baquetas en forma de V con las puntas en el centro de la caja' : 'Dos baquetas paralelas golpeando el borde de la caja'}>
        <circle cx={180} cy={112} r={104} fill="#ff8a65" />
        <circle cx={180} cy={112} r={94} fill="#d9dde5" />
        <circle cx={180} cy={112} r={30} fill="none" stroke="#7d8696" strokeWidth={2} strokeDasharray="5 5" />
        {([0, 1] as const).map((i) => {
          const [t, g, e] = [tips[i], grips[i], elbows[i]];
          const len = Math.hypot(t[0] - g[0], t[1] - g[1]);
          const u: Pt = [(t[0] - g[0]) / len, (t[1] - g[1]) / len];
          const wrist: Pt = [g[0] - u[0] * 52, g[1] - u[1] * 52];
          return (
            <g key={i}>
              <Limb pts={[wrist, e]} w={27} color={C.skin} />
              <Stick from={[g[0] - u[0] * 50, g[1] - u[1] * 50]} to={t} w={8} />
              <HandTop at={g} deg={(Math.atan2(u[1], u[0]) * 180) / Math.PI} side={i ? 'R' : 'L'} />
            </g>
          );
        })}
        {k === 'good' ? (
          <>
            <path d="M144,155 A56,56 0 0 0 216,155" fill="none" stroke="#167a4e" strokeWidth={3} />
            <Mark n={1} at={[180, 58]} to={[180, 104]} color={color} />
            <Mark n={2} at={[180, 184]} color={color} />
            <Mark n={3} at={[180, 248]} to={[278, 222]} color={color} />
          </>
        ) : (
          <>
            <Mark n={1} at={[180, 58]} to={[228, 62]} color={color} />
            <Mark n={2} at={[180, 206]} to={[224, 210]} color={color} />
          </>
        )}
      </svg>
    </Figure>
  );
}

const UP = -42;
const HIT = 11;
/** Ángulo de la muñeca durante el golpe: arriba, cae, rebota y vuelve arriba. */
function strokeAngle(t: number) {
  if (t < 0.25) return UP;
  if (t < 0.45) return lerp(UP, HIT, ((t - 0.25) / 0.2) ** 2);
  if (t < 0.75) return lerp(HIT, UP, 1 - (1 - (t - 0.45) / 0.3) ** 2);
  return UP;
}

const handAndStick = (
  <g>
    <Stick from={[-14, 8]} to={[196, 8]} w={9} />
    <path d="M-10,-12 Q18,-24 40,-10 Q50,0 44,18 Q34,32 14,26 Q-2,24 -12,14 Z" fill={C.skin} stroke={C.skinDark} strokeWidth={2} />
    <path d="M14,2 Q28,4 48,7" fill="none" stroke={C.skinDark} strokeWidth={13} strokeLinecap="round" />
    <path d="M14,2 Q28,4 48,7" fill="none" stroke={C.skin} strokeWidth={10} strokeLinecap="round" />
  </g>
);

export function Golpe() {
  const { t, running, toggle } = useLoop(1800);
  const phase = t < 0.25 || t >= 0.75 ? 0 : t < 0.45 ? 1 : 2;
  const impact = t >= 0.43 && t < 0.55;
  return (
    <Figure
      title="El golpe: gira la muñeca y deja rebotar"
      controls={<PlayMotion running={running} toggle={toggle} />}
      notes={[
        <span key="arriba" className={running && phase === 0 ? 'now' : ''}><b>Arriba:</b> la punta mira hacia arriba y la mano está suelta.</span>,
        <span key="golpe" className={running && phase === 1 ? 'now' : ''}><b>Golpe:</b> gira la muñeca. El brazo casi no se mueve.</span>,
        <span key="rebote" className={running && phase === 2 ? 'now' : ''}><b>Rebote:</b> no aprietes. El pad te devuelve la baqueta a donde empezó.</span>,
      ]}
    >
      <svg viewBox="0 0 360 250" role="img" aria-label="Movimiento de la muñeca y la baqueta al golpear y rebotar">
        <rect x={196} y={202} width={150} height={22} rx={7} fill="#ff8a65" />
        <rect x={192} y={198} width={158} height={7} rx={3.5} fill={impact ? C.accent2 : C.text} />
        <Limb pts={[[-10, 172], [96, 152]]} w={34} color={C.skin} />
        <g opacity={0.3} transform={`translate(104,150) rotate(${HIT})`}>{handAndStick}</g>
        <g transform={`translate(104,150) rotate(${strokeAngle(t)})`}>{handAndStick}</g>
        <g fill="none" stroke={C.accent2} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M276,56 A198,198 0 0 1 306,148" strokeDasharray="7 6" />
          <path d="M298,140 L307,150 L314,138" />
          <path d="M267,66 L275,54 L286,62" />
        </g>
        {impact && <g stroke={C.accent2} strokeWidth={3} strokeLinecap="round"><path d="M280,188 l-9,-11 M296,184 v-13 M312,188 l9,-11" /></g>}
        <Mark n={1} at={[212, 30]} />
        <Mark n={2} at={[60, 112]} to={[104, 148]} />
        <Mark n={3} at={[326, 98]} />
      </svg>
    </Figure>
  );
}
