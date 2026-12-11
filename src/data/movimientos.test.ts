import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo de las figuras, sin tipos
import { MOVIMIENTOS } from '../../figures/movimientos.mjs';
import { variantCount, withVariant } from '@/lib/variants';
import { CATALOG } from './catalog';
import { figuraDe } from './movimientos';

const moves = MOVIMIENTOS as Record<string, { impl: string[]; pasos: string[]; claves: string[] }>;

describe('figuras de ejecución', () => {
  it('todo ejercicio principal tiene figura, y la figura existe con ese implemento', () => {
    const wrong: string[] = [];
    for (const ex of CATALOG)
      for (let v = 0; v < variantCount(ex); v++) {
        const fig = figuraDe(ex, v);
        if (!fig) {
          if (v === 0) wrong.push(`${ex.id}: sin figura`);
          continue;
        }
        const [move, impl] = fig.split('/');
        if (!moves[move]?.impl.includes(impl)) wrong.push(`${ex.id} ${v} (${withVariant(ex, v).name}): ${fig}`);
      }
    expect(wrong).toEqual([]);
  });

  it('cada movimiento se usa y explica inicio, final y tres claves', () => {
    const used = new Set(CATALOG.flatMap((ex) => Array.from({ length: variantCount(ex) }, (_, v) => figuraDe(ex, v)?.split('/')[0])));
    for (const [id, m] of Object.entries(moves)) {
      expect(used.has(id), id).toBe(true);
      expect(m.pasos).toHaveLength(2);
      expect(m.claves).toHaveLength(3);
    }
  });
});
