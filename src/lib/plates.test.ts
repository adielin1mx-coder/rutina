import { describe, expect, it } from 'vitest';
import { plateLoad, platesTotal } from './plates';

const ws = (plates: number, unit: 'kg' | 'lb' = 'kg', equip: 'barbell' | 'smith' = 'barbell') =>
  plateLoad(plates, unit, equip)?.perSide.map((p) => p.w);

describe('plateLoad (el peso anotado son los discos de los dos lados, sin barra)', () => {
  it('reparte por lado desde el disco más chico', () => {
    expect(ws(5)).toEqual([2.5]); // 2.5 por lado: el mínimo
    expect(ws(10)).toEqual([5]);
    expect(ws(80)).toEqual([25, 15]);
    expect(ws(65)).toEqual([25, 5, 2.5]);
  });

  it('cero discos es solo la barra', () => {
    expect(ws(0)).toEqual([]);
    expect(plateLoad(0, 'kg', 'barbell')?.bar).toBe(20);
  });

  it('en libras, de 5 lb en adelante', () => {
    expect(ws(10, 'lb')).toEqual([5]);
    expect(ws(180, 'lb')).toEqual([45, 45]);
    expect(plateLoad(180, 'lb', 'barbell')?.bar).toBe(45);
  });

  it('la Smith no suma barra', () => {
    expect(plateLoad(60, 'kg', 'smith')?.bar).toBe(0);
    expect(ws(60, 'kg', 'smith')).toEqual([25, 5]);
  });

  it('marca lo que no se puede armar', () => {
    expect(plateLoad(3, 'kg', 'barbell')?.rest).toBe(1.5);
  });

  it('mancuernas no aplican; el total de discos es el doble de un lado', () => {
    expect(plateLoad(30, 'kg', 'dumbbell')).toBeNull();
    expect(platesTotal([20, 10])).toBe(60);
  });
});
