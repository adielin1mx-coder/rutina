import type { Exercise } from '@/data/rutina';
import { BAR, plateSpecs } from './plates';
import type { Unit } from './progression';

/*
 * Qué selector de peso usa cada ejercicio y con qué pesos reales:
 * - discos: barra olímpica, Smith y máquinas de discos (prensa, Hammer, hack);
 * - pila: poleas y máquinas de placas con seguro;
 * - mancuerna: pares de mancuernas fijas.
 */

export type PickerKind = 'plates' | 'stack' | 'dumbbell';

export function pickerKind(ex: Exercise): PickerKind | null {
  const name = ex.name.toLowerCase();
  if (ex.equip === 'bodyweight') return null;
  if (ex.equip === 'barbell' || ex.equip === 'smith') return 'plates';
  if (ex.equip === 'machine' && /prensa|hammer|hack/.test(name)) return 'plates';
  if (ex.equip === 'machine' || ex.equip === 'cable') return 'stack';
  if (ex.equip === 'dumbbell') return 'dumbbell';
  return null;
}

/** Barra que se suma al peso anotado (que son solo los discos) para mostrar el total levantado. */
export const barFor = (ex: Exercise, unit: Unit) => (ex.equip === 'barbell' ? BAR[unit] : 0);

/** Discos que se pueden agregar, del más pesado al más ligero. */
export const plateButtons = (unit: Unit) => plateSpecs(unit).map((p) => p.w);

/** Pila de placas estándar: 20 placas de 5 kg o de 10 lb, y una pesa extra de media placa. */
export const STACK: Record<Unit, { step: number; plates: number; extra: number }> = {
  kg: { step: 5, plates: 20, extra: 2.5 },
  lb: { step: 10, plates: 20, extra: 5 },
};

/** Mancuernas de un rack típico: de 2.5 en 2.5 kg hasta 50, o de 5 en 5 lb hasta 120. */
export function dumbbellRack(unit: Unit): number[] {
  const [step, max] = unit === 'kg' ? [2.5, 50] : [5, 120];
  return Array.from({ length: Math.round(max / step) }, (_, i) => Math.round((i + 1) * step * 10) / 10);
}

/**
 * Color de una mancuerna según su peso, con la misma escala que los discos:
 * metal, verde, amarillo, azul, rojo y morado para las más pesadas.
 */
const DB_COLORS = ['#a7a9ad', '#2fa35a', '#f2c230', '#2f6fd6', '#e5322d', '#9b5de5'];
const DB_LIMITS: Record<Unit, number[]> = { kg: [5, 10, 17.5, 25, 35], lb: [10, 25, 40, 55, 75] };
export function dumbbellColor(w: number, unit: Unit) {
  const i = DB_LIMITS[unit].findIndex((limit) => w <= limit + 1e-9);
  return DB_COLORS[i < 0 ? DB_COLORS.length - 1 : i];
}

/** Lo que muestra una pila para un peso: placas con seguro y si lleva la pesa extra. */
export function stackSelection(weight: number, unit: Unit) {
  const { step, extra } = STACK[unit];
  const pinned = Math.floor((weight + 1e-9) / step);
  const rest = Math.round((weight - pinned * step) * 100) / 100;
  return { pinned, extra: rest >= extra - 1e-9, rest };
}
