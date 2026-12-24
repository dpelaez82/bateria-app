import { useState } from 'react';
import { BeatLights, BpmControl, Mixer, Toggle } from '../components/Controls';
import { DrumGrid } from '../components/DrumGrid';
import { ExerciseKit } from '../components/figures/Kit';
import { SongBanner } from '../components/SongBanner';
import type { Exercise } from '../data/lessons';
import { STYLES } from '../music/styles';
import { usePlayer } from '../music/usePlayer';
import { logPractice, recordClean, useProgress } from '../store/progress';

export function ExercisePlayer({ ex, lessonTitle }: { ex: Exercise; lessonTitle: string }) {
  const progress = useProgress();
  const p = progress.exercises[ex.id];
  const [bpm, setBpm] = useState(() => Math.max(ex.bpm.start, p?.lastBpm || 0));
  const [guide, setGuide] = useState(true);
  const [click, setClick] = useState(!ex.song);
  const [band, setBand] = useState(true);
  const [auto, setAuto] = useState(false);
  const [clean, setClean] = useState(0);
  const [msg, setMsg] = useState('');
  const [showMix, setShowMix] = useState(false);
  const player = usePlayer((secs, finalBpm) => logPractice(lessonTitle, secs, ex.id, finalBpm));
  const shownBpm = player.playing ? player.bpm : bpm;

  const changeBpm = (b: number) => {
    setBpm(b);
    if (player.playing) player.update({ bpm: b });
  };

  const toggle = () => {
    if (player.playing) {
      setBpm(player.bpm);
      player.stop();
      return;
    }
    setMsg('');
    player.start({
      bpm,
      steps: ex.steps,
      countInBars: 1,
      drumBars: ex.song ? undefined : ex.bars,
      styleId: ex.backing,
      form: ex.song ? 'song' : 'loop',
      drumsOn: guide,
      clickOn: click,
      bandOn: band,
      subdivision: 1,
      accentOne: true,
      autoTempo: auto ? { everyBars: 4, inc: 2, max: ex.bpm.target } : null,
    });
  };

  const markClean = () => {
    const n = clean + 1;
    if (n >= 3) {
      recordClean(ex.id, shownBpm);
      const next = Math.min(220, shownBpm + 5);
      changeBpm(next);
      setClean(0);
      setMsg(shownBpm >= ex.bpm.target ? `¡Objetivo conseguido a ${shownBpm} BPM! Puedes seguir subiendo o pasar al siguiente ejercicio.` : `¡Bien! ${shownBpm} BPM superado. Subimos a ${next}.`);
    } else {
      setClean(n);
      setMsg('');
    }
  };

  const best = p?.bestBpm ?? 0;
  const pct = Math.max(0, Math.min(100, ((best - ex.bpm.start) / (ex.bpm.target - ex.bpm.start)) * 100));
  const tick = player.tick;
  const bar = tick?.pattern ?? ex.bars[0];
  const barIdx = tick && !tick.countIn && ex.bars.length > 1 && !ex.song ? (tick.bar % ex.bars.length) + 1 : 0;

  return (
    <div className="card exercise">
      <h3>{ex.title}</h3>
      <p>{ex.how}</p>
      {ex.backing && (
        <p className="muted small">
          Banda: {STYLES[ex.backing].name} {ex.song ? '· canción completa' : '· bucle de estrofa y estribillo'}
        </p>
      )}

      {ex.song && <SongBanner tick={tick} />}
      {!ex.song && tick?.countIn && <div className="banner countin">Cuenta de entrada… {Math.floor(tick.step / (tick.steps / 4)) + 1}</div>}
      {barIdx > 0 && <p className="muted small">Compás {barIdx} de {ex.bars.length}</p>}

      <DrumGrid bar={bar} steps={ex.steps} current={tick && !tick.countIn ? tick.step : -1} />
      <details className="kit-details" open>
        <summary>Dónde se toca</summary>
        <ExerciseKit bar={bar} steps={ex.steps} current={tick && !tick.countIn ? tick.step : -1} />
      </details>
      {player.playing && <BeatLights step={tick?.step ?? -1} steps={ex.steps} countIn={tick?.countIn} />}

      <BpmControl bpm={shownBpm} onChange={changeBpm} />
      <div className="target">
        <div className="meter"><span style={{ width: `${pct}%` }} /></div>
        <span className="small muted">
          Empieza a {ex.bpm.start} · objetivo {ex.bpm.target} BPM{best ? ` · tu mejor tempo limpio: ${best}` : ''}
        </span>
      </div>

      <button className={`btn play ${player.playing ? 'stop' : ''}`} onClick={toggle}>
        {player.playing ? '■ Parar' : '▶ Tocar'}
      </button>

      <div className="trainer">
        <div>
          <div className="small muted">Entrenador de tempo: marca cada vez que lo toques sin fallos. Con 3 seguidas subimos 5 BPM.</div>
          <div className="dots">{[0, 1, 2].map((i) => <span key={i} className={i < clean ? 'on' : ''} />)}</div>
        </div>
        <div className="row">
          <button className="btn good" onClick={markClean}>✓ Limpio</button>
          <button className="btn ghost" onClick={() => setClean(0)}>✗ Fallé</button>
        </div>
        {msg && <p className="msg">{msg}</p>}
      </div>

      <div className="row wrap">
        <Toggle label="Oír el patrón" on={guide} onChange={(v) => { setGuide(v); player.update({ drumsOn: v }); }} />
        <Toggle label="Metrónomo" on={click} onChange={(v) => { setClick(v); player.update({ clickOn: v }); }} />
        {ex.backing && <Toggle label="Banda" on={band} onChange={(v) => { setBand(v); player.update({ bandOn: v }); }} />}
        <Toggle label="Subir solo (+2 cada 4 compases)" on={auto} onChange={(v) => { setAuto(v); player.update({ autoTempo: v ? { everyBars: 4, inc: 2, max: ex.bpm.target } : null }); }} />
        <button className="btn ghost small" onClick={() => setShowMix(!showMix)}>Volúmenes</button>
      </div>
      {showMix && (
        <Mixer buses={[{ bus: 'click', label: 'Metrónomo' }, { bus: 'drums', label: 'Patrón guía' }, { bus: 'band', label: 'Banda' }]} />
      )}
    </div>
  );
}
