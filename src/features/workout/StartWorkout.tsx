import { Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import type { Day } from '@/data/rutina';
import { useStartWorkout, type StartState } from '@/hooks/useStartWorkout';
import { resumeWorkout } from '@/lib/workout';

const ICON: Record<StartState, typeof Play> = { start: Play, resume: RotateCcw, summary: Trophy };

/** Botón grande para iniciar el día elegido en Semana. En Hoy, el que inicia es el botón central del dock. */
export function StartWorkout({ day, today, label }: { day: Day; today: Date; label?: string }) {
  const { state, press, dialog, otherInfo } = useStartWorkout(day, today);
  const text = state === 'start' ? (label ?? 'Iniciar entrenamiento') : state === 'summary' ? 'Ver resumen' : 'Continuar entrenamiento';
  const Icon = ICON[state];

  return (
    <div>
      <button
        onClick={press}
        className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-(--c) px-3 py-2 font-display text-[26px] leading-none font-black text-(--c-ink) uppercase shadow-[0_14px_40px_-14px_var(--c)] transition active:scale-[0.98]"
      >
        <Icon className="size-6 shrink-0" strokeWidth={2.5} /> {text}
      </button>
      {otherInfo ? <PausedNote text={otherInfo.text} /> : state === 'start' && <p className="mt-2 text-center text-[13px] text-muted-foreground">Vas en orden: para pasar al siguiente ejercicio registras peso, reps y RIR de cada serie.</p>}
      {dialog}
    </div>
  );
}

/** Aviso de otro entrenamiento en pausa, con el enlace para volver a él. */
export function PausedNote({ text }: { text: string }) {
  return (
    <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[13px] text-muted-foreground">
      <Pause className="size-3.5" /> {text}.
      <button onClick={resumeWorkout} className="font-semibold text-foreground underline underline-offset-2">
        Continuar
      </button>
    </p>
  );
}
