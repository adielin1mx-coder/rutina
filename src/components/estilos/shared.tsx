import type React from 'react';

/* Piezas comunes de los fondos quietos (400 × 800). Los efectos animados viven en `<estilo>.fx.ts`. */

export interface StyleScene {
  Backdrop: () => React.JSX.Element;
  /** El símbolo va aparte, encima de todo el fondo: nada lo tapa. */
  Mark: (p: { live?: boolean }) => React.JSX.Element;
}

/** Valores repetibles entre 0 y 1: el dibujo es irregular pero siempre igual. */
export const jitter = (i: number, k = 37) => ((i * k) % 11) / 11;

/** Coloca un emblema de 100 × 100 centrado en (x, y) con el tamaño dado. */
export const Place = ({ x, y, size, opacity, children }: { x: number; y: number; size: number; opacity?: number; children: React.ReactNode }) => (
  <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 100})`} opacity={opacity}>
    {children}
  </g>
);
