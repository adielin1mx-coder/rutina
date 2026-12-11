import { describe, expect, it } from 'vitest';
import { CATALOG } from '@/data/catalog';
import { LIFTS, STANDARD_OF } from '@/data/estandares';
import type { MuscleId } from '@/data/musculos';
import type { Session, Unit } from './progression';
import { hasStandard, muscleRanks, rankOf, rankSession, scoreOf, type Body } from './ranks';
import { variantCount } from './variants';

const body: Body = { sex: 'hombre', kg: 80 };
const ses = (exerciseId: string, w: number, reps: number, extra: Partial<Session> = {}, unit: Unit = 'kg'): Session => ({
  id: `${exerciseId}-${extra.date ?? ''}-${extra.variant ?? 0}`, date: '2026-12-01', exerciseId, unit, fst7: false, sets: [{ w, reps }], ts: 1, ...extra,
});
const byId = (...l: Session[]) => Object.fromEntries(l.map((s) => [s.id, s]));
const today = new Date(2026, 11, 11);

describe('rangos', () => {
  it('cada umbral abre el siguiente rango', () => {
    const l = LIFTS.bench.hombre;
    expect([0.3, ...l].map((r) => rankOf(scoreOf(r, l)))).toEqual(['hierro', 'bronce', 'plata', 'oro', 'platino', 'diamante']);
    expect(scoreOf(1.125, l)).toBeCloseTo(2.5);
    expect(scoreOf(5, l)).toBe(5);
  });

  it('la barra cuenta: 80 kg de discos son 100 kg levantados', () => {
    const r = rankSession(ses('press-banca', 80, 1), body)!;
    expect(r.max).toBeCloseTo(100 * (1 + 1 / 30));
    expect(r.rank).toBe('oro');
    expect(r.next).toBeCloseTo(120);
    expect(r.estimated).toBe(false);
  });

  it('libras y kilos dan el mismo rango', () => {
    const kg = rankSession(ses('aperturas', 30, 12), body)!;
    const lb = rankSession(ses('aperturas', 30 / 0.45359237, 12, {}, 'lb'), body)!;
    expect(lb.score).toBeCloseTo(kg.score);
  });

  it('las dominadas suman el peso corporal y valen sin lastre; lo demás sin peso no cuenta', () => {
    const r = rankSession(ses('dominadas-neutro', 0, 8, { variant: 1 }), body)!;
    expect(r.max).toBeCloseTo(80 * (1 + 8 / 30));
    expect(rankSession(ses('aperturas', 0, 12), body)).toBeNull();
    expect(rankSession(ses('dominadas-neutro', 30, 8, { variant: 3 }), body)).toBeNull(); // asistidas
  });

  it('el músculo promedia sus dos mejores ejercicios e ignora lo de hace más de 90 días', () => {
    const r = muscleRanks(byId(ses('press-banca', 80, 1), ses('pec-deck', 40, 10), ses('aperturas', 5, 10), ses('press-pecho-maquina', 300, 10, { date: '2026-01-01' })), body, today).pecho!;
    expect(r.by.map((b) => b.exerciseId)).toEqual(['press-banca', 'pec-deck']);
    expect(r.score).toBeCloseTo((r.by[0].score + r.by[1].score) / 2);
  });

  it('sin registros no hay rangos, y hay músculos sin tabla', () => {
    expect(muscleRanks({}, body, today)).toEqual({});
    expect((['oblicuos', 'tibial', 'manguito'] as MuscleId[]).some(hasStandard)).toBe(false);
    expect(hasStandard('espalda-baja')).toBe(true);
  });

  it('cada ejercicio tiene una referencia (o null) por variante y los niveles suben', () => {
    for (const e of CATALOG) expect(STANDARD_OF[e.id]?.length, e.id).toBe(variantCount(e));
    for (const l of Object.values(LIFTS).flatMap((x) => [x.hombre, x.mujer])) for (let i = 1; i < 5; i++) expect(l[i]).toBeGreaterThan(l[i - 1]);
  });
});
