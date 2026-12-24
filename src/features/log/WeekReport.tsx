import { useMemo, useState } from 'react';
import { Activity, AlertTriangle, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, CircleSlash, Trophy } from 'lucide-react';
import { shortDate } from '@/lib/date';
import { programOn, useProgramLog } from '@/lib/program';
import { fmtWeight } from '@/lib/progression';
import { firstDate, useStore } from '@/lib/store';
import { weekOf } from '@/lib/heatmap';
import { cn } from '@/lib/utils';
import { skipLog } from '@/lib/workout';
import { weekReport, type Action } from '@/lib/weekly';
import type { MuscleVolume } from '@/lib/volume';

const ICON: Record<Action['kind'], typeof Activity> = { dolor: AlertTriangle, saltado: CircleSlash, estancado: Activity, volumen: Activity, bien: CheckCircle2 };

/** Pestaña Semana: qué hiciste, volumen por músculo y qué ajustar. */
export function WeekReport({ today }: { today: Date }) {
  const sessions = useStore((s) => s.sessions);
  const log = useProgramLog();
  const [offset, setOffset] = useState(0);
  const first = useMemo(() => firstDate(sessions), [sessions]);
  const report = useMemo(
    () => weekReport({ sessions: Object.values(sessions), skips: skipLog(), program: programOn(log, weekOf(today, offset)[6]), first, today, offset }),
    [sessions, log, first, today, offset],
  );
  const hasOlder = !!first && first < report.from;
  const nav = 'grid size-11 place-items-center rounded-full border bg-surface disabled:opacity-30';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button onClick={() => setOffset((o) => o + 1)} disabled={!hasOlder} aria-label="Semana anterior" className={nav}>
          <ChevronLeft className="size-5" />
        </button>
        <div className="text-center" aria-live="polite">
          <p className="font-semibold">{offset === 0 ? 'Esta semana' : offset === 1 ? 'La semana pasada' : `Hace ${offset} semanas`}</p>
          <p className="text-[13px] text-muted-foreground">
            {shortDate(report.from)} al {shortDate(report.to)}
            {report.deload && ', descarga'}
          </p>
        </div>
        <button onClick={() => setOffset((o) => Math.max(0, o - 1))} disabled={offset === 0} aria-label="Semana siguiente" className={nav}>
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <Fact value={`${report.days.done}/${report.days.total}`} label="días" />
        <Fact value={`${report.sets.done}/${report.sets.total}`} label="series" />
        <Fact value={report.deload ? '–' : String(report.records.length)} label={report.records.length === 1 ? 'récord' : 'récords'} />
      </div>

      <section aria-labelledby="ajustar" className="space-y-2.5">
        <h2 id="ajustar" className="font-display text-3xl font-black">
          Qué ajustar
        </h2>
        {report.actions.length ? (
          report.actions.map((a, i) => {
            const Icon = ICON[a.kind];
            return (
              <div key={i} className={cn('flex gap-3 rounded-2xl border p-4', a.kind === 'bien' ? 'border-ok/40 bg-ok/5' : a.kind === 'dolor' ? 'border-warn/50 bg-warn/10' : 'bg-surface')}>
                <Icon className={cn('mt-0.5 size-5 shrink-0', a.kind === 'bien' ? 'text-ok' : a.kind === 'dolor' ? 'text-warn' : 'text-neon')} />
                <div className="min-w-0">
                  <p className="font-semibold">{a.title}</p>
                  <p className="mt-0.5 text-[14px] text-foreground/75">{a.detail}</p>
                </div>
              </div>
            );
          })
        ) : (
          <p className="rounded-2xl border border-dashed p-4 text-[14px] text-muted-foreground">Sin entrenamientos registrados en esta semana: todavía no hay qué analizar.</p>
        )}
      </section>

      <section aria-labelledby="volumen" className="rounded-2xl border bg-surface p-4 sm:p-5">
        <h2 id="volumen" className="font-display text-3xl font-black">
          Series por músculo
        </h2>
        <p className="mt-1 text-[13.5px] text-muted-foreground">Series directas hechas, contra las de tu programa{report.deload ? ' en descarga' : ''}.</p>
        <ul className="mt-4 space-y-3">
          {report.volume.map((v) => (
            <VolumeRow key={v.muscle} v={v} />
          ))}
        </ul>
      </section>

      {report.records.length > 0 && (
        <List title="Récords" icon={Trophy} tone="text-ok">
          {report.records.map((r) => (
            <li key={r.exerciseId + r.name} className="flex items-baseline justify-between gap-3 py-2.5 text-[14.5px]">
              <span className="min-w-0">{r.name}</span>
              <span className="tabular shrink-0 font-semibold">
                {fmtWeight(r.e1rm)} {r.unit} <span className="text-ok">+{fmtWeight(r.gain)}</span>
              </span>
            </li>
          ))}
          <li className="py-2.5 text-[12.5px] text-muted-foreground">1RM estimado, contra tu mejor marca anterior con la misma variante.</li>
        </List>
      )}

      {report.stalls.length > 0 && (
        <List title="Estancados" icon={Activity} tone="text-warn">
          {report.stalls.map((s) => (
            <li key={s.exerciseId + s.name} className="flex items-baseline justify-between gap-3 py-2.5 text-[14.5px]">
              <span className="min-w-0">{s.name}</span>
              <span className="shrink-0 text-[13px] text-muted-foreground">desde el {shortDate(s.since)}</span>
            </li>
          ))}
        </List>
      )}

      {report.skips.length > 0 && (
        <List title="Saltados seguido" icon={CircleSlash} tone="text-warn">
          {report.skips.map((s) => (
            <li key={s.exerciseId} className="py-2.5 text-[14.5px]">
              {s.name}
              <span className="block text-[13px] text-muted-foreground">
                {s.times} veces en 4 semanas, sobre todo por: {s.reason.toLowerCase()}
              </span>
            </li>
          ))}
        </List>
      )}
    </div>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="grain rounded-2xl border bg-surface p-3.5">
      <p className="font-display tabular text-[clamp(26px,8vw,36px)] leading-none font-black whitespace-nowrap">{value}</p>
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">{label}</p>
    </div>
  );
}

function VolumeRow({ v }: { v: MuscleVolume }) {
  const pct = v.target ? Math.min(1, v.done / v.target) : 1;
  const met = v.target > 0 && v.done >= v.target;
  return (
    <li>
      <p className="flex items-baseline justify-between gap-3 text-[14px]">
        <span className="font-medium">{v.muscle}</span>
        <span className="tabular shrink-0 text-muted-foreground">
          <span className="font-semibold text-foreground">{v.done}</span>
          {v.target ? ` de ${v.target}` : ' extra'}
          {met && <span className="ml-1.5 font-semibold text-ok">✓</span>}
        </span>
      </p>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <div className={cn('h-full rounded-full', !v.target ? 'bg-rec' : met ? 'bg-ok' : 'bg-foreground/70')} style={{ width: `${pct * 100}%` }} />
      </div>
    </li>
  );
}

function List({ title, icon: Icon, tone, children }: { title: string; icon: typeof ArrowRight; tone: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-surface p-4 sm:p-5">
      <h2 className="font-display flex items-center gap-2 text-2xl font-black">
        <Icon className={cn('size-5', tone)} /> {title}
      </h2>
      <ul className="mt-1 divide-y divide-border">{children}</ul>
    </section>
  );
}
