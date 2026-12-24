import { useEffect, useRef } from 'react';
import { ESTILOS } from '@/data/estilos';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { usePrefs } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { loadReady } from './ready';
import { fit, pacer, render, stage } from './stage';

/** Entrenar y la bienvenida montan su propio fondo encima del de la app: solo corre el último. */
const mounted: symbol[] = [];

/** Fondo vivo: unas 30 imágenes por segundo, y en pausa con la app oculta, al escribir o durante un efecto. */
export function LiveBackdrop({ calm }: { calm?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { style, fx } = usePrefs();
  const on = fx === 'full' && style !== 'gimnasio' && !prefersReducedMotion();

  useEffect(() => {
    if (!on) return;
    const me = Symbol();
    mounted.push(me);
    let raf = 0;
    let live = true;
    void loadReady(style)
      .then((ready) => {
        if (!live) return;
        const pace = pacer(calm ? 62 : 46);
        const step = calm ? 48 : 31;
        let last = 0;
        let t = 20; // el dibujo empieza ya en marcha
        const loop = (now: number) => {
          raf = requestAnimationFrame(loop);
          const canvas = ref.current;
          if (!canvas || now - last < step) return;
          const typing = document.activeElement instanceof HTMLInputElement && document.activeElement.type !== 'range';
          if (stage.busy || typing || document.hidden || mounted[mounted.length - 1] !== me) return void (last = now);
          t += Math.min(0.1, (now - last) / 1000);
          last = now;
          pace(now);
          const box = fit(canvas, 1.25, 900_000);
          try {
            if (!box) return;
            render(canvas, box, ready, ready.scene.live, { t, d: 1e9, x: box.w / 2, y: box.h / 2, word: '', font: '' });
            // Baja la luz de lo dibujado y, un poco, la del fondo quieto que queda detrás.
            const { g, w, h } = box;
            const { veil } = ready.scene;
            g.save();
            g.fillStyle = ESTILOS[style].background;
            g.globalAlpha = veil;
            g.globalCompositeOperation = 'source-atop';
            g.fillRect(0, 0, w, h);
            g.globalAlpha = veil * 0.6;
            g.globalCompositeOperation = 'destination-over';
            g.fillRect(0, 0, w, h);
            g.restore();
          } catch {
            cancelAnimationFrame(raf); // queda el fondo quieto
            canvas.width = 0;
          }
        };
        raf = requestAnimationFrame(loop);
      })
      .catch(() => undefined);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      mounted.splice(mounted.indexOf(me), 1);
    };
  }, [on, style, calm]);

  if (!on) return null;
  return (
    <div aria-hidden data-live key={style} className={cn('pointer-events-none fixed inset-0 -z-10', calm && 'opacity-60')}>
      <canvas ref={ref} className="size-full" />
    </div>
  );
}
