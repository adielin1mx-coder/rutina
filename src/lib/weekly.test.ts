import { describe, expect, it } from 'vitest';
import type { Session } from './progression';
import { weekVolume } from './volume';
import { recordsIn, skipsAt, stallsAt, weekReport } from './weekly';

let n = 0;
const s = (date: string, exerciseId: string, w: number, reps: number, extra: Partial<Session> = {}): Session => ({ id: `x${n++}`, date, exerciseId, unit: 'kg', fst7: false, ts: n, sets: Array.from({ length: 3 }, () => ({ w, reps })), ...extra });
const first = '2026-10-19'; // lunes; descarga del 23 al 29 de noviembre

describe('volumen semanal', () => {
  const dates = ['2026-11-02', '2026-11-03'];
  it('cuenta solo las series de esas fechas', () => {
    const v = weekVolume([s('2026-11-02', 'press-banca', 80, 5), s('2026-11-03', 'pec-deck', 40, 12), s('2026-10-26', 'press-banca', 80, 5)], dates, 'og', false);
    expect(v.find((x) => x.muscle === 'Pecho')!.done).toBe(6);
  });
  it('en descarga la meta baja', () => {
    const t = (deload: boolean) => weekVolume([], dates, 'og', deload).find((x) => x.muscle === 'Pecho')!.target;
    expect(t(true)).toBeLessThan(t(false));
    expect(t(true)).toBeGreaterThanOrEqual(t(false) / 2);
  });
});

describe('estancados', () => {
  const dates = ['2026-11-02', '2026-11-09', '2026-11-16'];
  it('3 sesiones iguales sí; con mejora no', () => {
    expect(stallsAt(dates.map((d) => s(d, 'press-banca', 80, 5)), '2026-11-22', first)).toHaveLength(1);
    expect(stallsAt(dates.map((d, i) => s(d, 'press-banca', 80, 5 + i)), '2026-11-22', first)).toEqual([]);
  });
  it('2 sesiones no bastan y otra variante no se mezcla', () => {
    expect(stallsAt(dates.slice(0, 2).map((d) => s(d, 'press-banca', 80, 5)), '2026-11-22', first)).toEqual([]);
    expect(stallsAt(dates.map((d, i) => s(d, 'press-banca', 80, 5, { variant: i })), '2026-11-22', first)).toEqual([]);
  });
  it('la descarga no cuenta como sesión sin mejora', () => {
    const list = [s('2026-11-09', 'press-banca', 80, 5), s('2026-11-16', 'press-banca', 80, 5), s('2026-11-24', 'press-banca', 70, 5)];
    expect(stallsAt(list, '2026-11-29', first)).toEqual([]);
  });
  it('peso corporal sin carga: compara reps', () => {
    const reps = (r: number[]) => dates.map((d, i) => s(d, 'elevaciones-piernas', 0, r[i]));
    expect(stallsAt(reps([10, 11, 12]), '2026-11-22', first)).toEqual([]);
    expect(stallsAt(reps([12, 12, 12]), '2026-11-22', first)).toHaveLength(1);
  });
});

describe('récords y saltados', () => {
  it('récord contra lo anterior, aunque cambie la unidad', () => {
    const list = [s('2026-11-02', 'laterales-mancuerna', 10, 12), s('2026-11-10', 'laterales-mancuerna', 25, 12, { unit: 'lb' })];
    expect(recordsIn(list, '2026-11-09', '2026-11-15')).toMatchObject([{ exerciseId: 'laterales-mancuerna', unit: 'lb' }]);
    expect(recordsIn(list.slice(0, 1), '2026-11-02', '2026-11-08')).toEqual([]); // la primera vez no es récord
  });
  it('2 saltos en 4 semanas; si ese día sí se registró, no cuenta', () => {
    const skips = { '2026-11-02': { sentadilla: 'Sin tiempo' }, '2026-11-09': { sentadilla: 'Sin tiempo' } };
    expect(skipsAt(skips, [], '2026-11-15')).toMatchObject([{ times: 2, reason: 'Sin tiempo' }]);
    expect(skipsAt(skips, [s('2026-11-09', 'sentadilla', 80, 5)], '2026-11-15')).toEqual([]);
    expect(skipsAt(skips, [], '2026-12-20')).toEqual([]);
  });
});

describe('weekReport', () => {
  const input = { skips: {}, program: 'og' as const, first, today: new Date(2026, 10, 18) };
  it('sin datos no concluye nada', () => {
    const r = weekReport({ ...input, sessions: [] });
    expect(r.actions).toEqual([]);
    expect(r.days).toEqual({ done: 0, total: 5 });
  });
  it('no juzga el volumen a media semana, sí al cerrarla', () => {
    const sessions = [s('2026-11-09', 'press-banca', 80, 5), s('2026-11-16', 'press-banca', 85, 5)];
    expect(weekReport({ ...input, sessions }).actions.map((a) => a.kind)).toEqual(['bien']);
    expect(weekReport({ ...input, sessions, offset: 1 }).actions.map((a) => a.kind)).toEqual(['volumen']);
  });
  it('el dolor va primero y nunca salen más de 3 acciones', () => {
    const skips = { '2026-11-09': { sentadilla: 'Molestia o dolor', prensa: 'Sin tiempo', bulgara: 'Otro' }, '2026-11-16': { sentadilla: 'Molestia o dolor', prensa: 'Sin tiempo', bulgara: 'Otro' } };
    const sessions = ['2026-11-02', '2026-11-09', '2026-11-16'].map((d) => s(d, 'press-banca', 80, 5));
    const { actions } = weekReport({ ...input, sessions, skips });
    expect(actions).toHaveLength(3);
    expect(actions[0].kind).toBe('dolor');
  });
});
