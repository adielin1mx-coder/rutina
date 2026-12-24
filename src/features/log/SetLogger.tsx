import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Flame, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import { Switch } from '@/components/ui/switch';
import { emptyRow, rowsFromSets, SetRows, setsFromRows, type Row } from './set-editor';
import type { Exercise } from '@/data/rutina';
import { fst7Allowed, type Block } from '@/hooks/useBlock';
import { isoDate, shortDate } from '@/lib/date';
import { setPlan } from '@/lib/setPlan';
import { advise, bestE1rm, FST7_REPS, fmtWeight, increment, liftedBar, startingWeight, weightTrend, type Unit } from '@/lib/progression';
import { deleteSession, historyOf, saveSession, setFst7, setUnit, useStore, variantOf } from '@/lib/store';
import { scheduledVariant, variantCount, withVariant } from '@/lib/variants';
import { convertRows } from '@/lib/workout';
import { cn } from '@/lib/utils';
import { AdviceBox } from './AdviceBadge';
import { CurrentWeight } from './CurrentWeight';
import { RestTimer } from './RestTimer';

export function SetLogger({ ex, block, today, onClose }: { ex: Exercise | null; block: Block; today: Date; onClose: () => void }) {
  return (
    <Drawer open={!!ex} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent className="mx-auto max-h-[92dvh] w-full max-w-xl border-border bg-popover">
        {ex && <LoggerBody key={ex.id} ex={ex} block={block} today={today} onClose={onClose} />}
      </DrawerContent>
    </Drawer>
  );
}

function LoggerBody({ ex, block, today, onClose }: { ex: Exercise; block: Block; today: Date; onClose: () => void }) {
  const sessions = useStore((s) => s.sessions);
  const unitPref = useStore((s) => s.units[ex.id]);
  const fst7Pref = useStore((s) => !!s.fst7[ex.id]);
  const canFst7 = fst7Allowed(block, ex.id);
  const fst7 = canFst7 && fst7Pref;
  const date = isoDate(today);

  const allHistory = useMemo(() => historyOf(sessions, ex.id, true), [sessions, ex.id]);
  const scheduled = scheduledVariant(ex, block);
  // Si hoy ya se registró una variante, se abre esa; si no, la de la semana.
  const [chosen, setChosen] = useState(() => {
    const logged = allHistory.find((s) => s.date === date && !s.fst7);
    return logged ? variantOf(logged) : scheduled;
  });
  const variant = fst7 ? 0 : chosen; // FST-7 siempre con el ejercicio principal
  const vex = withVariant(ex, variant);

  const history = useMemo(() => historyOf(sessions, ex.id, false, variant), [sessions, ex.id, variant]);
  const advice = advise(vex, history, block);
  const trend = weightTrend(history, block.first);
  const existing = allHistory.find((s) => s.date === date && s.fst7 === fst7 && variantOf(s) === variant);
  // Lo ya guardado se abre en la unidad en que se anotó; lo nuevo, en la preferida.
  const baseUnit: Unit = existing?.unit ?? unitPref ?? history[0]?.unit ?? allHistory[0]?.unit ?? 'kg';
  const [unit, setUnitNow] = useState<Unit>(baseUnit);
  const sameMode = allHistory.filter((s) => s.fst7 === fst7 && variantOf(s) === variant);

  const plan = setPlan(vex, { fst7, rampUp: block.rampUp, deload: block.deload });
  const targetSets = plan.length;
  const [lo, hi] = fst7 ? FST7_REPS : ex.reps;
  const step = increment(vex.equip, unit);

  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    setUnitNow(baseUnit);
    if (existing) {
      setRows(rowsFromSets(existing.sets));
      return;
    }
    const w = startingWeight(vex, sameMode, baseUnit, fst7 ? undefined : advice);
    setRows(Array.from({ length: targetSets }, () => emptyRow(w)));
    // Solo al abrir, al cambiar de modo FST-7 o de variante
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fst7, existing?.id, variant]);

  const placeholders = (sameMode[0]?.sets ?? []).map((s) => s.reps);
  const valid = setsFromRows(rows);

  function save() {
    if (!valid.length) {
      toast.error('Anota al menos una serie con peso y reps.');
      return;
    }
    const sets = valid;
    saveSession({
      id: existing?.id ?? `${date}-${ex.id}${fst7 ? '-fst7' : ''}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      exerciseId: ex.id,
      unit,
      fst7,
      sets,
      ts: Date.now(),
      variant,
    });
    const after = advise(vex, fst7 ? history : [{ id: 'tmp', date, exerciseId: ex.id, unit, fst7, sets, ts: 0, variant }, ...history.filter((h) => h.id !== existing?.id)], block);
    toast.success(existing ? 'Sesión actualizada' : 'Sesión guardada', { description: fst7 ? 'FST-7 registrado.' : `Próxima vez: ${after.title}` });
    onClose();
  }

  const n = variantCount(ex);

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex items-start justify-between gap-3 px-5 pt-5">
        <div>
          <DrawerTitle className="font-display text-[28px] leading-none font-black tracking-tight">{vex.name}</DrawerTitle>
          <DrawerDescription className="mt-1.5 text-left text-[13.5px]">
            {targetSets} × {lo}–{hi}, {vex.grip.toLowerCase()}.{' '}
            {fst7 ? '30–45 s de descanso.' : block.deload ? 'Descarga: RIR 3–4, sin técnicas.' : block.rampUp ? 'Arranque: RIR 1–2, sin técnicas.' : `${ex.effort}.`}
          </DrawerDescription>
        </div>
        <button onClick={onClose} aria-label="Cerrar" className="rounded-full p-2 text-muted-foreground hover:bg-surface-2">
          <X className="size-5" />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-4 pb-5">
        {!fst7 && n > 1 && (
          <div role="radiogroup" aria-label="Variante" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
            {Array.from({ length: n }, (_, i) => (
              <button
                key={i}
                role="radio"
                aria-checked={variant === i}
                onClick={() => setChosen(i)}
                className={cn(
                  'shrink-0 rounded-full border px-3 py-1.5 text-left text-[13px] leading-tight transition-colors',
                  variant === i ? 'border-foreground/40 bg-foreground text-background' : 'bg-surface text-muted-foreground',
                )}
              >
                <span className="font-semibold">{withVariant(ex, i).name}</span>
                {i === scheduled && <span className={cn('block text-[11px]', variant === i ? 'text-background/70' : 'text-muted-foreground/80')}>Esta semana</span>}
              </button>
            ))}
          </div>
        )}

        {!fst7 && trend && <CurrentWeight trend={trend} reps={trend.reps} />}
        {!fst7 && <AdviceBox advice={advice} />}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border bg-surface p-1">
            {(['kg', 'lb'] as Unit[]).map((u) => (
              <button
                key={u}
                onClick={() => {
                  if (u === unit) return;
                  setRows((r) => convertRows(r, unit, u, vex.equip));
                  setUnitNow(u);
                  setUnit(ex.id, u);
                }}
                className={cn('relative rounded-full px-4 py-1.5 text-sm font-semibold transition-colors', unit === u ? 'text-(--neon-ink)' : 'text-muted-foreground')}
              >
                {unit === u && <motion.span layoutId={`unit-${ex.id}`} className="absolute inset-0 rounded-full bg-neon" />}
                <span className="relative">{u}</span>
              </button>
            ))}
          </div>
          {canFst7 && (
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-warn">
              <Flame className="size-4" /> FST-7
              <Switch checked={fst7} onCheckedChange={(v) => setFst7(ex.id, v)} />
            </label>
          )}
        </div>

        <SetRows ex={vex} unit={unit} rows={rows} setRows={setRows} step={step} reps={[lo, hi]} placeholders={placeholders} plan={plan} />

        <RestTimer presets={fst7 ? [30, 45] : vex.kind === 'isolation' ? [90, 120] : [120, 180]} />

        <button
          onClick={save}
          className="h-12 w-full rounded-xl bg-neon text-base font-bold text-(--neon-ink) shadow-[0_10px_30px_-10px_var(--neon)] transition active:scale-[0.98]"
        >
          {existing ? 'Actualizar sesión de hoy' : 'Guardar sesión'}
        </button>

        {allHistory.length > 0 && (
          <div>
            <p className="mb-2 text-[13px] font-semibold text-muted-foreground">Historial</p>
            <ul className="divide-y divide-border rounded-xl border bg-surface">
              {allHistory.slice(0, 8).map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                  <span className="w-14 shrink-0 text-muted-foreground">{shortDate(s.date)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="tabular block truncate">
                      {s.sets.map((x) => `${fmtWeight(x.w)}×${x.reps}`).join('  ')} <span className="text-muted-foreground">{s.unit}</span>
                      {s.fst7 && <Flame className="ml-1 inline size-3.5 text-warn" />}
                    </span>
                    {n > 1 && <span className="block truncate text-[12px] text-muted-foreground">{withVariant(ex, variantOf(s)).name}</span>}
                  </span>
                  <span className="tabular hidden text-muted-foreground sm:inline">e1RM {fmtWeight(Math.round(bestE1rm(s, liftedBar(withVariant(ex, variantOf(s)).equip, s.unit))))}</span>
                  <button
                    aria-label="Borrar sesión"
                    onClick={() => {
                      deleteSession(s.id);
                      toast('Sesión borrada');
                    }}
                    className="rounded-full p-1.5 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

