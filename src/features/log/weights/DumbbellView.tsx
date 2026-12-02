import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { fmtWeight, type Unit } from '@/lib/progression';
import { dumbbellColor, dumbbellRack } from '@/lib/equipment';
import { cn } from '@/lib/utils';
import { inkOn } from '@/lib/theme';

const W = 300;
const H = 120;
const MID = H / 2;

/**
 * Mancuerna que crece y cambia de color según el peso que agarras (misma escala que los discos).
 * Debajo, el rack con el color de cada una: toca una y la de arriba cambia con un resorte y un rebote.
 * El peso es por mancuerna.
 */
export default function DumbbellView({ weight, unit, onChange }: { weight: number; unit: Unit; onChange: (w: number) => void }) {
  const rack = dumbbellRack(unit);
  const max = rack[rack.length - 1];
  const share = Math.sqrt(Math.min(1, Math.max(0, weight) / max));
  const headH = 34 + 62 * share; // alto de cada cabeza
  const headW = 14 + 26 * share; // grosor de cada cabeza
  const rail = useRef<HTMLDivElement>(null);
  const color = weight > 0 ? dumbbellColor(weight, unit) : '#2b2b30';

  // Lleva a la vista la mancuerna elegida en el rack.
  useEffect(() => {
    // Solo desplaza el rack en horizontal (scrollIntoView movería también el cajón).
    const box = rail.current;
    const el = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [weight, unit]);

  const spring = { type: 'spring', stiffness: 260, damping: 20 } as const;
  const head = (side: -1 | 1) => (
    <motion.rect
      initial={false}
      animate={{ attrX: side < 0 ? W / 2 - 48 - headW : W / 2 + 48, attrY: MID - headH / 2, width: headW, height: headH, fill: color }}
      transition={{ ...spring, fill: { duration: 0.35 } }}
      rx={6}
      stroke="rgb(255 255 255 / 0.35)"
      strokeWidth={1.5}
    />
  );

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Mancuerna de ${fmtWeight(weight)} ${unit}`}>
        <rect x={W / 2 - 52} y={MID - 5} width={104} height={10} rx={5} fill="#8d8f94" />
        {Array.from({ length: 10 }, (_, i) => (
          <line key={i} x1={W / 2 - 25 + i * 5.5} x2={W / 2 - 25 + i * 5.5} y1={MID - 5} y2={MID + 5} stroke="#5d5f64" strokeWidth={1} />
        ))}
        {/* Brillo del color debajo de la mancuerna */}
        <motion.ellipse cx={W / 2} cy={MID + 50} rx={110} ry={8} initial={false} animate={{ fill: color, opacity: weight > 0 ? 0.25 : 0 }} transition={{ duration: 0.35 }} style={{ filter: 'blur(6px)' }} />
        {/* Rebote al cambiar de mancuerna */}
        <motion.g key={weight} initial={{ scale: 0.92 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 14 }} style={{ originX: '50%', originY: '50%' }}>
          {head(-1)}
          {head(1)}
        </motion.g>
        <text x={W / 2} y={MID - 12} textAnchor="middle" fontSize={20} fontWeight={800} fill="var(--foreground)" className="tabular">
          {fmtWeight(weight)}
        </text>
      </svg>
      <p className="-mt-1 text-center text-[12.5px] text-muted-foreground">{unit} por mancuerna</p>

      <div ref={rail} className="no-scrollbar mt-2 flex snap-x gap-2 overflow-x-auto px-3 pb-1 [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)]" role="group" aria-label="Rack de mancuernas">
        {rack.map((w) => {
          const on = Math.abs(w - weight) < 1e-6;
          const c = dumbbellColor(w, unit);
          return (
            <button
              key={w}
              type="button"
              aria-pressed={on}
              onClick={() => {
                onChange(w);
                navigator.vibrate?.(6);
              }}
              style={on ? { background: c, color: inkOn(c), borderColor: c } : { boxShadow: `inset 0 -3px 0 ${c}` }}
              className={cn(
                'tabular h-11 min-w-13 shrink-0 snap-center overflow-hidden rounded-xl border px-2 text-[15px] font-semibold transition active:scale-95',
                !on && 'bg-surface text-muted-foreground',
              )}
            >
              {fmtWeight(w)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
