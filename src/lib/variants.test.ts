import { describe, expect, it } from 'vitest';
import { exerciseById } from '@/data/rutina';
import { inferEquip, scheduledVariant, variantCount, withVariant } from './variants';

const banca = exerciseById('press-banca')!; // heavy, 3 variaciones → 4 variantes
const lateral = exerciseById('laterales-mancuerna')!;
const block = (week: number) => ({ started: true, week, block: Math.ceil(week / 6) });

describe('scheduledVariant', () => {
  it('sin registros siempre es la principal', () => {
    expect(scheduledVariant(lateral, { started: false, week: 0, block: 1 })).toBe(0);
  });

  it('los accesorios rotan cada semana y vuelven a empezar', () => {
    const n = variantCount(lateral);
    const seq = Array.from({ length: n + 1 }, (_, i) => scheduledVariant(lateral, block(i + 1)));
    expect(seq.slice(0, n)).toEqual(Array.from({ length: n }, (_, i) => i));
    expect(seq[n]).toBe(0);
  });

  it('los pesados se quedan todo el bloque y cambian con el siguiente', () => {
    expect([1, 2, 3, 4, 5, 6].map((w) => scheduledVariant(banca, block(w)))).toEqual([0, 0, 0, 0, 0, 0]);
    expect(scheduledVariant(banca, block(7))).toBe(1);
    expect(scheduledVariant(banca, block(13))).toBe(2);
  });
});

describe('withVariant', () => {
  it('la variante 0 es el ejercicio tal cual', () => {
    expect(withVariant(banca, 0)).toBe(banca);
  });

  it('toma nombre, agarre y equipo de la variación', () => {
    const v = withVariant(banca, 1);
    expect(v.name).toBe('Press banca con mancuernas');
    expect(v.equip).toBe('dumbbell');
    expect(v.kind).toBe('compound'); // pesado con mancuernas progresa como compuesto
    expect(v.sets).toBe(banca.sets);
    expect(v.reps).toEqual(banca.reps);
  });

  it('reconoce el equipo por el nombre', () => {
    expect(inferEquip('Press en Smith', 'barbell')).toBe('smith');
    expect(inferEquip('Curl en polea con cuerda', 'dumbbell')).toBe('cable');
    expect(inferEquip('Remo Meadows con barra landmine', 'dumbbell')).toBe('barbell');
    expect(inferEquip('Chin-ups', 'cable')).toBe('cable');
    expect(inferEquip('Con barra V', 'cable')).toBe('cable');
    expect(inferEquip('Con barra ancha', 'cable')).toBe('cable');
  });
});

describe('ejercicios nuevos', () => {
  it('cruces y pec deck existen con su configuración', () => {
    const cruces = exerciseById('cruces-polea-bajo-alto')!;
    expect(cruces.sets).toBe(3);
    expect(cruces.reps).toEqual([12, 15]);
    expect(cruces.grip).toBe('Supino');
    const pec = exerciseById('pec-deck')!;
    expect(pec.grip).toBe('Neutro');
    expect(pec.effort).toContain('drop set');
  });
});
