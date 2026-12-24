import { useState } from 'react';
import { thumbUrl } from '../music/youtube';
import { addSong, useSongs } from '../store/songs';

const NO_LINK = 'No encuentro un enlace a un vídeo de YouTube. En YouTube pulsa Compartir → Copiar enlace y vuelve aquí.';
const SEARCH = `https://www.youtube.com/results?search_query=${encodeURIComponent('drumless backing track')}`;

export function SongsPage({ shareFailed = false }: { shareFailed?: boolean }) {
  const songs = useSongs();
  const [text, setText] = useState('');
  const [msg, setMsg] = useState(shareFailed ? NO_LINK : '');

  const add = (value: string) => {
    const id = addSong(value);
    if (id) location.hash = `cancion-${id}`;
    else setMsg(NO_LINK);
  };

  const paste = async () => {
    let clip: string;
    try {
      clip = await navigator.clipboard.readText();
    } catch {
      setMsg('El móvil no me deja leer lo copiado. Mantén pulsado el recuadro de abajo y elige Pegar.');
      return;
    }
    add(clip);
  };

  return (
    <div className="page">
      <h1>Canciones</h1>
      <p className="muted">Guarda aquí versiones sin batería ("drumless") de YouTube y toca encima.</p>

      <div className="card">
        <h3>Añadir una canción</h3>
        <p className="small muted">
          En YouTube pulsa <b>Compartir → Copiar enlace</b> y vuelve aquí.
        </p>
        <button className="btn wide" onClick={paste}>📋 Pegar enlace copiado</button>
        <form className="row" onSubmit={(e) => { e.preventDefault(); add(text); }}>
          <input className="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="o pega el enlace aquí" aria-label="Enlace de YouTube" autoComplete="off" />
          <button className="btn ghost" disabled={!text.trim()}>Añadir</button>
        </form>
        {msg && <p className="notice" role="alert">{msg}</p>}
        <a className="small" href={SEARCH} target="_blank" rel="noreferrer">Buscar versiones drumless en YouTube ↗</a>
      </div>

      <h2>Tu lista</h2>
      {songs.length === 0 && <p className="muted small">Todavía no has guardado ninguna canción.</p>}
      <ul className="song-list">
        {songs.map((s) => (
          <li key={s.id}>
            <a href={`#cancion-${s.id}`}>
              <img src={thumbUrl(s.id)} alt="" loading="lazy" />
              <span>{s.title || 'Canción sin nombre'}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="small muted">La lista se guarda en este móvil. Para reproducir las canciones hace falta internet.</p>
    </div>
  );
}
