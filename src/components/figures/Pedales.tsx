import { useState } from 'react';
import { lerp, polar, type Pt, useLoop, useTween } from './motion';
import { C, Figure, Limb, Mark, PlayMotion, Seg } from './parts';

const HINGE: Pt = [96, 256];
const BOARD = 132;
const REST = 21;
const DOWN = 8;
const boardEnd = (press: number) => polar(HINGE, BOARD, lerp(REST, DOWN, press));

/** Pierna, pie y plancha del pedal. `press` 0 = suelto, 1 = pisado. */
function FootOnPedal({ press, heelUp }: { press: number; heelUp: boolean }) {
  const a = lerp(REST, DOWN, press);
  const foot = heelUp ? a - 19 : a;
  const ball = polar(HINGE, 112, a);
  const heel = polar(ball, -84, foot);
  const ankle = polar(polar(heel, 12, foot), 32, foot + 90);
  const knee: Pt = heelUp ? [ankle[0] - 16, ankle[1] - 128] : [92, 76];
  return (
    <g>
      <Limb pts={[[-30, knee[1] - 22], knee]} w={44} color={C.pants} />
      <Limb pts={[knee, ankle]} w={31} color={C.pants} />
      <g stroke={C.metal} strokeLinecap="round">
        <line x1={HINGE[0] - 16} y1={HINGE[1] + 5} x2={HINGE[0] + 8} y2={HINGE[1] + 5} strokeWidth={8} />
        <line x1={HINGE[0]} y1={HINGE[1] + 4} x2={boardEnd(press)[0]} y2={boardEnd(press)[1] + 4} strokeWidth={8} />
      </g>
      <path
        transform={`translate(${heel.join()}) rotate(${-foot})`}
        d="M-7,0 Q-11,-22 -4,-36 L30,-38 Q42,-24 70,-20 Q98,-16 96,0 Z"
        fill={C.shoe} stroke={C.metalDark} strokeWidth={2} strokeLinejoin="round"
      />
    </g>
  );
}

const AXLE: Pt = [242, 146];

export function PedalBombo() {
  const [mode, setMode] = useState<'up' | 'down'>('up');
  const { t, running, toggle } = useLoop(1500);
  // baja rápido, golpea y vuelve solo
  const press = t < 0.3 ? 0 : t < 0.42 ? ((t - 0.3) / 0.12) ** 2 : t < 0.7 ? (1 - (t - 0.42) / 0.28) ** 2 : 0;
  const beater = polar(AXLE, 80, lerp(136, 82, press));
  const end = boardEnd(press);
  const hit = press > 0.8;
  return (
    <Figure
      title="El pedal del bombo (vista de lado)"
      controls={
        <>
          <Seg label="Técnica de pie" value={mode} onChange={setMode} options={[['up', 'Talón arriba'], ['down', 'Talón abajo']]} />
          <PlayMotion running={running} toggle={toggle} />
        </>
      }
      notes={mode === 'up'
        ? ['Talón levantado: baja toda la pierna y su peso da el golpe. Es la forma más usada en rock.', 'La parte delantera del pie no se separa del pedal.', 'El mazo golpea y vuelve solo. No lo dejes clavado en el pad.']
        : ['Talón apoyado: solo se mueve el tobillo. Suena más suave y va bien para tocar bajito.', 'Todo el pie descansa sobre el pedal.', 'El mazo golpea y vuelve solo. No lo dejes clavado en el pad.']}
    >
      <svg viewBox="0 0 360 280" role="img" aria-label={`Pie en el pedal del bombo con el talón ${mode === 'up' ? 'levantado' : 'apoyado'}`}>
        <line x1={8} y1={268} x2={352} y2={268} stroke={C.floor} strokeWidth={4} strokeLinecap="round" />
        <rect x={286} y={128} width={14} height={138} fill={C.metalDark} />
        <path d="M262,266 H336" stroke={C.metalDark} strokeWidth={7} strokeLinecap="round" />
        <rect x={264} y={20} width={9} height={104} rx={4} fill={hit ? C.accent2 : C.text} />
        <rect x={273} y={16} width={34} height={112} rx={8} fill="#b388ff" />
        <text x={312} y={146} fontSize={14} fill={C.muted}>bombo</text>
        <line x1={AXLE[0]} y1={AXLE[1]} x2={AXLE[0]} y2={266} stroke={C.metalDark} strokeWidth={9} />
        <line x1={AXLE[0] - 12} y1={AXLE[1]} x2={end[0]} y2={end[1]} stroke={C.muted} strokeWidth={3} strokeDasharray="4 2" />
        <line x1={AXLE[0]} y1={AXLE[1]} x2={beater[0]} y2={beater[1]} stroke={C.metal} strokeWidth={5} />
        <circle cx={beater[0]} cy={beater[1]} r={12} fill={C.text} stroke={C.metal} strokeWidth={2} />
        <circle cx={AXLE[0]} cy={AXLE[1]} r={12} fill={C.metal} />
        <FootOnPedal press={press} heelUp={mode === 'up'} />
        <path d="M196,58 Q222,38 246,46 M236,36 L248,47 L234,53" fill="none" stroke={C.accent2} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        <Mark n={1} at={[48, 214]} to={mode === 'up' ? [114, 214] : [112, 236]} />
        <Mark n={2} at={[206, 150]} to={[190, 196]} />
        <Mark n={3} at={[156, 62]} to={[177, 82]} />
      </svg>
    </Figure>
  );
}

export function PedalCharles() {
  const [mode, setMode] = useState<'closed' | 'open'>('closed');
  const press = useTween(mode === 'closed' ? 1 : 0);
  const end = boardEnd(press);
  const top = lerp(56, 80, press);
  const closed = mode === 'closed';
  const cymbal = '#4fc3f7';
  return (
    <Figure
      title="El pedal del charles (vista de lado)"
      controls={<Seg label="Charles" value={mode} onChange={setMode} options={[['closed', 'Cerrado'], ['open', 'Abierto']]} />}
      notes={closed
        ? ['Pie izquierdo pisado: los platos se juntan y el sonido es corto y seco.', <>En la rejilla se ve como un punto lleno: <i className="note note-HH demo" /></>]
        : ['Levanta la parte delantera del pie: los platos se separan y el sonido queda abierto.', <>En la rejilla se ve como un aro: <i className="note open demo" /> Ciérralo pisando justo en el golpe siguiente.</>]}
    >
      <svg viewBox="0 0 360 280" role="img" aria-label={closed ? 'Pedal del charles pisado y platos juntos' : 'Pedal del charles suelto y platos separados'}>
        <line x1={8} y1={268} x2={352} y2={268} stroke={C.floor} strokeWidth={4} strokeLinecap="round" />
        <path d="M206,266 L244,226 L282,266" fill="none" stroke={C.metalDark} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={244} y1={96} x2={244} y2={262} stroke={C.metalDark} strokeWidth={10} />
        <line x1={244} y1={top - 34} x2={244} y2={100} stroke={C.metal} strokeWidth={4} />
        <line x1={244} y1={226} x2={end[0]} y2={end[1]} stroke={C.muted} strokeWidth={3} strokeDasharray="4 2" />
        <path d="M170,86 Q220,92 234,100 H254 Q268,92 318,86 Z" fill="#2f93bd" />
        <path d={`M170,${top + 4} Q220,${top - 2} 234,${top - 11} H254 Q268,${top - 2} 318,${top + 4} Z`} fill={cymbal} />
        <rect x={238} y={top - 24} width={12} height={12} rx={3} fill={C.metal} />
        <FootOnPedal press={press} heelUp={false} />
        <path
          d={closed ? 'M338,40 V72 M330,63 L338,73 L346,63' : 'M338,74 V42 M330,51 L338,41 L346,51'}
          fill="none" stroke={C.accent2} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
        />
        <Mark n={1} at={[190, 168]} to={[182, closed ? 220 : 204]} />
        <Mark n={2} at={[150, 58]} to={[188, closed ? 83 : 73]} />
      </svg>
    </Figure>
  );
}
