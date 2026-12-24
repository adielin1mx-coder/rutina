import { useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, X } from 'lucide-react';
import { toast } from 'sonner';
import { StyleBackdrop } from '@/components/StyleArt';
import { dayOf, recsOf } from '@/data/programas';
import { useBlock } from '@/hooks/useBlock';
import { useWakeLock } from '@/hooks/useWakeLock';
import { parseIso } from '@/lib/date';
import { useStore } from '@/lib/store';
import { typeOf, typeVars, usePrefs } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { goToStep, patchWorkout, pauseWorkout, programOfWorkout, skipExercise, useWorkout, workoutPlan, type Step, type Workout } from '@/lib/workout';
import { ExerciseStep } from './ExerciseStep';
import { RecsChooser } from './RecsChooser';
import { SummaryView } from './SummaryView';
import { WorkoutClocks } from './Timers';

/** ¿Ya hay registro de este ejercicio hoy? */
const loggedToday = (sessions: Record<string, { exerciseId: string; date: string }>, id: string, date: string) =>
  Object.values(sessions).some((s) => s.exerciseId === id && s.date === date);

/**
 * Entrenamiento guiado a pantalla completa. Un ejercicio a la vez, en orden:
 * no se avanza sin marcar cada serie con peso, reps y RIR. Se puede pausar y continuar.
 */
export function WorkoutView() {
  const workout = useWorkout();
  // Todo sale de la fecha en que empezó: si cruza la medianoche, sigue siendo la misma sesión.
  const started = workout?.date;
  const block = useBlock(useMemo(() => (started ? parseIso(started) : new Date()), [started]));
  useWakeLock(!!workout?.open && workout.phase !== 'summary');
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
      <StyleBackdrop calm />
      <header className="sticky top-0 z-10 border-b border-(--hairline) bg-background/85 backdrop-blur-xl" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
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
                warmup={!step.optional && !plan.slice(0, mainCount).some((p) => p.ex.id !== step.ex.id && loggedToday(sessions, p.ex.id, date))}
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

/** Para importar perezosamente con `lazy()`. */
export default WorkoutView;
