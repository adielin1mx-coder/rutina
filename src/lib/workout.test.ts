import { describe, expect, it } from 'vitest';
import { DAYS, exerciseById } from '@/data/rutina';
import { recsFor } from '@/data/recomendaciones';
import type { Session } from './progression';
import { setPlan } from './setPlan';
import { clock, convertRows, elapsedMs, isAlive, pausedSummary, restLeft, stepMs, prefillRir, rowReady, rowsComplete, summaryOf, workoutPlan, type Row, type Workout } from './workout';

const row = (w: string, reps: string, rir: string, done = false): Row => ({ w, reps, rir, done });

describe('reglas de las series', () => {
  it('una serie necesita peso, reps y RIR', () => {
    expect(rowReady(row('80', '6', '1'))).toBe(true);
    expect(rowReady(row('80', '6', ''))).toBe(false);
    expect(rowReady(row('', '6', '1'))).toBe(false);
    expect(rowReady(row('0', '12', '0'))).toBe(true); // peso corporal o sin carga
  });

  it('no se avanza hasta marcar todas las series objetivo', () => {
    const rows = [row('80', '6', '1', true), row('80', '6', '1', true), row('80', '5', '1')];
    expect(rowsComplete(rows, 3)).toBe(false);
    expect(rowsComplete([...rows.slice(0, 2), { ...rows[2], done: true }], 3)).toBe(true);
  });

  it('al fallo, la última serie trae RIR 0', () => {
    const curl = exerciseById('curl-inclinado')!; // rir null
    const rows = [row('10', '', ''), row('10', '', ''), row('10', '', '')];
    expect(prefillRir(curl, rows, setPlan(curl)).map((r) => r.rir)).toEqual(['', '', '0']);
    // En arranque y descarga no se llega al fallo: nada se precarga.
    expect(prefillRir(curl, rows, setPlan(curl, { rampUp: true })).map((r) => r.rir)).toEqual(['', '', '']);
    const banca = exerciseById('press-banca')!; // RIR 1: no se precarga
    expect(prefillRir(banca, [row('80', '', '')], setPlan(banca))[0].rir).toBe('');
  });
});

describe('plan y resumen', () => {
  it('la rutina en orden y las recomendadas al final, opcionales', () => {
    const plan = workoutPlan(DAYS.jalon, recsFor('jalon'));
    expect(plan.map((p) => p.ex.id).slice(0, DAYS.jalon.exercises.length)).toEqual(DAYS.jalon.exercises.map((e) => e.id));
    expect(plan.at(-1)!.optional).toBe(true);
  });

  it('cuenta series, volumen y récords contra la misma variante', () => {
    const plan = workoutPlan(DAYS.torso, []);
    const s = (id: string, date: string, w: number, reps: number, variant = 0): Session => ({
      id: `${id}-${date}-${variant}`, date, exerciseId: id, unit: 'kg', fst7: false, ts: 0, variant, sets: [{ w, reps, rir: 1 }],
    });
    const sessions = Object.fromEntries(
      [s('press-banca', '2026-11-26', 80, 6), s('press-banca', '2026-12-03', 85, 6), s('jalon-pecho', '2026-12-03', 50, 10, 1)].map((x) => [x.id, x]),
    );
    const sum = summaryOf(sessions, plan, '2026-12-03', 0, 45 * 60000, { 'remo-pecho-apoyado': 'Máquina ocupada' });
    expect(sum.sets).toBe(2);
    expect(sum.volume.kg).toBe((85 + 20) * 6 + 50 * 10); // la barra se suma a los discos
    expect(sum.records.map((r) => r.exerciseId)).toEqual(['press-banca']); // la variante 1 del jalón no tiene historial previo
    expect(sum.skipped).toBe(1);
    expect(sum.minutes).toBe(45);
    expect(sum.done).toBe(2);
  });
});

describe('pausa', () => {
  it('resume el entrenamiento pausado', () => {
    const w: Workout = { date: '2026-12-08', dayId: 'jalon', startedAt: 0, index: 3, phase: 'main', skipped: {}, drafts: {}, open: false };
    const sessions = {
      a: { exerciseId: 'dominadas-neutro', date: '2026-12-08' },
      b: { exerciseId: 'remo-mancuerna', date: '2026-12-08' },
      c: { exerciseId: 'remo-sentado-polea', date: '2026-12-01' },
    };
    expect(pausedSummary(w, DAYS.jalon, sessions).text).toBe(`Jalón pausado: 2 de ${DAYS.jalon.exercises.length}`);
  });
});

describe('cronómetros', () => {
  const base: Workout = { date: 'x', dayId: 'torso', startedAt: 0, index: 0, phase: 'main', skipped: {}, drafts: {}, open: true, pausedMs: 60_000, pausedAt: null, stepStartedAt: 300_000, restUntil: 400_000 };
  it('el total no cuenta las pausas', () => {
    expect(elapsedMs(base, 600_000)).toBe(540_000);
    expect(elapsedMs({ ...base, pausedAt: 500_000 }, 600_000)).toBe(440_000);
  });
  it('tiempo del ejercicio y descanso restante', () => {
    expect(stepMs(base, 360_000)).toBe(60_000);
    expect(restLeft(base, 390_500)).toBe(10);
    expect(restLeft(base, 410_000)).toBe(0);
  });
  it('formato', () => {
    expect(clock(65_000)).toBe('1:05');
    expect(clock(3_725_000)).toBe('1:02:05');
  });
});

describe('entrenamiento que cruza la medianoche', () => {
  const at = (h: number, d = 21) => new Date(2026, 11, d, h).getTime();
  const w = { date: '2026-12-21', dayId: 'empuje', startedAt: at(23), lastActiveAt: at(23), index: 0, phase: 'main', skipped: {}, drafts: {}, open: true } as Workout;
  it('sigue vivo hasta 6 h después de la última acción', () => {
    expect(isAlive(w, '2026-12-22', at(1, 22))).toBe(true);
    expect(isAlive(w, '2026-12-22', at(6, 22))).toBe(false);
  });
  it('el mismo día no caduca y un resumen cerrado no pasa de día', () => {
    expect(isAlive(w, '2026-12-21', at(23) + 1e9)).toBe(true);
    expect(isAlive({ ...w, phase: 'summary', open: false }, '2026-12-22', at(1, 22))).toBe(false);
  });
});

describe('convertRows', () => {
  it('convierte el peso y respeta lo vacío', () => {
    const rows = [{ w: '20', reps: '10', rir: '1' }, { w: '', reps: '', rir: '' }];
    expect(convertRows(rows, 'kg', 'lb', 'dumbbell').map((r) => r.w)).toEqual(['45', '']);
    expect(convertRows(rows, 'kg', 'kg', 'dumbbell')).toBe(rows);
  });
});
