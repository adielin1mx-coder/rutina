import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { ArrowRight, CircleSlash, Flame, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';
import { fst7Allowed, type Block } from '@/hooks/useBlock';
import { unlockAudio } from '@/lib/beep';
import { playFx } from '@/lib/fx';
import { setPlan } from '@/lib/setPlan';
import { advise, FST7_REPS, increment, startingWeight, weightTrend, type Unit } from '@/lib/progression';
import { historyOf, saveSession, setUnit, useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { scheduledVariant, variantCount, withVariant } from '@/lib/variants';
import { convertRows, prefillRir, rowsComplete, saveDraft, startRest, type Row, type Step, type Workout } from '@/lib/workout';
import { AdviceBox } from '@/features/log/AdviceBadge';
import { CurrentWeight } from '@/features/log/CurrentWeight';
import { HowTo } from '@/features/guide/HowTo';
import { emptyRow, SetRows } from '@/features/log/set-editor';
import { SkipSheet } from './SkipSheet';
import { RestBanner } from './Timers';
import { WarmupCard } from './WarmupCard';

/** Un ejercicio del entrenamiento: consejo, series por marcar y descanso. */
export function ExerciseStep({
  step,
  position,
  workout,
  block,
  warmup,
  onDone,
  onSkip,
}: {
  step: Step;
  position: [number, number] | null;
  workout: Workout;
  block: Block;
  /** Es el primer ejercicio del día: muestra las series de aproximación. */
  warmup: boolean;
  onDone: () => void;
  onSkip: (reason: string) => void;
}) {
  const { ex } = step;
  const date = workout.date;
  const sessions = useStore((s) => s.sessions);
  const unitPref = useStore((s) => s.units[ex.id]);
  const fst7 = useStore((s) => !!s.fst7[ex.id]) && fst7Allowed(block, ex.id);
  const draft = workout.drafts[ex.id];
  const [variant, setVariant] = useState(() => (fst7 ? 0 : (draft?.variant ?? scheduledVariant(ex, block))));
  const vex = withVariant(ex, variant);
  const history = useMemo(() => historyOf(sessions, ex.id, false, variant), [sessions, ex.id, variant]);
  const advice = advise(vex, history, block);
  const trend = weightTrend(history, block.first);
  const unit: Unit = unitPref ?? history[0]?.unit ?? historyOf(sessions, ex.id, true)[0]?.unit ?? 'kg';
  const plan = setPlan(vex, { fst7, rampUp: block.rampUp, deload: block.deload });
  const target = plan.length;
  const reps: [number, number] = fst7 ? FST7_REPS : ex.reps;
  const step_ = increment(vex.equip, unit);

  const initialRows = () => {
    const w = startingWeight(vex, history, unit, fst7 ? undefined : advice);
    return prefillRir(ex, Array.from({ length: target }, () => emptyRow(w)), plan);
  };
  const [rows, setRowsState] = useState<Row[]>(() => 
    // Si la unidad cambió desde el borrador, el peso se convierte con ella.
    draft && draft.variant === variant && draft.rows.length ? convertRows(draft.rows, draft.unit ?? unit, unit, vex.equip) : initialRows(),
  );
  const [skipOpen, setSkipOpen] = useState(false);

  // Cambiar de variante reinicia las series (con el peso de esa variante).
  useEffect(() => {
    if (draft && draft.variant === variant) return;
    setRowsState(initialRows());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  // Todo cambio queda guardado: si la app se cierra, se retoma aquí.
  useEffect(() => {
    saveDraft(ex.id, { variant, unit, rows });
  }, [ex.id, variant, unit, rows]);

  const setRows = (fn: (r: Row[]) => Row[]) => setRowsState((r) => fn(r));
  const confirm = (i: number) => {
    setRowsState((r) => r.map((row, j) => (j === i ? { ...row, done: !row.done } : row)));
    if (!rows[i].done) {
      // Dentro del toque: es cuando el navegador deja preparar el sonido del descanso.
      unlockAudio();
      playFx('set');
      startRest(fst7 ? 30 : vex.kind === 'isolation' ? 90 : 120);
      navigator.vibrate?.(10);
    }
  };
  const complete = rowsComplete(rows, target);
  const remaining = rows.slice(0, target).filter((r) => !r.done).length;

  const finish = () => {
    const sets = rows
      .filter((r) => r.done)
      .map((r) => ({ w: Number(r.w), reps: Math.round(Number(r.reps)), rir: Number(r.rir) }));
    saveSession({
      id: `${date}-${ex.id}${fst7 ? '-fst7' : ''}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      exerciseId: ex.id,
      unit,
      fst7,
      sets,
      ts: Date.now(),
      variant,
    });
    const after = advise(vex, fst7 ? history : [{ id: 'tmp', date, exerciseId: ex.id, unit, fst7, sets, ts: 0, variant }, ...history], block);
    toast.success(`${vex.name}: guardado`, { description: fst7 ? 'FST-7 registrado.' : `Próxima vez: ${after.title}` });
    onDone();
  };

  const n = variantCount(ex);
  const scheduled = scheduledVariant(ex, block);

  return (
    <section data-shake className="space-y-4">
      <div>
        <p className="text-[13px] font-semibold text-(--c)">
          {position ? `Ejercicio ${position[0]} de ${position[1]}` : 'Recomendado, opcional'}
          {fst7 && <span className="ml-2 inline-flex items-center gap-1 text-warn"><Flame className="size-3.5" /> FST-7</span>}
        </p>
        <h1 className="font-display mt-1 text-[clamp(34px,9vw,46px)] leading-[0.95] font-black">{vex.name}</h1>
        <p className="mt-2 text-[14px] text-muted-foreground">
          <span className="font-display tabular text-[22px] font-black text-foreground">
            {target} × {reps[0]}–{reps[1]}
          </span>{' '}
          {vex.grip.toLowerCase()}. {fst7 ? '30–45 s de descanso.' : block.deload ? 'Descarga: RIR 3–4, sin técnicas.' : block.rampUp ? 'Arranque: RIR 1–2, sin técnicas.' : `${ex.effort}.`}
        </p>
        {step.why && (
          <p className="mt-2 flex gap-2 rounded-xl border border-rec/25 bg-rec/5 p-2.5 text-[13.5px] text-foreground/80">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-rec" />
            {step.why}
          </p>
        )}
      </div>

      {!fst7 && n > 1 && (
        <div role="radiogroup" aria-label="Variante" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {Array.from({ length: n }, (_, i) => (
            <button
              key={i}
              role="radio"
              aria-checked={variant === i}
              onClick={() => setVariant(i)}
              disabled={rows.some((r) => r.done)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-left text-[13px] leading-tight transition-colors disabled:opacity-40',
                variant === i ? 'border-foreground/40 bg-foreground text-background' : 'bg-surface text-muted-foreground',
              )}
            >
              <span className="font-semibold">{withVariant(ex, i).name}</span>
              {i === scheduled && <span className={cn('block text-[11px]', variant === i ? 'text-background/70' : 'text-muted-foreground/80')}>Esta semana</span>}
            </button>
          ))}
        </div>
      )}

      <HowTo ex={ex} variant={variant} />

      {!fst7 && trend && <CurrentWeight trend={trend} reps={trend.reps} />}
      {!fst7 && <AdviceBox advice={advice} />}

      <div className="inline-flex rounded-full border bg-surface p-1">
        {(['kg', 'lb'] as Unit[]).map((u) => (
          <button
            key={u}
            onClick={() => {
              if (u === unit) return;
              setRowsState((r) => convertRows(r, unit, u, vex.equip));
              setUnit(ex.id, u);
            }}
            disabled={rows.some((r) => r.done)}
            className={cn('rounded-full px-4 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50', unit === u ? 'bg-neon text-(--neon-ink)' : 'text-muted-foreground')}
          >
            {u}
          </button>
        ))}
      </div>

      {warmup && !fst7 && <WarmupCard ex={vex} unit={unit} work={Number(rows[0]?.w) || 0} />}

      <SetRows ex={vex} unit={unit} rows={rows} setRows={setRows} step={step_} reps={reps} placeholders={(history[0]?.sets ?? []).map((s) => s.reps)} plan={plan} onConfirm={confirm} allowAddRemove={false} />

      <div className="sticky bottom-0 -mx-4 space-y-2 bg-gradient-to-t from-background via-background to-transparent px-4 pt-6 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)]">
        <RestBanner workout={workout} />
        <button
          onClick={finish}
          disabled={!complete}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-(--c) text-[17px] font-bold text-(--c-ink) shadow-[0_10px_30px_-10px_var(--c)] transition active:scale-[0.98] disabled:bg-surface-2 disabled:text-muted-foreground disabled:shadow-none"
        >
          {complete ? (
            <>
              {step.optional ? 'Guardar' : 'Siguiente ejercicio'} <ArrowRight className="size-5" />
            </>
          ) : (
            `Marca ${remaining} ${remaining === 1 ? 'serie' : 'series'} con peso, reps y RIR`
          )}
        </button>
        {!step.optional && (
          <button onClick={() => setSkipOpen(true)} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-semibold text-muted-foreground">
            <CircleSlash className="size-4" /> No puedo hacerlo
          </button>
        )}
      </div>

      <AnimatePresence>
        {skipOpen && (
          <SkipSheet
            canChangeVariant={!fst7 && n > 1 && !rows.some((r) => r.done)}
            onVariant={() => {
              setSkipOpen(false);
              setVariant((v) => (v + 1) % n);
              toast('Cambiaste de variante', { description: 'Registra esta variante para seguir.' });
            }}
            onSkip={(reason) => {
              setSkipOpen(false);
              onSkip(reason);
            }}
            onClose={() => setSkipOpen(false)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
