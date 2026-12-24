import type { Equip } from '@/data/rutina';
import { increment, liftedBar, type Unit } from './progression';

/*
 * Regla "Calentamiento": antes del primer ejercicio del día, 2–3 series de aproximación
 * al 50, 70 y 85% del peso de trabajo. Con barra, el porcentaje cuenta la barra.
 */

export interface WarmupSet {
  pct: number;
  /** Peso a anotar (con barra, solo discos: 0 = barra sola). */
  w: number;
  reps: number;
}

/** Pocas reps y cada vez menos: preparan sin cansar. */
const STEPS = [
  { pct: 50, reps: 8 },
  { pct: 70, reps: 5 },
  { pct: 85, reps: 3 },
];

export function warmupSets(work: number, unit: Unit, equip: Equip): WarmupSet[] {
  if (equip === 'bodyweight' || !(work > 0)) return [];
  const bar = liftedBar(equip, unit);
  const inc = increment(equip, unit);
  const out: WarmupSet[] = [];
  for (const { pct, reps } of STEPS) {
    // El 1e-9 evita que 57.4999… baje por error de coma flotante.
    const w = Math.max(0, Math.round((((work + bar) * pct) / 100 - bar) / inc + 1e-9) * inc);
    // Con pesos ligeros varios escalones caen en el mismo peso: se deja uno.
    if (w >= work || (w === 0 && !bar) || out.some((s) => s.w === w)) continue;
    out.push({ pct, w, reps });
  }
  return out;
}
