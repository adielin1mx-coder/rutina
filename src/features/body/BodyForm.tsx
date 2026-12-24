import { useState } from 'react';
import type { Sex } from '@/data/estandares';
import { setPrefs, usePrefs } from '@/lib/theme';
import { cn } from '@/lib/utils';

const LB = 0.45359237;
const SEXES: { id: Sex; label: string }[] = [
  { id: 'hombre', label: 'Hombre' },
  { id: 'mujer', label: 'Mujer' },
];

/** Sexo y peso corporal para comparar tus pesos. Se quedan en este dispositivo. */
export function BodyForm({ onSaved }: { onSaved?: () => void }) {
  const prefs = usePrefs();
  const [sex, setSex] = useState<Sex | null>(prefs.sex);
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
  const [weight, setWeight] = useState(prefs.bodyKg ? String(prefs.bodyKg) : '');
  const kg = Number(weight.replace(',', '.')) * (unit === 'lb' ? LB : 1);
  const weightOk = kg >= 30 && kg <= 300;
  const changed = sex !== prefs.sex || Math.round(kg * 10) / 10 !== prefs.bodyKg;

  const changeUnit = (u: 'kg' | 'lb') => {
    if (u === unit) return;
    if (kg > 0) setWeight(String(Math.round((u === 'lb' ? kg / LB : kg) * 10) / 10));
    setUnit(u);
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!sex || !weightOk) return;
        setPrefs({ sex, bodyKg: Math.round(kg * 10) / 10 });
        onSaved?.();
      }}
    >
      <fieldset>
        <legend className="text-[13px] font-semibold text-muted-foreground">Tabla para comparar</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {SEXES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={sex === s.id}
              onClick={() => setSex(s.id)}
              className={cn('h-11 rounded-xl border text-[15px] font-semibold', sex === s.id ? 'border-transparent bg-foreground text-background' : 'bg-surface-2 text-muted-foreground')}
            >
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="peso-corporal" className="text-[13px] font-semibold text-muted-foreground">
          Tu peso corporal
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="peso-corporal"
            type="text"
            inputMode="decimal"
            value={weight}
            onChange={(e) => setWeight(e.target.value.replace(/[^\d.,]/g, ''))}
            className="tabular h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-[16px] outline-none focus:border-neon"
          />
          <div className="inline-flex shrink-0 rounded-xl border bg-surface-2 p-1">
            {(['kg', 'lb'] as const).map((u) => (
              <button key={u} type="button" aria-pressed={unit === u} onClick={() => changeUnit(u)} className={cn('rounded-lg px-3 text-sm font-semibold', unit === u ? 'bg-foreground text-background' : 'text-muted-foreground')}>
                {u}
              </button>
            ))}
          </div>
        </div>
        {weight !== '' && !weightOk && <p className="mt-1.5 text-[13px] text-warn">Escribe un peso entre 30 y 300 kg (66 y 660 lb).</p>}
      </div>
      <button type="submit" disabled={!sex || !weightOk || !changed} className="h-11 w-full rounded-xl bg-neon font-semibold text-(--neon-ink) disabled:bg-surface-2 disabled:text-muted-foreground">
        Guardar
      </button>
      <p className="text-[12.5px] text-muted-foreground">Se guarda solo en este dispositivo; no se sube a tu hoja.</p>
    </form>
  );
}
