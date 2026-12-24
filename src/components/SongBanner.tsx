import type { Tick } from '../music/engine';

export function SongBanner({ tick }: { tick: Tick | null }) {
  if (!tick) return null;
  if (tick.countIn) return <div className="banner countin">Cuenta de entrada… {Math.floor(tick.step / (tick.steps / 4)) + 1}</div>;
  const f = tick.form;
  if (!f) return null;
  const left = f.sectionBars - f.barInSection;
  return (
    <div className={`banner kind-${f.kind}`}>
      <div className="banner-main">
        <strong>{f.section}</strong>
        <span className="chord">{f.chord.name}</span>
      </div>
      <div className="banner-sub">
        Compás {f.barInSection + 1} de {f.sectionBars}
        {f.nextSection && (left <= 2 ? <b> · ¡{f.nextSection} en {left}!</b> : <> · luego: {f.nextSection}</>)}
      </div>
      <div className="banner-progress">
        <span style={{ width: `${((f.barInSection + (tick.step + 1) / tick.steps) / f.sectionBars) * 100}%` }} />
      </div>
    </div>
  );
}
