import { useRef, useState } from 'react';
import { LESSONS } from '../data/lessons';
import { exportProgress, fmtMin, importProgress, minutesByDay, resetProgress, streak, today, totalSeconds, useProgress } from '../store/progress';

export function ProgressPage() {
  const p = useProgress();
  const days = minutesByDay(p);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copied, setCopied] = useState(false);
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return { key: today(d), label: d.toLocaleDateString('es', { weekday: 'narrow' }), secs: days.get(today(d)) ?? 0 };
  });
  const max = Math.max(600, ...last14.map((d) => d.secs));
  const exercises = LESSONS.flatMap((l) => l.exercises.map((e) => ({ l, e, p: p.exercises[e.id] }))).filter((x) => x.p);

  const download = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `bateria-progreso-${today()}.json`;
    a.click();
  };

  return (
    <div className="page">
      <h1>Tu progreso</h1>
      <div className="stats">
        <div className="stat"><strong>{streak(p)}</strong><span>racha (días)</span></div>
        <div className="stat"><strong>{fmtMin(totalSeconds(p))}</strong><span>en total</span></div>
        <div className="stat"><strong>{days.size}</strong><span>días practicados</span></div>
      </div>

      <div className="card">
        <h3>Últimos 14 días</h3>
        <div className="chart">
          {last14.map((d) => (
            <div key={d.key} className="bar-col" title={`${d.key}: ${fmtMin(d.secs)}`}>
              <div className="bar" style={{ height: `${(d.secs / max) * 100}%` }} />
              <span>{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Tempos por ejercicio</h3>
        {exercises.length === 0 && <p className="small muted">Aún no hay datos. Marca "✓ Limpio" en los ejercicios para registrar tus tempos.</p>}
        <ul className="ex-list">
          {exercises.map(({ l, e, p: ep }) => (
            <li key={e.id}>
              <a href={`#leccion-${l.id}`}>{e.title}</a>
              <span className="small muted">
                mejor {ep!.bestBpm || '–'} / objetivo {e.bpm.target} BPM · {fmtMin(ep!.seconds)}
              </span>
              <div className="meter"><span style={{ width: `${Math.min(100, (ep!.bestBpm / e.bpm.target) * 100)}%` }} /></div>
            </li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h3>Copia de seguridad</h3>
        <p className="small muted">Tu progreso y tu lista de canciones se guardan solo en este móvil. Descárgalos para no perderlos o pasarlos a otro dispositivo.</p>
        <div className="row wrap">
          <button className="btn ghost" onClick={download}>Descargar</button>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}>Importar</button>
          <button className="btn ghost" onClick={async () => { try { await navigator.clipboard.writeText(exportProgress()); setCopied(true); } catch { /* sin portapapeles */ } }}>{copied ? 'Copiado ✓' : 'Copiar'}</button>
          <button className="btn ghost danger" onClick={() => { if (confirmReset) { resetProgress(); setConfirmReset(false); } else setConfirmReset(true); }}>
            {confirmReset ? '¿Seguro? Pulsa otra vez' : 'Borrar progreso'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                importProgress(await f.text());
              } catch {
                /* archivo no válido */
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
