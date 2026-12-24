import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, ChevronDown, CircleDashed, Flame, Lightbulb, NotebookPen } from 'lucide-react';
import type { Exercise } from '@/data/rutina';
import { useLogger } from '@/features/log/logger-context';
import { AdviceBadge } from '@/features/log/AdviceBadge';
import { CurrentWeight } from '@/features/log/CurrentWeight';
import { advise, FST7_REPS, FST7_SETS, weightTrend } from '@/lib/progression';
import { useStore } from '@/lib/store';
import { fst7Allowed, type Block } from '@/hooks/useBlock';
import { useVariant } from '@/hooks/useVariant';
import { rotationHint, withVariant } from '@/lib/variants';
import { setPlan, techOf } from '@/lib/setPlan';
import { HowTo } from '@/features/guide/HowTo';
import { SetPlanList } from '@/features/log/SetPlanList';
import { cn } from '@/lib/utils';

/**
 * Tarjeta de ejercicio. Con `why` es una recomendación opcional: va en el color `--rec`.
 * `done` marca si ya se registró (hoy o esta semana, según la vista); hecho se muestra compacto.
 * `next` destaca el siguiente ejercicio por hacer.
 * El título es la variante de la semana; el ejercicio principal queda como referencia.
 * Es vista previa: se registra solo dentro del entrenamiento guiado. Con `editable`, lo hecho hoy se puede corregir.
 */
export function ExerciseCard({
  ex,
  index,
  block,
  why,
  done,
  next,
  editable,
}: {
  ex: Exercise;
  index: number | string;
  block: Block;
  why?: string;
  done?: boolean;
  next?: boolean;
  editable?: boolean;
}) {
  const extra = why !== undefined;
  const [open, setOpen] = useState(false);
  const logger = useLogger();
  const fst7On = useStore((s) => !!s.fst7[ex.id]) && fst7Allowed(block, ex.id);
  const { variant, count, vex, history } = useVariant(ex, block, fst7On);
  const advice = advise(vex, history, block);
  const last = history[0];
  const trend = weightTrend(history, block.first);
  const recommendedFst7 = block.fst7.some((f) => f.id === ex.id);
  const compact = done === true && !next;

  return (
    <motion.article
      layout
      className={cn(
        // Las tarjetas fuera de pantalla no se pintan hasta acercarse (content-visibility).
        'grain relative overflow-hidden rounded-2xl border bg-surface p-4 [contain-intrinsic-size:auto_340px] [content-visibility:auto] sm:p-5',
        ex.priority && !extra && !compact && 'bg-gradient-to-r from-neon-soft via-surface to-surface',
        extra && 'border-dashed border-rec/50 bg-gradient-to-r from-rec/10 via-surface to-surface',
        done && !extra && 'border-(--c)/45',
        compact && 'py-3 sm:py-3.5',
        next && 'border-(--c) ring-1 ring-(--c)/40',
      )}
    >
      {ex.priority && !extra && !compact && <span className="absolute inset-y-4 left-0 w-1 rounded-r bg-neon shadow-[0_0_14px_var(--neon)]" />}
      {extra && <span className="absolute inset-y-4 left-0 w-1 rounded-r bg-rec shadow-[0_0_14px_var(--rec)]" />}

      <div className="grid grid-cols-[2rem_1fr] gap-x-3 sm:grid-cols-[2.25rem_1fr_auto]">
        <span className={cn('font-display text-[28px] leading-none font-extrabold', extra ? 'text-rec' : next ? 'text-(--c)' : 'text-muted-foreground/70')}>
          {index}
        </span>
        <div className="min-w-0">
          {(extra || done !== undefined || next) && (
            <p className="mb-1 flex flex-wrap items-center gap-1.5 text-[12.5px] font-semibold">
              {extra && <span className="rounded-md bg-rec px-1.5 py-0.5 text-(--rec-ink)">Recomendado, opcional</span>}
              {next && <span className="rounded-md bg-(--c) px-1.5 py-0.5 text-(--c-ink)">Sigue este</span>}
              {done ? (
                <span className={cn('inline-flex items-center gap-1', extra ? 'text-rec' : 'text-(--c)')}>
                  <CheckCircle2 className="size-3.5" /> Hecho
                </span>
              ) : (
                done === false &&
                !next && (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <CircleDashed className="size-3.5" /> Pendiente
                  </span>
                )
              )}
            </p>
          )}
          <h3 className={cn('leading-snug font-semibold text-balance', compact ? 'text-[16px]' : 'text-[17px]')}>{vex.name}</h3>
          {count > 1 && !compact && (
            <p className="mt-0.5 text-[12.5px] text-muted-foreground">
              {variant === 0 ? `Principal, variante 1 de ${count}` : `Variante ${variant + 1} de ${count} de ${ex.name.toLowerCase()}`}; {rotationHint(ex)}.
            </p>
          )}
        </div>
        <div className={cn('col-start-2 mt-2 sm:col-start-3 sm:row-start-1 sm:mt-0 sm:text-right', compact && 'hidden sm:block')}>
          <p className={cn('font-display tabular leading-none font-black', compact ? 'text-[22px]' : 'text-[30px]')}>
            {fst7On ? `${FST7_SETS} × ${FST7_REPS.join('–')}` : `${ex.sets} × ${ex.reps.join('–')}`}
          </p>
          {!compact && <p className="mt-1 text-[12px] text-muted-foreground">series × reps</p>}
        </div>

        {!compact && (
          <>
            <div className="col-start-2 mt-3 flex flex-wrap gap-1.5 sm:col-span-2">
              <Chip kind="grip" rec={extra}>{vex.grip}</Chip>
              <Chip kind="effort" rec={extra}>{fst7On ? 'FST-7, 30–45 s de descanso' : ex.effort}</Chip>
              {ex.priority && <Chip kind="prio">Prioridad: {ex.priority}</Chip>}
              {recommendedFst7 && !fst7On && <Chip kind="fst">FST-7 recomendado</Chip>}
            </div>

            <SetPlanList plan={setPlan(vex, { fst7: fst7On, rampUp: block.rampUp, deload: block.deload })} later={fst7On ? undefined : techOf(ex)} className="col-start-2 mt-3 sm:col-span-2" />

            {ex.note && variant === 0 && <p className="col-start-2 mt-2.5 text-[14.5px] text-muted-foreground sm:col-span-2">{ex.note}</p>}
            {extra && (
              <p className="col-start-2 mt-2.5 flex gap-2 rounded-xl border border-rec/25 bg-rec/5 p-2.5 text-[13.5px] text-foreground/80 sm:col-span-2">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-rec" />
                {why}
              </p>
            )}

            {trend && (
              <div className="col-start-2 mt-3 sm:col-span-2">
                <CurrentWeight trend={trend} reps={trend.reps} color={extra ? 'var(--rec)' : 'var(--neon)'} />
              </div>
            )}
          </>
        )}

        <div className={cn('col-start-2 flex flex-wrap items-center gap-2 sm:col-span-2', compact ? 'mt-2.5' : 'mt-4')}>
          {done && editable && (
            <button
              onClick={() => logger.open(ex)}
              className="inline-flex h-9 items-center gap-2 rounded-full border bg-surface-2 px-4 text-sm font-semibold text-foreground transition active:scale-95"
            >
              <NotebookPen className="size-4" /> Editar
            </button>
          )}
          {last ? (
            <AdviceBadge advice={advice} />
          ) : (
            !compact && <span className="text-[13px] text-muted-foreground">Sin registros de esta variante</span>
          )}
        </div>

        {!compact && <HowTo ex={ex} variant={variant} className="col-span-full mt-2" />}

        {!compact && count > 1 && (
          <>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className={cn('col-start-2 mt-3 inline-flex w-fit items-center gap-1 text-[14px] font-semibold sm:col-span-2', extra ? 'text-rec' : 'text-neon')}
            >
              Rotación de variantes
              <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.ol
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="col-start-2 overflow-hidden sm:col-span-2"
                >
                  {Array.from({ length: count }, (_, i) => {
                    const v = withVariant(ex, i);
                    return (
                      <li key={i} className={cn('mt-2 flex gap-2 text-[14.5px]', i !== variant && 'text-foreground/70')}>
                        <span className={cn('mt-2 size-1.5 shrink-0 rounded-full', i === variant ? (extra ? 'bg-rec' : 'bg-neon') : 'bg-foreground/25')} />
                        <span>
                          {v.name} <span className="text-muted-foreground">({v.grip.toLowerCase()})</span>
                          {i === variant && <span className={cn('ml-1.5 text-[12.5px] font-semibold', extra ? 'text-rec' : 'text-neon')}>esta semana</span>}
                        </span>
                      </li>
                    );
                  })}
                </motion.ol>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </motion.article>
  );
}

function Chip({ kind, rec, children }: { kind: 'grip' | 'effort' | 'prio' | 'fst'; rec?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[13px] font-medium',
        kind === 'grip' && 'border-border bg-surface-2',
        kind === 'effort' && (rec ? 'border-rec bg-rec text-(--rec-ink)' : 'border-neon bg-neon text-(--neon-ink)'),
        kind === 'prio' && 'border-dashed border-neon text-neon',
        kind === 'fst' && 'border-warn/50 text-warn',
      )}
    >
      {kind === 'grip' && <span className={cn('size-1.5 rounded-full', rec ? 'bg-rec' : 'bg-neon')} />}
      {kind === 'fst' && <Flame className="size-3.5" />}
      {children}
    </span>
  );
}
