const ID = /^[\w-]{11}$/;
const HOSTS = ['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'];

/** Busca el primer enlace a un vídeo de YouTube dentro de un texto y devuelve su id. */
export function findVideoId(text: string): string | null {
  for (const word of text.match(/(?:https?:\/\/)?(?:[\w-]+\.)*(?:youtube|youtu|youtube-nocookie)\.(?:com|be)\/[^\s<>"]+/gi) ?? []) {
    let url: URL;
    try {
      url = new URL(/^https?:/i.test(word) ? word : `https://${word}`);
    } catch {
      continue;
    }
    const host = url.hostname.replace(/^www\./, '');
    const path = url.pathname.split('/').filter(Boolean);
    let id: string | null | undefined;
    if (host === 'youtu.be') id = path[0];
    else if (HOSTS.includes(host)) id = ['shorts', 'embed', 'live', 'v'].includes(path[0]) ? path[1] : url.searchParams.get('v');
    if (id && ID.test(id)) return id;
  }
  return null;
}

export const isVideoId = (id: unknown): id is string => typeof id === 'string' && ID.test(id);
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const thumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
export const embedUrl = (id: string) =>
  `https://www.youtube.com/embed/${id}?${new URLSearchParams({ enablejsapi: '1', playsinline: '1', rel: '0', origin: location.origin })}`;

export interface YTPlayer {
  setPlaybackRate(rate: number): void;
  destroy(): void;
  /** No documentado por YouTube: puede faltar. */
  getVideoData?(): { title?: string } | undefined;
}

interface YTApi {
  Player: new (
    el: HTMLIFrameElement,
    opts: {
      events: {
        onReady: (e: { target: YTPlayer }) => void;
        onStateChange: (e: { target: YTPlayer; data: number }) => void;
        onPlaybackRateChange: (e: { data: number }) => void;
        onError: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const YT_PLAYING = 1;

let api: Promise<YTApi> | null = null;

/** Carga el reproductor de YouTube una sola vez; si falla (sin conexión) permite reintentar. */
export function loadYouTube(): Promise<YTApi> {
  api ??= new Promise<YTApi>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => {
      s.remove();
      api = null;
      reject(new Error('No se pudo cargar YouTube'));
    };
    document.head.append(s);
  });
  return api;
}
