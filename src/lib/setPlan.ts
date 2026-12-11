import { TECHNIQUES, type Exercise } from '@/data/rutina';
import { FST7_SETS } from './progression';

/*
 * Qué toca en cada serie: RIR esperado y técnica de intensidad.
 * Sale del texto `effort` de la rutina, que es la única fuente: así no puede decir una cosa
 * el texto del ejercicio y otra la serie.
 */

export type Tech = 'dropset' | 'parciales' | 'myoreps';

export interface PlannedSet {
  /** RIR esperado [mínimo, máximo]; iguales si es un solo valor. */
  rir: [number, number];
  /** Técnica al terminar la serie (solo en la última). */
  tech?: Tech;
}

/** Semana en la que se hace: en arranque y descarga no hay técnicas. */
export interface PlanMode {
  fst7?: boolean;
  rampUp?: boolean;
  deload?: boolean;
}

const TECH_NAME: Record<Tech, string> = { dropset: 'Drop set', parciales: 'Parciales', myoreps: 'Myo-reps' };
export const techLabel = (t: Tech) => TECH_NAME[t];
/** Instrucción de la técnica, la misma que sale en la Guía. */
export const techText = (t: Tech) => TECHNIQUES.find((x) => x.name === TECH_NAME[t])!.text;

/** Técnica que pide el ejercicio en su última serie. */
export function techOf(ex: Pick<Exercise, 'effort'>): Tech | undefined {
  const e = ex.effort.toLowerCase();
  if (e.includes('drop set')) return 'dropset';
  if (e.includes('parciales')) return 'parciales';
  if (e.includes('myo-reps')) return 'myoreps';
}

/** Series que se hacen esta semana: 7 en FST-7, la mitad en descarga. */
export const targetSets = (ex: Pick<Exercise, 'sets'>, mode: PlanMode) => (mode.fst7 ? FST7_SETS : mode.deload ? Math.ceil(ex.sets / 2) : ex.sets);

/** RIR esperado de la serie `i` de `n` en una semana normal. */
function rirAt(ex: Pick<Exercise, 'effort'>, i: number, n: number): number {
  const left = n - 1 - i; // series que faltan después de esta
  const range = ex.effort.match(/RIR (\d)(?:–(\d))?/);
  if (range) return left === 0 || !range[2] ? Number(range[1]) : Number(range[2]);
  if (/^fallo( en la última| \+)/i.test(ex.effort)) return Math.min(2, left);
  if (/^fallo/i.test(ex.effort)) return 0;
  // Solo indica una pausa: cerca del fallo sin llegar.
  return i === 0 && n > 1 ? 2 : 1;
}

export function setPlan(ex: Pick<Exercise, 'effort' | 'kind' | 'sets'>, mode: PlanMode = {}): PlannedSet[] {
  const n = targetSets(ex, mode);
  return Array.from({ length: n }, (_, i): PlannedSet => {
    if (mode.fst7) return { rir: i === n - 1 ? [0, 0] : [1, 2] };
    if (mode.deload) return { rir: [3, 4] };
    if (mode.rampUp) return { rir: [1, 2] };
    // Regla "Sin fallo en pesados".
    const rir = Math.max(ex.kind === 'heavy' ? 1 : 0, rirAt(ex, i, n));
    const tech = i === n - 1 ? techOf(ex) : undefined;
    return { rir: [rir, rir], ...(tech ? { tech } : {}) };
  });
}

/** "0", "1–2"… */
export const rirText = ([a, b]: [number, number]) => (a === b ? String(a) : `${a}–${b}`);
