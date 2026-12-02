import { describe, expect, it } from 'vitest';
import { migrateBarbell } from './migrations';
import type { Session } from './progression';

const s = (id: string, exerciseId: string, w: number, ts: number, unit: 'kg' | 'lb' = 'kg', variant = 0): Session => ({
  id, date: '2026-11-30', exerciseId, unit, fst7: false, ts, variant, sets: [{ w, reps: 6, rir: 1 }],
});

describe('migrateBarbell', () => {
  const sessions = Object.fromEntries(
    [
      s('a', 'press-banca', 100, 10), // barra: 100 → 80 de discos
      s('b', 'press-banca', 225, 10, 'lb'), // 225 lb → 180
      s('c', 'press-banca', 30, 10, 'kg', 1), // variante con mancuernas: no se toca
      s('d', 'laterales-mancuerna', 10, 10), // mancuerna: no se toca
      s('e', 'press-banca', 80, 500), // ya es del formato nuevo
    ].map((x) => [x.id, x]),
  );
  const { sessions: out, changed } = migrateBarbell(sessions, 100, 999);

  it('resta la barra solo a lo anterior con barra olímpica', () => {
    expect(out.a.sets[0].w).toBe(80);
    expect(out.b.sets[0].w).toBe(180);
    expect(out.c.sets[0].w).toBe(30);
    expect(out.d.sets[0].w).toBe(10);
    expect(out.e.sets[0].w).toBe(80);
    expect(changed.sort()).toEqual(['a', 'b']);
  });

  it('marca lo migrado como nuevo para no corregirlo dos veces', () => {
    expect(out.a.ts).toBe(999);
    expect(migrateBarbell(out, 100, 1000).changed).toEqual([]);
  });
});
