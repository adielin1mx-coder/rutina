import { describe, expect, it } from 'vitest';
import { CATALOG, exerciseById } from '@/data/catalog';
import { rirText, setPlan, techOf, techText } from './setPlan';

const rirs = (id: string, mode = {}) => setPlan(exerciseById(id)!, mode).map((s) => rirText(s.rir));

describe('setPlan', () => {
  it('RIR fijo, rango y fallo', () => {
    expect(rirs('press-banca')).toEqual(['1', '1', '1', '1']); // RIR 1
    expect(rirs('prensa')).toEqual(['1', '1', '0']); // RIR 0–1
    expect(rirs('peso-muerto-rumano')).toEqual(['2', '2', '1']); // RIR 1–2
    expect(rirs('curl-ez')).toEqual(['2', '1', '0']); // Fallo en la última
    expect(rirs('press-triceps-polea')).toEqual(['0', '0', '0']); // Fallo
    expect(rirs('remo-maquina-abierto')).toEqual(['2', '1', '1']); // solo pausa
  });

  it('la técnica va solo en la última serie', () => {
    const plan = setPlan(exerciseById('aperturas')!);
    expect(plan.map((s) => s.tech)).toEqual([undefined, undefined, 'dropset']);
    expect(techOf(exerciseById('laterales-mancuerna')!)).toBe('myoreps');
    expect(techOf(exerciseById('curl-inclinado')!)).toBe('parciales');
    expect(techOf(exerciseById('curl-ez')!)).toBeUndefined();
    expect(techText('myoreps')).toContain('15 s');
  });

  it('arranque y descarga: RIR alto, sin técnicas', () => {
    const ramp = setPlan(exerciseById('aperturas')!, { rampUp: true });
    expect(ramp.every((s) => rirText(s.rir) === '1–2' && !s.tech)).toBe(true);
    const deload = setPlan(exerciseById('aperturas')!, { deload: true });
    expect(deload).toHaveLength(2);
    expect(deload.every((s) => rirText(s.rir) === '3–4' && !s.tech)).toBe(true);
  });

  it('FST-7: siete series, la última al fallo', () => {
    const plan = setPlan(exerciseById('pec-deck-invertido')!, { fst7: true });
    expect(plan).toHaveLength(7);
    expect(plan[6].rir).toEqual([0, 0]);
  });

  it('los pesados nunca llegan al fallo y toda la rutina tiene plan', () => {
    for (const ex of CATALOG) {
      const plan = setPlan(ex);
      expect(plan).toHaveLength(ex.sets);
      if (ex.kind === 'heavy' || ex.id === 'hiperextensiones') expect(plan.every((s) => s.rir[0] >= 1)).toBe(true);
    }
  });
});
