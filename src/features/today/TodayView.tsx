import { useMemo } from 'react';
import { ArrowRight, BatteryCharging, Moon, Rocket, Sparkles, Target, Utensils } from 'lucide-react';
import { motion } from 'motion/react';
import { NumberTicker } from '@/components/ui/number-ticker';
import { dayFor, nextSession, WEEK } from '@/data/schedule';
import { ExerciseCard } from '@/features/day/ExerciseCard';
import type { Block } from '@/hooks/useBlock';
import { isoDate } from '@/lib/date';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { WeekStrip } from '@/features/day/WeekStrip';
import { TYPE_LABEL, typeOf, typeVars, usePrefs } from '@/lib/theme';
import { PROGRAMS, recsOf } from '@/data/programas';
import { useProgram } from '@/lib/program';
import { mealsDone } from '@/lib/adherence';
import { PausedNote } from '@/features/workout/StartWorkout';
import { useStartWorkout } from '@/hooks/useStartWorkout';

export function TodayView({ today, block, onOpenDay, onMeals }: { today: Date; block: Block; onOpenDay: (weekday: number) => void; onMeals: () => void }) {
  const wd = today.getDay();
  const program = useProgram();
  const day = dayFor(wd, program);
  const next = nextSession(wd, program);
  const { otherInfo } = useStartWorkout(day, today);
  const date = isoDate(today);
  const sessions = useStore((s) => s.sessions);
  const loggedToday = useMemo(
    () => new Set(Object.values(sessions).filter((x) => x.date === date).map((x) => x.exerciseId)),
    [sessions, date],
  );
  const { name, showRecs, meals: mealNames } = usePrefs();
  const meals = useStore((s) => s.meals);
  const mealsToday = mealsDone(meals, mealNames, date);
  const recs = day && showRecs ? recsOf(day) : [];
  const recsDone = recs.filter((r) => loggedToday.has(r.ex.id)).length;
  const type = day ? typeOf(day) : null;
  const dateLabel = today.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  const nextId = day?.exercises.find((e) => !loggedToday.has(e.id))?.id;

  const done = day ? day.exercises.filter((e) => loggedToday.has(e.id)).length : 0;
  const totalSets = day ? day.exercises.reduce((n, e) => n + e.sets, 0) : 0;

  return (
    <div className="space-y-6" style={typeVars(type)}>
      <section
        className={cn('grain relative overflow-hidden rounded-3xl border bg-surface px-5 pt-6 pb-5 sm:px-7 sm:pt-8', type && 'border-(--c)/30')}
      >
        <div className="pointer-events-none absolute -top-16 -left-10 size-64 rounded-full bg-(--c)/20 blur-3xl" />
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border-[44px] border-(--c)/15" />

        <p className="text-[15px] font-semibold">
          Bienvenido, <span className="text-(--c)">{name}</span>
        </p>
        <p className="mt-1 text-[13px] font-medium text-muted-foreground first-letter:uppercase">{dateLabel}</p>
        <h1 className="font-display text-glow mt-2 text-[clamp(72px,22vw,148px)] leading-[0.82] font-black tracking-tight uppercase">
          {day ? day.title : 'Descanso'}
        </h1>
        <p className="mt-3 max-w-[46ch] text-[15.5px] text-foreground/75">
          {day && type ? (
            <>
              <span className="mr-1.5 inline-block rounded-md bg-(--c) px-2 py-0.5 align-[2px] text-[12.5px] font-bold text-(--c-ink)">
                {TYPE_LABEL[type].long}
              </span>
              {day.focus.replace(/^(Fuerza|Hipertrofia)\. /, '')}
            </>
          ) : (
            'Recupera: duerme 7–9 horas y llega con energía a la próxima sesión. El crecimiento pasa hoy.'
          )}
        </p>

        {day ? (
          <div className="mt-6 grid grid-cols-3 gap-2">
            <Stat label="ejercicios" value={day.exercises.length} />
            <Stat label="series" value={totalSets} />
            <Stat label="min aprox." text={day.minutes.replace(' min', '')} />
          </div>
        ) : (
          <button
            onClick={() => onOpenDay(next.weekday)}
            className="mt-6 flex w-full items-center justify-between rounded-2xl border bg-surface-2 p-4 text-left transition hover:border-neon/50"
          >
            <span>
              <span className="block text-[13px] font-medium text-muted-foreground">
                {next.inDays === 1 ? 'Mañana' : `En ${next.inDays} días`}, {WEEK[next.weekday].name.toLowerCase()}
              </span>
              <span className="font-display text-3xl font-black uppercase">{next.day.title} {next.day.heavy ? 'fuerza' : ''}</span>
            </span>
            <ArrowRight className="size-6 text-neon" />
          </button>
        )}

        <div className="mt-5 space-y-2.5">
          {day && <Bar label="Rutina" done={done} total={day.exercises.length} color="var(--c)" />}
          {recs.length > 0 && <Bar label="Recomendadas (opcional)" done={recsDone} total={recs.length} color="var(--rec)" thin />}
        </div>

        {day && (
          <button
            onClick={() => onOpenDay(wd)}
            className="mt-4 mr-2 inline-flex items-center gap-1.5 rounded-full border bg-background/40 px-3 py-1.5 text-[13px] font-semibold transition hover:border-foreground/30"
          >
            <Target className="size-4 text-muted-foreground" />
            {program === 'og' ? 'Rutina OG' : `Prioridad: ${PROGRAMS[program].name.toLowerCase()}`}
          </button>
        )}
        <button
          onClick={onMeals}
          className="mt-4 inline-flex items-center gap-2 rounded-full border bg-background/40 px-3 py-1.5 text-[13px] font-semibold transition hover:border-foreground/30"
        >
          <Utensils className="size-4 text-muted-foreground" />
          Comidas
          <span className="tabular">
            {mealsToday}/{mealNames.length}
          </span>
          <span className="flex gap-0.5">
            {mealNames.map((m, i) => (
              <span key={m} className={cn('size-1.5 rounded-full', i < mealsToday ? 'bg-ok' : 'bg-foreground/15')} />
            ))}
          </span>
        </button>
      </section>

      <BlockBanner block={block} />

      <WeekStrip today={wd} selected={wd} onSelect={onOpenDay} />

      {otherInfo && <PausedNote text={otherInfo.text} />}

      {day && (
        <section className="space-y-3">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-4xl font-black">Vista previa</h2>
            <span className="pb-1 text-[13px] font-medium text-muted-foreground">Duración {day.minutes}</span>
          </div>
          {day.exercises.map((ex, i) => (
            <ExerciseCard key={ex.id} ex={ex} index={i + 1} block={block} done={loggedToday.has(ex.id)} next={ex.id === nextId} editable />
          ))}
        </section>
      )}

      {recs.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-x-3">
            <h2 className="font-display text-4xl font-black text-rec">Recomendadas</h2>
            <span className="tabular pb-1 text-[13px] font-semibold text-muted-foreground">
              {recsDone} de {recs.length} hechas, opcional
            </span>
          </div>
          {recs.map((r, i) => (
            <ExerciseCard key={r.ex.id} ex={r.ex} index={`+${i + 1}`} block={block} why={r.why} done={loggedToday.has(r.ex.id)} editable />
          ))}
        </section>
      )}
    </div>
  );
}

function Bar({ label, done, total, color, thin }: { label: string; done: number; total: number; color: string; thin?: boolean }) {
  return (
    <div>
      <div className="flex justify-between text-[12.5px] text-muted-foreground">
        <span>{label}</span>
        <span className="tabular">
          {done}/{total}
        </span>
      </div>
      <div className={cn('mt-1.5 overflow-hidden rounded-full bg-surface-2', thin ? 'h-1' : 'h-1.5')}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: color, boxShadow: `0 0 12px ${color}` }}
          initial={false}
          animate={{ width: `${(done / total) * 100}%` }}
          transition={{ type: 'spring', bounce: 0, duration: 0.6 }}
        />
      </div>
    </div>
  );
}

function Stat({ label, value, text }: { label: string; value?: number; text?: string }) {
  return (
    <div className="rounded-2xl border bg-background/40 p-3">
      <p className={cn('font-display tabular leading-none font-black whitespace-nowrap', text ? 'text-[clamp(24px,7vw,34px)] leading-[34px]' : 'text-[34px]')}>
        {value !== undefined ? <NumberTicker value={value} className="text-foreground" /> : text}
      </p>
      <p className="mt-1 text-[12px] text-muted-foreground">{label}</p>
    </div>
  );
}

export function BlockBanner({ block }: { block: Block }) {
  if (!block.started)
    return (
      <Banner icon={Rocket} tone="neon" title="El registro empieza esta semana">
        Toca el botón central para iniciar y anota el peso, las reps y el RIR de cada serie. Con la primera semana completa empiezan las recomendaciones para subir peso.
      </Banner>
    );
  if (block.deload)
    return (
      <Banner icon={BatteryCharging} tone="warn" title={`Semana ${block.week}: descarga`}>
        La mitad de las series, a RIR 3–4 y sin técnicas. Llegas fresco al bloque {block.block + 1}.
      </Banner>
    );
  if (block.rampUp)
    return (
      <Banner icon={Sparkles} tone="neon" title={`Semana ${block.week} de 2: arranque`}>
        Todo a RIR 1–2, sin técnicas de intensidad. Desde la semana 3 sigues lo que indica cada ejercicio.
      </Banner>
    );
  return (
    <Banner icon={Moon} tone="muted" title={`Bloque ${block.block}, semana ${block.weekInBlock} de 6`}>
      {block.weekInBlock === 5
        ? 'La próxima semana es de descarga.'
        : 'Los accesorios cambian de variante cada lunes; los pesados, con cada bloque. Cada variante progresa por su cuenta.'}
    </Banner>
  );
}

function Banner({ icon: Icon, tone, title, children }: { icon: typeof Moon; tone: 'neon' | 'warn' | 'muted'; title: string; children: React.ReactNode }) {
  const cls = tone === 'neon' ? 'border-neon/40 bg-neon-soft' : tone === 'warn' ? 'border-warn/40 bg-warn/10' : 'bg-surface';
  const ic = tone === 'neon' ? 'text-neon' : tone === 'warn' ? 'text-warn' : 'text-muted-foreground';
  return (
    <div className={`flex gap-3 rounded-2xl border p-4 ${cls}`}>
      <Icon className={`mt-0.5 size-5 shrink-0 ${ic}`} />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-[14px] text-foreground/75">{children}</p>
      </div>
    </div>
  );
}
