import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { fmtWeight, type Unit } from '@/lib/progression';
import { dumbbellRack } from '@/lib/equipment';
import { cn } from '@/lib/utils';

const W = 300;
const H = 120;
const MID = H / 2;

/**
 * Mancuerna que crece según el peso que agarras. Debajo, el rack: toca una mancuerna
 * y la de arriba cambia de tamaño con un resorte. El peso es por mancuerna.
 */
export default function DumbbellView({ weight, unit, onChange }: { weight: number; unit: Unit; onChange: (w: number) => void }) {
  const rack = dumbbellRack(unit);
  const max = rack[rack.length - 1];
  const share = Math.sqrt(Math.min(1, Math.max(0, weight) / max));
  const headH = 34 + 62 * share; // alto de cada cabeza
  const headW = 14 + 26 * share; // grosor de cada cabeza
  const rail = useRef<HTMLDivElement>(null);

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
      animate={{ attrX: side < 0 ? W / 2 - 48 - headW : W / 2 + 48, attrY: MID - headH / 2, width: headW, height: headH }}
      transition={spring}
      rx={6}
      fill="#2b2b30"
      stroke="#8d8f94"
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
        {head(-1)}
        {head(1)}
        <text x={W / 2} y={MID - 12} textAnchor="middle" fontSize={20} fontWeight={800} fill="var(--foreground)" className="tabular">
          {fmtWeight(weight)}
        </text>
      </svg>
      <p className="-mt-1 text-center text-[12.5px] text-muted-foreground">{unit} por mancuerna</p>

      <div ref={rail} className="no-scrollbar mt-2 flex snap-x gap-2 overflow-x-auto px-3 pb-1 [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)]" role="group" aria-label="Rack de mancuernas">
        {rack.map((w) => {
          const on = Math.abs(w - weight) < 1e-6;
          return (
            <button
              key={w}
              type="button"
              aria-pressed={on}
              onClick={() => {
                onChange(w);
                navigator.vibrate?.(6);
              }}
              className={cn(
                'tabular h-11 min-w-13 shrink-0 snap-center rounded-xl border px-2 text-[15px] font-semibold transition active:scale-95',
                on ? 'border-foreground/40 bg-foreground text-background' : 'bg-surface text-muted-foreground',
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
