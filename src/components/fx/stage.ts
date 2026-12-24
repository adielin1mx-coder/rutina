import { air } from './air';
import type { Draw, Frame } from './frame';
import type { Ready } from './ready';

/* Lo común al dibujar una escena en un lienzo de la app. */

/** Calidad aprendida en este dispositivo: baja si los cuadros llegan tarde y se conserva entre efectos. */
let quality = 1;
/** Mientras corre un momento, el fondo vivo espera. */
export const stage = { busy: false };

/** Ajusta el lienzo a la ventana con un tope de píxeles, y devuelve su contexto en px de CSS. */
export function fit(canvas: HTMLCanvasElement, maxDpr: number, maxPixels: number) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const k = Math.min(window.devicePixelRatio || 1, maxDpr, Math.sqrt(maxPixels / (w * h))) * (0.6 + 0.4 * quality);
  const [W, H] = [Math.round(w * k), Math.round(h * k)];
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const g = canvas.getContext('2d');
  g?.setTransform(W / w, 0, 0, H / h, 0, 0);
  return g && { g, w, h };
}

export function render(canvas: HTMLCanvasElement, box: { g: CanvasRenderingContext2D; w: number; h: number }, ready: Ready, draw: Draw, o: Pick<Frame, 't' | 'd' | 'x' | 'y' | 'word' | 'font'>) {
  const { g, w, h } = box;
  g.clearRect(0, 0, w, h);
  g.save();
  let opacity = 1;
  draw({
    ...o,
    ...box,
    s: Math.min(1.7, Math.max(0.8, Math.min(w / 390, h / 800) * (w > 600 ? 1.25 : 1))),
    k: o.t / o.d,
    q: quality,
    img: ready.img,
    emblem: ready.emblem,
    air: (a) => air(g, w, h, o.t, quality, a),
    fade: (v) => (opacity = v),
  });
  g.restore();
  canvas.style.opacity = String(opacity);
}

/** Vigila el ritmo: si el promedio pasa de `limit` ms, baja un escalón la calidad. */
export function pacer(limit: number) {
  let last = 0;
  let sum = 0;
  let n = 0;
  return (now: number) => {
    const gap = now - last;
    last = now;
    if (gap > 250) return; // primer cuadro, o la app estuvo oculta
    sum += gap;
    if (++n < 14) return;
    if (sum / n > limit) quality = Math.max(0.5, quality - 0.17);
    sum = n = 0;
  };
}
