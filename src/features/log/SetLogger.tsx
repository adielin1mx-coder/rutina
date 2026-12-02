import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Copy, Flame, Minus, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import { Switch } from '@/components/ui/switch';
import { Plates } from '@/components/Plates';
import type { Exercise } from '@/data/rutina';
import { fst7Allowed, type Block } from '@/hooks/useBlock';
import { isoDate, shortDate } from '@/lib/date';
import { advise, bestE1rm, FST7_REPS, FST7_SETS, fmtWeight, increment, weightTrend, type SetEntry, type Unit } from '@/lib/progression';
import { deleteSession, historyOf, saveSession, setFst7, setUnit, useStore, variantOf } from '@/lib/store';
import { scheduledVariant, variantCount, withVariant } from '@/lib/variants';
import { cn } from '@/lib/utils';
import { AdviceBox } from './AdviceBadge';
import { CurrentWeight } from './CurrentWeight';
import { RestTimer } from './RestTimer';

type Row = { w: string; reps: string; rir: string };
const emptyRow = (w = ''): Row => ({ w, reps: '', rir: '' });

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
  const trend = weightTrend(history);
  const unit: Unit = unitPref ?? history[0]?.unit ?? allHistory[0]?.unit ?? 'kg';
  const existing = allHistory.find((s) => s.date === date && s.fst7 === fst7 && variantOf(s) === variant);
  const sameMode = allHistory.filter((s) => s.fst7 === fst7 && variantOf(s) === variant);

  const targetSets = fst7 ? FST7_SETS : block.deload ? Math.ceil(ex.sets / 2) : ex.sets;
  const [lo, hi] = fst7 ? FST7_REPS : ex.reps;
  const step = increment(vex.equip, unit);

  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    if (existing) {
      setRows(existing.sets.map((s) => ({ w: String(s.w), reps: String(s.reps), rir: s.rir === undefined ? '' : String(s.rir) })));
      return;
    }
    const prev = sameMode[0];
    const w = !fst7 && advice.next !== undefined ? fmtWeight(advice.next) : prev ? fmtWeight(Math.max(...prev.sets.map((s) => s.w))) : '';
    setRows(Array.from({ length: targetSets }, () => emptyRow(w)));
    // Solo al abrir, al cambiar de modo FST-7 o de variante
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fst7, existing?.id, variant]);

  const placeholders = (sameMode[0]?.sets ?? []).map((s) => s.reps);
  const update = (i: number, key: keyof Row, value: string) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value.replace(',', '.') } : row)));
  const nudge = (i: number, key: 'w' | 'reps', delta: number) =>
    setRows((r) =>
      r.map((row, j) => {
        if (j !== i) return row;
        const cur = Number(row[key]) || 0;
        const next = Math.max(0, Math.round((cur + delta) * 100) / 100);
        return { ...row, [key]: key === 'w' ? fmtWeight(next) : String(Math.round(next)) };
      }),
    );

  const valid = rows.filter((r) => Number(r.w) >= 0 && r.w !== '' && Number(r.reps) > 0);
  const plateWeight = Number(rows[0]?.w) || 0;

  function save() {
    if (!valid.length) {
      toast.error('Anota al menos una serie con peso y reps.');
      return;
    }
    const sets: SetEntry[] = valid.map((r) => ({
      w: Number(r.w),
      reps: Math.round(Number(r.reps)),
      ...(r.rir !== '' ? { rir: Number(r.rir) } : {}),
    }));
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

        {!fst7 && trend && <CurrentWeight trend={trend} reps={history[0].sets.map((s) => s.reps)} />}
        {!fst7 && <AdviceBox advice={advice} />}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border bg-surface p-1">
            {(['kg', 'lb'] as Unit[]).map((u) => (
              <button
                key={u}
                onClick={() => setUnit(ex.id, u)}
                className={cn('relative rounded-full px-4 py-1.5 text-sm font-semibold transition-colors', unit === u ? 'text-white' : 'text-muted-foreground')}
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

        <div>
          <div className="grid grid-cols-[1.6rem_1fr_1fr_3.2rem] gap-2 px-1 pb-1.5 text-[12.5px] font-medium text-muted-foreground">
            <span aria-hidden>#</span>
            <span className="text-center">Peso ({unit})</span>
            <span className="text-center">Reps</span>
            <span className="text-center">RIR</span>
          </div>
          <AnimatePresence initial={false}>
            {rows.map((r, i) => (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-[1.6rem_1fr_1fr_3.2rem] items-center gap-2 py-1"
              >
                <span className="font-display tabular text-2xl font-extrabold text-muted-foreground">{i + 1}</span>
                <Stepper
                  label={`Peso de la serie ${i + 1}`}
                  value={r.w}
                  onChange={(v) => update(i, 'w', v)}
                  onStep={(d) => nudge(i, 'w', d * step)}
                  placeholder="0"
                  decimal
                />
                <Stepper
                  label={`Reps de la serie ${i + 1}`}
                  value={r.reps}
                  onChange={(v) => update(i, 'reps', v)}
                  onStep={(d) => nudge(i, 'reps', d)}
                  placeholder={placeholders[i] ? String(placeholders[i]) : `${lo}–${hi}`}
                />
                <NumInput label={`RIR de la serie ${i + 1}`} value={r.rir} onChange={(v) => update(i, 'rir', v)} placeholder="–" />
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="mt-2 flex flex-wrap gap-2">
            <SmallBtn onClick={() => setRows((r) => [...r, emptyRow(r.at(-1)?.w ?? '')])}>
              <Plus className="size-3.5" /> Serie
            </SmallBtn>
            {rows.length > 1 && (
              <SmallBtn onClick={() => setRows((r) => r.slice(0, -1))}>
                <Trash2 className="size-3.5" /> Quitar última
              </SmallBtn>
            )}
            <SmallBtn onClick={() => setRows((r) => r.map((row) => ({ ...row, w: r[0]?.w ?? '' })))}>
              <Copy className="size-3.5" /> Peso de la 1ª a todas
            </SmallBtn>
          </div>
        </div>

        {plateWeight > 0 && <Plates weight={plateWeight} unit={unit} equip={vex.equip} />}

        <RestTimer presets={fst7 ? [30, 45] : vex.kind === 'isolation' ? [90, 120] : [120, 180]} />

        <button
          onClick={save}
          className="h-12 w-full rounded-xl bg-neon text-base font-bold text-white shadow-[0_10px_30px_-10px_var(--neon)] transition active:scale-[0.98]"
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
                  <span className="tabular hidden text-muted-foreground sm:inline">e1RM {fmtWeight(Math.round(bestE1rm(s)))}</span>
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

function Stepper({
  label,
  value,
  onChange,
  onStep,
  placeholder,
  decimal,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onStep: (dir: 1 | -1) => void;
  placeholder?: string;
  decimal?: boolean;
}) {
  const btn = 'grid w-8 shrink-0 place-items-center text-muted-foreground transition active:scale-90 active:text-foreground';
  return (
    <div className="flex h-12 min-w-0 items-stretch overflow-hidden rounded-xl border border-input bg-surface focus-within:border-neon focus-within:ring-2 focus-within:ring-neon/30">
      <button type="button" aria-label={`Bajar ${label.toLowerCase()}`} onClick={() => onStep(-1)} className={btn}>
        <Minus className="size-4" />
      </button>
      <input
        type="text"
        aria-label={label}
        inputMode={decimal ? 'decimal' : 'numeric'}
        enterKeyHint="next"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))}
        onFocus={(e) => e.target.select()}
        className="tabular w-full min-w-0 bg-transparent text-center text-lg font-semibold outline-none placeholder:text-[15px] placeholder:text-muted-foreground/50"
      />
      <button type="button" aria-label={`Subir ${label.toLowerCase()}`} onClick={() => onStep(1)} className={btn}>
        <Plus className="size-4" />
      </button>
    </div>
  );
}

function NumInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      type="text"
      aria-label={label}
      inputMode="numeric"
      enterKeyHint="next"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))}
      onFocus={(e) => e.target.select()}
      className="tabular h-12 w-full min-w-0 rounded-xl border border-input bg-surface px-2 text-center text-lg font-semibold outline-none placeholder:text-muted-foreground/50 focus:border-neon focus:ring-2 focus:ring-neon/30"
    />
  );
}

function SmallBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-surface px-3 text-[13px] font-medium text-foreground/85 hover:border-neon/60">
      {children}
    </button>
  );
}
