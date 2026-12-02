import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import { DAYS, type Day } from '@/data/rutina';
import { isoDate } from '@/lib/date';
import { useStore } from '@/lib/store';
import { currentWorkout, patchWorkout, pausedSummary, resumeWorkout, startWorkout, useWorkout } from '@/lib/workout';

/** Abre el entrenamiento en el primer ejercicio que falte hoy. */
export function beginWorkout(day: Day, today: Date, sessions: Record<string, { exerciseId: string; date: string }>) {
  const date = isoDate(today);
  const logged = new Set(Object.values(sessions).filter((s) => s.date === date).map((s) => s.exerciseId));
  const first = day.exercises.findIndex((e) => !logged.has(e.id));
  startWorkout(date, day.id, first < 0 ? day.exercises.length : first);
  if (first < 0) patchWorkout({ phase: 'summary' });
}

/**
 * Botón principal del día: INICIAR ENTRENAMIENTO, o CONTINUAR / VER RESUMEN si ya hay uno de este día.
 * Si hay otro entrenamiento pausado, pregunta antes de dejarlo; nunca bloquea.
 */
export function StartWorkout({ day, today, label }: { day: Day; today: Date; label?: string }) {
  useWorkout(); // se vuelve a pintar cuando cambia el entrenamiento
  const sessions = useStore((s) => s.sessions);
  const [confirm, setConfirm] = useState(false);
  const active = currentWorkout(isoDate(today));
  const mine = active && active.dayId === day.id ? active : null;
  const other = active && active.dayId !== day.id && active.phase !== 'summary' ? active : null;
  const otherInfo = other ? pausedSummary(other, DAYS[other.dayId], sessions) : null;

  const text = !mine ? (label ?? 'Iniciar entrenamiento') : mine.phase === 'summary' ? 'Ver resumen' : 'Continuar entrenamiento';
  const Icon = !mine ? Play : mine.phase === 'summary' ? Trophy : RotateCcw;

  const press = () => {
    if (mine) (mine.phase === 'summary' ? patchWorkout({ open: true }) : resumeWorkout());
    else if (other) setConfirm(true);
    else beginWorkout(day, today, sessions);
  };

  return (
    <div>
      <button
        onClick={press}
        className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-(--c) font-display text-[26px] font-black text-(--c-ink) uppercase shadow-[0_14px_40px_-14px_var(--c)] transition active:scale-[0.98]"
      >
        <Icon className="size-6" strokeWidth={2.5} /> {text}
      </button>
      {otherInfo ? (
        <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[13px] text-muted-foreground">
          <Pause className="size-3.5" /> {otherInfo.text}.
          <button onClick={resumeWorkout} className="font-semibold text-foreground underline underline-offset-2">
            Continuar
          </button>
        </p>
      ) : (
        !mine && <p className="mt-2 text-center text-[13px] text-muted-foreground">Vas en orden: para pasar al siguiente ejercicio registras peso, reps y RIR de cada serie.</p>
      )}

      <AnimatePresence>
        {confirm && otherInfo && (
          <motion.div className="fixed inset-0 z-[60] flex items-end bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirm(false)}>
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
      </AnimatePresence>
    </div>
  );
}
