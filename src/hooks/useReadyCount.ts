import { useMemo } from 'react';
import { CATALOG } from '@/data/catalog';
import type { Block } from '@/hooks/useBlock';
import { advise } from '@/lib/progression';
import { historyOf, useStore } from '@/lib/store';
import { scheduledVariant, withVariant } from '@/lib/variants';

/** Ejercicios cuya variante de esta semana ya pide subir peso. */
export function useReadyCount(block: Block) {
  const sessions = useStore((s) => s.sessions);
  return useMemo(
    () =>
      CATALOG.filter((e) => {
        const v = scheduledVariant(e, block);
        return advise(withVariant(e, v), historyOf(sessions, e.id, false, v), block).verdict === 'up';
      }).length,
    [sessions, block],
  );
}
