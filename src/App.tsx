import { useEffect, useState } from 'react';
import { TechniquePage } from './pages/TechniquePage';
import { HomePage } from './pages/HomePage';
import { JamPage } from './pages/JamPage';
import { LessonPage } from './pages/LessonPage';
import { MetronomePage } from './pages/MetronomePage';
import { PathPage } from './pages/PathPage';
import { ProgressPage } from './pages/ProgressPage';
import { SongPage } from './pages/SongPage';
import { SongsPage } from './pages/SongsPage';

const useHash = () => {
  const [hash, setHash] = useState(() => location.hash.slice(1) || 'inicio');
  useEffect(() => {
    const on = () => {
      setHash(location.hash.slice(1) || 'inicio');
      window.scrollTo(0, 0);
    };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return hash;
};

const TABS = [
  { href: 'inicio', label: 'Inicio', icon: '🏠' },
  { href: 'ruta', label: 'Ruta', icon: '🧭' },
  { href: 'metronomo', label: 'Metrónomo', icon: '⏱️' },
  { href: 'jam', label: 'Jam', icon: '🎸' },
  { href: 'canciones', label: 'Canciones', icon: '🎵' },
  { href: 'progreso', label: 'Progreso', icon: '📈' },
];

export default function App() {
  const route = useHash();
  let page;
  if (route.startsWith('leccion-')) page = <LessonPage key={route} id={route.slice('leccion-'.length)} />;
  else if (route === 'ruta') page = <PathPage />;
  else if (route === 'tecnica') page = <TechniquePage />;
  else if (route === 'metronomo') page = <MetronomePage />;
  else if (route === 'jam') page = <JamPage />;
  else if (route.startsWith('cancion-')) page = <SongPage key={route} id={route.slice('cancion-'.length)} />;
  else if (route === 'canciones' || route === 'canciones-error') page = <SongsPage key={route} shareFailed={route === 'canciones-error'} />;
  else if (route === 'progreso') page = <ProgressPage />;
  else page = <HomePage />;
  const active = route.startsWith('leccion-') ? 'ruta' : route.startsWith('cancion') ? 'canciones' : route;

  return (
    <>
      <main>{page}</main>
      <nav className="tabbar">
        {TABS.map((t) => (
          <a key={t.href} href={`#${t.href}`} className={active === t.href || (route === 'tecnica' && t.href === 'ruta') ? 'active' : ''}>
            <span aria-hidden>{t.icon}</span>
            {t.label}
          </a>
        ))}
      </nav>
    </>
  );
}
