import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import type { Day } from '@/data/rutina';
import { dayOf } from '@/data/programas';
import { isoDate } from '@/lib/date';
import { playFx } from '@/lib/fx';
import { activeProgram } from '@/lib/program';
import { useStore } from '@/lib/store';
import { typeOf, typeVars } from '@/lib/theme';
import { currentWorkout, patchWorkout, pausedSummary, programOfWorkout, resumeWorkout, startWorkout, useWorkout } from '@/lib/workout';

type Logged = Record<string, { exerciseId: string; date: string }>;

const loggedOn = (sessions: Logged, date: string) => new Set(Object.values(sessions).filter((s) => s.date === date).map((s) => s.exerciseId));

/** Abre el entrenamiento en el primer ejercicio que falte hoy. */
export function beginWorkout(day: Day, today: Date, sessions: Logged) {
  const date = isoDate(today);
  const logged = loggedOn(sessions, date);
  const first = day.exercises.findIndex((e) => !logged.has(e.id));
  startWorkout(date, day.id, first < 0 ? day.exercises.length : first, activeProgram());
  if (first < 0) patchWorkout({ phase: 'summary' });
  else playFx('start', day.title);
}

export type StartState = 'start' | 'resume' | 'summary';

/**
 * Iniciar, continuar o ver el resumen del entrenamiento de un día. Lo comparten el botón central y Semana.
 * Si hay otro entrenamiento pausado, `press` abre `dialog` para preguntar antes de dejarlo; nunca bloquea.
 */
export function useStartWorkout(day: Day | null, today: Date) {
  useWorkout(); // se vuelve a pintar cuando cambia el entrenamiento
  const sessions = useStore((s) => s.sessions);
  const [confirm, setConfirm] = useState(false);
  const date = isoDate(today);
  const active = currentWorkout(date);
  const mine = active && day && active.dayId === day.id ? active : null;
  const other = active && active.dayId !== day?.id && active.phase !== 'summary' ? active : null;
  const otherInfo = other ? pausedSummary(other, dayOf(other.dayId, programOfWorkout(other)), sessions) : null;
  const logged = loggedOn(sessions, date);
  const allDone = !!day && day.exercises.every((e) => logged.has(e.id));
  const state: StartState = mine ? (mine.phase === 'summary' ? 'summary' : 'resume') : allDone ? 'summary' : 'start';

  const press = () => {
    if (!day) return;
    if (mine) (mine.phase === 'summary' ? patchWorkout({ open: true }) : resumeWorkout());
    else if (other) setConfirm(true);
    else beginWorkout(day, today, sessions);
  };

  const dialog =
    day &&
    createPortal(
      <AnimatePresence>
        {confirm && otherInfo && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-end bg-black/60"
            style={typeVars(typeOf(day))}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirm(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Entrenamiento pausado"
              className="mx-auto w-full max-w-xl space-y-3 rounded-t-3xl border bg-popover p-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)]"
              initial={{ y: 40 }}
              animate={{ y: 0 }}
              exit={{ y: 40 }}
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-[17px] font-semibold">
                Tienes {otherInfo.title} pausado ({otherInfo.done} de {otherInfo.total}).
              </p>
              <p className="text-[14px] text-muted-foreground">
                Si empiezas {day.title.toLowerCase()}, ese entrenamiento se cierra. Lo que ya registraste se queda guardado.
              </p>
              <button
                onClick={() => {
                  setConfirm(false);
                  beginWorkout(day, today, sessions);
                }}
                className="h-12 w-full rounded-xl bg-(--c) text-[15px] font-bold text-(--c-ink)"
              >
                Empezar {day.title.toLowerCase()}
              </button>
              <button
                onClick={() => {
                  setConfirm(false);
                  resumeWorkout();
                }}
                className="h-12 w-full rounded-xl border bg-surface text-[15px] font-semibold"
              >
                Volver a {otherInfo.title.toLowerCase()}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
    );

  return { state, press, dialog, otherInfo };
}
