import { useState } from 'react';
import { BeatLights, BpmControl, Mixer, Toggle } from '../components/Controls';
import { DrumGrid } from '../components/DrumGrid';
import { SongBanner } from '../components/SongBanner';
import { STYLE_LIST, STYLES, type StyleId } from '../music/styles';
import { usePlayer } from '../music/usePlayer';
import { logPractice } from '../store/progress';

export function JamPage() {
  const [styleId, setStyleId] = useState<StyleId>('rock');
  const style = STYLES[styleId];
  const [bpm, setBpm] = useState(style.bpm.def);
  const [form, setForm] = useState<'loop' | 'song'>('loop');
  const [guide, setGuide] = useState(true);
  const [click, setClick] = useState(false);
  const player = usePlayer((secs) => logPractice(`Jam ${style.name}`, secs));
  const shown = player.playing ? player.bpm : bpm;

  const pick = (id: StyleId) => {
    player.stop();
    setStyleId(id);
    setBpm(STYLES[id].bpm.def);
  };

  const start = () =>
    player.start({
      bpm,
      steps: style.steps,
      countInBars: 1,
      styleId,
      form,
      drumsOn: guide,
      clickOn: click,
      bandOn: true,
      subdivision: 1,
      accentOne: false,
    });

  const tick = player.tick;
  return (
    <div className="page">
      <h1>Jam con la banda</h1>
      <p className="muted">Backing tracks generados en el momento: una banda virtual que toca al tempo que tú elijas. Quita la batería guía y el batería eres tú.</p>

      <div className="styles">
        {STYLE_LIST.map((s) => (
          <button key={s.id} className={`style-card ${s.id === styleId ? 'active' : ''}`} onClick={() => pick(s.id)}>
            <strong>{s.name}</strong>
            <small>{s.description}</small>
          </button>
        ))}
      </div>

      <div className="card">
        <p className="small muted">
          Tonalidad: {style.key} · Estrofa: {style.verse.map((c) => c.name).join(' – ')}
          {style.id !== 'blues' && <> · Estribillo: {style.chorus.map((c) => c.name).join(' – ')}</>}
        </p>
        <div className="seg">
          <button className={form === 'loop' ? 'active' : ''} onClick={() => { player.stop(); setForm('loop'); }}>Bucle (estrofa + estribillo)</button>
          <button className={form === 'song' ? 'active' : ''} onClick={() => { player.stop(); setForm('song'); }}>Canción completa</button>
        </div>

        <SongBanner tick={tick} />
        <DrumGrid bar={tick?.pattern ?? style.grooves.verse} steps={style.steps} current={tick && !tick.countIn ? tick.step : -1} showSticking={false} />
        {player.playing && <BeatLights step={tick?.step ?? -1} steps={style.steps} countIn={tick?.countIn} />}

        <BpmControl bpm={shown} min={style.bpm.min - 10} max={style.bpm.max} onChange={(b) => { setBpm(b); if (player.playing) player.update({ bpm: b }); }} />
        <button className={`btn play ${player.playing ? 'stop' : ''}`} onClick={() => (player.playing ? (setBpm(player.bpm), player.stop()) : start())}>
          {player.playing ? '■ Parar' : '▶ Tocar con la banda'}
        </button>
        <div className="row wrap">
          <Toggle label="Batería guía" on={guide} onChange={(v) => { setGuide(v); player.update({ drumsOn: v }); }} />
          <Toggle label="Metrónomo" on={click} onChange={(v) => { setClick(v); player.update({ clickOn: v }); }} />
        </div>
        <Mixer buses={[{ bus: 'band', label: 'Banda' }, { bus: 'drums', label: 'Batería guía' }, { bus: 'click', label: 'Metrónomo' }]} />
      </div>

      <div className="card">
        <h3>¿Y las canciones reales?</h3>
        <p className="small">
          La app no incluye canciones con derechos de autor. Para tocar temas reales, busca versiones "drumless" (sin batería) que puedas
          comprar o descargar legalmente, o usa las tuyas propias. Con lo que aprendes aquí (groove, crash en cada sección y fills) podrás
          seguir la estructura de cualquier canción de rock o pop.
        </p>
      </div>
    </div>
  );
}
