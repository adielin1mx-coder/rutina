import type { Moment } from '@/lib/fx';
import type { AirOptions } from './air';

/*
 * Un efecto es una función que dibuja el instante `t`. No guarda estado: las partículas se calculan a partir del tiempo,
 * así que nada se acumula entre efectos y cualquier cuadro se puede volver a dibujar igual.
 */
export interface Frame {
  g: CanvasRenderingContext2D;
  /** Tamaño en px de CSS. */
  w: number;
  h: number;
  /** Escala del dibujo: 1 en un teléfono de 390 × 800. */
  s: number;
  /** Segundos transcurridos, duración total y avance de 0 a 1. */
  t: number;
  d: number;
  k: number;
  /** De dónde sale el efecto: el ✓ que se tocó, o el centro. */
  x: number;
  y: number;
  /** Calidad de 0.5 a 1: baja sola si el teléfono no alcanza. */
  q: number;
  /** Texto del momento (¡Récord!, el nombre del día…) y la letra de títulos del estilo. */
  word: string;
  font: string;
  img: Record<string, HTMLImageElement>;
  emblem: HTMLImageElement | null;
  /** Humo, fuego, agua, remolinos y rayos de luz. */
  air: (o: AirOptions) => void;
  /** Opacidad de toda la escena: se aplica al lienzo, así las capas no se transparentan entre sí. */
  fade: (alpha: number) => void;
}
export type Draw = (f: Frame) => void;

export type Part = 'set' | 'climax' | 'start' | 'rest' | 'view' | 'enter';
export const PART: Record<Moment, Part> = { set: 'set', record: 'climax', finish: 'climax', start: 'start', rest: 'rest', view: 'view', style: 'enter' };
export const DURATION: Record<Part, number> = { set: 0.78, climax: 2.9, start: 1.6, rest: 0.95, view: 0.34, enter: 1.05 };

export type Scene = Record<Part, Draw> & {
  /** Fondo vivo: se llama sin fin, `t` crece. */
  live: Draw;
  /** Cuánto se apaga el fondo vivo (0 a 1) para que el texto que va encima se lea. Medido, no a ojo. */
  veil: number;
  /** Imágenes que usa la escena. */
  images?: Record<string, string>;
  /** Grosor de la letra de títulos. */
  weight?: number;
};

/* ---------- Tiempo ---------- */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Avance de 0 a 1 entre dos instantes. */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const outCubic = (k: number) => 1 - (1 - k) ** 3;
export const outExpo = (k: number) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k));
export const inCubic = (k: number) => k ** 3;
/** Se pasa un poco y regresa. En 0 da 0 exacto: un radio de -1e-14 hace fallar al lienzo. */
export const outBack = (k: number) => (k <= 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
/** Sube, se mantiene y baja. */
export const hold = (t: number, a: number, b: number, c: number, d: number) => smooth(seg(t, a, b)) * (1 - smooth(seg(t, c, d)));
/** Golpe: aparece de inmediato en `at` y se apaga en `len`. */
export const hit = (t: number, at: number, len: number) => (t < at ? 0 : (1 - seg(t, at, at + len)) ** 2);

/** Números repetibles entre 0 y 1. */
export function rng(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
/** Sacudida de cámara que se amortigua. */
export function shake(f: Frame, amount: number) {
  if (amount <= 0) return;
  const a = amount * f.s;
  // Un poco de acercamiento, para que la sacudida no enseñe los bordes del lienzo.
  const z = 1 + (a * 2.6) / Math.min(f.w, f.h);
  f.g.translate(f.w / 2 + Math.sin(f.t * 91) * a, f.h / 2 + Math.cos(f.t * 77) * a);
  f.g.scale(z, z);
  f.g.translate(-f.w / 2, -f.h / 2);
}
