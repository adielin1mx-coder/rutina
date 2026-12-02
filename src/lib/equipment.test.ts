import { describe, expect, it } from 'vitest';
import { exerciseById } from '@/data/catalog';
import { dumbbellRack, pickerKind, stackSelection } from './equipment';
import { platesTotal } from './plates';
import { withVariant } from './variants';

describe('pickerKind', () => {
  it('elige el selector por equipo', () => {
    expect(pickerKind(exerciseById('press-banca')!)).toBe('plates');
    expect(pickerKind(exerciseById('prensa')!)).toBe('plates'); // máquina de discos
    expect(pickerKind(exerciseById('pec-deck')!)).toBe('stack');
    expect(pickerKind(exerciseById('cruces-polea-bajo-alto')!)).toBe('stack');
    expect(pickerKind(exerciseById('laterales-mancuerna')!)).toBe('dumbbell');
    expect(pickerKind(exerciseById('rec-rueda-abdominal')!)).toBeNull();
  });

  it('sigue a la variante', () => {
    expect(pickerKind(withVariant(exerciseById('press-banca')!, 1))).toBe('dumbbell');
  });
});

describe('pesos', () => {
  it('pila: placas con seguro y pesa extra', () => {
    expect(stackSelection(35, 'kg')).toMatchObject({ pinned: 7, extra: false });
    expect(stackSelection(37.5, 'kg')).toMatchObject({ pinned: 7, extra: true });
    expect(stackSelection(70, 'lb')).toMatchObject({ pinned: 7, extra: false });
  });

  it('rack de mancuernas', () => {
    expect(dumbbellRack('kg').slice(0, 3)).toEqual([2.5, 5, 7.5]);
    expect(dumbbellRack('kg').at(-1)).toBe(50);
    expect(dumbbellRack('lb').at(-1)).toBe(120);
  });

  it('peso de discos (sin barra)', () => {
    expect(platesTotal([20, 10])).toBe(60);
    expect(platesTotal([45, 25])).toBe(140);
  });
});
