import { motion } from 'motion/react';
import { fmtWeight, type Unit } from '@/lib/progression';
import { STACK, stackSelection } from '@/lib/equipment';
import { cn } from '@/lib/utils';

const ROW = 11; // alto de cada placa
const GAP = 2;
const TOP = 34; // espacio para la polea
const PLATE_W = 92;
const X0 = 30;

/**
 * Pila de placas de polea o máquina. Toca una placa: el seguro se desliza hasta ella y
 * todas las de arriba se levantan juntas. La pesa extra suma media placa.
 */
export default function WeightStack({ weight, unit, onChange }: { weight: number; unit: Unit; onChange: (w: number) => void }) {
  const { step, plates, extra: extraW } = STACK[unit];
  const sel = stackSelection(weight, unit);
  const rows = Math.min(30, Math.max(plates, sel.pinned + 2));
  const height = TOP + rows * (ROW + GAP) + 8;
  const pinY = TOP + Math.max(0, sel.pinned - 1) * (ROW + GAP) + ROW / 2;

  const pick = (n: number) => {
    onChange(n * step + (sel.extra ? extraW : 0));
    navigator.vibrate?.(6);
  };
  const toggleExtra = () => {
    onChange(sel.pinned * step + (sel.extra ? 0 : extraW));
    navigator.vibrate?.(6);
  };

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,46%)_minmax(0,1fr)] items-start gap-3">
      <svg viewBox={`0 0 160 ${height}`} className="h-auto w-full" role="img" aria-label={`Pila con el seguro en ${fmtWeight(sel.pinned * step)} ${unit}${sel.extra ? ` más la pesa extra de ${fmtWeight(extraW)}` : ''}`}>
        {/* Polea y cable */}
        <circle cx={X0 + PLATE_W / 2} cy={14} r={10} fill="#2a2a2e" stroke="#8d8f94" strokeWidth={2} />
        <circle cx={X0 + PLATE_W / 2} cy={14} r={2.5} fill="#8d8f94" />
        {/* Guías */}
        {[X0 + 10, X0 + PLATE_W - 10].map((x) => (
          <rect key={x} x={x - 1.5} y={TOP - 6} width={3} height={height - TOP} rx={1.5} fill="#3a3a3f" />
        ))}
        {/* Lo que se levanta: placas de arriba hasta el seguro */}
        <motion.g animate={{ y: sel.pinned ? -4 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 26 }}>
          <line x1={X0 + PLATE_W / 2} x2={X0 + PLATE_W / 2} y1={24} y2={TOP} stroke="var(--foreground)" strokeWidth={1.5} />
          {sel.extra && <rect x={X0 + PLATE_W / 2 - 14} y={TOP - 10} width={28} height={7} rx={2} fill="var(--warn)" />}
        </motion.g>
        {Array.from({ length: rows }, (_, i) => {
          const n = i + 1;
          const on = n <= sel.pinned;
          const y = TOP + i * (ROW + GAP);
          return (
            <motion.g
              key={i}
              animate={{ y: on ? -4 : 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26, delay: on ? i * 0.008 : 0 }}
              onClick={() => pick(n)}
              className="cursor-pointer"
            >
              <rect x={X0} y={y} width={PLATE_W} height={ROW} rx={2} fill={on ? 'var(--c, var(--neon))' : '#232327'} opacity={on ? 0.9 : 1} />
              <rect x={X0 + PLATE_W / 2 - 3} y={y + ROW / 2 - 1.5} width={6} height={3} rx={1.5} fill="#0a0a0b" />
              <text x={X0 + PLATE_W + 6} y={y + ROW - 2} fontSize={9} fill={on ? 'var(--foreground)' : 'var(--muted-foreground)'} className="tabular">
                {fmtWeight(n * step)}
              </text>
              {/* Zona de toque más grande que la placa */}
              <rect x={0} y={y - GAP / 2} width={160} height={ROW + GAP} fill="transparent" />
            </motion.g>
          );
        })}
        {/* Seguro */}
        <motion.g initial={false} animate={{ y: pinY, opacity: sel.pinned ? 1 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
          <rect x={X0 - 22} y={-2.5} width={26} height={5} rx={2.5} fill="var(--foreground)" />
          <circle cx={X0 - 24} cy={0} r={5} fill="var(--foreground)" />
        </motion.g>
      </svg>

      <div className="space-y-3 pt-1">
        <p className="text-[13px] text-muted-foreground">Toca una placa para poner el seguro. Cada placa: {fmtWeight(step)} {unit}.</p>
        <p className="font-display tabular text-[clamp(28px,9vw,40px)] leading-none font-black">
          {fmtWeight(weight)} <span className="text-[20px] text-muted-foreground">{unit}</span>
        </p>
        <button
          type="button"
          onClick={toggleExtra}
          aria-pressed={sel.extra}
          className={cn('min-h-11 w-full rounded-xl border px-2 py-1.5 text-[13px] leading-tight font-semibold transition active:scale-95', sel.extra ? 'border-warn bg-warn/15 text-warn' : 'bg-surface text-muted-foreground')}
        >
          {sel.extra ? 'Con' : 'Sin'} pesa extra (+{fmtWeight(extraW)} {unit})
        </button>
      </div>
    </div>
  );
}
