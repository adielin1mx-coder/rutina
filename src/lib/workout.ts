import { useSyncExternalStore } from 'react';
import type { Day, DayId, Exercise } from '@/data/rutina';
import type { Rec } from '@/data/recomendaciones';
import { bestE1rm, type Session, type Unit } from './progression';

/*
 * Entrenamiento guiado: la sesión se hace en orden y no se avanza sin registrar
 * peso, reps y RIR de cada serie. Lo pendiente se guarda en el navegador para poder pausar.
 */

export type Row = { w: string; reps: string; rir: string; done?: boolean };

/* ---------- Reglas (puras) ---------- */

export const rowReady = (r: Row) => r.w !== '' && Number(r.w) >= 0 && Number(r.reps) > 0 && r.rir !== '' && Number(r.rir) >= 0;

/** Todas las series objetivo hechas (✓) y completas. */
export const rowsComplete = (rows: Row[], target: number) => rows.length >= target && rows.slice(0, target).every((r) => r.done && rowReady(r));

/** En ejercicios al fallo (rir null), la última serie trae RIR 0 si está vacía. */
export function prefillRir(ex: Exercise, rows: Row[]): Row[] {
  if (ex.rir !== null || !rows.length) return rows;
  return rows.map((r, i) => (i === rows.length - 1 && r.rir === '' ? { ...r, rir: '0' } : r));
}

export interface Step {
  ex: Exercise;
  optional: boolean;
  why?: string;
}

/** Pasos del entrenamiento: la rutina del día en orden y después las recomendadas (opcionales). */
export const workoutPlan = (day: Day, recs: Rec[]): Step[] => [
  ...day.exercises.map((ex) => ({ ex, optional: false })),
  ...recs.filter((r) => !day.exercises.some((e) => e.id === r.ex.id)).map((r) => ({ ex: r.ex, optional: true, why: r.why })),
];

export interface Summary {
  minutes: number;
  done: number;
  total: number;
  skipped: number;
  sets: number;
  volume: Partial<Record<Unit, number>>;
  records: { exerciseId: string; variant: number; e1rm: number; unit: Unit }[];
}

/** Resumen del entrenamiento de `date`: series, volumen por unidad y récords de e1RM (contra la misma variante). */
export function summaryOf(sessions: Record<string, Session>, plan: Step[], date: string, startedAt: number, now: number, skipped: Record<string, string>): Summary {
  const all = Object.values(sessions);
  const today = all.filter((s) => s.date === date && plan.some((p) => p.ex.id === s.exerciseId));
  const volume: Partial<Record<Unit, number>> = {};
  let sets = 0;
  const records: Summary['records'] = [];
  for (const s of today) {
    sets += s.sets.length;
    volume[s.unit] = (volume[s.unit] ?? 0) + s.sets.reduce((n, x) => n + x.w * x.reps, 0);
    if (s.fst7) continue;
    const before = all.filter((o) => o.exerciseId === s.exerciseId && (o.variant ?? 0) === (s.variant ?? 0) && o.unit === s.unit && !o.fst7 && o.date < date);
    const best = before.length ? Math.max(...before.map(bestE1rm)) : null;
    const mine = bestE1rm(s);
    if (best !== null && mine > best + 1e-9) records.push({ exerciseId: s.exerciseId, variant: s.variant ?? 0, e1rm: Math.round(mine * 10) / 10, unit: s.unit });
  }
  const main = plan.filter((p) => !p.optional);
  return {
    minutes: Math.max(1, Math.round((now - startedAt) / 60000)),
    done: main.filter((p) => today.some((s) => s.exerciseId === p.ex.id)).length,
    total: main.length,
    skipped: Object.keys(skipped).length,
    sets,
    volume,
    records,
  };
}

/* ---------- Estado guardado ---------- */

export type Phase = 'main' | 'recs' | 'summary';
export interface Draft {
  variant: number;
  rows: Row[];
}
export interface Workout {
  date: string;
  dayId: DayId;
  startedAt: number;
  index: number;
  phase: Phase;
  /** Ejercicio → motivo. */
  skipped: Record<string, string>;
  drafts: Record<string, Draft>;
  /** La pantalla del entrenamiento está abierta (false = en pausa, viendo la app). */
  open: boolean;
}

const KEY = 'rutina.workout.v1';
const SKIPS = 'rutina.skips.v1';

function load(): Workout | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Workout) : null;
  } catch {
    return null;
  }
}

let workout: Workout | null = load();
const listeners = new Set<() => void>();

function commit(next: Workout | null) {
  workout = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    /* sin almacenamiento: queda en memoria */
  }
  listeners.forEach((l) => l());
}

export function useWorkout(): Workout | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => workout,
  );
}

/** El entrenamiento guardado solo vale el mismo día. */
export function currentWorkout(date: string) {
  if (workout && workout.date !== date) commit(null);
  return workout;
}

export function startWorkout(date: string, dayId: DayId, index: number) {
  commit({ date, dayId, startedAt: Date.now(), index, phase: 'main', skipped: {}, drafts: {}, open: true });
}

/** Texto del entrenamiento pausado: día y cuántos ejercicios de la rutina ya están registrados hoy. */
export function pausedSummary(w: Workout, day: Day, sessions: Record<string, { exerciseId: string; date: string }>) {
  const logged = new Set(Object.values(sessions).filter((s) => s.date === w.date).map((s) => s.exerciseId));
  const done = day.exercises.filter((e) => logged.has(e.id)).length;
  return { title: day.title + (day.heavy ? ' fuerza' : ''), done, total: day.exercises.length, text: `${day.title}${day.heavy ? ' fuerza' : ''} pausado: ${done} de ${day.exercises.length}` };
}

export const patchWorkout = (patch: Partial<Workout>) => workout && commit({ ...workout, ...patch });
export const saveDraft = (id: string, draft: Draft) => workout && commit({ ...workout, drafts: { ...workout.drafts, [id]: draft } });
export const endWorkout = () => commit(null);

export function skipExercise(id: string, reason: string) {
  if (!workout) return;
  commit({ ...workout, skipped: { ...workout.skipped, [id]: reason } });
  try {
    const all = JSON.parse(localStorage.getItem(SKIPS) ?? '{}') as Record<string, Record<string, string>>;
    all[workout.date] = { ...(all[workout.date] ?? {}), [id]: reason };
    localStorage.setItem(SKIPS, JSON.stringify(all));
  } catch {
    /* sin almacenamiento */
  }
}
