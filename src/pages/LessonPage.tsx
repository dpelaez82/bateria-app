import { Fragment, useState } from 'react';
import { LessonFigure } from '../components/figures';
import { LESSONS, lessonById } from '../data/lessons';
import { setCompleted, useProgress } from '../store/progress';
import { ExercisePlayer } from './ExercisePlayer';

export function LessonPage({ id }: { id: string }) {
  const lesson = lessonById(id);
  const progress = useProgress();
  const [active, setActive] = useState(0);
  if (!lesson) return <p>Lección no encontrada.</p>;
  const idx = LESSONS.indexOf(lesson);
  const next = LESSONS[idx + 1];
  const prev = LESSONS[idx - 1];
  const done = progress.completed.includes(lesson.id);
  const ex = lesson.exercises[active];

  return (
    <div className="page lesson">
      <a href="#ruta" className="back">← Ruta</a>
      <p className="eyebrow">Nivel {lesson.level} · Lección {lesson.id.split('-')[1]} · {lesson.minutes} min</p>
      <h1>{lesson.title}</h1>
      <p className="goal">🎯 {lesson.goal}</p>

      <details className="card theory" open={!done}>
        <summary>Teoría y técnica</summary>
        {lesson.body.map((p, i) => (
          <Fragment key={i}>
            <p>{p}</p>
            {lesson.figures?.[i]?.map((f) => <LessonFigure key={f} id={f} />)}
          </Fragment>
        ))}
        <h4>Consejos</h4>
        <ul>{lesson.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
      </details>

      <h2>Ejercicios</h2>
      <div className="tabs">
        {lesson.exercises.map((e, i) => {
          const best = progress.exercises[e.id]?.bestBpm ?? 0;
          return (
            <button key={e.id} className={`tab ${i === active ? 'active' : ''}`} onClick={() => setActive(i)}>
              {i + 1}. {e.title} {best >= e.bpm.target ? '✓' : ''}
            </button>
          );
        })}
      </div>
      <ExercisePlayer key={ex.id} ex={ex} lessonTitle={lesson.title} />

      <div className="card done-box">
        <label className="check">
          <input type="checkbox" checked={done} onChange={(e) => setCompleted(lesson.id, e.target.checked)} />
          Lección completada
        </label>
        <p className="small muted">Márcala cuando toques todos los ejercicios cerca del tempo objetivo sin tensión.</p>
      </div>

      <div className="row between">
        {prev ? <a className="btn ghost" href={`#leccion-${prev.id}`}>← {prev.title}</a> : <span />}
        {next && <a className="btn" href={`#leccion-${next.id}`}>{next.title} →</a>}
      </div>
    </div>
  );
}
