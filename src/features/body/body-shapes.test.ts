import { describe, expect, it } from 'vitest';
import { BACK, BACK_DETAIL, FRONT, FRONT_DETAIL, HALF, HEIGHT, SILHOUETTE, type Pt } from './body-shapes';

const inside = ([x, y]: Pt, poly: Pt[]) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [[xi, yi], [xj, yj]] = [poly[i], poly[j]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
const edge = ([x, y]: Pt, poly: Pt[]) =>
  Math.min(
    ...poly.map(([ax, ay], i) => {
      const [bx, by] = poly[(i + 1) % poly.length];
      const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
      return Math.hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay));
    }),
  );
/** Ancho del cuerpo entre dos alturas; `max` descarta los brazos. */
const widths = (from: number, to: number, max = Infinity) => SILHOUETTE.filter(([x, y]) => y >= from && y <= to && x <= max).map(([x]) => x * 2);

describe('cuerpo de los rangos', () => {
  const ys = SILHOUETTE.map((p) => p[1]);
  const tall = Math.max(...ys) - Math.min(...ys);
  // La barbilla es el borde de arriba del cuello.
  const chin = FRONT_DETAIL.find((d) => d.some(([x, y]) => x === 1 && y < 70))![0][1] - 3;
  const shoulders = Math.max(...widths(75, 110));
  const waist = Math.min(...widths(150, 170, 50));
  const hips = Math.max(...widths(185, 205, 50));

  it('tiene proporciones atléticas', () => {
    expect(tall / chin).toBeGreaterThan(7.3);
    expect(tall / chin).toBeLessThan(8.1);
    expect(shoulders / tall).toBeGreaterThan(0.29);
    expect(shoulders / tall).toBeLessThan(0.312);
    expect(hips / tall).toBeGreaterThan(0.19);
    expect(hips / tall).toBeLessThan(0.212);
    expect(shoulders / waist).toBeGreaterThan(1.6);
    expect(shoulders / waist).toBeLessThan(1.76);
  });

  it('cabe en el lienzo y cada músculo queda dentro de la silueta sin cruzar el eje', () => {
    for (const [x, y] of SILHOUETTE) expect(x <= HALF && y <= HEIGHT).toBe(true);
    const out = [...FRONT, ...BACK, ...[...FRONT_DETAIL, ...BACK_DETAIL].map((points) => ({ muscle: 'detalle', points }))].flatMap((r) =>
      r.points.filter((p) => p[0] < 0 || (!inside(p, SILHOUETTE) && edge(p, SILHOUETTE) > 0.8)).map((p) => `${r.muscle} ${p}`),
    );
    expect(out).toEqual([]);
  });

  it('conserva los músculos de cada vista', () => {
    const of = (v: typeof FRONT) => [...new Set(v.map((r) => r.muscle))].sort();
    expect(of(FRONT)).toEqual(['abdomen', 'aductores', 'antebrazo', 'biceps', 'cuadriceps', 'dorsal', 'hombro-frontal', 'hombro-lateral', 'oblicuos', 'pantorrilla', 'pecho', 'tibial', 'trapecio', 'triceps']);
    expect(of(BACK)).toEqual(['antebrazo', 'dorsal', 'espalda-baja', 'espalda-media', 'gluteo', 'hombro-lateral', 'hombro-posterior', 'isquios', 'manguito', 'oblicuos', 'pantorrilla', 'trapecio', 'triceps']);
  });
});
