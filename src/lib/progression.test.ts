import { describe, expect, it } from 'vitest';
import { exerciseById } from '@/data/rutina';
import { advise, blockInfo, convertWeight, startingWeight, weightTrend, type Session } from './progression';

const s = (date: string, exerciseId: string, sets: [number, number, number?][], unit: 'kg' | 'lb' = 'kg'): Session => ({
  id: date, date, exerciseId, unit, fst7: false, ts: 0,
  sets: sets.map(([w, reps, rir]) => ({ w, reps, ...(rir !== undefined ? { rir } : {}) })),
});

const banca = exerciseById('press-banca')!; // 4 × 5–7, RIR 1, heavy, barbell
const lateral = exerciseById('laterales-mancuerna')!; // 3 × 12–20, dumbbell

describe('advise', () => {
  it('primera sesión sin historial', () => {
    expect(advise(banca, []).verdict).toBe('first');
  });

  it('todas al tope → sube 5% (contando la barra) redondeado a un par de discos de 2.5', () => {
    const a = advise(banca, [s('2026-10-19', 'press-banca', [[80, 7], [80, 7], [80, 7], [80, 7]])]);
    expect(a.verdict).toBe('up');
    expect(a.next).toBe(85); // 80 de discos + 20 de barra = 100 → +5 → 85 de discos
  });

  it('tope pero con RIR menor al objetivo → mantener', () => {
    const a = advise(banca, [s('2026-10-19', 'press-banca', [[80, 7, 0], [80, 7, 0], [80, 7, 0], [80, 7, 0]])]);
    expect(a.verdict).toBe('hold');
  });

  it('dentro del rango → mantener y buscar +1 rep en la serie más baja', () => {
    const a = advise(banca, [s('2026-10-19', 'press-banca', [[80, 7], [80, 6], [80, 5], [80, 6]])]);
    expect(a.verdict).toBe('hold');
    expect(a.detail).toContain('serie 3');
  });

  it('por debajo del mínimo 2 sesiones seguidas → bajar', () => {
    const a = advise(banca, [
      s('2026-10-26', 'press-banca', [[85, 4], [85, 4], [85, 3], [85, 3]]),
      s('2026-10-19', 'press-banca', [[85, 5], [85, 4], [85, 4], [85, 3]]),
    ]);
    expect(a.verdict).toBe('down');
    expect(a.next).toBe(75); // (85 + 20) × 0.925 − 20 = 77.1 → par de discos más cercano: 75
  });

  it('salto mínimo >10% en mancuernas ligeras → alargar el rango', () => {
    const a = advise(lateral, [s('2026-10-19', 'laterales-mancuerna', [[8, 20], [8, 20], [8, 20]])]);
    expect(a.verdict).toBe('hold');
    expect(a.title).toMatch(/alarga/i);
  });

  it('mancuernas ligeras: con 2 reps de más en todas las series, por fin sube', () => {
    const at = (reps: number, rir?: number) => advise(lateral, [s('2026-10-19', 'laterales-mancuerna', [[10, reps, rir], [10, reps, rir], [10, reps, rir]])]);
    expect(at(21).verdict).toBe('hold');
    expect(at(22)).toMatchObject({ verdict: 'up', next: 12.5 });
    // Una sola serie corta basta para esperar
    expect(advise(lateral, [s('2026-10-19', 'laterales-mancuerna', [[10, 22], [10, 22], [10, 21]])]).verdict).toBe('hold');
  });

  describe('descarga', () => {
    const first = '2026-10-19';
    const work = s('2026-11-16', 'press-banca', [[80, 6, 1], [80, 6, 1], [80, 6, 1], [80, 6, 1]]); // semana 5
    const light = s('2026-11-23', 'press-banca', [[70, 6, 3], [70, 6, 3]]); // semana 6: descarga
    const inDeload = blockInfo(first, new Date(2026, 10, 25));
    const after = blockInfo(first, new Date(2026, 10, 30));

    it('la semana siguiente vuelve al peso de trabajo', () => {
      expect(advise(banca, [light, work], after)).toMatchObject({ verdict: 'hold', next: 80 });
      expect(weightTrend([light, work], first)).toMatchObject({ current: 80, sessions: 1, reps: [6, 6, 6, 6] });
    });
    it('una segunda sesión en descarga no baja otra vez', () => {
      expect(advise(banca, [work], inDeload).next).toBe(70);
      expect(advise(banca, [light, work], inDeload).next).toBe(70);
      expect(advise(banca, [light], inDeload).next).toBe(70);
    });
    it('si solo hay descarga, se usa', () => {
      expect(advise(banca, [light], after).next).toBe(70);
    });
  });

  it('dos sesiones cortas en unidades distintas también cuentan para bajar', () => {
    const a = advise(lateral, [
      s('2026-10-26', 'laterales-mancuerna', [[10, 9], [10, 9], [10, 8]]),
      s('2026-10-19', 'laterales-mancuerna', [[22, 9], [22, 9], [22, 8]], 'lb'),
    ]);
    expect(a.verdict).toBe('down');
  });

  it('libras: discos de 5 lb por lado (pasos de 10)', () => {
    const a = advise(banca, [s('2026-10-19', 'press-banca', [[185, 7], [185, 7], [185, 7], [185, 7]], 'lb')]);
    expect(a.next).toBe(195);
  });
});

describe('unidades', () => {
  it('convierte al peso que se puede armar', () => {
    expect(convertWeight(20, 'kg', 'lb', 'dumbbell')).toBe(45); // 44.1 → 45
    expect(convertWeight(45, 'lb', 'kg', 'dumbbell')).toBe(20);
    expect(convertWeight(80, 'kg', 'kg', 'barbell')).toBe(80);
  });
  it('con barra convierte lo levantado, no solo los discos', () => {
    expect(convertWeight(80, 'kg', 'lb', 'barbell')).toBe(180); // 100 kg = 220 lb − 45 de barra
    expect(convertWeight(0, 'kg', 'lb', 'barbell')).toBe(0);
  });
  it('el peso inicial sale en la unidad elegida', () => {
    const h = [s('2026-10-19', 'laterales-mancuerna', [[20, 15], [20, 14], [20, 13]])];
    expect(startingWeight(lateral, h, 'lb', advise(lateral, h))).toBe('45');
    expect(startingWeight(lateral, [], 'kg', advise(lateral, []))).toBe('');
  });
});

describe('blockInfo', () => {
  it('semanas, arranque y descarga', () => {
    const first = '2026-10-19'; // lunes
    expect(blockInfo(first, new Date(2026, 9, 22))).toMatchObject({ week: 1, rampUp: true, deload: false });
    expect(blockInfo(first, new Date(2026, 10, 2))).toMatchObject({ week: 3, rampUp: false });
    expect(blockInfo(first, new Date(2026, 10, 23))).toMatchObject({ week: 6, deload: true, block: 1 });
    expect(blockInfo(first, new Date(2026, 10, 30))).toMatchObject({ week: 7, block: 2, weekInBlock: 1 });
  });
});
