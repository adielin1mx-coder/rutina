import type { Equip } from '@/data/rutina';
import type { Unit } from './progression';

/*
 * Calculadora de discos. El peso anotado es el total: con barra olímpica se resta la barra
 * (20 kg / 45 lb) y el resto se reparte por lado. En la Smith no se conoce el peso de la barra,
 * así que se reparte el total.
 */

export interface Plate {
  w: number;
  /** Color del disco (código olímpico en kg). */
  color: string;
  /** Diámetro relativo (1 = disco grande). */
  size: number;
}

const KG: Plate[] = [
  { w: 25, color: '#e5322d', size: 1 },
  { w: 20, color: '#2f6fd6', size: 1 },
  { w: 15, color: '#f2c230', size: 1 },
  { w: 10, color: '#2fa35a', size: 1 },
  { w: 5, color: '#f4f1ef', size: 0.62 },
  { w: 2.5, color: '#c9332f', size: 0.5 },
  { w: 1.25, color: '#a7a9ad', size: 0.42 },
];

const LB: Plate[] = [
  { w: 45, color: '#2f6fd6', size: 1 },
  { w: 35, color: '#f2c230', size: 0.9 },
  { w: 25, color: '#2fa35a', size: 0.78 },
  { w: 10, color: '#f4f1ef', size: 0.6 },
  { w: 5, color: '#a7a9ad', size: 0.48 },
  { w: 2.5, color: '#a7a9ad', size: 0.4 },
];

export const BAR: Record<Unit, number> = { kg: 20, lb: 45 };

/** Discos disponibles en una unidad, del más pesado al más ligero. */
export const plateSpecs = (unit: Unit): Plate[] => (unit === 'kg' ? KG : LB);

/** Datos (color y tamaño) de un disco por su peso. */
export const plateSpec = (w: number, unit: Unit): Plate => plateSpecs(unit).find((p) => Math.abs(p.w - w) < 1e-9) ?? { w, color: '#a7a9ad', size: 0.5 };

/** Total cargado: barra + dos lados. */
export const loadedTotal = (bar: number, perSide: number[]) => Math.round((bar + 2 * perSide.reduce((a, b) => a + b, 0)) * 100) / 100;

export interface PlateLoad {
  /** Peso de la barra que se restó (0 en la Smith). */
  bar: number;
  /** Discos de un lado, del más pesado al más ligero. */
  perSide: Plate[];
  /** Lo que no se pudo armar con discos (por lado). */
  rest: number;
}

export const usesPlates = (equip: Equip) => equip === 'barbell' || equip === 'smith';

export function plateLoad(total: number, unit: Unit, equip: Equip): PlateLoad | null {
  if (!usesPlates(equip) || !(total > 0)) return null;
  const bar = equip === 'barbell' ? BAR[unit] : 0;
  if (total < bar) return null;
  let side = Math.round(((total - bar) / 2) * 1000) / 1000;
  const perSide: Plate[] = [];
  for (const p of unit === 'kg' ? KG : LB) {
    while (side >= p.w - 1e-9) {
      perSide.push(p);
      side = Math.round((side - p.w) * 1000) / 1000;
    }
  }
  return { bar, perSide, rest: side };
}
