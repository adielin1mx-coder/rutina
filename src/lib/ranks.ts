import { exerciseById } from '@/data/catalog';
import { BODYWEIGHT, LIFTS, STANDARD_OF, type Sex } from '@/data/estandares';
import { MUSCLE_OF, type MuscleId } from '@/data/musculos';
import { daysBetween, parseIso } from './date';
import { e1rm, liftedBar, type Session } from './progression';
import { withVariant } from './variants';

/*
 * Rango de cada músculo: tu mejor 1RM estimado de los últimos 90 días contra lo que carga la gente
 * de tu sexo, en múltiplos del peso corporal. El músculo promedia sus dos mejores ejercicios.
 */

export const RANKS = ['hierro', 'bronce', 'plata', 'oro', 'platino', 'diamante'] as const;
export type RankId = (typeof RANKS)[number];
export const RANK_NAME: Record<RankId, string> = { hierro: 'Hierro', bronce: 'Bronce', plata: 'Plata', oro: 'Oro', platino: 'Platino', diamante: 'Diamante' };
export const RANK_LEVEL: Record<RankId, string> = {
  hierro: 'Empezando',
  bronce: 'Principiante',
  plata: 'Novato',
  oro: 'Intermedio',
  platino: 'Avanzado',
  diamante: 'Élite',
};

export const RANK_DAYS = 90;
const KG_PER_LB = 0.45359237;
/** Más allá de 15 reps la fórmula del 1RM exagera: se cuentan como 15. */
const MAX_REPS = 15;

/** Músculos que además reciben rango de un ejercicio que no es "suyo" (la espalda baja no tiene tabla propia). */
const ALSO: Record<string, MuscleId[]> = { 'peso-muerto-rumano': ['espalda-baja'] };

export interface Body {
  sex: Sex;
  kg: number;
}

/** 0–1 hierro, 1–2 bronce … 5 diamante; la parte decimal es el avance hacia el siguiente. */
export function scoreOf(ratio: number, levels: readonly number[]): number {
  const i = levels.findIndex((l) => ratio < l);
  if (i < 0) return levels.length;
  const low = i ? levels[i - 1] : 0;
  return i + Math.max(0, ratio - low) / (levels[i] - low);
}

export const rankOf = (score: number): RankId => RANKS[Math.min(RANKS.length - 1, Math.floor(score + 1e-9))];

export interface ExerciseRank {
  exerciseId: string;
  variant: number;
  name: string;
  score: number;
  rank: RankId;
  /** 1RM estimado en kg (con barra o peso corporal, si aplica). */
  max: number;
  /** 1RM en kg para el siguiente rango; null si ya es el más alto. */
  next: number | null;
  /** Comparado con un levantamiento parecido, no con una tabla propia. */
  estimated: boolean;
  /** El 1RM incluye el peso corporal. */
  bodyweight: boolean;
}

/** Rango de una sesión, o null si ese ejercicio no tiene con qué compararse. */
export function rankSession(s: Session, body: Body): ExerciseRank | null {
  const ref = STANDARD_OF[s.exerciseId]?.[s.variant ?? 0];
  const base = exerciseById(s.exerciseId);
  if (!ref || !base || !s.sets.length || s.fst7) return null;
  const [lift, factor] = Array.isArray(ref) ? ref : [ref, 1];
  const ex = withVariant(base, s.variant ?? 0);
  const toKg = s.unit === 'lb' ? KG_PER_LB : 1;
  const bodyweight = BODYWEIGHT.includes(lift);
  const extra = bodyweight ? body.kg : liftedBar(ex.equip, s.unit) * toKg;
  // Sin peso anotado no hay nada que comparar (salvo con peso corporal).
  const sets = s.sets.filter((x) => x.reps > 0 && (bodyweight || x.w + extra > 0));
  if (!sets.length) return null;
  const max = Math.max(...sets.map((x) => e1rm(x.w * toKg + extra, Math.min(MAX_REPS, x.reps))));
  const levels = LIFTS[lift][body.sex].map((l) => l * factor * body.kg);
  const score = scoreOf(max, levels);
  return {
    exerciseId: s.exerciseId,
    variant: s.variant ?? 0,
    name: ex.name,
    score,
    rank: rankOf(score),
    max,
    next: levels.find((l) => max < l) ?? null,
    estimated: Array.isArray(ref),
    bodyweight,
  };
}

export interface MuscleRank {
  muscle: MuscleId;
  score: number;
  rank: RankId;
  /** Los ejercicios que definen el rango (uno o dos), del mejor al peor. */
  by: ExerciseRank[];
}

export function muscleRanks(sessions: Record<string, Session>, body: Body, today: Date): Partial<Record<MuscleId, MuscleRank>> {
  const best = new Map<string, ExerciseRank>();
  for (const s of Object.values(sessions)) {
    const age = daysBetween(parseIso(s.date), today);
    if (age > RANK_DAYS) continue;
    const r = rankSession(s, body);
    if (r && r.score > (best.get(s.exerciseId)?.score ?? -1)) best.set(s.exerciseId, r);
  }
  const groups = new Map<MuscleId, ExerciseRank[]>();
  for (const r of best.values())
    for (const m of [MUSCLE_OF[r.exerciseId], ...(ALSO[r.exerciseId] ?? [])]) if (m) groups.set(m, [...(groups.get(m) ?? []), r]);
  const out: Partial<Record<MuscleId, MuscleRank>> = {};
  for (const [muscle, list] of groups) {
    const by = list.sort((a, b) => b.score - a.score).slice(0, 2);
    const score = by.reduce((n, r) => n + r.score, 0) / by.length;
    out[muscle] = { muscle, score, rank: rankOf(score), by };
  }
  return out;
}

/** ¿Algún ejercicio de este músculo tiene tabla para compararse? */
export const hasStandard = (muscle: MuscleId) =>
  Object.entries(STANDARD_OF).some(([id, refs]) => (MUSCLE_OF[id] === muscle || ALSO[id]?.includes(muscle)) && refs.some(Boolean));
