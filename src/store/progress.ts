import { useSyncExternalStore } from 'react';
import { getSongs, mergeSongs } from './songs';

export interface ExerciseProgress {
  bestBpm: number;
  lastBpm: number;
  seconds: number;
}

export interface Session {
  date: string; // YYYY-MM-DD local
  seconds: number;
  what: string;
}

export interface Progress {
  exercises: Record<string, ExerciseProgress>;
  sessions: Session[];
  completed: string[];
}

const KEY = 'bateria-progress-v1';
const empty: Progress = { exercises: {}, sessions: [], completed: [] };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

let state: Progress = load();
const listeners = new Set<() => void>();

function set(next: Progress) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function useProgress() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export function logPractice(what: string, seconds: number, exerciseId?: string, bpm?: number) {
  if (seconds < 3) return;
  const sessions = [...state.sessions, { date: today(), seconds, what }];
  const exercises = { ...state.exercises };
  if (exerciseId) {
    const e = exercises[exerciseId] ?? { bestBpm: 0, lastBpm: 0, seconds: 0 };
    exercises[exerciseId] = { ...e, seconds: e.seconds + seconds, lastBpm: bpm ?? e.lastBpm };
  }
  set({ ...state, sessions, exercises });
}

/** Registra un tempo tocado "limpio" (3 veces seguidas sin fallos). */
export function recordClean(exerciseId: string, bpm: number) {
  const e = state.exercises[exerciseId] ?? { bestBpm: 0, lastBpm: 0, seconds: 0 };
  set({
    ...state,
    exercises: { ...state.exercises, [exerciseId]: { ...e, bestBpm: Math.max(e.bestBpm, bpm), lastBpm: bpm } },
  });
}

export function setCompleted(lessonId: string, done: boolean) {
  const completed = state.completed.filter((id) => id !== lessonId);
  if (done) completed.push(lessonId);
  set({ ...state, completed });
}

export function resetProgress() {
  set(empty);
}

export function exportProgress() {
  return JSON.stringify({ ...state, songs: getSongs() }, null, 2);
}

export function importProgress(json: string) {
  const { songs, ...p } = JSON.parse(json) as Progress & { songs?: unknown };
  if (!Array.isArray(p.sessions)) throw new Error('Archivo no válido');
  set({ ...empty, ...p });
  mergeSongs(songs); // las copias antiguas no traen canciones
}

export function minutesByDay(p: Progress) {
  const m = new Map<string, number>();
  for (const s of p.sessions) m.set(s.date, (m.get(s.date) ?? 0) + s.seconds);
  return m;
}

export function streak(p: Progress) {
  const days = minutesByDay(p);
  const d = new Date();
  if (!days.has(today(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(today(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function totalSeconds(p: Progress) {
  return p.sessions.reduce((a, s) => a + s.seconds, 0);
}

export const fmtMin = (secs: number) => {
  const m = Math.round(secs / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};
