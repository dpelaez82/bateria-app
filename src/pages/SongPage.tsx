import { useState } from 'react';
import { YouTubePlayer } from '../components/YouTubePlayer';
import { logPractice } from '../store/progress';
import { getSongs, removeSong, renameSong, setDefaultTitle, useSongs } from '../store/songs';

export function SongPage({ id }: { id: string }) {
  const song = useSongs().find((s) => s.id === id);
  const [draft, setDraft] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  if (!song)
    return (
      <div className="page">
        <a className="back" href="#canciones">← Canciones</a>
        <p>Esta canción ya no está en tu lista.</p>
      </div>
    );

  return (
    <div className="page">
      <a className="back" href="#canciones">← Canciones</a>
      <h1 className="song-title">{song.title || 'Canción sin nombre'}</h1>
      <YouTubePlayer
        id={id}
        onTitle={(t) => setDefaultTitle(id, t)}
        onPlayed={(secs) => logPractice(`Canción: ${getSongs().find((s) => s.id === id)?.title || 'YouTube'}`, secs)}
      />
      {draft === null ? (
        <div className="row wrap">
          <button className="btn ghost small" onClick={() => setDraft(song.title)}>Cambiar nombre</button>
          <button
            className="btn ghost small danger"
            onClick={() => {
              if (!confirm) return setConfirm(true);
              removeSong(id);
              location.hash = 'canciones';
            }}
          >
            {confirm ? '¿Seguro? Pulsa otra vez' : 'Quitar de la lista'}
          </button>
        </div>
      ) : (
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) renameSong(id, draft); setDraft(null); }}>
          <input className="text" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Nombre de la canción" autoFocus />
          <button className="btn">Guardar</button>
        </form>
      )}
    </div>
  );
}
