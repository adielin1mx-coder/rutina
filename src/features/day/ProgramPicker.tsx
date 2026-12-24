import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { changesOf, PROGRAM_IDS, PROGRAMS } from '@/data/programas';
import { WEEK, WEEK_ORDER } from '@/data/schedule';
import { setProgram, useProgram } from '@/lib/program';
import { programOfWorkout, useWorkout } from '@/lib/workout';
import { cn } from '@/lib/utils';

/** Elige qué músculo tiene prioridad. El orden de los ejercicios es el mismo en todos los programas. */
export function ProgramPicker() {
  const program = useProgram();
  const workout = useWorkout();
  const [open, setOpen] = useState(false);
  const changes = changesOf(program);

  return (
    <section className="grain rounded-2xl border bg-surface p-4" aria-labelledby="prioridad">
      <h2 id="prioridad" className="font-display text-2xl font-black">
        Prioridad
      </h2>
      <div role="radiogroup" aria-labelledby="prioridad" className="mt-2.5 grid grid-cols-3 gap-2">
        {PROGRAM_IDS.map((id) => {
          const on = id === program;
          return (
            <button
              key={id}
              role="radio"
              aria-checked={on}
              onClick={() => setProgram(id)}
              className={cn(
                'h-11 rounded-xl border text-[14.5px] font-semibold transition active:scale-[0.97]',
                on ? 'border-transparent bg-neon text-(--neon-ink)' : 'bg-surface-2 text-muted-foreground',
              )}
            >
              {PROGRAMS[id].name}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[14px] text-foreground/80">{PROGRAMS[program].text}</p>
      {workout && workout.phase !== 'summary' && programOfWorkout(workout) !== program && (
        <p className="mt-1.5 text-[13px] text-warn">Tu entrenamiento de hoy sigue con {PROGRAMS[programOfWorkout(workout)].name}; el cambio aplica en el siguiente.</p>
      )}

      {changes.length > 0 && (
        <>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-1 inline-flex min-h-9 items-center gap-1 text-[14px] font-semibold text-neon">
            Qué cambia contra OG
            <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
          </button>
          {open && (
            <div className="mt-1 space-y-3">
              {WEEK_ORDER.filter((wd) => changes.some((c) => c.day === WEEK[wd].day)).map((wd) => (
                <div key={wd}>
                  <p className="text-[13px] font-semibold text-muted-foreground">
                    {WEEK[wd].name}, {WEEK[wd].label.toLowerCase()}
                  </p>
                  <ul className="mt-1 space-y-1 text-[14px]">
                    {changes
                      .filter((c) => c.day === WEEK[wd].day)
                      .map((c) => (
                        <li key={c.name} className="flex items-baseline justify-between gap-3">
                          <span>{c.name}</span>
                          <span className={cn('tabular shrink-0 font-semibold', c.to > c.from ? 'text-ok' : 'text-muted-foreground')}>
                            {c.from === 0 ? `nuevo, ${c.to} series` : `${c.from} → ${c.to} series`}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
