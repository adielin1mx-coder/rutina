import { useMemo } from 'react';
import { daysOf, recsOf } from '@/data/programas';
import { useProgram } from '@/lib/program';
import type { Block } from '@/hooks/useBlock';
import { advise } from '@/lib/progression';
import { historyOf, useStore } from '@/lib/store';
import { scheduledVariant, withVariant } from '@/lib/variants';

/** Ejercicios del programa activo cuya variante de esta semana ya pide subir peso. */
export function useReadyCount(block: Block) {
  const sessions = useStore((s) => s.sessions);
  const program = useProgram();
  return useMemo(
    () =>
      [...new Map(daysOf(program).flatMap((d) => [...d.exercises, ...recsOf(d).map((r) => r.ex)]).map((e) => [e.id, e])).values()].filter((e) => {
        const v = scheduledVariant(e, block);
        return advise(withVariant(e, v), historyOf(sessions, e.id, false, v), block).verdict === 'up';
      }).length,
    [sessions, block, program],
  );
}
