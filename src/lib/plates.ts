import type { Equip } from '@/data/rutina';
import type { Unit } from './progression';

/*
 * Calculadora de discos. El peso anotado con barra, Smith o máquina de discos es el TOTAL DE DISCOS
 * (los dos lados), sin la barra. La barra olímpica (20 kg / 45 lb) solo se suma para mostrar el total.
 * El disco más chico es 2.5 kg o 5 lb, así que el peso sube de 5 en 5 kg (10 en 10 lb).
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
];

const LB: Plate[] = [
  { w: 45, color: '#2f6fd6', size: 1 },
  { w: 35, color: '#f2c230', size: 0.9 },
  { w: 25, color: '#2fa35a', size: 0.78 },
  { w: 10, color: '#f4f1ef', size: 0.6 },
  { w: 5, color: '#c9332f', size: 0.48 },
];

export const BAR: Record<Unit, number> = { kg: 20, lb: 45 };

/** Discos disponibles en una unidad, del más pesado al más ligero. */
export const plateSpecs = (unit: Unit): Plate[] => (unit === 'kg' ? KG : LB);

/** Datos (color y tamaño) de un disco por su peso. */
export const plateSpec = (w: number, unit: Unit): Plate => plateSpecs(unit).find((p) => Math.abs(p.w - w) < 1e-9) ?? { w, color: '#a7a9ad', size: 0.5 };

/** Peso anotado: discos de los dos lados (sin barra). */
export const platesTotal = (perSide: number[]) => Math.round(2 * perSide.reduce((a, b) => a + b, 0) * 100) / 100;

/** Peso de la barra que se suma para mostrar el total (solo barra olímpica). */
export const barOf = (equip: Equip, unit: Unit) => (equip === 'barbell' ? BAR[unit] : 0);

export interface PlateLoad {
  /** Barra que se suma al mostrar el total (0 en Smith y máquinas). */
  bar: number;
  /** Discos de un lado, del más pesado al más ligero. */
  perSide: Plate[];
  /** Lo que no se pudo armar con discos (por lado). */
  rest: number;
}

export const usesPlates = (equip: Equip) => equip === 'barbell' || equip === 'smith' || equip === 'machine';

/** Discos por lado para un peso de discos (total de los dos lados). */
export function plateLoad(plates: number, unit: Unit, equip: Equip): PlateLoad | null {
  if (!usesPlates(equip) || !(plates >= 0)) return null;
  const bar = barOf(equip, unit);
  let side = Math.round((plates / 2) * 1000) / 1000;
  const perSide: Plate[] = [];
  for (const p of unit === 'kg' ? KG : LB) {
    while (side >= p.w - 1e-9) {
      perSide.push(p);
      side = Math.round((side - p.w) * 1000) / 1000;
    }
  }
  return { bar, perSide, rest: side };
}
