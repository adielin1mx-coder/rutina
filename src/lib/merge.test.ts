import { describe, expect, it } from 'vitest';
import { mergeSessions } from './merge';
import type { Session } from './progression';

const s = (id: string, ts = 1, extra: Partial<Session> = {}): Session => ({ id, date: '2026-12-01', exerciseId: 'press-banca', unit: 'kg', fst7: false, ts, sets: [{ w: 80, reps: 5 }], ...extra });
const map = (list: Session[]) => Object.fromEntries(list.map((x) => [x.id, x]));
const many = (n: number) => Array.from({ length: n }, (_, i) => s(`s${i}`));

describe('mergeSessions', () => {
  it('hoja vacía: no borra nada y lo vuelve a subir', () => {
    const local = many(12);
    const r = mergeSessions({ local: map(local), remote: [], pending: [], deleted: [] });
    expect(Object.keys(r.sessions)).toHaveLength(12);
    expect(r.restored).toHaveLength(12);
  });
  it('faltan muchas de golpe: se conservan', () => {
    const local = many(20);
    const r = mergeSessions({ local: map(local), remote: local.slice(0, 10), pending: [], deleted: [] });
    expect(Object.keys(r.sessions)).toHaveLength(20);
    expect(r.restored).toHaveLength(10);
  });
  it('un borrado normal desde otro dispositivo sí se aplica', () => {
    const local = many(20);
    const r = mergeSessions({ local: map(local), remote: local.slice(1), pending: [], deleted: [] });
    expect(r.sessions.s0).toBeUndefined();
    expect(r.restored).toEqual([]);
  });
  it('lo pendiente gana y lo borrado aquí no vuelve', () => {
    const r = mergeSessions({ local: map([s('a', 5), s('b')]), remote: [s('a', 1), s('b'), s('c')], pending: ['a'], deleted: ['c'] });
    expect(r.sessions.a.ts).toBe(5);
    expect(Object.keys(r.sessions).sort()).toEqual(['a', 'b']);
  });
  it('dispositivo nuevo: baja todo sin avisos', () => {
    const r = mergeSessions({ local: {}, remote: many(3), pending: [], deleted: [] });
    expect(Object.keys(r.sessions)).toHaveLength(3);
    expect(r.restored).toEqual([]);
  });
  it('un script viejo no borra la variante local', () => {
    const r = mergeSessions({ local: map([s('a', 1, { variant: 2 })]), remote: [s('a')], pending: [], deleted: [] });
    expect(r.sessions.a.variant).toBe(2);
  });
});
