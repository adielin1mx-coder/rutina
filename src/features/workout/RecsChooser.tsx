import { ArrowRight, Check } from 'lucide-react';
import type { Step } from '@/lib/workout';

/** Al terminar la rutina: ejercicios opcionales del día. */
export function RecsChooser({ plan, mainCount, done, onPick, onFinish }: { plan: Step[]; mainCount: number; done: (id: string) => boolean; onPick: (i: number) => void; onFinish: () => void }) {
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
