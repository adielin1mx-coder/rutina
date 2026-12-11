import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, CircleSlash, Flame, Lightbulb, Pause, Trophy, X } from 'lucide-react';
import { toast } from 'sonner';
import { dayOf, recsOf } from '@/data/programas';
import { exerciseById } from '@/data/catalog';
import { WEEK } from '@/data/schedule';
import { fst7Allowed, type Block } from '@/hooks/useBlock';
import { isoDate } from '@/lib/date';
import { setPlan } from '@/lib/setPlan';
import { advise, FST7_REPS, fmtWeight, increment, weightTrend, type Unit } from '@/lib/progression';
import { historyOf, saveSession, setUnit, useStore } from '@/lib/store';
import { typeOf, typeVars, usePrefs } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { scheduledVariant, variantCount, withVariant } from '@/lib/variants';
import {
  endWorkout,
  goToStep,
  patchWorkout,
  pauseWorkout,
  programOfWorkout,
  startRest,
  prefillRir,
  rowsComplete,
  saveDraft,
  skipExercise,
  summaryOf,
  useWorkout,
  workoutPlan,
  type Row,
  type Step,
  type Workout,
} from '@/lib/workout';
import { AdviceBox } from '@/features/log/AdviceBadge';
import { CurrentWeight } from '@/features/log/CurrentWeight';
import { HowTo } from '@/features/guide/HowTo';
import { RestBanner, WorkoutClocks } from './Timers';
import { emptyRow, SetRows } from '@/features/log/set-editor';

const REASONS = ['Máquina ocupada', 'Molestia o dolor', 'Sin tiempo', 'Otro'];

/** ¿Ya hay registro de este ejercicio hoy? */
const loggedToday = (sessions: Record<string, { exerciseId: string; date: string }>, id: string, date: string) =>
  Object.values(sessions).some((s) => s.exerciseId === id && s.date === date);

/**
 * Entrenamiento guiado a pantalla completa. Un ejercicio a la vez, en orden:
 * no se avanza sin marcar cada serie con peso, reps y RIR. Se puede pausar y continuar.
 */
export function WorkoutView({ block, today }: { block: Block; today: Date }) {
  const workout = useWorkout();
  const { showRecs } = usePrefs();
  const sessions = useStore((s) => s.sessions);
  const scroller = useRef<HTMLDivElement>(null);

  // La página de atrás no se desplaza mientras entrenas; cada paso nuevo empieza arriba.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [workout?.index, workout?.phase]);

  if (!workout || !workout.open) return null;
  const day = dayOf(workout.dayId, programOfWorkout(workout));
  const plan = workoutPlan(day, showRecs ? recsOf(day) : []);
  const date = workout.date;
  const mainCount = plan.filter((p) => !p.optional).length;
  const step = plan[workout.index];

  /** Siguiente paso obligatorio pendiente (salta lo ya registrado hoy o saltado). */
  const nextFrom = (from: number) => {
    for (let i = from; i < mainCount; i++) if (!loggedToday(sessions, plan[i].ex.id, date) && !workout.skipped[plan[i].ex.id]) return i;
    return mainCount;
  };
  const advance = () => {
    const optional = step?.optional;
    const next = optional ? mainCount : nextFrom(workout.index + 1);
    if (next < mainCount) goToStep({ index: next });
    else goToStep({ index: mainCount, phase: plan.length > mainCount ? 'recs' : 'summary' });
  };

  return (
    <div ref={scroller} className="fixed inset-0 z-50 overflow-y-auto bg-background" style={typeVars(typeOf(day))} role="dialog" aria-modal="true" aria-label={`Entrenamiento de ${day.title}`}>
      <header className="sticky top-0 z-10 border-b border-white/5 bg-background/85 backdrop-blur-xl" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <div className="mx-auto flex h-16 max-w-xl items-center justify-between gap-3 px-4">
          <div className="min-w-0">
            <p className="font-display text-[22px] leading-none font-black uppercase">
              <span className="text-(--c)">{day.title}</span> <span className="text-foreground/60">{day.heavy ? 'fuerza' : ''}</span>
            </p>
            {workout.phase !== 'summary' && <WorkoutClocks workout={workout} showStep={workout.phase === 'main'} />}
          </div>
          <button
            onClick={() => (workout.phase === 'summary' ? patchWorkout({ open: false }) : pauseWorkout())}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border bg-surface px-3 text-[13px] font-semibold"
          >
            {workout.phase === 'summary' ? <X className="size-4" /> : <Pause className="size-4" />}
            {workout.phase === 'summary' ? 'Cerrar' : 'Pausar'}
          </button>
        </div>
        <ProgressStrip plan={plan} mainCount={mainCount} workout={workout} sessions={sessions} />
      </header>

      <main className="mx-auto max-w-xl px-4 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${workout.phase}-${workout.index}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {workout.phase === 'main' && step && (
              <ExerciseStep
                key={step.ex.id}
                step={step}
                position={step.optional ? null : [workout.index + 1, mainCount]}
                workout={workout}
                block={block}
                today={today}
                onDone={advance}
                onSkip={(reason) => {
                  skipExercise(step.ex.id, reason);
                  toast(`${step.ex.name}: saltado`, { description: reason });
                  advance();
                }}
              />
            )}
            {workout.phase === 'recs' && (
              <RecsChooser
                plan={plan}
                mainCount={mainCount}
                done={(id) => loggedToday(sessions, id, date)}
                onPick={(i) => goToStep({ index: i, phase: 'main' })}
                onFinish={() => goToStep({ phase: 'summary' })}
              />
            )}
            {workout.phase === 'summary' && <SummaryView plan={plan} workout={workout} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

/* ---------- Tira de avance ---------- */

function ProgressStrip({ plan, mainCount, workout, sessions }: { plan: Step[]; mainCount: number; workout: Workout; sessions: Record<string, { exerciseId: string; date: string }> }) {
  const main = plan.slice(0, mainCount);
  const done = main.filter((p) => loggedToday(sessions, p.ex.id, workout.date)).length;
  return (
    <div className="mx-auto max-w-xl px-4 pb-2.5">
      <div className="flex gap-1" aria-label={`${done} de ${mainCount} ejercicios registrados`}>
        {main.map((p, i) => {
          const isDone = loggedToday(sessions, p.ex.id, workout.date);
          const skipped = !!workout.skipped[p.ex.id];
          const current = workout.phase === 'main' && i === workout.index;
          return (
            <span
              key={p.ex.id}
              title={p.ex.name}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                isDone ? 'bg-(--c)' : skipped ? 'bg-warn/70' : current ? 'bg-foreground' : 'bg-surface-2',
              )}
            />
          );
        })}
      </div>
      <p className="mt-1.5 flex justify-between text-[12px] text-muted-foreground">
        <span className="tabular">
          {done} de {mainCount} hechos
          {Object.keys(workout.skipped).length > 0 && `, ${Object.keys(workout.skipped).length} saltados`}
        </span>
        {workout.phase === 'main' && plan[workout.index + 1] && !plan[workout.index].optional && workout.index + 1 < mainCount && (
          <span className="min-w-0 truncate pl-3">Sigue: {plan[workout.index + 1].ex.name}</span>
        )}
      </p>
    </div>
  );
}

/* ---------- Un ejercicio ---------- */

function ExerciseStep({
  step,
  position,
  workout,
  block,
  today,
  onDone,
  onSkip,
}: {
  step: Step;
  position: [number, number] | null;
  workout: Workout;
  block: Block;
  today: Date;
  onDone: () => void;
  onSkip: (reason: string) => void;
}) {
  const { ex } = step;
  const date = isoDate(today);
  const sessions = useStore((s) => s.sessions);
  const unitPref = useStore((s) => s.units[ex.id]);
  const fst7 = useStore((s) => !!s.fst7[ex.id]) && fst7Allowed(block, ex.id);
  const draft = workout.drafts[ex.id];
  const [variant, setVariant] = useState(() => (fst7 ? 0 : (draft?.variant ?? scheduledVariant(ex, block))));
  const vex = withVariant(ex, variant);
  const history = useMemo(() => historyOf(sessions, ex.id, false, variant), [sessions, ex.id, variant]);
  const advice = advise(vex, history, block);
  const trend = weightTrend(history);
  const unit: Unit = unitPref ?? history[0]?.unit ?? historyOf(sessions, ex.id, true)[0]?.unit ?? 'kg';
  const plan = setPlan(vex, { fst7, rampUp: block.rampUp, deload: block.deload });
  const target = plan.length;
  const reps: [number, number] = fst7 ? FST7_REPS : ex.reps;
  const step_ = increment(vex.equip, unit);

  const initialRows = () => {
    const prev = history[0];
    const w = !fst7 && advice.next !== undefined ? fmtWeight(advice.next) : prev ? fmtWeight(Math.max(...prev.sets.map((s) => s.w))) : '';
    return prefillRir(ex, Array.from({ length: target }, () => emptyRow(w)), plan);
  };
  const [rows, setRowsState] = useState<Row[]>(() => (draft && draft.variant === variant && draft.rows.length ? draft.rows : initialRows()));
  const [skipOpen, setSkipOpen] = useState(false);

  // Cambiar de variante reinicia las series (con el peso de esa variante).
  useEffect(() => {
    if (draft && draft.variant === variant) return;
    setRowsState(initialRows());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  // Todo cambio queda guardado: si la app se cierra, se retoma aquí.
  useEffect(() => {
    saveDraft(ex.id, { variant, rows });
  }, [ex.id, variant, rows]);

  const setRows = (fn: (r: Row[]) => Row[]) => setRowsState((r) => fn(r));
  const confirm = (i: number) => {
    setRowsState((r) => r.map((row, j) => (j === i ? { ...row, done: !row.done } : row)));
    if (!rows[i].done) {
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
    <section className="space-y-4">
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

      {!fst7 && trend && <CurrentWeight trend={trend} reps={history[0].sets.map((s) => s.reps)} />}
      {!fst7 && <AdviceBox advice={advice} />}

      <div className="inline-flex rounded-full border bg-surface p-1">
        {(['kg', 'lb'] as Unit[]).map((u) => (
          <button
            key={u}
            onClick={() => setUnit(ex.id, u)}
            disabled={rows.some((r) => r.done)}
            className={cn('rounded-full px-4 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50', unit === u ? 'bg-neon text-white' : 'text-muted-foreground')}
          >
            {u}
          </button>
        ))}
      </div>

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

function SkipSheet({ canChangeVariant, onVariant, onSkip, onClose }: { canChangeVariant: boolean; onVariant: () => void; onSkip: (r: string) => void; onClose: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-label="No puedo hacer este ejercicio"
        className="mx-auto w-full max-w-xl space-y-2 rounded-t-3xl border bg-popover p-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)]"
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 40 }}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-semibold">¿Qué pasa?</p>
        {canChangeVariant && (
          <button onClick={onVariant} className="h-12 w-full rounded-xl bg-foreground text-[15px] font-semibold text-background">
            Cambiar a otra variante
          </button>
        )}
        <p className="pt-2 text-[13px] text-muted-foreground">O sáltalo; queda anotado el motivo:</p>
        <div className="grid grid-cols-2 gap-2">
          {REASONS.map((r) => (
            <button key={r} onClick={() => onSkip(r)} className="h-12 rounded-xl border bg-surface text-[14px] font-medium">
              {r}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="h-11 w-full text-[14px] text-muted-foreground">
          Seguir con el ejercicio
        </button>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Recomendadas y resumen ---------- */

function RecsChooser({ plan, mainCount, done, onPick, onFinish }: { plan: Step[]; mainCount: number; done: (id: string) => boolean; onPick: (i: number) => void; onFinish: () => void }) {
  return (
    <section className="space-y-4">
      <div>
        <p className="text-[13px] font-semibold text-(--c)">Rutina completa</p>
        <h1 className="font-display mt-1 text-[clamp(34px,9vw,46px)] leading-[0.95] font-black">Recomendadas</h1>
        <p className="mt-2 text-[14px] text-muted-foreground">Opcionales. Haz las que quieras o termina el entrenamiento.</p>
      </div>
      <ul className="space-y-2">
        {plan.slice(mainCount).map((p, k) => {
          const isDone = done(p.ex.id);
          return (
            <li key={p.ex.id}>
              <button
                onClick={() => !isDone && onPick(mainCount + k)}
                disabled={isDone}
                className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-rec/50 bg-rec/5 p-4 text-left disabled:opacity-60"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{p.ex.name}</span>
                  <span className="text-[13px] text-muted-foreground">
                    {p.ex.sets} × {p.ex.reps.join('–')}
                  </span>
                </span>
                {isDone ? <Check className="size-5 text-rec" /> : <ArrowRight className="size-5 text-rec" />}
              </button>
            </li>
          );
        })}
      </ul>
      <button onClick={onFinish} className="h-14 w-full rounded-2xl bg-(--c) text-[17px] font-bold text-(--c-ink)">
        Terminar entrenamiento
      </button>
    </section>
  );
}

function SummaryView({ plan, workout }: { plan: Step[]; workout: Workout }) {
  const sessions = useStore((s) => s.sessions);
  const [now] = useState(() => Date.now());
  // Al entrar al resumen se guardó la hora de término (stepStartedAt); las pausas no cuentan.
  const end = workout.stepStartedAt ?? now;
  const sum = summaryOf(sessions, plan, workout.date, workout.startedAt + (workout.pausedMs ?? 0), end, workout.skipped);
  const dayName = WEEK.find((w) => w.day === workout.dayId)?.label ?? '';

  return (
    <section className="space-y-5">
      <div>
        <p className="text-[13px] font-semibold text-(--c)">Entrenamiento terminado</p>
        <h1 className="font-display mt-1 text-[clamp(40px,11vw,60px)] leading-[0.9] font-black">{dayName}</h1>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Tile value={`${sum.minutes}`} label="minutos" />
        <Tile value={`${sum.done}/${sum.total}`} label="ejercicios" />
        <Tile value={`${sum.sets}`} label="series" />
        <Tile value={Object.entries(sum.volume).map(([u, v]) => `${Math.round(v!).toLocaleString('es-MX')} ${u}`).join(' + ') || '0'} label="volumen (peso × reps)" />
      </div>

      {sum.records.length > 0 && (
        <div className="rounded-2xl border border-ok/40 bg-ok/5 p-4">
          <p className="flex items-center gap-2 font-semibold text-ok">
            <Trophy className="size-5" /> {sum.records.length === 1 ? 'Récord nuevo' : `${sum.records.length} récords nuevos`}
          </p>
          <ul className="mt-2 space-y-1 text-[14px]">
            {sum.records.map((r) => (
              <li key={r.exerciseId}>
                {withVariant(exerciseById(r.exerciseId)!, r.variant).name}: <span className="tabular font-semibold">e1RM {fmtWeight(r.e1rm)} {r.unit}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sum.skipped > 0 && (
        <div className="rounded-2xl border border-warn/40 bg-warn/5 p-4 text-[14px]">
          <p className="font-semibold text-warn">Saltados</p>
          <ul className="mt-1 space-y-0.5 text-foreground/80">
            {Object.entries(workout.skipped).map(([id, reason]) => (
              <li key={id}>
                {exerciseById(id)?.name}: {reason.toLowerCase()}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button onClick={() => patchWorkout({ open: false })} className="h-14 w-full rounded-2xl bg-(--c) text-[17px] font-bold text-(--c-ink)">
        Listo
      </button>
      <button onClick={endWorkout} className="h-10 w-full text-[13px] text-muted-foreground">
        Borrar el resumen
      </button>
    </section>
  );
}

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border bg-surface p-4">
      <p className="font-display tabular text-[30px] leading-none font-black">{value}</p>
      <p className="mt-1 text-[12.5px] text-muted-foreground">{label}</p>
    </div>
  );
}

/** Para importar perezosamente con `lazy()`. */
export default WorkoutView;
