import { describe, expect, it } from 'vitest';
import { plateLoad } from './plates';

const ws = (total: number, unit: 'kg' | 'lb' = 'kg', equip: 'barbell' | 'smith' = 'barbell') =>
  plateLoad(total, unit, equip)?.perSide.map((p) => p.w);

describe('plateLoad', () => {
  it('resta la barra de 20 kg y reparte por lado', () => {
    expect(ws(100)).toEqual([25, 15]);
    expect(ws(82.5)).toEqual([25, 5, 1.25]);
  });

  it('solo la barra no lleva discos', () => {
    expect(ws(20)).toEqual([]);
  });

  it('en libras resta 45 lb', () => {
    expect(ws(225, 'lb')).toEqual([45, 45]);
  });

  it('en la Smith reparte el total', () => {
    expect(ws(60, 'kg', 'smith')).toEqual([25, 5]);
  });

  it('marca lo que no se puede armar', () => {
    expect(plateLoad(21, 'kg', 'barbell')?.rest).toBe(0.5);
  });

  it('mancuernas y menos que la barra no aplican', () => {
    expect(plateLoad(30, 'kg', 'dumbbell')).toBeNull();
    expect(plateLoad(15, 'kg', 'barbell')).toBeNull();
  });
});
