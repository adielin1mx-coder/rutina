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

/* ---------- Caída de la mancuerna ---------- */

export interface DropMotion {
  /** Segundos desde que se suelta hasta que toca el piso. */
  fall: number;
  /** Altura de cada rebote, como fracción de la caída (vacío = cae en seco). */
  bounces: number[];
  /** Cuánto se aplasta al tocar el piso (0–1). */
  squash: number;
  /** Sacudida del piso, en unidades del dibujo. */
  shake: number;
  /** Polvo que levanta (0–1). */
  dust: number;
  /** Vibración del teléfono al tocar el piso, en ms. */
  buzz: number;
}

/** Cómo cae según su peso: la ligera flota y rebota; la pesada cae en seco y sacude el piso. `share` = peso / máximo del rack. */
export function dropMotion(share: number): DropMotion {
  const s = Math.min(1, Math.max(0, share));
  const mix = (light: number, heavy: number) => light + (heavy - light) * s;
  const first = 0.3 - 0.285 * Math.sqrt(s);
  return {
    fall: mix(0.46, 0.22),
    bounces: [first, first * 0.25].filter((b) => b > 0.025),
    squash: mix(0, 0.07),
    shake: s < 0.3 ? 0 : mix(0, 5),
    dust: s < 0.3 ? 0 : s,
    buzz: Math.round(mix(5, 45)),
  };
}

/** Recorrido de la caída: `y` va de -height (arriba) a 0 (en el piso) y nunca pasa de ahí. */
export function dropPath(height: number, m: DropMotion) {
  const y = [-height, 0];
  const at = [0, m.fall];
  for (const b of m.bounces) {
    const half = m.fall * Math.sqrt(b); // misma gravedad que la caída
    const t = at[at.length - 1];
    y.push(-height * b, 0);
    at.push(t + half, t + 2 * half);
  }
  const duration = at[at.length - 1];
  // Cae acelerando y sube frenando.
  const ease = y.slice(1).map((v) => (v === 0 ? ('easeIn' as const) : ('easeOut' as const)));
  return { y, times: at.map((t) => t / duration), ease, duration };
}

/** Medidas del dibujo de la mancuerna, para que quepa completa arriba y en el piso. */
export const DUMBBELL_BOX = { w: 300, h: 176, floor: 158 };
export function dumbbellShape(weight: number, unit: Unit) {
  const rack = dumbbellRack(unit);
  const share = Math.min(1, Math.max(0, weight) / rack[rack.length - 1]);
  const size = Math.sqrt(share);
  const headH = 34 + 62 * size; // alto de cada cabeza
  const headW = 14 + 26 * size; // grosor de cada cabeza
  const mid = DUMBBELL_BOX.floor - headH / 2; // centro con la mancuerna en el piso
  const top = Math.max(34, 6 + headH / 2); // centro más alto sin cortar la cabeza ni el número
  return { share, headH, headW, mid, height: mid - top };
}
