import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { exerciseById } from '@/data/catalog';
import { WEEK } from '@/data/schedule';
import { playFx } from '@/lib/fx';
import { fmtWeight } from '@/lib/progression';
import { useStore } from '@/lib/store';
import { withVariant } from '@/lib/variants';
import { endWorkout, patchWorkout, summaryOf, type Step, type Workout } from '@/lib/workout';

/** Resumen del entrenamiento: tiempo, series, volumen, récords y lo saltado. */
export function SummaryView({ plan, workout }: { plan: Step[]; workout: Workout }) {
  const sessions = useStore((s) => s.sessions);
  const [now] = useState(() => Date.now());
  // Al entrar al resumen se guardó la hora de término (stepStartedAt); las pausas no cuentan.
  const end = workout.stepStartedAt ?? now;
  const sum = summaryOf(sessions, plan, workout.date, workout.startedAt + (workout.pausedMs ?? 0), end, workout.skipped);
  // Una sola celebración al terminar; al volver a abrir el resumen no se repite.
  const records = sum.records.length;
  useEffect(() => {
    if (workout.celebrated) return;
    patchWorkout({ celebrated: true });
    playFx(records ? 'record' : 'finish');
    // Solo al llegar al resumen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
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
