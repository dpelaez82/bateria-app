import type { ReactNode } from 'react';
import './figures.css';
import type { Pt } from './motion';

export const C = {
  skin: '#e3ab86',
  skinDark: '#c98d68',
  shirt: '#5b7fb5',
  shirtDark: '#46669a',
  pants: '#59627a',
  pantsDark: '#434a5e',
  shoe: '#eef0f4',
  hair: '#3b2a22',
  wood: '#e8c48a',
  woodDark: '#b98f52',
  metal: '#8b94a5',
  metalDark: '#5a6273',
  pad: '#2b303b',
  floor: '#3a404d',
  good: '#3ecf8e',
  bad: '#ff5470',
  accent: '#ff6b35',
  accent2: '#ffb347',
  text: '#eef0f4',
  muted: '#9aa3b2',
};

/** Marco común: título, dibujo, controles y explicación. */
export function Figure({ title, children, controls, notes, tone = 'good', numbered = true }: {
  title: string;
  children: ReactNode;
  controls?: ReactNode;
  notes?: ReactNode[];
  tone?: 'good' | 'bad';
  numbered?: boolean;
}) {
  return (
    <figure className="fig">
      <figcaption>{title}</figcaption>
      {children}
      {controls}
      {notes && (
        <ol className={`fig-notes ${tone} ${numbered ? '' : 'plain'}`}>
          {notes.map((n, i) => <li key={i}><span>{n}</span></li>)}
        </ol>
      )}
    </figure>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} className={v === value ? 'active' : ''} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  );
}

export function PlayMotion({ running, toggle }: { running: boolean; toggle: () => void }) {
  return <button className="btn ghost small" onClick={toggle}>{running ? '⏸ Pausar' : '▶ Ver el movimiento'}</button>;
}

/** Número que enlaza un punto del dibujo con su explicación. */
export function Mark({ n, at, to, color = C.good }: { n: number; at: Pt; to?: Pt; color?: string }) {
  return (
    <g>
      {to && <line x1={at[0]} y1={at[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={2} />}
      {to && <circle cx={to[0]} cy={to[1]} r={3.5} fill={color} />}
      <circle cx={at[0]} cy={at[1]} r={12} fill={color} stroke="#0f1115" strokeWidth={2} />
      <text x={at[0]} y={at[1] + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#0f1115">{n}</text>
    </g>
  );
}

export function Limb({ pts, w, color }: { pts: Pt[]; w: number; color: string }) {
  return <polyline points={pts.map((p) => p.join()).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

/** Baqueta de `from` (culata) a `to` (punta). */
export function Stick({ from, to, w = 6 }: { from: Pt; to: Pt; w?: number }) {
  const deg = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return (
    <g transform={`translate(${from.join()}) rotate(${deg})`}>
      <path
        d={`M${w / 2},${-w / 2} H${len * 0.72} L${len - w},${-w * 0.25} V${w * 0.25} L${len * 0.72},${w / 2} H${w / 2} A${w / 2},${w / 2} 0 0 1 ${w / 2},${-w / 2} Z`}
        fill={C.wood} stroke={C.woodDark} strokeWidth={w > 4 ? 1 : 0.6}
      />
      <ellipse cx={len - w * 0.7} rx={w * 0.8} ry={w * 0.5} fill={C.wood} stroke={C.woodDark} strokeWidth={w > 4 ? 1 : 0.6} />
    </g>
  );
}

/** Mano vista desde arriba, palma hacia abajo. La baqueta sale hacia +x desde el origen (el punto de pinza). */
export function HandTop({ at, deg, side, scale = 1 }: { at: Pt; deg: number; side: 'R' | 'L'; scale?: number }) {
  return (
    <g transform={`translate(${at.join()}) rotate(${deg}) scale(${scale} ${side === 'R' ? scale : -scale})`} strokeLinecap="round" strokeLinejoin="round">
      <path d="M-58,-12 Q-34,-19 -16,-14 Q-6,-10 -5,2 Q-6,18 -20,24 Q-40,26 -58,14 Z" fill={C.skin} stroke={C.skinDark} strokeWidth={1.5} />
      {[[-8, 4, 5, 6], [-10, 12, 2, 14], [-15, 19, -4, 21], [-24, 24, -14, 27]].map(([a, b, c, d]) => (
        <g key={b}>
          <line x1={a} y1={b} x2={c} y2={d} stroke={C.skinDark} strokeWidth={11} />
          <line x1={a} y1={b} x2={c} y2={d} stroke={C.skin} strokeWidth={8.5} />
        </g>
      ))}
      <path d="M-34,-13 Q-16,-16 6,-5" fill="none" stroke={C.skinDark} strokeWidth={12} />
      <path d="M-34,-13 Q-16,-16 6,-5" fill="none" stroke={C.skin} strokeWidth={9.5} />
    </g>
  );
}
