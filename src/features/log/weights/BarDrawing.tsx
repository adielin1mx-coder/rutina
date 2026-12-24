import { AnimatePresence, motion } from 'motion/react';
import type { Unit } from '@/lib/progression';
import { plateLoad, plateSpec } from '@/lib/plates';

const W = 320;
const H = 112;
const MID = H / 2;
const COLLAR = 64; // del centro al collarín
export const SLEEVE = 88; // largo de cada manga
const MAX = 84; // diámetro de un disco grande

export const thick = (size: number) => (size >= 1 ? 10 : size >= 0.6 ? 7 : 5);

/** Discos por lado a partir del peso de discos (del más pesado, junto al collarín, al más ligero). */
export function sideOf(plates: number, unit: Unit) {
  const load = plateLoad(plates, unit, 'smith');
  return load ? load.perSide.map((p) => p.w) : [];
}

/** Barra con los discos de cada lado. Los discos entran y salen deslizándose por la manga. */
export function BarDrawing({ side, unit, label }: { side: number[]; unit: Unit; label: string }) {
  let offset = 0;
  const placed = side.map((w, i) => {
    const p = plateSpec(w, unit);
    const t = thick(p.size);
    const item = { i, p, x: offset, t };
    offset += t + 1.5;
    return item;
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label}>
      <rect x={W / 2 - COLLAR - SLEEVE} y={MID - 3} width={2 * (COLLAR + SLEEVE)} height={6} rx={3} fill="#8d8f94" />
      <rect x={W / 2 - COLLAR + 8} y={MID - 3.5} width={2 * COLLAR - 16} height={7} rx={3.5} fill="#6f7176" />
      {Array.from({ length: 14 }, (_, i) => (
        <line key={i} x1={W / 2 - 34 + i * 5} x2={W / 2 - 34 + i * 5} y1={MID - 3.5} y2={MID + 3.5} stroke="#55575c" strokeWidth={1} />
      ))}
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <rect x={W / 2 + dir * COLLAR - (dir < 0 ? 7 : 0)} y={MID - 10} width={7} height={20} rx={1.5} fill="#b9bbc0" />
          <AnimatePresence initial={false}>
            {placed.map(({ i, p, x, t }) => {
              const h = MAX * p.size;
              const px = dir > 0 ? W / 2 + COLLAR + 8 + x : W / 2 - COLLAR - 8 - x - t;
              return (
                // En SVG, `x` de motion es una traslación: el disco se dibuja en su lugar y el grupo lo desliza.
                <motion.g
                  key={`${i}-${p.w}`}
                  initial={{ x: dir * 70, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: dir * 70, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                >
                  <rect x={px} y={MID - h / 2} width={t} height={h} rx={2} fill={p.color} stroke="var(--plate-edge)" strokeWidth={1.5} />
                </motion.g>
              );
            })}
          </AnimatePresence>
        </g>
      ))}
    </svg>
  );
}
