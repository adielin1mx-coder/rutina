import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import type { StyleId } from '@/data/estilos';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { onFx, type Moment } from '@/lib/fx';
import { getPrefs } from '@/lib/theme';
import { Petal } from './StyleArt';

/*
 * Efecto corto del estilo activo al marcar una serie, romper un récord o terminar.
 * Vive en una capa que no recibe toques; Gimnasio no lleva y con movimiento reducido no aparece.
 */

const DURATION: Record<Moment, number> = { set: 0.55, record: 1.5, finish: 1.2 };
const WORD: Record<Moment, string> = { set: '', record: '¡Récord!', finish: '¡Terminado!' };
type Shot = { id: number; moment: Moment; style: Exclude<StyleId, 'gimnasio'> };

export function StyleFx() {
  const [shot, setShot] = useState<Shot | null>(null);
  const timer = useRef(0);
  useEffect(() => {
    const off = onFx((moment) => {
      const { style } = getPrefs();
      if (style === 'gimnasio' || prefersReducedMotion()) return;
      setShot({ id: Date.now(), moment, style });
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setShot(null), DURATION[moment] * 1000);
    });
    return () => {
      off();
      clearTimeout(timer.current);
    };
  }, []);
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden>
      <AnimatePresence>{shot && <Burst key={shot.id} {...shot} />}</AnimatePresence>
    </div>,
    document.body,
  );
}

const spokes = (n: number) => Array.from({ length: n }, (_, i) => ({ a: (i / n) * 360 + ((i * 29) % 9), k: ((i * 37) % 10) / 10 }));
const LINES = spokes(28);
const SPARKS = spokes(16);
const PETALS = Array.from({ length: 18 }, (_, i) => ({ x: (i * 67) % 400, d: ((i * 13) % 10) / 22, s: 0.8 + ((i * 7) % 5) / 6, r: (i * 53) % 360 }));

function Burst({ moment, style }: Shot) {
  const big = moment !== 'set';
  const T = DURATION[moment];
  const strength = big ? 1 : 0.55;
  return (
    <motion.div className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.18 } }}>
      <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        {style === 'manga' && (
          <g transform="translate(200 400)">
            {/* Líneas de concentración: entran desde el borde y dejan libre el centro. */}
            {LINES.map(({ a, k }, i) => (
              <g key={i} transform={`rotate(${a})`}>
                <motion.path
                  d={`M${250 + k * 90},0L640,${-3 - k * 5}L640,${3 + k * 5}Z`}
                  fill="var(--foreground)"
                  initial={{ x: 220, opacity: 0 }}
                  animate={{ x: [220, 0, 30], opacity: [0, 0.8 * strength, 0] }}
                  transition={{ duration: T, times: [0, 0.3, 1], ease: 'easeOut' }}
                />
              </g>
            ))}
          </g>
        )}
        {style === 'shonen' && (
          <g transform="translate(200 400)">
            {[0, 0.12].slice(0, big ? 2 : 1).map((delay) => (
              <motion.circle key={delay} r={60} fill="none" stroke="var(--neon)" strokeWidth={big ? 9 : 5} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: big ? 5.5 : 3.5, opacity: [0, 0.75 * strength, 0] }} transition={{ duration: T * 0.8, delay, ease: 'easeOut' }} />
            ))}
            {SPARKS.map(({ a, k }, i) => (
              <g key={i} transform={`rotate(${a})`}>
                <motion.path d="M0,-3L46,0L0,3L-12,0Z" fill={i % 3 ? 'var(--neon)' : 'var(--str)'} initial={{ x: 60, opacity: 0, scale: 0.6 }} animate={{ x: (big ? 330 : 210) + k * 90, opacity: [0, strength, 0], scale: 1 + k }} transition={{ duration: T * 0.85, ease: 'easeOut' }} />
              </g>
            ))}
          </g>
        )}
        {style === 'mecha' && (
          <>
            <motion.g initial={{ y: -60, opacity: 0 }} animate={{ y: 860, opacity: [0, strength, strength, 0] }} transition={{ duration: T * 0.85, ease: 'easeInOut' }}>
              <rect y={-70} width="400" height="70" fill="var(--neon)" opacity="0.12" />
              <rect width="400" height="2.5" fill="var(--neon)" />
            </motion.g>
            <motion.g fill="none" stroke="var(--neon)" strokeWidth="3" style={{ transformOrigin: '200px 400px' }} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: [0, strength, strength, 0] }} transition={{ duration: T, ease: 'easeOut' }}>
              <path d="M90 330V290H130M270 290H310V330M310 470V510H270M130 510H90V470" />
            </motion.g>
          </>
        )}
        {style === 'sakura' &&
          PETALS.slice(0, big ? 18 : 8).map(({ x, d, s, r }, i) => (
            <motion.g key={i} initial={{ x: x + 40, y: big ? -30 : 260, rotate: r, opacity: 0 }} animate={{ x: x - 50, y: big ? 820 : 620, rotate: r + 220, opacity: [0, 0.95, 0.8, 0] }} transition={{ duration: T - d * (big ? 1 : 0.3), delay: d * (big ? 0.6 : 0.2), ease: 'linear' }}>
              <Petal x={0} y={0} s={s} />
            </motion.g>
          ))}
      </svg>
      {big && (
        <div className="absolute inset-0 grid place-items-center">
          <motion.p
            className="font-display rounded-2xl border-4 border-current bg-background/85 px-6 py-2 text-[clamp(44px,14vw,84px)] leading-none font-black text-neon uppercase"
            initial={{ scale: 1.9, rotate: -10, opacity: 0 }}
            animate={{ scale: 1, rotate: style === 'mecha' ? 0 : -5, opacity: [0, 1, 1, 0] }}
            transition={{ duration: T, times: [0, 0.2, 0.8, 1], scale: { type: 'spring', stiffness: 480, damping: 22 } }}
          >
            {WORD[moment]}
          </motion.p>
        </div>
      )}
    </motion.div>
  );
}
