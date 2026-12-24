import { useRef, useState } from 'react';
import { engine, type Bus } from '../music/engine';

export function BpmControl({ bpm, onChange, min = 30, max = 220 }: { bpm: number; onChange: (b: number) => void; min?: number; max?: number }) {
  const clamp = (b: number) => Math.max(min, Math.min(max, Math.round(b)));
  return (
    <div className="bpm">
      <button className="round" onClick={() => onChange(clamp(bpm - 5))} aria-label="Bajar 5 BPM">−5</button>
      <button className="round small" onClick={() => onChange(clamp(bpm - 1))} aria-label="Bajar 1 BPM">−1</button>
      <div className="bpm-value">
        <strong>{bpm}</strong>
        <span>BPM</span>
      </div>
      <button className="round small" onClick={() => onChange(clamp(bpm + 1))} aria-label="Subir 1 BPM">+1</button>
      <button className="round" onClick={() => onChange(clamp(bpm + 5))} aria-label="Subir 5 BPM">+5</button>
    </div>
  );
}

export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on}>
      <span className="dot" />
      {label}
    </button>
  );
}

export function Mixer({ buses }: { buses: { bus: Bus; label: string }[] }) {
  const [vals, setVals] = useState(() => Object.fromEntries(buses.map((b) => [b.bus, engine.getVolume(b.bus)])));
  return (
    <div className="mixer">
      {buses.map(({ bus, label }) => (
        <label key={bus}>
          <span>{label}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={vals[bus]}
            onChange={(e) => {
              const v = Number(e.target.value);
              engine.setVolume(bus, v);
              setVals((s) => ({ ...s, [bus]: v }));
            }}
          />
        </label>
      ))}
    </div>
  );
}

export function TapTempo({ onTempo }: { onTempo: (b: number) => void }) {
  const taps = useRef<number[]>([]);
  return (
    <button
      className="btn ghost"
      onClick={() => {
        const now = performance.now();
        taps.current = [...taps.current.filter((t) => now - t < 3000), now].slice(-6);
        if (taps.current.length >= 3) {
          const d = taps.current.slice(1).map((t, i) => t - taps.current[i]);
          onTempo(Math.round(60000 / (d.reduce((a, b) => a + b, 0) / d.length)));
        }
      }}
    >
      Marcar tempo (tap)
    </button>
  );
}

export function BeatLights({ step, steps, countIn }: { step: number; steps: number; countIn?: boolean }) {
  const beat = step < 0 ? -1 : Math.floor(step / (steps / 4));
  return (
    <div className={`lights ${countIn ? 'countin' : ''}`}>
      {[0, 1, 2, 3].map((b) => (
        <span key={b} className={b === beat ? 'on' : ''}>{b + 1}</span>
      ))}
    </div>
  );
}
