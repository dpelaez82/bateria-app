import { LESSONS } from '../data/lessons';
import { fmtMin, minutesByDay, streak, today, useProgress } from '../store/progress';

export function HomePage() {
  const p = useProgress();
  const next = LESSONS.find((l) => !p.completed.includes(l.id)) ?? LESSONS[LESSONS.length - 1];
  const todaySecs = minutesByDay(p).get(today()) ?? 0;
  const s = streak(p);
  const started = p.sessions.length > 0;

  return (
    <div className="page home">
      <header className="hero">
        <div className="logo" aria-hidden>🥁</div>
        <h1>Batería desde cero</h1>
        <p>Aprende con método, practica con banda y llega a tocar con un guitarrista.</p>
      </header>

      <div className="stats">
        <div className="stat"><strong>{s}</strong><span>{s === 1 ? 'día seguido' : 'días seguidos'}</span></div>
        <div className="stat"><strong>{fmtMin(todaySecs)}</strong><span>hoy</span></div>
        <div className="stat"><strong>{p.completed.length}/{LESSONS.length}</strong><span>lecciones</span></div>
      </div>

      <a className="card next" href={`#leccion-${next.id}`}>
        <span className="eyebrow">{started ? 'Continúa por aquí' : 'Empieza por aquí'}</span>
        <strong>{next.title}</strong>
        <span className="small muted">Nivel {next.level} · {next.goal}</span>
        <span className="btn">Ir a la lección →</span>
      </a>

      <a className="card" href="#tecnica">
        <strong>🪑 Postura y técnica</strong>
        <br />
        <span className="small muted">Dibujos para colocar bien el cuerpo, las baquetas, los pedales y la batería.</span>
      </a>

      <div className="card">
        <h3>Tu sesión de práctica (20–30 min)</h3>
        <ol className="plan">
          <li><b>Calentamiento (5 min):</b> golpes simples y dobles en el metrónomo, empezando lento.</li>
          <li><b>Técnica nueva (10 min):</b> los ejercicios de tu lección actual.</li>
          <li><b>Con banda (10 min):</b> el groove de la lección o una Jam con el estilo que te apetezca.</li>
          <li><b>Repaso (2 min):</b> algo de una lección anterior, para no olvidarlo.</li>
        </ol>
        <p className="small muted">Regla de oro: sube 5 BPM solo cuando lo toques limpio 3 veces seguidas. Lento y bien es más rápido que rápido y mal.</p>
      </div>

      <div className="card">
        <h3>Conecta tu batería electrónica</h3>
        <p className="small">Une la salida de auriculares del móvil con la entrada AUX / MIX IN del módulo y ponte los auriculares en el módulo. Así oirás tu batería y la banda juntas. Si tu módulo no tiene entrada, usa un altavoz bluetooth para el móvil.</p>
        <p className="small muted">En iPhone, quita el modo silencio para oír la app.</p>
      </div>
    </div>
  );
}
