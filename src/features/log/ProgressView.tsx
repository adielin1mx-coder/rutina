import { lazy, Suspense, useMemo, useState } from 'react';
import { ViewSkeleton } from '@/components/Skeleton';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Flame, Lightbulb, X } from 'lucide-react';
import { NumberTicker } from '@/components/ui/number-ticker';
import { Heatmap, type HeatCell } from '@/components/Heatmap';
import { isoDate } from '@/lib/date';
import { loggedByDate, trainingCell } from '@/lib/heatmap';
import { DAYS, type Exercise } from '@/data/rutina';
import { dayOf, daysOf, recsOf } from '@/data/programas';
import { programOn, useProgram, useProgramLog } from '@/lib/program';
import { exerciseById } from '@/data/catalog';
import { useReadyCount } from '@/hooks/useReadyCount';
import { recStats, type RecMark } from '@/lib/adherence';
import { WEEK, WEEK_ORDER } from '@/data/schedule';
import type { Block } from '@/hooks/useBlock';
import { advise, weightTrend } from '@/lib/progression';
import { firstDate, useStore } from '@/lib/store';
import { useVariant } from '@/hooks/useVariant';
import { rotationHint } from '@/lib/variants';
import { cn } from '@/lib/utils';
import { AdviceBadge } from './AdviceBadge';
import { CurrentWeight } from './CurrentWeight';
import { HistoryChart } from './HistoryChart';
import { BlockBanner } from '@/features/today/TodayView';
import { typeOf, typeVars, usePrefs } from '@/lib/theme';

const WeekReport = lazy(() => import('./WeekReport').then((m) => ({ default: m.WeekReport })));
const MusclesView = lazy(() => import('@/features/body/MusclesView'));

const TABS = [
  ['semana', 'Semana'],
  ['musculos', 'Músculos'],
  ['registro', 'Registro'],
] as const;
type Tab = (typeof TABS)[number][0];

/** Progreso: análisis de la semana, rango de cada músculo y registro de pesos. `?tab=semana` o `?tab=registro` abre esa pestaña. */
export function ProgressView({ block, today }: { block: Block; today: Date }) {
  const [tab, setTab] = useState<Tab>(() => {
    const asked = new URLSearchParams(window.location.search).get('tab');
    return TABS.find(([id]) => id === asked)?.[0] ?? 'musculos';
  });
  return (
    <div className="space-y-6">
      <h1 className="font-display text-[clamp(52px,13vw,88px)] leading-[0.85] font-black uppercase">Progreso</h1>
      <div role="tablist" aria-label="Progreso" className="grid grid-cols-3 rounded-xl border bg-surface p-1">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn('h-10 rounded-lg text-[15px] font-semibold transition-colors', tab === id ? 'bg-foreground text-background' : 'text-muted-foreground')}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'semana' ? (
        <Suspense fallback={<ViewSkeleton />}>
          <WeekReport today={today} />
        </Suspense>
      ) : tab === 'musculos' ? (
        <Suspense fallback={<ViewSkeleton />}>
          <MusclesView today={today} />
        </Suspense>
      ) : (
        <LogTab block={block} today={today} />
      )}
    </div>
  );
}

function LogTab({ block, today }: { block: Block; today: Date }) {
  const sessions = useStore((s) => s.sessions);
  const [open, setOpen] = useState<string | null>(null);

  const { showRecs } = usePrefs();
  const ready = useReadyCount(block);
  const stats = useMemo(() => {
    const all = Object.values(sessions);
    return { sessions: all.length, days: new Set(all.map((s) => s.date)).size, ready };
  }, [sessions, ready]);
  const program = useProgram();
  const programLog = useProgramLog();
  const recs = useMemo(() => recStats(sessions, today, firstDate(sessions), 6, daysOf(program).flatMap(recsOf)), [sessions, today, program]);
  const logged = useMemo(() => loggedByDate(sessions), [sessions]);
  const first = useMemo(() => firstDate(sessions), [sessions]);
  const todayIso = isoDate(today);
  const heatCell = (date: string): HeatCell => {
    const c = trainingCell(logged, date, todayIso, first, (d) => programOn(programLog, d));
    return {
      value: c.pct,
      vars: typeVars(c.day ? typeOf(c.day) : null),
      rest: !c.day,
      hint: c.day ? `${c.day.title}, ${c.done} de ${c.total} ejercicios` : c.done ? `Descanso, ${c.done} registrados` : 'Descanso',
    };
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="max-w-[60ch] text-[15.5px] text-muted-foreground">
          Doble progresión: cuando completes todas las series en el tope del rango, sube entre 2.5 y 5% y vuelve al mínimo.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <Tile big label={block.started ? `bloque ${block.block}` : 'sin empezar'} value={block.started ? block.week : 0} prefix="Sem " />
        <Tile label="días entrenados" value={stats.days} />
        <Tile label="ejercicios registrados" value={stats.sessions} />
        <Tile label="listos para subir" value={stats.ready} accent />
        {showRecs && <Tile label={`recomendadas esta semana, de ${recs.week.offered}`} value={recs.week.done} rec />}
        {showRecs && (
          <Tile
            label={`recomendadas en total, ${recs.total.done} de ${recs.total.offered}`}
            value={recs.total.offered ? Math.round((recs.total.done / recs.total.offered) * 100) : 0}
            suffix="%"
            rec
          />
        )}
      </div>

      {block.started && (
        <div className="flex gap-1.5" aria-label={`Semana ${block.weekInBlock} de 6 del bloque`}>
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              className={cn('h-2 flex-1 rounded-full', i < block.weekInBlock ? (i === 5 ? 'bg-warn' : 'bg-neon') : 'bg-surface-2')}
            />
          ))}
        </div>
      )}

      <BlockBanner block={block} />

      <Heatmap title="Entrenamientos" today={today} cell={heatCell} legendVars={typeVars('hyp')} storageKey="rutina.heat.train" />

      <section className="grain rounded-2xl border border-warn/30 bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-2 text-warn">
          <Flame className="size-5" />
          <h2 className="font-display text-2xl font-black">FST-7 del bloque {block.block}</h2>
        </div>
        <p className="mt-1 text-[14px] text-muted-foreground">
          {block.rampUp
            ? 'Se activa después del arranque (semana 3). Mientras, entrena normal.'
            : block.deload
              ? 'En descarga no se usa FST-7.'
              : 'Actívalo con el interruptor del registrador en estos ejercicios: 7 × 10–12, 30–45 s de descanso, en la última posición del músculo.'}
        </p>
        <ul className="mt-3 space-y-2">
          {block.fst7.map((f) => {
            const ex = exerciseById(f.id)!;
            const wd = WEEK.findIndex((w) => w.day && DAYS[w.day].exercises.some((e) => e.id === f.id));
            return (
              <li key={f.id} className="rounded-xl border bg-surface-2 p-3">
                <p className="font-semibold">
                  {ex.name} <span className="font-normal text-muted-foreground">({WEEK[wd].name.toLowerCase()})</span>
                </p>
                <p className="mt-0.5 text-[13.5px] text-foreground/70">{f.why}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {showRecs && (
        <section className="grain rounded-2xl border border-rec/30 bg-surface p-4 sm:p-5">
          <div className="flex items-center gap-2 text-rec">
            <Lightbulb className="size-5" />
            <h2 className="font-display text-2xl font-black">Recomendaciones</h2>
          </div>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Opcionales. Cuentan como hechas si las registras en su día. Puntos: las últimas 6 semanas, de la más antigua a la actual.
          </p>
          <ul className="mt-3 space-y-2">
            {recs.perRec.map(({ rec, weeks, pct }) => (
              <li key={rec.day + rec.ex.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 rounded-xl border bg-surface-2 p-3">
                <span className="col-span-2 min-w-0">
                  <span className="block text-[14.5px] leading-snug font-semibold">{rec.ex.name}</span>
                  <span className="text-[12.5px] text-muted-foreground">{WEEK.find((w) => w.day === rec.day)!.name}</span>
                </span>
                <span className="flex gap-1">
                  {weeks.map((m, i) => (
                    <Mark key={i} m={m} />
                  ))}
                </span>
                <span className="tabular w-11 text-right text-[14px] font-bold text-rec">{pct === null ? '–' : `${pct}%`}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {WEEK_ORDER.filter((wd) => WEEK[wd].day).map((wd) => {
        const day = dayOf(WEEK[wd].day!, program);
        // Las recomendaciones que repiten un ejercicio de la rutina (talones) ya tienen su fila en su día original.
        const list: { ex: Exercise; rec: boolean }[] = [
          ...day.exercises.map((ex) => ({ ex, rec: false })),
          ...(showRecs ? recsOf(day).filter((r) => r.ex.id.startsWith('rec-')).map((r) => ({ ex: r.ex, rec: true })) : []),
        ];
        return (
          <section key={wd} style={typeVars(typeOf(day))}>
            <h2 className="font-display mb-2 text-3xl font-black">
              <span className="text-(--c)">{WEEK[wd].name}</span> <span className="text-foreground/60">{day.title}</span>
            </h2>
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border bg-surface">
              {list.map(({ ex, rec }) => (
                <ProgressRow key={ex.id} ex={ex} rec={rec} block={block} open={open === ex.id} onToggle={() => setOpen(open === ex.id ? null : ex.id)} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** Fila de un ejercicio con su variante de esta semana: peso actual, consejo y gráfica. */
function ProgressRow({ ex, rec, block, open, onToggle }: { ex: Exercise; rec: boolean; block: Block; open: boolean; onToggle: () => void }) {
  const { variant, count, vex, history: h } = useVariant(ex, block);
  const adv = advise(vex, h, block);
  const trend = weightTrend(h, block.first);
  return (
    <li>
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">
            {rec && <span className="mr-1.5 rounded bg-rec px-1 py-px text-[11px] font-bold text-(--rec-ink)">Rec</span>}
            {vex.name}
          </span>
          {count > 1 && (
            <span className="block truncate text-[12px] text-muted-foreground">
              Variante {variant + 1} de {count}, {rotationHint(ex)}
            </span>
          )}
          {trend ? (
            <span className="mt-1 block">
              <CurrentWeight compact trend={trend} reps={trend.reps} />
            </span>
          ) : (
            <span className="tabular text-[13px] text-muted-foreground">{`${ex.sets} × ${ex.reps.join('–')}, sin registros de esta variante`}</span>
          )}
        </span>
        {h[0] && <AdviceBadge advice={adv} className="hidden sm:inline-flex" />}
        <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-3 px-4 pb-4">
              {h[0] && <AdviceBadge advice={adv} className="sm:hidden" />}
              {h[0] && <p className="text-[13.5px] text-foreground/70">{adv.detail}</p>}
              <HistoryChart history={h} equip={vex.equip} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function Mark({ m }: { m: RecMark }) {
  if (m === 'done')
    return (
      <span className="grid size-5 place-items-center rounded-full bg-rec text-(--rec-ink)">
        <Check className="size-3" strokeWidth={3.5} />
      </span>
    );
  if (m === 'miss')
    return (
      <span className="grid size-5 place-items-center rounded-full border border-foreground/20 text-muted-foreground">
        <X className="size-3" />
      </span>
    );
  return <span className="size-5 rounded-full border border-dashed border-foreground/10" />;
}

function Tile({
  label,
  value,
  prefix,
  suffix,
  accent,
  big,
  rec,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  accent?: boolean;
  big?: boolean;
  rec?: boolean;
}) {
  return (
    <div className={cn('grain rounded-2xl border p-4', accent ? 'border-ok/30 bg-ok/5' : rec ? 'border-rec/30 bg-rec/5' : 'bg-surface', big && 'border-neon/40')}>
      <p className={cn('font-display tabular text-[40px] leading-none font-black', accent && 'text-ok', rec && 'text-rec')}>
        {prefix && <span className="text-[22px] text-muted-foreground">{prefix}</span>}
        <NumberTicker value={value} className={accent ? 'text-ok' : rec ? 'text-rec' : 'text-foreground'} />
        {suffix && <span className="text-[22px]">{suffix}</span>}
      </p>
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">{label}</p>
    </div>
  );
}
