import type { FxStyle } from '../fx/ready';
import type { Frame } from '../fx/frame';

/** Lugar del símbolo de fondo de cada estilo, en un lienzo de 400 × 800. Lo usan el dibujo quieto y el fondo vivo para coincidir. */
export const MARK: Record<FxStyle, { x: number; y: number; size: number }> = {
  berserk: { x: 288, y: 205, size: 210 },
  uchiha: { x: 300, y: 190, size: 270 },
  uzumaki: { x: 300, y: 190, size: 270 },
  zoro: { x: 290, y: 200, size: 300 },
  piratas: { x: 292, y: 190, size: 260 },
  marina: { x: 290, y: 190, size: 280 },
  titanes: { x: 300, y: 241, size: 520 },
  exploradores: { x: 290, y: 190, size: 270 },
  alquimista: { x: 290, y: 195, size: 130 },
};
/** El mismo punto en la pantalla: pegado arriba a la derecha y sin crecer de más en pantallas anchas. */
export function markAt(f: Frame, style: FxStyle) {
  const { x, y, size } = MARK[style];
  const k = Math.min(f.w / 400, f.h / 800);
  return { x: f.w - (400 - x) * k, y: y * k, r: (size / 2) * k };
}
