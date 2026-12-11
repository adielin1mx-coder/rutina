import { AnimatePresence, motion } from 'motion/react';
import { Info, Moon } from 'lucide-react';
import { dayFor, nextSession, WEEK } from '@/data/schedule';
import type { Block } from '@/hooks/useBlock';
import { ExerciseCard } from './ExerciseCard';
import { WeekStrip } from './WeekStrip';
import { TYPE_LABEL, typeOf, typeVars, usePrefs } from '@/lib/theme';
import { recsOf } from '@/data/programas';
import { useProgram } from '@/lib/program';
import { ProgramPicker } from './ProgramPicker';
import { dateOfWeekday, doneInWeek, doneOn } from '@/lib/adherence';
import { useStore } from '@/lib/store';
import { ALL_EXERCISES } from '@/data/rutina';
import { StartWorkout } from '@/features/workout/StartWorkout';

export function WeekView({ now, selected, onSelect, block }: { now: Date; selected: number; onSelect: (wd: number) => void; block: Block }) {
  const today = now.getDay();
  const program = useProgram();
  const day = dayFor(selected, program);
  const w = WEEK[selected];
  const sessions = useStore((s) => s.sessions);
  const { showRecs } = usePrefs();
  const date = dateOfWeekday(now, selected);
  const recs = day && showRecs ? recsOf(day) : [];
  // Rutina: hecho si se registró en ese día de esta semana. Recomendación exclusiva: cualquier día de la semana.
  const recDone = (id: string) => (ALL_EXERCISES.some((e) => e.id === id) ? doneOn(sessions, id, date) : doneInWeek(sessions, id, now));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-[clamp(52px,13vw,88px)] leading-[0.85] font-black uppercase">La semana</h1>
        <p className="mt-3 max-w-[60ch] text-[15.5px] text-muted-foreground">
          Cada músculo se entrena 2 veces por semana. Lunes a miércoles son de volumen; jueves y viernes son pesados.
        </p>
      </header>

      <ProgramPicker />

      <WeekStrip today={today} selected={selected} onSelect={onSelect} />

      <AnimatePresence mode="wait">
        <motion.section
          key={selected}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="space-y-3"
          style={typeVars(day ? typeOf(day) : null)}
        >
          <div className="flex items-end gap-4 border-b-2 border-(--c) pb-3">
            <span className="font-display text-[clamp(64px,15vw,104px)] leading-[0.78] font-black text-(--c)">{w.short}</span>
            <div className="min-w-0">
              {day && (
                <span className="mb-1 inline-block rounded-md bg-(--c) px-2 py-0.5 text-[11px] font-boldr text-(--c-ink)">
                  {TYPE_LABEL[typeOf(day)].long}
                </span>
              )}
              <h2 className="font-display text-[clamp(34px,7vw,52px)] leading-none font-black uppercase">
                {w.name} <span className="text-foreground/60">{day ? day.title : 'Descanso'}</span>
              </h2>
              {day && (
                <p className="mt-1 text-[14.5px] text-muted-foreground">
                  {day.focus} Duración aproximada: {day.minutes}.
                </p>
              )}
            </div>
          </div>

          {day ? (
            <>
              {day.id === 'pierna-hipertrofia' && (
                <Note>
                  Las hiperextensiones de hoy quedan a un día del peso muerto rumano del viernes. Si notas rigidez lumbar el viernes, aplica la regla “Espalda baja”: baja las
                  hiperextensiones a 2 series o a RIR 2.
                </Note>
              )}
              <StartWorkout day={day} today={now} label={selected === now.getDay() ? undefined : 'Hacer este entrenamiento hoy'} />
              {day.exercises.map((ex, i) => (
                <ExerciseCard key={ex.id} ex={ex} index={i + 1} block={block} done={doneOn(sessions, ex.id, date)} />
              ))}
              {recs.length > 0 && (
                <>
                  <h3 className="font-display pt-4 text-3xl font-black text-rec">
                    Recomendadas <span className="text-[15px] font-semibold tracking-normal text-muted-foreground normal-case">(opcional)</span>
                  </h3>
                  {recs.map((r, i) => (
                    <ExerciseCard key={r.ex.id} ex={r.ex} index={`+${i + 1}`} block={block} why={r.why} done={recDone(r.ex.id)} />
                  ))}
                </>
              )}
            </>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-dashed p-5 text-muted-foreground">
              <Moon className="size-5" />
              Día de descanso. Próxima sesión: {nextSession(selected, program).day.title}, el {WEEK[nextSession(selected, program).weekday].name.toLowerCase()}.
            </div>
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2.5 rounded-xl border bg-surface p-3 text-[13.5px] text-foreground/75">
      <Info className="mt-0.5 size-4 shrink-0 text-warn" />
      <p>{children}</p>
    </div>
  );
}
