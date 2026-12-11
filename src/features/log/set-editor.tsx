import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Copy, Minus, Plus, Trash2 } from 'lucide-react';
import type { Exercise } from '@/data/rutina';
import { fmtWeight, type SetEntry, type Unit } from '@/lib/progression';
import { rowReady, type Row } from '@/lib/workout';
import { cn } from '@/lib/utils';
import { rirText, type PlannedSet } from '@/lib/setPlan';
import { TechNote } from './SetPlanList';
import { WeightPicker } from './weights/WeightPicker';

export type { Row };
export const emptyRow = (w = ''): Row => ({ w, reps: '', rir: '' });

/** Series de una sesión ya guardada, como filas editables. */
export const rowsFromSets = (sets: SetEntry[], done = false): Row[] =>
  sets.map((s) => ({ w: String(s.w), reps: String(s.reps), rir: s.rir === undefined ? '' : String(s.rir), ...(done ? { done: true } : {}) }));

/** Filas a series para guardar (ignora las incompletas). */
export const setsFromRows = (rows: Row[]): SetEntry[] =>
  rows
    .filter((r) => r.w !== '' && Number(r.w) >= 0 && Number(r.reps) > 0)
    .map((r) => ({ w: Number(r.w), reps: Math.round(Number(r.reps)), ...(r.rir !== '' ? { rir: Number(r.rir) } : {}) }));

/**
 * Lógica de las filas: editar, − / +, serie activa del selector visual y peso desde el selector
 * (cambia la serie activa y las siguientes que tenían el mismo peso).
 */
export function useRowsEditor(rows: Row[], setRows: (fn: (r: Row[]) => Row[]) => void) {
  const [active, setActive] = useState(0);
  const activeRow = Math.min(active, Math.max(0, rows.length - 1));
  const update = (i: number, key: 'w' | 'reps' | 'rir', value: string) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value.replace(',', '.') } : row)));
  const nudge = (i: number, key: 'w' | 'reps' | 'rir', delta: number) =>
    setRows((r) =>
      r.map((row, j) => {
        if (j !== i) return row;
        const cur = Number(row[key]) || 0;
        const next = Math.max(0, Math.round((cur + delta) * 100) / 100);
        return { ...row, [key]: key === 'w' ? fmtWeight(next) : String(Math.round(next)) };
      }),
    );
  const pickWeight = (w: number) =>
    setRows((r) => {
      const old = r[activeRow]?.w;
      return r.map((row, j) => (!row.done && (j === activeRow || (j > activeRow && row.w === old)) ? { ...row, w: fmtWeight(w) } : row));
    });
  return { activeRow, setActive, update, nudge, pickWeight };
}

/**
 * Tabla de series (peso, reps y RIR) con el selector visual de peso.
 * Con `onConfirm` cada fila lleva un botón ✓ que solo se activa con peso, reps y RIR (modo entrenamiento).
 */
export function SetRows({
  ex,
  unit,
  rows,
  setRows,
  step,
  reps,
  placeholders = [],
  plan = [],
  onConfirm,
  allowAddRemove = true,
}: {
  ex: Exercise;
  unit: Unit;
  rows: Row[];
  setRows: (fn: (r: Row[]) => Row[]) => void;
  step: number;
  reps: [number, number];
  placeholders?: number[];
  /** RIR esperado y técnica de cada serie. */
  plan?: PlannedSet[];
  onConfirm?: (i: number) => void;
  allowAddRemove?: boolean;
}) {
  const { activeRow, setActive, update, nudge, pickWeight } = useRowsEditor(rows, setRows);
  const confirmMode = !!onConfirm;
  // El selector visual se abre debajo de la serie activa; se puede cerrar para solo teclear.
  const [pickerOpen, setPickerOpen] = useState(true);
  const activate = (i: number) => {
    if (rows[i]?.done) return;
    setActive(i);
    setPickerOpen(true);
  };
  const toggleRow = (i: number) => {
    if (rows[i]?.done) return;
    if (i === activeRow) setPickerOpen((o) => !o);
    else activate(i);
  };
  const confirm = (i: number) => {
    onConfirm!(i);
    // Al marcar una serie, el selector pasa a la siguiente sin marcar.
    if (!rows[i].done) {
      const next = rows.findIndex((r, j) => j > i && !r.done);
      if (next >= 0) setActive(next);
    }
  };
  const cols = confirmMode ? 'grid-cols-[1.4rem_1fr_1fr_3rem_2.75rem]' : 'grid-cols-[1.6rem_1fr_1fr_3.2rem]';

  return (
    <>
      <div>
        <div className={cn('grid gap-2 px-1 pb-1.5 text-[12.5px] font-medium text-muted-foreground', cols)}>
          <span aria-hidden>#</span>
          <span className="text-center">Peso ({unit})</span>
          <span className="text-center">Reps</span>
          <span className="text-center">RIR</span>
          {confirmMode && <span className="sr-only">Hecha</span>}
        </div>
        <AnimatePresence initial={false}>
          {rows.map((r, i) => {
            const isActive = i === activeRow && !r.done;
            return (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={cn('rounded-2xl transition-colors', isActive && pickerOpen && 'bg-(--c,var(--neon))/[0.06] ring-1 ring-(--c,var(--neon))/40')}
              >
                <div className={cn('grid items-center gap-2 px-1 py-1', cols, r.done && 'opacity-60')}>
                  <button
                    type="button"
                    onClick={() => toggleRow(i)}
                    disabled={r.done}
                    aria-expanded={isActive && pickerOpen}
                    aria-label={`Serie ${i + 1}: ${isActive && pickerOpen ? 'ocultar' : 'mostrar'} el selector de peso`}
                    className="flex flex-col items-center leading-none"
                  >
                    <span className={cn('font-display tabular text-2xl font-extrabold', isActive ? 'text-(--c,var(--neon))' : 'text-muted-foreground')}>{i + 1}</span>
                    {!r.done && <ChevronDown className={cn('size-3.5 text-muted-foreground transition-transform', isActive && pickerOpen && 'rotate-180')} />}
                  </button>
                  <Stepper
                    label={`Peso de la serie ${i + 1}`}
                    active={isActive}
                    onActivate={() => activate(i)}
                    value={r.w}
                    onChange={(v) => update(i, 'w', v)}
                    onStep={(d) => nudge(i, 'w', d * step)}
                    placeholder="0"
                    decimal
                    disabled={r.done}
                  />
                  <Stepper
                    label={`Reps de la serie ${i + 1}`}
                    value={r.reps}
                    onChange={(v) => update(i, 'reps', v)}
                    onStep={(d) => nudge(i, 'reps', d)}
                    placeholder={placeholders[i] ? String(placeholders[i]) : `${reps[0]}–${reps[1]}`}
                    disabled={r.done}
                  />
                  <NumInput label={`RIR de la serie ${i + 1}`} value={r.rir} onChange={(v) => update(i, 'rir', v)} placeholder={plan[i] ? rirText(plan[i].rir) : 'RIR'} required={confirmMode} disabled={r.done} />
                  {confirmMode && (
                    <button
                      type="button"
                      aria-label={r.done ? `Serie ${i + 1} hecha, tocar para corregir` : `Marcar serie ${i + 1} como hecha`}
                      disabled={!r.done && !rowReady(r)}
                      onClick={() => confirm(i)}
                      className={cn(
                        'grid h-12 place-items-center rounded-xl border transition active:scale-95 disabled:opacity-30',
                        r.done ? 'border-ok bg-ok text-background' : 'border-ok/50 text-ok',
                      )}
                    >
                      <Check className="size-5" strokeWidth={3} />
                    </button>
                  )}
                </div>
                {plan[i] && !r.done && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 pb-1.5 pl-[2.4rem] text-[12.5px] text-muted-foreground">
                    <span>{plan[i].rir[1] === 0 ? 'Meta: llega al fallo (RIR 0)' : `Meta: RIR ${rirText(plan[i].rir)}`}</span>
                    {plan[i].tech && <TechNote tech={plan[i].tech} set={i + 1} />}
                  </div>
                )}
                {/* El selector visual vive debajo de la serie que estás editando */}
                <AnimatePresence initial={false}>
                  {isActive && pickerOpen && (
                    <motion.div
                      key="picker"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-1 pt-1 pb-2">
                        <WeightPicker ex={ex} unit={unit} weight={Number(r.w) || 0} row={i} rows={rows.length} onChange={pickWeight} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {allowAddRemove && (
          <div className="mt-2 flex flex-wrap gap-2">
            <SmallBtn onClick={() => setRows((r) => [...r, emptyRow(r.at(-1)?.w ?? '')])}>
              <Plus className="size-3.5" /> Serie
            </SmallBtn>
            {rows.length > 1 && !rows.at(-1)?.done && (
              <SmallBtn onClick={() => setRows((r) => r.slice(0, -1))}>
                <Trash2 className="size-3.5" /> Quitar última
              </SmallBtn>
            )}
            <SmallBtn onClick={() => setRows((r) => r.map((row) => (row.done ? row : { ...row, w: r[0]?.w ?? '' })))}>
              <Copy className="size-3.5" /> Peso de la 1ª a todas
            </SmallBtn>
          </div>
        )}
      </div>
    </>
  );
}

function Stepper({
  label,
  value,
  onChange,
  onStep,
  placeholder,
  decimal,
  active,
  onActivate,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onStep: (dir: 1 | -1) => void;
  placeholder?: string;
  decimal?: boolean;
  active?: boolean;
  onActivate?: () => void;
  disabled?: boolean;
}) {
  const btn = 'grid w-8 shrink-0 place-items-center text-muted-foreground transition active:scale-90 active:text-foreground disabled:opacity-30';
  return (
    <div
      onPointerDown={onActivate}
      onFocus={onActivate}
      className={cn(
        'flex h-12 min-w-0 items-stretch overflow-hidden rounded-xl border border-input bg-surface focus-within:border-neon focus-within:ring-2 focus-within:ring-neon/30',
        active && 'border-foreground/40',
      )}
    >
      <button type="button" disabled={disabled} aria-label={`Bajar ${label.toLowerCase()}`} onClick={() => onStep(-1)} className={btn}>
        <Minus className="size-4" />
      </button>
      <input
        type="text"
        aria-label={label}
        inputMode={decimal ? 'decimal' : 'numeric'}
        enterKeyHint="next"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))}
        onFocus={(e) => e.target.select()}
        className="tabular w-full min-w-0 bg-transparent text-center text-lg font-semibold outline-none placeholder:text-[15px] placeholder:text-muted-foreground/50"
      />
      <button type="button" disabled={disabled} aria-label={`Subir ${label.toLowerCase()}`} onClick={() => onStep(1)} className={btn}>
        <Plus className="size-4" />
      </button>
    </div>
  );
}

function NumInput({ label, value, onChange, placeholder, required, disabled }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean; disabled?: boolean }) {
  return (
    <input
      type="text"
      aria-label={label}
      aria-required={required}
      inputMode="numeric"
      enterKeyHint="next"
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))}
      onFocus={(e) => e.target.select()}
      className={cn(
        'tabular h-12 w-full min-w-0 rounded-xl border bg-surface px-1 text-center text-lg font-semibold outline-none placeholder:text-[13px] placeholder:text-muted-foreground/50 focus:border-neon focus:ring-2 focus:ring-neon/30',
        required && value === '' ? 'border-warn/60' : 'border-input',
      )}
    />
  );
}

export function SmallBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-surface px-3 text-[13px] font-medium text-foreground/85 hover:border-neon/60">
      {children}
    </button>
  );
}
