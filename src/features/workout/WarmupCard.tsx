import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Flame } from 'lucide-react';
import type { Exercise } from '@/data/rutina';
import { BarDrawing, sideOf } from '@/features/log/weights/BarDrawing';
import { pickerKind } from '@/lib/equipment';
import { fmtWeight, liftedBar, type Unit } from '@/lib/progression';
import { cn } from '@/lib/utils';
import { warmupSets } from '@/lib/warmup';

/**
 * Series de aproximación antes del primer ejercicio. Se calculan con el peso de la primera serie y
 * no se guardan: no cuentan para el volumen ni para la progresión.
 */
export function WarmupCard({ ex, unit, work }: { ex: Exercise; unit: Unit; work: number }) {
  const [open, setOpen] = useState(true);
  const [done, setDone] = useState<number[]>([]);
  const sets = warmupSets(work, unit, ex.equip);
  if (ex.equip === 'bodyweight') return null;
  const bar = liftedBar(ex.equip, unit);
  const plates = pickerKind(ex) === 'plates';
  const next = sets.find((s) => !done.includes(s.pct));

  return (
    <section className="rounded-2xl border bg-surface p-3.5" aria-label="Calentamiento">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-9 w-full items-center gap-2 text-left">
        <Flame className="size-5 shrink-0 text-warn" />
        <span className="flex-1 font-semibold">Calentamiento</span>
        {sets.length > 0 && (
          <span className="tabular text-[13px] text-muted-foreground">
            {sets.filter((s) => done.includes(s.pct)).length} de {sets.length}
          </span>
        )}
        <ChevronDown className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            {sets.length === 0 ? (
              <p className="pt-1 text-[13.5px] text-muted-foreground">
                {work > 0 ? 'Con este peso basta una serie ligera de aproximación.' : 'Anota el peso de la primera serie y aquí salen las de aproximación.'}
              </p>
            ) : (
              <>
                {plates && next && (
                  <div className="mx-auto max-w-[300px]">
                    <BarDrawing side={sideOf(next.w, unit)} unit={unit} label={`Serie al ${next.pct}%: ${sideOf(next.w, unit).map(fmtWeight).join(' + ') || 'sin discos'} por lado`} />
                  </div>
                )}
                <ul className="mt-2 space-y-1.5">
                  {sets.map((s) => {
                    const isDone = done.includes(s.pct);
                    const side = plates ? sideOf(s.w, unit) : [];
                    return (
                      <li key={s.pct}>
                        <button
                          type="button"
                          aria-pressed={isDone}
                          onClick={() => setDone((d) => (isDone ? d.filter((x) => x !== s.pct) : [...d, s.pct]))}
                          className={cn('flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 py-1.5 text-left transition-colors', isDone ? 'border-ok/40 bg-ok/5' : 'bg-surface-2')}
                        >
                          <span className="tabular w-9 text-[13px] text-muted-foreground">{s.pct}%</span>
                          <span className="min-w-0 flex-1">
                            <span className="tabular font-semibold">
                              {bar && s.w === 0 ? `Barra sola (${bar} ${unit})` : `${fmtWeight(s.w)} ${unit}`} × {s.reps}
                            </span>
                            {side.length > 0 && <span className="tabular block text-[12.5px] text-muted-foreground">Por lado: {side.map(fmtWeight).join(' + ')}</span>}
                          </span>
                          <span className={cn('grid size-7 shrink-0 place-items-center rounded-full border', isDone ? 'border-ok bg-ok text-background' : 'text-transparent')}>
                            <Check className="size-4" strokeWidth={3} />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-2 text-[12.5px] text-muted-foreground">No se guardan ni cuentan como series de trabajo.</p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
