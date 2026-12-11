import { describe, expect, it } from 'vitest';
import { exerciseById } from '@/data/catalog';
import { DUMBBELL_BOX, dropMotion, dropPath, dumbbellRack, dumbbellShape, pickerKind, stackSelection } from './equipment';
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

describe('caída de la mancuerna', () => {
  it('siempre cabe completa en el recuadro, arriba y en el piso', () => {
    for (const unit of ['kg', 'lb'] as const)
      for (const w of dumbbellRack(unit)) {
        const { share, headH, headW, mid, height } = dumbbellShape(w, unit);
        const path = dropPath(height, dropMotion(share));
        expect(height).toBeGreaterThan(20);
        for (const y of path.y) {
          expect(mid + y - headH / 2).toBeGreaterThanOrEqual(6 - 1e-9);
          expect(mid + y + headH / 2).toBeLessThanOrEqual(DUMBBELL_BOX.floor + 1e-9);
        }
        expect(2 * (48 + headW)).toBeLessThan(DUMBBELL_BOX.w);
        expect(path.times.at(-1)).toBe(1);
      }
  });

  it('la ligera rebota; la pesada cae más rápido, en seco, y sacude el piso', () => {
    const [light, mid, heavy] = [5, 25, 50].map((w) => dropMotion(w / 50));
    expect([light, mid, heavy].map((m) => m.bounces.length)).toEqual([2, 1, 0]);
    expect(heavy.fall).toBeLessThan(light.fall);
    expect(light.shake).toBe(0);
    expect(heavy.shake).toBeGreaterThan(mid.shake);
    expect(heavy.buzz).toBeGreaterThan(light.buzz);
  });
});
