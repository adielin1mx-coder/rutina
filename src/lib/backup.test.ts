import { describe, expect, it } from 'vitest';
import { buildBackup, mergeImported, parseBackup, PLATES_SINCE, withoutBar } from './backup';
import type { Session } from './progression';

const s = (id: string, ts: number, extra: Partial<Session> = {}): Session => ({ id, date: '2026-12-15', exerciseId: 'press-banca', unit: 'kg', fst7: false, ts, variant: 0, sets: [{ w: 80, reps: 5, rir: 1 }], ...extra });

describe('respaldo', () => {
  const data = {
    sessions: [s('a', PLATES_SINCE + 1)],
    meals: { '2026-12-15': ['Cena'] },
    units: { 'press-banca': 'lb' as const },
    fst7: { 'pec-deck': true },
    prefs: { v: 3, style: 'manga' },
    program: [{ desde: '2026-12-11', id: 'pecho' }],
    skips: { '2026-12-15': { sentadilla: 'Sin tiempo' } },
  };

  it('ida y vuelta completa', () => {
    const { oldBar, ...back } = parseBackup(JSON.stringify(buildBackup(data)));
    expect(back).toEqual(data);
    expect(oldBar).toBe(0);
  });
  it('nunca lleva la conexión de la hoja, aunque se la pasen', () => {
    const leaky = { ...data, sync: { url: 'https://script.google.com/x/exec', token: 'secreto' } };
    expect(JSON.stringify(buildBackup(leaky))).not.toMatch(/secreto|script\.google/);
  });
  it('rechaza todo el archivo si una sesión está dañada', () => {
    const bad = buildBackup({ ...data, sessions: [s('a', 1), { ...s('b', 1), sets: [{ w: Number.NaN, reps: 5 }] }] });
    expect(() => parseBackup(JSON.stringify(bad))).toThrow(/1 sesión/);
    expect(() => parseBackup('hola')).toThrow(/válido/);
    expect(() => parseBackup('{"x":1}')).toThrow(/Rutina/);
    expect(() => parseBackup('{"version":9,"sessions":[]}')).toThrow(/más nueva/);
  });
  it('formatos anteriores: lista sola u objeto, y detecta pesos con barra', () => {
    const old = [s('a', 10, { sets: [{ w: 100, reps: 5 }] }), s('b', 10, { exerciseId: 'laterales-mancuerna' })];
    expect(parseBackup(JSON.stringify(old)).oldBar).toBe(1);
    expect(parseBackup(JSON.stringify({ sessions: old, meals: {} })).oldBar).toBe(1);
    const fixed = withoutBar(old, 999);
    expect(fixed.map((x) => x.sets[0].w)).toEqual([80, 80]);
  });
  it('al unir queda la edición más reciente', () => {
    const { sessions, changed } = mergeImported({ a: s('a', 5), b: s('b', 1) }, [s('a', 3), s('b', 2), s('c', 1)]);
    expect(sessions.a.ts).toBe(5);
    expect(changed).toEqual(['b', 'c']);
  });
});
