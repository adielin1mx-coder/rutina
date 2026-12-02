import type { Exercise } from '@/data/rutina';
import type { Block } from '@/hooks/useBlock';
import { historyOf, useStore } from '@/lib/store';
import { scheduledVariant, variantCount, withVariant } from '@/lib/variants';

/**
 * Variante de la semana de un ejercicio y su historial (sin FST-7).
 * Con FST-7 activo se usa siempre el ejercicio principal.
 */
export function useVariant(ex: Exercise, block: Block, fst7 = false) {
  const sessions = useStore((s) => s.sessions);
  const variant = fst7 ? 0 : scheduledVariant(ex, block);
  return {
    variant,
    count: variantCount(ex),
    vex: withVariant(ex, variant),
    history: historyOf(sessions, ex.id, false, variant),
  };
}
