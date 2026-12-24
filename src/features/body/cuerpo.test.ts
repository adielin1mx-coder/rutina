import { describe, expect, it } from 'vitest';
import { MUSCLE_NAME, type MuscleId } from '@/data/musculos';
import { BACK, FRONT, HALF, HEIGHT, type BodyView } from './cuerpo.gen';

const nums = (d: string) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const of = (v: BodyView, m: MuscleId) => nums(v.muscles.find((q) => q.muscle === m)?.d ?? '');
const width = (pts: number[][]) => Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0]));

describe('cuerpo de los rangos', () => {
  it('cada músculo de la app se ve en alguna vista', () => {
    const seen = new Set([...FRONT.muscles, ...BACK.muscles].map((m) => m.muscle));
    expect((Object.keys(MUSCLE_NAME) as MuscleId[]).filter((m) => !seen.has(m))).toEqual([]);
  });
  it('todo cabe en el lienzo', () => {
    for (const v of [FRONT, BACK]) for (const [x, y] of [v.body, ...v.muscles.map((m) => m.d)].flatMap(nums)) expect(Math.abs(x) <= HALF + 0.1 && y >= 0 && y <= HEIGHT).toBe(true);
  });
  it('tiene proporción de alguien que entrena: hombros anchos y cintura estrecha', () => {
    const body = nums(FRONT.body), tall = Math.max(...body.map((p) => p[1])) - Math.min(...body.map((p) => p[1]));
    const shoulders = width(of(FRONT, 'hombro-lateral')) / tall;
    expect(shoulders).toBeGreaterThan(0.32);
    expect(shoulders).toBeLessThan(0.37);
    const waist = of(FRONT, 'oblicuos').filter(([, y]) => y > 150 && y < 172);
    expect(width(of(FRONT, 'hombro-lateral')) / width(waist)).toBeGreaterThan(1.9);
  });
});
