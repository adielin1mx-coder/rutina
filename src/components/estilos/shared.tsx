import type React from 'react';
import { motion } from 'motion/react';

/* Piezas comunes de los fondos y efectos. Los lienzos miden 400 × 800. */

export interface FxProps {
  /** Récord o fin: versión grande. Al marcar una serie, versión corta. */
  big: boolean;
  /** Duración total en segundos. */
  T: number;
}
export interface StyleScene {
  Backdrop: () => React.JSX.Element;
  Fx: (p: FxProps) => React.JSX.Element;
}

/** Valores repetibles entre 0 y 1: el dibujo es irregular pero siempre igual. */
export const jitter = (i: number, k = 37) => ((i * k) % 11) / 11;

/** Coloca un emblema de 100 × 100 centrado en (x, y) con el tamaño dado. */
export const Place = ({ x, y, size, opacity, children }: { x: number; y: number; size: number; opacity?: number; children: React.ReactNode }) => (
  <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 100})`} opacity={opacity}>
    {children}
  </g>
);

/** Corte de espada: una hoja fina que cruza la pantalla y se apaga. */
export function Slash({ angle, y = 400, delay = 0, T, width = 14, color, length = 330 }: { angle: number; y?: number; delay?: number; T: number; width?: number; color: string; length?: number }) {
  return (
    <g transform={`translate(200 ${y}) rotate(${angle})`}>
      <motion.path
        d={`M${-length},0Q0,${-width} ${length},0Q0,${width * 0.35} ${-length},0Z`}
        fill={color}
        style={{ originX: 0 }}
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0] }}
        transition={{ duration: T, delay, times: [0, 0.3, 1], ease: 'easeOut' }}
      />
    </g>
  );
}

/** El emblema entra de golpe en el centro y se desvanece. */
export const Pop = ({ T, size, y = 400, spin = 0, children }: { T: number; size: number; y?: number; spin?: number; children: React.ReactNode }) => (
  <g transform={`translate(200 ${y})`}>
    <motion.g initial={{ scale: 0.4, rotate: spin, opacity: 0 }} animate={{ scale: [0.4, 1.08, 1], rotate: 0, opacity: [0, 1, 1, 0] }} transition={{ duration: T, ease: 'easeOut', opacity: { duration: T, times: [0, 0.2, 0.65, 1] } }}>
      <Place x={0} y={0} size={size}>
        {children}
      </Place>
    </motion.g>
  </g>
);
