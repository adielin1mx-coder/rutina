import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { cn } from '@/lib/utils';
import { onFx, type Moment } from '@/lib/fx';
import { getPrefs, usePrefs } from '@/lib/theme';
import type { StyleScene } from './estilos/shared';
import { SCENES } from './StyleArt';

/*
 * Efecto corto del estilo activo al marcar una serie, romper un récord o terminar.
 * Vive en una capa que no recibe toques; Gimnasio no lleva y con movimiento reducido no aparece.
 */

const DURATION: Record<Moment, number> = { set: 0.6, record: 1.6, finish: 1.4 };
const WORD: Record<Moment, string> = { set: '', record: '¡Récord!', finish: '¡Terminado!' };
type Shot = { id: number; moment: Moment; poster: boolean; Fx: StyleScene['Fx'] };

export function StyleFx() {
  const { style } = usePrefs();
  const [shot, setShot] = useState<Shot | null>(null);
  const timer = useRef(0);
  const scene = useRef<{ style: string; Fx: StyleScene['Fx'] } | null>(null);

  // El efecto se deja listo al elegir el estilo, para que no llegue tarde a la primera serie.
  useEffect(() => {
    scene.current = null;
    if (style === 'gimnasio') return;
    let live = true;
    SCENES[style]().then((m) => live && (scene.current = { style, Fx: m.Fx })).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [style]);

  useEffect(() => {
    const off = onFx((moment) => {
      const ready = scene.current;
      if (!ready || ready.style !== getPrefs().style || prefersReducedMotion()) return;
      setShot({ id: Date.now(), moment, poster: ready.style === 'piratas', Fx: ready.Fx });
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setShot(null), DURATION[moment] * 1000);
    });
    return () => {
      off();
      clearTimeout(timer.current);
    };
  }, []);

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden data-fx>
      <AnimatePresence>{shot && <Burst key={shot.id} {...shot} />}</AnimatePresence>
    </div>,
    document.body,
  );
}

function Burst({ moment, poster, Fx }: Shot) {
  const big = moment !== 'set';
  const T = DURATION[moment];
  return (
    <motion.div className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.18 } }}>
      <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" className={cn('absolute inset-0 size-full', !big && 'opacity-80')}>
        <Fx big={big} T={T} />
      </svg>
      {big && (
        <div className="absolute inset-0 grid place-items-center">
          <motion.div
            className={cn(
              'font-display mt-[18vh] px-6 py-3 text-center text-[clamp(40px,12.5vw,76px)] leading-none font-black uppercase',
              // Piratas: cartel de recompensa.
              poster ? 'border-[6px] border-double border-[#5b3a1c] bg-[#ead7ac] text-[#3b2410]' : 'rounded-2xl border-4 border-current bg-background/90 text-neon',
            )}
            initial={{ scale: 1.9, rotate: -10, opacity: 0 }}
            animate={{ scale: 1, rotate: -4, opacity: [0, 1, 1, 0] }}
            transition={{ duration: T, times: [0, 0.2, 0.8, 1], scale: { type: 'spring', stiffness: 480, damping: 22 } }}
          >
            {poster && <p className="pb-1 text-[0.42em]">Recompensa</p>}
            <p>{WORD[moment]}</p>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
