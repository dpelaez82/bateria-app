import { useState } from 'react';
import type { Pt } from './motion';
import { C, Figure, Limb, Mark, Seg, Stick } from './parts';

const POSES = {
  good: {
    seat: 226,
    hip: [104, 200] as Pt, spine: [98, 158] as Pt, shoulder: [110, 114] as Pt, neck: [114, 92] as Pt, head: [120, 66] as Pt, tilt: 0,
    knee: [196, 216] as Pt, ankle: [222, 284] as Pt,
    elbow: [116, 168] as Pt, wrist: [172, 176] as Pt, tip: [246, 188] as Pt,
  },
  bad: {
    seat: 262,
    hip: [104, 236] as Pt, spine: [88, 176] as Pt, shoulder: [140, 142] as Pt, neck: [156, 126] as Pt, head: [172, 106] as Pt, tilt: 24,
    knee: [194, 208] as Pt, ankle: [222, 284] as Pt,
    elbow: [120, 184] as Pt, wrist: [178, 158] as Pt, tip: [246, 188] as Pt,
  },
};

export function Postura() {
  const [k, setK] = useState<'good' | 'bad'>('good');
  const p = POSES[k];
  const good = k === 'good';
  const color = good ? C.good : C.bad;
  return (
    <Figure
      title="Cómo sentarte (vista de lado)"
      tone={k}
      controls={<Seg label="Postura" value={k} onChange={setK} options={[['good', '✓ Bien'], ['bad', '✗ Mal']]} />}
      notes={good
        ? ['Espalda recta y hombros sueltos, sin subirlos.', 'Codos cerca del cuerpo, colgando sin tensión.', 'Asiento a una altura en la que la cadera quede un poco por encima de la rodilla.', 'Caja unos centímetros por encima del muslo: que las piernas no la toquen.', 'Pie en el pedal con la rodilla abierta, sin encogerla.']
        : ['Espalda encorvada y cabeza adelantada: acaba doliendo.', 'Hombros encogidos y brazos en tensión.', 'Asiento demasiado bajo: la cadera queda por debajo de la rodilla y al pie le cuesta moverse.']}
    >
      <svg viewBox="0 0 360 312" role="img" aria-label={good ? 'Baterista sentado con la espalda recta y los muslos inclinados hacia abajo' : 'Baterista encorvado en un asiento demasiado bajo'}>
        <line x1={8} y1={300} x2={352} y2={300} stroke={C.floor} strokeWidth={4} strokeLinecap="round" />
        {/* bombo y su pedal */}
        <line x1={322} y1={200} x2={322} y2={298} stroke={C.metalDark} strokeWidth={7} />
        <path d="M296,298 H344" stroke={C.metalDark} strokeWidth={6} strokeLinecap="round" />
        <rect x={304} y={196} width={22} height={70} rx={6} fill="#b388ff" />
        <line x1={278} y1={262} x2={264} y2={222} stroke={C.metal} strokeWidth={4} />
        <circle cx={264} cy={220} r={7} fill={C.text} />
        <line x1={278} y1={262} x2={278} y2={298} stroke={C.metal} strokeWidth={5} />
        <line x1={206} y1={297} x2={276} y2={278} stroke={C.metal} strokeWidth={5} strokeLinecap="round" />
        {/* asiento */}
        <line x1={98} y1={p.seat} x2={98} y2={280} stroke={C.metal} strokeWidth={8} />
        <path d="M62,298 L98,274 L134,298" fill="none" stroke={C.metal} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={56} y={p.seat - 6} width={86} height={17} rx={8} fill={C.pad} stroke={C.metalDark} strokeWidth={2} />
        {/* pierna y brazo del lado lejano */}
        <Limb pts={[p.hip, [p.knee[0] - 4, p.knee[1] - 4], [p.ankle[0] - 24, p.ankle[1]]]} w={24} color={C.pantsDark} />
        <path d={`M${p.ankle[0] - 36},${p.ankle[1] + 13} v-12 q12,-8 22,0 q8,8 24,6 q8,0 8,6 Z`} fill={C.metal} />
        {/* caja */}
        <line x1={244} y1={206} x2={244} y2={298} stroke={C.metalDark} strokeWidth={6} />
        <path d="M220,298 L244,276 L268,298" fill="none" stroke={C.metalDark} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={208} y={190} width={74} height={18} rx={5} fill="#ff8a65" />
        <rect x={205} y={187} width={80} height={6} rx={3} fill={C.text} />
        {/* cuerpo */}
        <path d={`M${p.hip.join()} Q${p.spine.join()} ${p.shoulder.join()}`} fill="none" stroke={C.shirt} strokeWidth={46} strokeLinecap="round" />
        <Limb pts={[p.shoulder, p.neck]} w={18} color={C.skinDark} />
        <Head at={p.head} tilt={p.tilt} />
        <Limb pts={[p.hip, p.knee]} w={32} color={C.pants} />
        <Limb pts={[p.knee, p.ankle]} w={23} color={C.pants} />
        <path d={`M${p.ankle[0] - 12},${p.ankle[1] + 8} v-10 q12,-8 22,0 q8,8 26,2 q10,-2 10,2 Z`} fill={C.shoe} />
        <Stick from={[p.wrist[0] - 2, p.wrist[1] - 2]} to={p.tip} />
        <Limb pts={[[p.shoulder[0], p.shoulder[1] + 4], p.elbow]} w={19} color={C.shirtDark} />
        <Limb pts={[p.elbow, p.wrist]} w={13} color={C.skin} />
        <circle cx={p.wrist[0] + 8} cy={p.wrist[1]} r={10} fill={C.skin} stroke={C.skinDark} />
        {good ? (
          <>
            <line x1={76} y1={96} x2={76} y2={206} stroke={color} strokeWidth={3} strokeDasharray="6 5" />
            <Mark n={1} at={[40, 130]} to={[76, 130]} color={color} />
            <Mark n={2} at={[166, 132]} to={[122, 164]} color={color} />
            <Mark n={3} at={[34, 200]} to={[100, 204]} color={color} />
            <Mark n={4} at={[292, 158]} to={[262, 186]} color={color} />
            <Mark n={5} at={[172, 268]} to={[204, 238]} color={color} />
          </>
        ) : (
          <>
            <path d="M80,232 Q62,176 116,128" fill="none" stroke={color} strokeWidth={3} strokeDasharray="6 5" />
            <Mark n={1} at={[38, 160]} to={[78, 176]} color={color} />
            <Mark n={2} at={[108, 90]} to={[136, 134]} color={color} />
            <Mark n={3} at={[34, 226]} to={[100, 238]} color={color} />
          </>
        )}
      </svg>
    </Figure>
  );
}

function Head({ at, tilt }: { at: Pt; tilt: number }) {
  return (
    <g transform={`translate(${at.join()}) rotate(${tilt})`}>
      <path d="M-20,2 Q-22,-24 2,-25 Q22,-24 21,-5 L27,5 L21,8 Q21,24 6,25 Q-16,24 -20,2 Z" fill={C.skin} />
      <path d="M-20,8 Q-28,-28 3,-29 Q22,-28 22,-12 Q6,-14 0,-8 Q-6,-2 -8,10 Z" fill={C.hair} />
      <circle cx={13} cy={-3} r={2.2} fill={C.hair} />
      <path d="M12,13 Q17,15 20,12" fill="none" stroke={C.skinDark} strokeWidth={2} strokeLinecap="round" />
      {/* auriculares */}
      <path d="M-3,2 Q-8,-32 4,-32" fill="none" stroke={C.metalDark} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={-3} cy={3} rx={7} ry={10} fill={C.pad} stroke={C.metal} strokeWidth={2} />
    </g>
  );
}
