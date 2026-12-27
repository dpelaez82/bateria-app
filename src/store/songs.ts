import { useSyncExternalStore } from 'react';
import { findVideoId, isVideoId } from '../music/youtube';

export interface Song {
  id: string; // id del vídeo de YouTube
  title: string; // vacío hasta que YouTube lo indique o lo escriba el usuario
}

// Clave propia: el progreso guardado ('bateria-progress-v1') no se toca
const KEY = 'bateria-songs-v1';

/** Descarta entradas dañadas o repetidas (copias de seguridad editadas, versiones futuras…). */
function clean(list: unknown): Song[] {
  if (!Array.isArray(list)) return [];
  const byId = new Map<string, Song>();
  for (const s of list) {
    if (isVideoId(s?.id) && !byId.has(s.id)) byId.set(s.id, { id: s.id, title: typeof s.title === 'string' ? s.title : '' });
  }
  return [...byId.values()];
}

function load(): Song[] {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return [];
  }
}

let state = load();
const listeners = new Set<() => void>();

function set(next: Song[]) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function useSongs() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export const getSongs = () => state;

/** Guarda la canción si el texto contiene un enlace de YouTube. Devuelve su id, o null si no hay enlace. */
export function addSong(text: string, title = ''): string | null {
  const id = findVideoId(text);
  if (id && !state.some((s) => s.id === id)) set([{ id, title: title.trim() }, ...state]);
  return id;
}

export function renameSong(id: string, title: string) {
  set(state.map((s) => (s.id === id ? { ...s, title: title.trim() } : s)));
}

/** Pone el título que da YouTube solo si la canción aún no tiene nombre. */
export function setDefaultTitle(id: string, title: string) {
  if (state.some((s) => s.id === id && !s.title)) renameSong(id, title);
}

export function removeSong(id: string) {
  set(state.filter((s) => s.id !== id));
}

/** Devuelve a su sitio una canción recién borrada. */
export function restoreSong(song: Song, index: number) {
  if (!state.some((s) => s.id === song.id)) set(state.toSpliced(index, 0, song));
}

/** Añade las canciones de una copia de seguridad sin borrar las que ya hay. */
export function mergeSongs(list: unknown) {
  set(clean([...state, ...clean(list)]));
}

/**
 * Android: "Compartir" desde YouTube abre la app con ?title=&text=&url= (share_target del manifiesto).
 * Se guarda la canción y se limpia la dirección para no repetirlo al recargar.
 */
export function receiveShared() {
  const q = new URLSearchParams(location.search);
  if (!['title', 'text', 'url'].some((k) => q.has(k))) return;
  const title = q.get('title') ?? '';
  const id = addSong([q.get('url'), q.get('text'), title].join(' '), findVideoId(title) ? '' : title);
  history.replaceState(null, '', `${location.pathname}#${id ? `cancion-${id}` : 'canciones-error'}`);
}
