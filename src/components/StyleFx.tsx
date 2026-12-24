import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { onFx, playFx, type Moment } from '@/lib/fx';
import { getPrefs, usePrefs } from '@/lib/theme';
import { DURATION, PART } from './fx/frame';
import { loadReady, titleFont, type Ready } from './fx/ready';
import { playSound } from './fx/sound';
import { fit, pacer, render, stage } from './fx/stage';

/*
 * Momentos animados del estilo activo: serie, récord, final, inicio, fin del descanso, cambio de vista y de estilo.
 * Vive en una capa que no recibe toques; solo las escenas completas, que se saltan con uno.
 */

const WORD: Partial<Record<Moment, string>> = { record: '¡Récord!', finish: '¡Terminado!' };
/** Cuál manda si llegan dos a la vez: uno de menor rango no interrumpe. */
const RANK: Record<Moment, number> = { view: 0, rest: 1, set: 1, style: 2, start: 2, record: 3, finish: 3 };
const FULL: Moment[] = ['start', 'record', 'finish'];
const SKIP = 0.16;

export function StyleFx() {
  const { style, fx } = usePrefs();
  const canvas = useRef<HTMLCanvasElement>(null);
  const ready = useRef<Ready | null>(null);
  const seen = useRef(style);

  // La escena se deja lista al elegir el estilo, para que no llegue tarde a la primera serie.
  useEffect(() => {
    ready.current = null;
    const changed = seen.current !== style;
    seen.current = style;
    if (style === 'gimnasio' || fx === 'off' || prefersReducedMotion()) return;
    let live = true;
    loadReady(style)
      .then((r) => {
        if (!live) return;
        ready.current = r;
        titleFont(r.scene);
        if (changed) playFx('style');
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [style, fx]);

  useEffect(() => {
    let raf = 0;
    let running: Moment | null = null;
    let skip = 0;
    let tap = { x: 0, y: 0, at: 0 };

    const stop = () => {
      cancelAnimationFrame(raf);
      running = null;
      stage.busy = false;
      const c = canvas.current;
      if (!c) return;
      c.style.pointerEvents = 'none';
      c.style.display = 'none';
      c.width = c.height = 1; // suelta la memoria
    };
    const onTap = (e: PointerEvent) => {
      tap = { x: e.clientX, y: e.clientY, at: performance.now() };
    };
    const onSkip = () => {
      skip ||= performance.now();
    };

    const off = onFx((moment, word) => {
      const [c, r] = [canvas.current, ready.current];
      const prefs = getPrefs();
      if (!c || !r || r.style !== prefs.style || prefs.fx === 'off' || document.hidden || prefersReducedMotion()) return;
      if (running && RANK[running] > RANK[moment]) return;
      cancelAnimationFrame(raf);
      running = moment;
      stage.busy = true;
      skip = 0;
      const part = PART[moment];
      const d = DURATION[part];
      const draw = r.scene[part];
      const font = titleFont(r.scene);
      const text = (word || WORD[moment] || '').toLocaleUpperCase('es');
      const near = moment === 'set' && performance.now() - tap.at < 800;
      const [x, y] = near ? [tap.x, tap.y] : [window.innerWidth / 2, window.innerHeight / 2];
      const pace = pacer(24);
      let from = 0;
      c.style.display = 'block';
      c.style.opacity = '0';
      c.style.pointerEvents = FULL.includes(moment) ? 'auto' : 'none';
      if (prefs.fxSound) playSound(r.style, part);
      if (moment === 'set')
        document.querySelector('[data-shake]')?.animate([{ transform: 'none' }, { transform: 'translate(-3px, 2px)' }, { transform: 'translate(3px, -1px)' }, { transform: 'translate(-1px, 1px)' }, { transform: 'none' }], { duration: 190, delay: 60 });
      const loop = (now: number) => {
        from ||= now;
        const t = (now - from) / 1000;
        const out = skip ? 1 - (now - skip) / 1000 / SKIP : 1;
        if (t >= d || out <= 0) return stop();
        pace(now);
        const box = fit(c, 2, 1_700_000);
        try {
          if (!box) return stop();
          render(c, box, r, draw, { t, d, x, y, word: text, font });
        } catch {
          return stop();
        }
        if (skip) c.style.opacity = String(Number(c.style.opacity) * out);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });

    const c = canvas.current;
    window.addEventListener('pointerdown', onTap, { capture: true, passive: true });
    c?.addEventListener('pointerdown', onSkip);
    return () => {
      off();
      stop();
      window.removeEventListener('pointerdown', onTap, { capture: true });
      c?.removeEventListener('pointerdown', onSkip);
    };
  }, []);

  return createPortal(<canvas ref={canvas} data-fx aria-hidden className="pointer-events-none fixed inset-0 z-[70] hidden size-full" />, document.body);
}
