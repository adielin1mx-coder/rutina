import { Play, RotateCcw, Trophy } from 'lucide-react';
import type { Day } from '@/data/rutina';
import { isoDate } from '@/lib/date';
import { useStore } from '@/lib/store';
import { currentWorkout, patchWorkout, startWorkout, useWorkout } from '@/lib/workout';
import { cn } from '@/lib/utils';

/** Abre el entrenamiento en el primer ejercicio que falte hoy. */
export function beginWorkout(day: Day, today: Date, sessions: Record<string, { exerciseId: string; date: string }>) {
  const date = isoDate(today);
  const logged = new Set(Object.values(sessions).filter((s) => s.date === date).map((s) => s.exerciseId));
  const first = day.exercises.findIndex((e) => !logged.has(e.id));
  startWorkout(date, day.id, first < 0 ? day.exercises.length : first);
  if (first < 0) patchWorkout({ phase: 'summary' });
}

/**
 * Botón principal del día: INICIAR ENTRENAMIENTO, o CONTINUAR / VER RESUMEN si ya hay uno de hoy.
 * Registrar solo se hace dentro del entrenamiento, en orden.
 */
export function StartWorkout({ day, today, label }: { day: Day; today: Date; label?: string }) {
  const workout = useWorkout();
  const sessions = useStore((s) => s.sessions);
  const date = isoDate(today);
  const active = currentWorkout(date);
  const mine = active && active.dayId === day.id ? active : null;
  void workout; // se suscribe a los cambios del entrenamiento

  const text = !mine ? (label ?? 'Iniciar entrenamiento') : mine.phase === 'summary' ? 'Ver resumen' : 'Continuar entrenamiento';
  const Icon = !mine ? Play : mine.phase === 'summary' ? Trophy : RotateCcw;
  const otherActive = active && active.dayId !== day.id && active.phase !== 'summary';

  return (
    <div>
      <button
        onClick={() => (mine ? patchWorkout({ open: true }) : beginWorkout(day, today, sessions))}
        disabled={!!otherActive}
        className={cn(
          'flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-(--c) font-display text-[26px] font-black text-(--c-ink) uppercase shadow-[0_14px_40px_-14px_var(--c)] transition active:scale-[0.98] disabled:opacity-40',
        )}
      >
        <Icon className="size-6" strokeWidth={2.5} /> {text}
      </button>
      {!mine && !otherActive && <p className="mt-2 text-center text-[13px] text-muted-foreground">Vas en orden: para pasar al siguiente ejercicio registras peso, reps y RIR de cada serie.</p>}
      {otherActive && <p className="mt-2 text-center text-[13px] text-warn">Ya tienes otro entrenamiento en curso hoy. Termínalo o pausa ese primero.</p>}
    </div>
  );
}
