import { useSyncExternalStore } from 'react';
import type { Day, DayId, Equip, Exercise } from '@/data/rutina';
import type { ProgramId } from '@/data/programas';
import type { Rec } from '@/data/recomendaciones';
import { exerciseById } from '@/data/catalog';
import { bestE1rm, convertWeight, fmtWeight, liftedBar, type Session, type Unit } from './progression';
import { withVariant } from './variants';
import type { PlannedSet } from './setPlan';
import type { Skips } from './backup';
import { loadJson, saveJson } from './storage';

/*
 * Entrenamiento guiado: la sesión se hace en orden y no se avanza sin registrar
 * peso, reps y RIR de cada serie. Lo pendiente se guarda en el navegador para poder pausar.
 */

export type Row = { w: string; reps: string; rir: string; done?: boolean };

/* ---------- Reglas (puras) ---------- */

export const rowReady = (r: Row) => r.w !== '' && Number(r.w) >= 0 && Number(r.reps) > 0 && r.rir !== '' && Number(r.rir) >= 0;

/** Todas las series objetivo hechas (✓) y completas. */
export const rowsComplete = (rows: Row[], target: number) => rows.length >= target && rows.slice(0, target).every((r) => r.done && rowReady(r));

/** En ejercicios al fallo (rir null), las series planeadas al fallo traen RIR 0 si están vacías. */
export function prefillRir(ex: Exercise, rows: Row[], plan: PlannedSet[]): Row[] {
  if (ex.rir !== null) return rows;
  return rows.map((r, i) => (plan[i]?.rir[1] === 0 && r.rir === '' ? { ...r, rir: '0' } : r));
}

/** Las filas con el peso en la otra unidad, redondeado al equipo. Las vacías quedan vacías. */
export const convertRows = (rows: Row[], from: Unit, to: Unit, equip: Equip): Row[] =>
  from === to ? rows : rows.map((r) => (r.w === '' ? r : { ...r, w: fmtWeight(convertWeight(Number(r.w) || 0, from, to, equip)) }));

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
    const base = exerciseById(s.exerciseId);
    const bar = base ? liftedBar(withVariant(base, s.variant ?? 0).equip, s.unit) : 0;
    sets += s.sets.length;
    // Volumen de lo levantado: con barra se suma la barra a los discos anotados.
    volume[s.unit] = (volume[s.unit] ?? 0) + s.sets.reduce((n, x) => n + (x.w + bar) * x.reps, 0);
    if (s.fst7) continue;
    const before = all.filter((o) => o.exerciseId === s.exerciseId && (o.variant ?? 0) === (s.variant ?? 0) && o.unit === s.unit && !o.fst7 && o.date < date);
    const best = before.length ? Math.max(...before.map((o) => bestE1rm(o, bar))) : null;
    const mine = bestE1rm(s, bar);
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
  /** Unidad en la que se anotaron las filas. */
  unit?: Unit;
  rows: Row[];
}
export interface Workout {
  date: string;
  dayId: DayId;
  /** Programa con el que se inició: cambiar de prioridad no altera una sesión a medias. */
  program?: ProgramId;
  startedAt: number;
  index: number;
  phase: Phase;
  /** Ejercicio → motivo. */
  skipped: Record<string, string>;
  drafts: Record<string, Draft>;
  /** La pantalla del entrenamiento está abierta (false = en pausa, viendo la app). */
  open: boolean;
  /** Cronómetro: tiempo total en pausa y desde cuándo está pausado. */
  pausedMs?: number;
  pausedAt?: number | null;
  /** Inicio del ejercicio actual (para "tiempo en este ejercicio"). */
  stepStartedAt?: number;
  /** Fin del descanso en curso (ms) y su duración. */
  restUntil?: number | null;
  restTotal?: number;
  /** Última acción: decide cuándo caduca. */
  lastActiveAt?: number;
  /** El resumen ya se celebró. */
  celebrated?: boolean;
}

/* ---------- Cronómetros (puros) ---------- */

const pausedNow = (w: Workout, now: number) => (w.pausedAt ? now - w.pausedAt : 0);

/** Tiempo entrenando, sin contar las pausas. */
export const elapsedMs = (w: Workout, now: number) => Math.max(0, now - w.startedAt - (w.pausedMs ?? 0) - pausedNow(w, now));

/** Tiempo en el ejercicio actual, sin contar las pausas. */
export const stepMs = (w: Workout, now: number) => Math.max(0, now - (w.stepStartedAt ?? w.startedAt) - pausedNow(w, now));

/** Segundos de descanso que faltan (0 si no hay). */
export const restLeft = (w: Workout, now: number) => (w.restUntil ? Math.max(0, Math.ceil((w.restUntil - now) / 1000)) : 0);

export const clock = (ms: number) => {
  const t = Math.floor(ms / 1000);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};

const KEY = 'rutina.workout.v1';
const SKIPS = 'rutina.skips.v1';

let workout: Workout | null = loadJson<Workout | null>(KEY, null);
const listeners = new Set<() => void>();

function commit(next: Workout | null) {
  workout = next && { ...next, lastActiveAt: Date.now() };
  saveJson(KEY, workout);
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

/** Un entrenamiento que cruza la medianoche sigue vivo mientras lo uses; se cierra tras este tiempo sin tocarlo. */
export const IDLE_LIMIT_MS = 6 * 60 * 60 * 1000;

export function isAlive(w: Workout, date: string, now: number) {
  if (w.date === date) return true;
  if (w.phase === 'summary' && !w.open) return false;
  return now - (w.lastActiveAt ?? w.startedAt) < IDLE_LIMIT_MS;
}

/** El entrenamiento en curso, o null si ya caducó. */
export function currentWorkout(date: string) {
  if (workout && !isAlive(workout, date, Date.now())) commit(null);
  return workout;
}

/** Los entrenamientos guardados antes de los programas eran de la rutina original. */
export const programOfWorkout = (w: Workout): ProgramId => w.program ?? 'og';

export function startWorkout(date: string, dayId: DayId, index: number, program: ProgramId) {
  const now = Date.now();
  commit({ date, dayId, program, startedAt: now, index, phase: 'main', skipped: {}, drafts: {}, open: true, pausedMs: 0, pausedAt: null, stepStartedAt: now, restUntil: null });
}

/** Pausar: el cronómetro se detiene hasta continuar. */
export function pauseWorkout() {
  if (!workout || workout.pausedAt) return workout && commit({ ...workout, open: false });
  commit({ ...workout, open: false, pausedAt: Date.now() });
}

/** Continuar: suma la pausa y corre el inicio del ejercicio y el descanso lo mismo. */
export function resumeWorkout() {
  if (!workout) return;
  const now = Date.now();
  const gap = workout.pausedAt ? now - workout.pausedAt : 0;
  commit({
    ...workout,
    open: true,
    pausedAt: null,
    pausedMs: (workout.pausedMs ?? 0) + gap,
    stepStartedAt: (workout.stepStartedAt ?? workout.startedAt) + gap,
    restUntil: workout.restUntil ? workout.restUntil + gap : null,
  });
}

/** Pasa a otro paso: el tiempo del ejercicio vuelve a cero y se cancela el descanso. */
export const goToStep = (patch: Partial<Workout>) => workout && commit({ ...workout, ...patch, stepStartedAt: Date.now(), restUntil: null });

/** Descanso: empieza, suma segundos o se salta. */
export const startRest = (seconds: number) => workout && commit({ ...workout, restUntil: Date.now() + seconds * 1000, restTotal: seconds });
export const addRest = (seconds: number) =>
  workout?.restUntil && commit({ ...workout, restUntil: workout.restUntil + seconds * 1000, restTotal: (workout.restTotal ?? 0) + seconds });
export const skipRest = () => workout && commit({ ...workout, restUntil: null });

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
  const all = skipLog();
  saveJson(SKIPS, { ...all, [workout.date]: { ...all[workout.date], [id]: reason } });
}

/** Ejercicios saltados por fecha, con el motivo. */
export const skipLog = () => loadJson<Skips>(SKIPS, {});
export function importSkips(skips: Skips) {
  const all = skipLog();
  saveJson(SKIPS, { ...all, ...Object.fromEntries(Object.entries(skips).map(([d, s]) => [d, { ...s, ...all[d] }])) });
}
