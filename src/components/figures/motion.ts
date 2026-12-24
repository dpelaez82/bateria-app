import { useEffect, useRef, useState } from 'react';

export type Pt = [number, number];

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (deg: number) => (deg * Math.PI) / 180;
/** Punto a `len` de `p` en la dirección `deg` (0 = derecha, positivo = hacia arriba). */
export const polar = (p: Pt, len: number, deg: number): Pt => [p[0] + len * Math.cos(rad(deg)), p[1] - len * Math.sin(rad(deg))];

/** Reloj de 0 a 1 en bucle, con botón de marcha y pausa. Empieza parado. */
export function useLoop(ms: number) {
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const pos = useRef(0);
  useEffect(() => {
    if (!running) return;
    const from = performance.now() - pos.current * ms;
    let id = requestAnimationFrame(function frame(now) {
      pos.current = (Math.max(0, now - from) / ms) % 1;
      setT(pos.current);
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [running, ms]);
  return { t, running, toggle: () => setRunning((r) => !r) };
}

/** Lleva un valor hasta `target` con suavidad (al instante si se pide menos movimiento). */
export function useTween(target: number, ms = 220) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    const from = cur.current;
    if (from === target) return;
    const dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : ms;
    const t0 = performance.now();
    let id = requestAnimationFrame(function frame(now) {
      const k = Math.min(1, Math.max(0, now - t0) / dur);
      cur.current = lerp(from, target, k * (2 - k));
      setV(cur.current);
      if (k < 1) id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [target, ms]);
  return v;
}
