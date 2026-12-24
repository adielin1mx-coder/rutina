import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, SkipForward, Timer } from 'lucide-react';
import { alertRestDone } from '@/lib/beep';
import { playFx } from '@/lib/fx';
import { addRest, clock, elapsedMs, restLeft, skipRest, stepMs, type Workout } from '@/lib/workout';

/** Hora actual que se actualiza cada `ms` (para los cronómetros). */
function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** Cronómetro del entrenamiento (sin pausas) y del ejercicio actual. */
export function WorkoutClocks({ workout, showStep }: { workout: Workout; showStep: boolean }) {
  const now = useNow();
  return (
    <span className="flex items-center gap-2 text-[13px] tabular text-muted-foreground" aria-live="off">
      <Timer className="size-4" />
      <span>
        <span className="font-semibold text-foreground">{clock(elapsedMs(workout, now))}</span>
        {showStep && <span> · ejercicio {clock(stepMs(workout, now))}</span>}
      </span>
    </span>
  );
}

/**
 * Descanso grande y fijo abajo. Arranca solo al marcar una serie; avisa con vibración y pitido al terminar.
 * El fin se guarda como hora, así sigue bien aunque la pantalla se apague o se cambie de app.
 */
export function RestBanner({ workout }: { workout: Workout }) {
  const now = useNow(250);
  const left = restLeft(workout, now);
  const total = workout.restTotal ?? 0;
  const running = !!workout.restUntil && left > 0;
  const finishedAt = useRef<number | null>(null);

  useEffect(() => {
    if (workout.restUntil && left === 0 && finishedAt.current !== workout.restUntil) {
      finishedAt.current = workout.restUntil;
      // Si volviste mucho después de que terminó, ya no hace falta avisar.
      if (Date.now() - workout.restUntil < 15_000) {
        alertRestDone();
        playFx('rest');
      }
      const id = window.setTimeout(skipRest, 2500);
      return () => clearTimeout(id);
    }
  }, [left, workout.restUntil]);

  const done = !!workout.restUntil && left === 0;
  return (
    <AnimatePresence>
      {(running || done) && (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 30, opacity: 0 }}
          role="timer"
          aria-label={done ? 'Descanso terminado' : `Descanso: faltan ${left} segundos`}
          className={`overflow-hidden rounded-2xl border p-3 ${done ? 'border-ok bg-ok/15' : 'border-(--c)/50 bg-popover'}`}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold text-muted-foreground">{done ? '¡A la siguiente serie!' : 'Descanso'}</p>
              <p className={`font-display tabular text-[44px] leading-none font-black ${done ? 'text-ok' : ''}`}>{clock(left * 1000)}</p>
            </div>
            {!done && (
              <>
                <button onClick={() => addRest(15)} className="flex h-12 items-center gap-1 rounded-xl border bg-surface px-3 text-[14px] font-semibold active:scale-95">
                  <Plus className="size-4" /> 15 s
                </button>
                <button onClick={skipRest} aria-label="Saltar descanso" className="grid h-12 w-12 place-items-center rounded-xl border bg-surface active:scale-95">
                  <SkipForward className="size-5" />
                </button>
              </>
            )}
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-(--c) transition-[width] duration-300 ease-linear" style={{ width: `${total ? (left / total) * 100 : 0}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
