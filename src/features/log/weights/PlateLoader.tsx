import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, Undo2 } from 'lucide-react';
import { fmtWeight, type Unit } from '@/lib/progression';
import { plateLoad, platesTotal, plateSpec, plateSpecs } from '@/lib/plates';
import { cn } from '@/lib/utils';

const W = 320;
const H = 112;
const MID = H / 2;
const COLLAR = 64; // del centro al collarín
const SLEEVE = 88; // largo de cada manga
const MAX = 84; // diámetro de un disco grande

const thick = (size: number) => (size >= 1 ? 10 : size >= 0.6 ? 7 : 5);

/** Discos por lado a partir del peso de discos (del más pesado, junto al collarín, al más ligero). */
function fromTotal(plates: number, unit: Unit) {
  const load = plateLoad(plates, unit, 'smith');
  return load ? load.perSide.map((p) => p.w) : [];
}

/**
 * Barra con discos. El peso anotado es el total de discos (los dos lados). Cada botón agrega un par
 * (uno por lado) que entra deslizándose a la manga; "Quitar" saca el último par.
 * La barra (20 kg / 45 lb) solo se suma para mostrar el total levantado.
 */
export default function PlateLoader({ weight, unit, bar, onChange }: { weight: number; unit: Unit; bar: number; onChange: (w: number) => void }) {
  const [side, setSide] = useState<number[]>(() => fromTotal(weight, unit));

  // Si el peso cambia desde afuera (teclado, − / +, otra serie), se reacomodan los discos.
  useEffect(() => {
    if (Math.abs(platesTotal(side) - weight) > 1e-6) setSide(fromTotal(weight, unit));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weight, unit, bar]);

  const used = side.reduce((n, w) => n + thick(plateSpec(w, unit).size) + 1.5, 0);
  const set = (next: number[]) => {
    setSide(next);
    onChange(platesTotal(next));
    navigator.vibrate?.(6);
  };
  const add = (w: number) => {
    if (used + thick(plateSpec(w, unit).size) > SLEEVE - 6) return;
    set([...side, w]);
  };

  let offset = 0;
  const placed = side.map((w, i) => {
    const p = plateSpec(w, unit);
    const t = thick(p.size);
    const item = { i, p, x: offset, t };
    offset += t + 1.5;
    return item;
  });
  const label = `${fmtWeight(weight)} ${unit} de discos${side.length ? `: ${side.map(fmtWeight).join(' + ')} por lado` : ''}${bar ? `; con la barra, ${fmtWeight(weight + bar)} ${unit}` : ''}`;

  return (
    <div>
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
                    <rect x={px} y={MID - h / 2} width={t} height={h} rx={2} fill={p.color} stroke="var(--popover)" strokeWidth={1.5} />
                  </motion.g>
                );
              })}
            </AnimatePresence>
          </g>
        ))}
      </svg>

      <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
        <span>
          <span className="font-semibold">Por lado:</span> <span className="tabular">{side.length ? side.map(fmtWeight).join(' + ') : 'sin discos'}</span>
        </span>
        <span className="text-muted-foreground">
          {bar ? (
            <>
              Con barra: <span className="tabular font-semibold text-foreground">{fmtWeight(weight + bar)} {unit}</span>
            </>
          ) : (
            'Sin contar la barra'
          )}
        </span>
      </p>

      <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-8" role="group" aria-label="Agregar un par de discos">
        {plateSpecs(unit).map((p) => (
          <button
            key={p.w}
            type="button"
            onClick={() => add(p.w)}
            className="flex h-12 min-w-0 items-center justify-center gap-1 rounded-xl border bg-surface-2 px-1 text-[14px] font-semibold transition active:scale-95"
            aria-label={`Agregar disco de ${fmtWeight(p.w)} ${unit} por lado`}
          >
            <span className="rounded-full ring-1 ring-white/20" style={{ background: p.color, width: 8 + 10 * p.size, height: 8 + 10 * p.size }} />
            <span className="tabular">{fmtWeight(p.w)}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => side.length && set(side.slice(0, -1))}
          disabled={!side.length}
          className={cn('flex h-12 min-w-0 items-center justify-center gap-1 rounded-xl border bg-surface-2 px-1 text-[13px] font-medium text-muted-foreground transition active:scale-95 disabled:opacity-40')}
        >
          <Undo2 className="size-4" /> Quitar
        </button>
        {side.length > 1 && (
          <button
            type="button"
            onClick={() => set([])}
            className="flex h-12 min-w-0 items-center justify-center gap-1 rounded-xl border bg-surface-2 px-1 text-[13px] font-medium text-muted-foreground transition active:scale-95"
          >
            <RotateCcw className="size-4" /> Vaciar
          </button>
        )}
      </div>
    </div>
  );
}
