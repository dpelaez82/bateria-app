import type { KeyboardEvent } from 'react';
import { INST_NAMES, type Inst } from '../../music/types';
import type { Hands } from '../../music/limbs';
import { polar, type Pt } from './motion';
import { C, HandTop, Limb, Stick } from './parts';

type Piece = Exclude<Inst, 'HP'>;
interface Round { at: Pt; r: number; color: string; cymbal?: boolean }

const ROUND: Record<Exclude<Piece, 'BD'>, Round> = {
  CR: { at: [78, 62], r: 38, color: '#ffd54f', cymbal: true },
  RD: { at: [288, 92], r: 42, color: '#ffd54f', cymbal: true },
  HH: { at: [62, 160], r: 33, color: '#4fc3f7', cymbal: true },
  T1: { at: [146, 92], r: 27, color: '#81c784' },
  T2: { at: [210, 92], r: 27, color: '#81c784' },
  SN: { at: [146, 180], r: 33, color: '#ff8a65' },
  FT: { at: [264, 184], r: 35, color: '#81c784' },
};
const BD: Pt = [204, 144];

interface Props {
  /** Piezas que se usan; las demás se ven apagadas. Sin definir: todas. */
  used?: Inst[];
  /** Piezas que suenan en este instante. */
  hits?: Inst[];
  hands: Required<Hands>;
  /** Manos que golpean ahora. Sin definir: las dos apoyadas. */
  striking?: Hands;
  hatOpen?: boolean;
  selected?: Inst;
  onSelect?: (i: Inst) => void;
  label: string;
}

/** La batería vista desde arriba, con el baterista abajo mirando hacia arriba. */
export function KitMap({ used, hits = [], hands, striking, hatOpen, selected, onSelect, label }: Props) {
  const on = (i: Inst) => !used || used.includes(i);
  const attrs = (i: Inst) => ({
    opacity: on(i) ? 1 : 0.22,
    ...(onSelect && {
      role: 'button', tabIndex: 0, 'aria-label': INST_NAMES[i], 'aria-pressed': selected === i, style: { cursor: 'pointer' },
      onClick: () => onSelect(i),
      onKeyDown: (e: KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onSelect(i);
      },
    }),
  });
  const ring = (i: Inst) => (selected === i ? '#fff' : hits.includes(i) ? '#fff' : 'none');
  const both = hands.right === hands.left;

  return (
    <svg className="kitmap" viewBox="0 0 360 322" role={onSelect ? 'group' : 'img'} aria-label={label}>
      {/* bombo */}
      <g {...attrs('BD')}>
        <rect x={BD[0] - 25} y={BD[1] - 13} width={50} height={24} rx={6} fill={hits.includes('BD') ? '#fff' : '#b388ff'} stroke={ring('BD')} strokeWidth={4} />
        <text x={BD[0]} y={BD[1] + 4} textAnchor="middle" className="kit-label">Bombo</text>
        <Pedal at={[205, 188]} deg={4} />
      </g>
      <g {...attrs('HP')}>
        <Pedal at={[92, 218]} deg={-14} />
        {ring('HP') !== 'none' && <rect x={80} y={192} width={24} height={52} rx={5} transform="rotate(-14 92 218)" fill="none" stroke={ring('HP')} strokeWidth={3} />}
      </g>
      {(Object.keys(ROUND) as (keyof typeof ROUND)[]).map((i) => {
        const { at: [x, y], r, color, cymbal } = ROUND[i];
        const hit = hits.includes(i);
        return (
          <g key={i} {...attrs(i)}>
            <circle cx={x} cy={y} r={r} fill={cymbal ? color : '#d9dde5'} stroke={color} strokeWidth={cymbal ? 0 : 6} />
            {cymbal && <circle cx={x} cy={y} r={r * 0.68} fill="none" stroke="#0003" strokeWidth={2} />}
            {hit && <circle cx={x} cy={y} r={r} fill="#fff" opacity={0.75} />}
            <circle cx={x} cy={y} r={r + 5} fill="none" stroke={ring(i)} strokeWidth={4} />
          </g>
        );
      })}
      <g pointerEvents="none">
        <Drummer />
        <Arm side="L" target={hands.left} lifted={!!striking && !striking.left} spread={both} />
        <Arm side="R" target={hands.right} lifted={!!striking && !striking.right} spread={both} />
        {(Object.keys(ROUND) as (keyof typeof ROUND)[]).map((i) => {
          const { at: [x, y], r } = ROUND[i];
          return <text key={i} x={x} y={y - r * 0.42} textAnchor="middle" className="kit-label" opacity={on(i) ? 1 : 0.35}>{INST_NAMES[i]}</text>;
        })}
        {hatOpen && <text x={62} y={208} textAnchor="middle" className="kit-open">abierto</text>}
      </g>
    </svg>
  );
}

function Pedal({ at, deg }: { at: Pt; deg: number }) {
  return <rect x={at[0] - 10} y={at[1] - 24} width={20} height={48} rx={4} transform={`rotate(${deg} ${at.join()})`} fill={C.metal} />;
}

function Shoe({ at, deg }: { at: Pt; deg: number }) {
  return <path transform={`translate(${at.join()}) rotate(${deg})`} d="M-7,18 Q-9,0 -8,-12 Q-6,-22 0,-22 Q7,-22 8,-12 Q9,0 7,18 Z" fill={C.shoe} stroke={C.metalDark} strokeWidth={1.5} />;
}

function Drummer() {
  return (
    <g>
      <Shoe at={[92, 222]} deg={-14} />
      <Shoe at={[205, 194]} deg={4} />
      <Limb pts={[[164, 286], [106, 256], [97, 240]]} w={21} color={C.pants} />
      <Limb pts={[[192, 286], [212, 240], [207, 214]]} w={21} color={C.pants} />
      <circle cx={178} cy={294} r={26} fill={C.pad} stroke={C.metalDark} strokeWidth={2} />
    </g>
  );
}

const SHOULDER: Record<'R' | 'L', Pt> = { R: [218, 284], L: [138, 284] };

function Arm({ side, target, lifted, spread }: { side: 'R' | 'L'; target: Inst; lifted: boolean; spread: boolean }) {
  const s = side === 'R' ? 1 : -1;
  const sh = SHOULDER[side];
  const piece = target === 'BD' || target === 'HP' ? ROUND.SN : ROUND[target];
  const aim: Pt = [piece.at[0] + (spread ? s * 6 : 0), piece.at[1] + 5];
  // con las dos manos en la misma pieza, las baquetas forman una V
  const toShoulder = (Math.atan2(aim[1] - sh[1], sh[0] - aim[0]) * 180) / Math.PI;
  const deg = spread ? (side === 'R' ? -45 : -135) : toShoulder;
  const tip = polar(aim, lifted ? 15 : 0, deg);
  const grip = polar(tip, 48, deg);
  const wrist = polar(grip, 20, deg);
  const elbow: Pt = [(sh[0] * 2 + wrist[0]) / 3 + s * 16, (sh[1] * 2 + wrist[1]) / 3];
  return (
    <g>
      <Limb pts={[elbow, wrist]} w={12} color={C.skin} />
      <Limb pts={[sh, elbow]} w={17} color={C.shirt} />
      <Limb pts={[sh, [178, 288]]} w={27} color={C.shirt} />
      <circle cx={178} cy={284} r={17} fill={C.hair} />
      <Stick from={polar(grip, 26, deg)} to={tip} w={5} />
      <HandTop at={grip} deg={180 - deg} side={side} scale={0.42} />
      <g transform={`translate(${polar(grip, 9, deg).join()})`}>
        <circle r={8.5} fill={side === 'R' ? C.accent : '#4ea8ff'} stroke="#0f1115" strokeWidth={1.5} />
        <text y={4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#0f1115">{side}</text>
      </g>
    </g>
  );
}
