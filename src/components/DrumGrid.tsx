import { INST_NAMES, INST_ORDER, type DrumBar, type Steps } from '../music/types';

const LABELS16 = ['', 'e', 'y', 'a'];
const LABELS12 = ['', 'y', 'a'];

export function countLabel(step: number, steps: Steps) {
  const spb = steps / 4;
  const sub = step % spb;
  if (sub === 0) return String(step / spb + 1);
  return (steps === 16 ? LABELS16 : LABELS12)[sub];
}

interface Props {
  bar: DrumBar;
  steps: Steps;
  current?: number;
  showSticking?: boolean;
}

export function DrumGrid({ bar, steps, current = -1, showSticking = true }: Props) {
  const rows = INST_ORDER.filter((i) => bar[i] && /[^-]/.test(bar[i]!));
  const spb = steps / 4;
  const cols = `minmax(4.2rem, auto) repeat(${steps}, 1fr)`;
  return (
    <div className="grid" style={{ gridTemplateColumns: cols }} role="table" aria-label="Patrón de batería">
      <div className="grid-label" />
      {Array.from({ length: steps }, (_, s) => (
        <div key={s} className={`grid-count ${s % spb === 0 ? 'beat' : ''} ${s === current ? 'now' : ''}`}>
          {countLabel(s, steps)}
        </div>
      ))}
      {rows.map((inst) => (
        <Row key={inst} label={INST_NAMES[inst]} pattern={bar[inst]!} steps={steps} spb={spb} current={current} inst={inst} />
      ))}
      {showSticking && bar.stick && (
        <>
          <div className="grid-label muted">Manos</div>
          {Array.from({ length: steps }, (_, s) => (
            <div key={s} className={`grid-stick ${s % spb === 0 ? 'beat-start' : ''}`}>
              {bar.stick![s] !== '-' ? bar.stick![s] : ''}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function Row({ label, pattern, steps, spb, current, inst }: { label: string; pattern: string; steps: number; spb: number; current: number; inst: string }) {
  return (
    <>
      <div className="grid-label">{label}</div>
      {Array.from({ length: steps }, (_, s) => {
        const c = pattern[s] ?? '-';
        const hit = c !== '-';
        const cls = ['grid-cell', s % spb === 0 ? 'beat-start' : '', s === current ? 'now' : '', hit && s === current ? 'flash' : ''].join(' ');
        return (
          <div key={s} className={cls}>
            {hit && <span className={`note note-${inst} ${c === 'X' ? 'accent' : ''} ${c === 'g' ? 'ghost' : ''} ${c === 'o' ? 'open' : ''}`} />}
          </div>
        );
      })}
    </>
  );
}
