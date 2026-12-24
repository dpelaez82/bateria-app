import { LessonFigure } from '../components/figures';
import type { FigureId } from '../data/lessons';

const SECTIONS: { title: string; figures: FigureId[] }[] = [
  { title: 'Cuerpo', figures: ['postura'] },
  { title: 'Batería', figures: ['kit', 'cruce'] },
  { title: 'Manos', figures: ['agarre', 'angulo', 'golpe'] },
  { title: 'Pies', figures: ['bombo', 'charles'] },
];

export function TechniquePage() {
  return (
    <div className="page">
      <a href="#ruta" className="back">← Ruta</a>
      <h1>Postura y técnica</h1>
      <p className="muted">Repásalo un momento antes de practicar. También encontrarás cada dibujo dentro de su lección.</p>
      <div className="tabs">
        {SECTIONS.map((s) => (
          <button key={s.title} className="tab" onClick={() => document.getElementById(`tec-${s.title}`)?.scrollIntoView({ behavior: 'smooth' })}>{s.title}</button>
        ))}
      </div>
      {SECTIONS.map((s) => (
        <section key={s.title} id={`tec-${s.title}`}>
          <h2>{s.title}</h2>
          {s.figures.map((f) => <LessonFigure key={f} id={f} />)}
        </section>
      ))}
    </div>
  );
}
