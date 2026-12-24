import { describe, expect, it } from 'vitest';
import { warmupSets } from './warmup';

const w = (...a: Parameters<typeof warmupSets>) => warmupSets(...a).map((s) => s.w);

describe('calentamiento', () => {
  it('con barra cuenta los 20 kg: 100 levantados → 50, 70 y 85', () => {
    expect(w(80, 'kg', 'barbell')).toEqual([30, 50, 65]);
  });
  it('con barra y poco peso empieza con la barra sola', () => {
    expect(w(20, 'kg', 'barbell')).toEqual([0, 10, 15]);
  });
  it('mancuernas al paso del rack y sin repetir', () => {
    expect(w(30, 'kg', 'dumbbell')).toEqual([15, 20, 25]);
    expect(w(5, 'kg', 'dumbbell')).toEqual([2.5]);
  });
  it('sin peso o con peso corporal no hay nada que calcular', () => {
    expect(w(0, 'kg', 'barbell')).toEqual([]);
    expect(w(10, 'kg', 'bodyweight')).toEqual([]);
  });
});
