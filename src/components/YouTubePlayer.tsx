import { useEffect, useRef, useState } from 'react';
import { embedUrl, loadYouTube, watchUrl, YT_PLAYING, type YTPlayer } from '../music/youtube';

const RATES = [0.5, 0.75, 0.9, 1];

const errorText = (code: number) => {
  if (code === 101 || code === 150) return 'El dueño de este vídeo no permite verlo fuera de YouTube. Ábrelo en YouTube o busca otra versión.';
  if (code === 100) return 'Este vídeo ya no existe o es privado. Busca otra versión.';
  return 'YouTube no ha podido reproducir este vídeo aquí. Prueba a abrirlo en YouTube.';
};

interface Props {
  id: string;
  onTitle: (title: string) => void;
  /** Segundos realmente reproducidos, al pausar o salir. */
  onPlayed: (seconds: number) => void;
}

/** Montar con key={id}: cada vídeo usa su propio reproductor. */
export function YouTubePlayer({ id, onTitle, onPlayed }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [player, setPlayer] = useState<YTPlayer | null>(null);
  const [rate, setRate] = useState(1);
  const [error, setError] = useState('');
  const callbacks = useRef({ onTitle, onPlayed });
  useEffect(() => {
    callbacks.current = { onTitle, onPlayed };
  });

  useEffect(() => {
    let alive = true;
    let yt: YTPlayer | null = null;
    let since = 0;
    const flush = () => {
      if (since) callbacks.current.onPlayed(Math.round((Date.now() - since) / 1000));
      since = 0;
    };
    const readTitle = (p: YTPlayer) => {
      const title = p.getVideoData?.()?.title;
      if (title) callbacks.current.onTitle(title);
    };

    // El iframe se crea a mano porque la API de YouTube lo elimina al destruir el reproductor
    const frame = document.createElement('iframe');
    frame.src = embedUrl(id);
    frame.title = 'Vídeo de YouTube';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin'; // sin esto YouTube da el error 153
    box.current!.append(frame);

    loadYouTube().then(
      (YT) => {
        if (!alive) return;
        yt = new YT.Player(frame, {
          events: {
            onReady: (e) => {
              if (!alive) return;
              setPlayer(e.target);
              readTitle(e.target);
            },
            onStateChange: (e) => {
              if (!alive) return;
              if (e.data === YT_PLAYING) {
                since ||= Date.now();
                setError('');
                readTitle(e.target);
              } else flush();
            },
            onPlaybackRateChange: (e) => alive && setRate(e.data),
            onError: (e) => alive && setError(errorText(e.data)),
          },
        });
      },
      () => alive && setError('No se puede conectar con YouTube. Comprueba que tienes internet y vuelve a entrar en la canción.'),
    );

    return () => {
      alive = false;
      flush();
      yt?.destroy();
      frame.remove();
    };
  }, [id]);

  return (
    <>
      <div className="video" ref={box} />
      {error && <p className="notice" role="alert">{error}</p>}
      <p className="small muted">Velocidad: empieza lento y sube cuando te salga limpio.</p>
      <div className="seg">
        {RATES.map((r) => (
          <button key={r} className={rate === r ? 'active' : ''} aria-pressed={rate === r} disabled={!player} onClick={() => player?.setPlaybackRate(r)}>
            {r * 100}%
          </button>
        ))}
      </div>
      <a className="btn ghost wide" href={watchUrl(id)} target="_blank" rel="noreferrer">Abrir en YouTube</a>
    </>
  );
}
