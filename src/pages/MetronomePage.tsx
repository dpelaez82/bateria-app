import { useState } from 'react';
import { BeatLights, BpmControl, TapTempo, Toggle } from '../components/Controls';
import { usePlayer } from '../music/usePlayer';
import { logPractice } from '../store/progress';

const SUBS = [
  { n: 1, label: 'Negras', steps: 16 as const },
  { n: 2, label: 'Corcheas', steps: 16 as const },
  { n: 3, label: 'Tresillos', steps: 12 as const },
  { n: 4, label: 'Semicorcheas', steps: 16 as const },
];

export function MetronomePage() {
  const [bpm, setBpm] = useState(80);
  const [sub, setSub] = useState(1);
  const [accent, setAccent] = useState(true);
  const [gap, setGap] = useState(false);
  const [auto, setAuto] = useState(false);
  const [autoMax, setAutoMax] = useState(120);
  const player = usePlayer((secs) => logPractice('Metrónomo', secs));
  const shown = player.playing ? player.bpm : bpm;
  const steps = SUBS.find((s) => s.n === sub)!.steps;

  const cfg = (o: Partial<{ sub: number; gap: boolean; auto: boolean; accent: boolean }> = {}) => {
    const s = o.sub ?? sub;
    return {
      bpm: shown,
      steps: SUBS.find((x) => x.n === s)!.steps,
      countInBars: 0,
      drumsOn: false,
      clickOn: true,
      bandOn: false,
      subdivision: s,
      accentOne: o.accent ?? accent,
      gap: (o.gap ?? gap) ? { play: 2, mute: 2 } : null,
      autoTempo: (o.auto ?? auto) ? { everyBars: 4, inc: 2, max: autoMax } : null,
    };
  };

  const restartWith = (o: Parameters<typeof cfg>[0]) => {
    if (player.playing) player.start(cfg(o));
  };

  return (
    <div className="page">
      <h1>Metrónomo</h1>
      <div className="card center">
        <BeatLights step={player.tick?.step ?? -1} steps={steps} />
        {player.tick?.muted && <p className="muted small">🤫 Silencio: mantén tú el pulso</p>}
        <BpmControl
          bpm={shown}
          onChange={(b) => {
            setBpm(b);
            if (player.playing) player.update({ bpm: b });
          }}
        />
        <input
          type="range"
          min={30}
          max={220}
          value={shown}
          onChange={(e) => {
            const b = Number(e.target.value);
            setBpm(b);
            if (player.playing) player.update({ bpm: b });
          }}
          className="wide"
          aria-label="Tempo"
        />
        <button className={`btn play ${player.playing ? 'stop' : ''}`} onClick={() => (player.playing ? (setBpm(player.bpm), player.stop()) : player.start(cfg()))}>
          {player.playing ? '■ Parar' : '▶ Empezar'}
        </button>
        <TapTempo onTempo={(b) => { setBpm(b); if (player.playing) player.update({ bpm: b }); }} />
      </div>

      <div className="card">
        <h3>Subdivisión</h3>
        <div className="seg">
          {SUBS.map((s) => (
            <button key={s.n} className={s.n === sub ? 'active' : ''} onClick={() => { setSub(s.n); restartWith({ sub: s.n }); }}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="row wrap">
          <Toggle label="Acento en el 1" on={accent} onChange={(v) => { setAccent(v); player.update({ accentOne: v }); }} />
          <Toggle label="Pulso interno (2 compases sí, 2 no)" on={gap} onChange={(v) => { setGap(v); player.update({ gap: v ? { play: 2, mute: 2 } : null }); }} />
        </div>
      </div>

      <div className="card">
        <h3>Entrenador de tempo</h3>
        <p className="small muted">Sube 2 BPM cada 4 compases hasta el máximo. Ideal para ganar velocidad poco a poco.</p>
        <div className="row wrap">
          <Toggle label="Activar" on={auto} onChange={(v) => { setAuto(v); player.update({ autoTempo: v ? { everyBars: 4, inc: 2, max: autoMax } : null }); }} />
          <label className="inline">
            Hasta
            <input type="number" min={40} max={240} value={autoMax} onChange={(e) => { const m = Number(e.target.value); setAutoMax(m); if (auto) player.update({ autoTempo: { everyBars: 4, inc: 2, max: m } }); }} /> BPM
          </label>
        </div>
      </div>
    </div>
  );
}
