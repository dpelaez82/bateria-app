import { LESSONS, LEVELS } from '../data/lessons';
import { useProgress } from '../store/progress';

export function PathPage() {
  const progress = useProgress();
  return (
    <div className="page">
      <h1>Tu ruta</h1>
      <p className="muted">Cinco niveles, de no haber tocado nunca a tocar canciones con un guitarrista. Avanza en orden: cada lección usa lo que aprendiste en la anterior.</p>
      <a className="card" href="#tecnica">
        <strong>🪑 Postura y técnica</strong>
        <br />
        <span className="small muted">Dibujos para colocar bien el cuerpo, las baquetas, los pedales y la batería.</span>
      </a>
      {LEVELS.map((lv) => {
        const lessons = LESSONS.filter((l) => l.level === lv.n);
        const done = lessons.filter((l) => progress.completed.includes(l.id)).length;
        return (
          <section key={lv.n} className={`level ${lv.available ? '' : 'locked'}`}>
            <div className="level-head">
              <span className="level-n">{lv.n}</span>
              <div>
                <h2>{lv.title}</h2>
                <p className="small muted">{lv.summary}</p>
              </div>
              {lv.available && <span className="pill">{done}/{lessons.length}</span>}
            </div>
            {lv.available ? (
              <ol className="lesson-list">
                {lessons.map((l) => (
                  <li key={l.id}>
                    <a href={`#leccion-${l.id}`} className={progress.completed.includes(l.id) ? 'done' : ''}>
                      <span className="check-icon">{progress.completed.includes(l.id) ? '✓' : ''}</span>
                      <span>
                        <strong>{l.title}</strong>
                        <small>{l.goal}</small>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="small muted soon">Próximamente. Mientras tanto, practica en la sección Jam.</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
