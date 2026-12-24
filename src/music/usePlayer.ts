import { useCallback, useEffect, useRef, useState } from 'react';
import { engine, type PlayConfig, type Tick } from './engine';

/** Conecta un componente al motor de audio (solo uno suena a la vez). */
export function usePlayer(onStopped?: (seconds: number, bpm: number) => void) {
  const [playing, setPlaying] = useState(false);
  const [tick, setTick] = useState<Tick | null>(null);
  const [bpm, setBpmState] = useState(0);
  const bpmRef = useRef(0);
  const stopCb = useRef(onStopped);
  stopCb.current = onStopped;

  const start = useCallback(async (cfg: PlayConfig) => {
    bpmRef.current = cfg.bpm;
    setBpmState(cfg.bpm);
    await engine.start(cfg, {
      onTick: setTick,
      onBpm: (b) => {
        bpmRef.current = b;
        setBpmState(b);
      },
      onStop: (secs) => {
        setPlaying(false);
        setTick(null);
        stopCb.current?.(secs, bpmRef.current);
      },
    });
    setPlaying(true);
  }, []);

  const stop = useCallback(() => engine.stop(), []);

  const update = useCallback((p: Partial<PlayConfig>) => {
    if (p.bpm) {
      bpmRef.current = p.bpm;
      setBpmState(p.bpm);
    }
    engine.update(p);
  }, []);

  // parar al salir de la pantalla
  useEffect(() => () => engine.stop(), []);

  return { playing, tick, bpm, start, stop, update };
}
