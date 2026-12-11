import { describe, expect, it } from 'vitest';
import { CATALOG } from './catalog';
import { MUSCLE_OF } from './musculos';
import { changesOf, dayOf, daysOf, PROGRAM_IDS, PROGRAMS, recsOf, volumeOf } from './programas';
import { DAYS, VOLUME, type DayId } from './rutina';
import { programOn, withChange } from '@/lib/program';

const ids = Object.keys(DAYS) as DayId[];
const total = (d: { exercises: { sets: number }[] }) => d.exercises.reduce((n, e) => n + e.sets, 0);

describe('programas', () => {
  it('OG es la rutina original, el mismo objeto', () => {
    for (const id of ids) expect(dayOf(id, 'og')).toBe(DAYS[id]);
    expect(changesOf('og')).toEqual([]);
  });

  it('ningún programa mueve ni quita ejercicios: lo nuevo va al final', () => {
    for (const p of PROGRAM_IDS)
      for (const id of ids) {
        const base = DAYS[id].exercises.map((e) => e.id);
        const list = dayOf(id, p).exercises.map((e) => e.id);
        expect(list.slice(0, base.length)).toEqual(base);
        expect(new Set(list).size).toBe(list.length);
      }
  });

  it('cada día suma como mucho 3 series y ningún ejercicio se queda sin series', () => {
    for (const p of PROGRAM_IDS)
      for (const id of ids) {
        expect(total(dayOf(id, p)) - total(DAYS[id]), `${p}/${id}`).toBeLessThanOrEqual(3);
        expect(dayOf(id, p).exercises.every((e) => e.sets >= 1)).toBe(true);
      }
  });

  it('solo cambia series de ejercicios que existen y nunca baja un pesado', () => {
    const all = ids.flatMap((id) => DAYS[id].exercises);
    for (const p of PROGRAM_IDS)
      for (const [id, n] of Object.entries(PROGRAMS[p].sets)) {
        const ex = all.find((e) => e.id === id);
        expect(ex, id).toBeDefined();
        if (n < 0) expect(ex!.kind, id).not.toBe('heavy');
      }
  });

  it('el volumen calculado de OG coincide con el publicado', () => {
    expect(volumeOf('og')).toEqual(VOLUME.map(({ muscle, sets, indirect }) => ({ muscle, indirect, sets })));
  });

  it('cada prioridad sube su músculo', () => {
    const sets = (p: Parameters<typeof volumeOf>[0], ...m: string[]) => volumeOf(p).filter((v) => m.some((x) => v.muscle.startsWith(x))).reduce((n, v) => n + v.sets, 0);
    expect(sets('pecho', 'Pecho')).toBe(24);
    expect(sets('espalda', 'Espalda (')).toBeGreaterThan(sets('og', 'Espalda ('));
    expect(sets('hombro', 'Hombro lateral')).toBe(10);
    expect(sets('brazos', 'Bíceps', 'Tríceps')).toBeGreaterThan(sets('og', 'Bíceps', 'Tríceps'));
    expect(sets('piernas', 'Cuádriceps', 'Isquios')).toBeGreaterThan(sets('og', 'Cuádriceps', 'Isquios'));
  });

  it('todo ejercicio está en el catálogo y tiene músculo', () => {
    for (const e of PROGRAM_IDS.flatMap(daysOf).flatMap((d) => d.exercises)) expect(CATALOG.some((c) => c.id === e.id), e.id).toBe(true);
    for (const e of CATALOG) expect(MUSCLE_OF[e.id], e.id).toBeDefined();
  });

  it('una recomendación que ya está en el día no se ofrece otra vez', () => {
    expect(recsOf(dayOf('jalon', 'og')).map((r) => r.ex.id)).toContain('rec-curl-inverso');
    expect(recsOf(dayOf('jalon', 'pecho')).map((r) => r.ex.id)).not.toContain('rec-curl-inverso');
  });
});

describe('historial de programas', () => {
  it('antes del primer cambio era OG', () => {
    const log = [{ desde: '2026-12-11', id: 'pecho' as const }];
    expect(programOn(log, '2026-12-10')).toBe('og');
    expect(programOn(log, '2026-12-11')).toBe('pecho');
    const next = withChange(log, '2027-01-04', 'espalda');
    expect(programOn(next, '2026-12-20')).toBe('pecho');
    expect(programOn(next, '2027-01-04')).toBe('espalda');
    expect(withChange(next, '2027-01-04', 'og').map((e) => e.id)).toEqual(['pecho', 'og']);
  });
});
