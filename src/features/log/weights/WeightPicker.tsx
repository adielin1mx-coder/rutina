import { lazy, Suspense } from 'react';
import type { Exercise } from '@/data/rutina';
import { barFor, pickerKind } from '@/lib/equipment';
import type { Unit } from '@/lib/progression';
import { Skeleton } from '@/components/Skeleton';

// Cada selector se descarga solo cuando el ejercicio lo necesita.
const PlateLoader = lazy(() => import('./PlateLoader'));
const WeightStack = lazy(() => import('./WeightStack'));
const DumbbellView = lazy(() => import('./DumbbellView'));

const TITLE = { plates: 'Carga la barra', stack: 'Pon el seguro', dumbbell: 'Agarra la mancuerna' } as const;

/**
 * Selector visual del peso de una serie, según el equipo del ejercicio (discos, pila de polea o mancuerna).
 * Edita el peso de la serie activa en la unidad elegida.
 */
export function WeightPicker({ ex, unit, weight, row, rows, onChange }: { ex: Exercise; unit: Unit; weight: number; row: number; rows: number; onChange: (w: number) => void }) {
  const kind = pickerKind(ex);
  if (!kind) return null;
  return (
    <section className="rounded-2xl border bg-surface p-3.5" aria-label={`${TITLE[kind]}, serie ${row + 1}`}>
      <p className="mb-2 flex items-baseline justify-between gap-2 text-[13px]">
        <span className="font-semibold">{TITLE[kind]}</span>
        <span className="tabular text-muted-foreground">
          Serie {row + 1} de {rows}
        </span>
      </p>
      <Suspense fallback={<Skeleton className="h-44" />}>
        {kind === 'plates' && <PlateLoader weight={weight} unit={unit} bar={barFor(ex, unit)} onChange={onChange} />}
        {kind === 'stack' && <WeightStack weight={weight} unit={unit} onChange={onChange} />}
        {kind === 'dumbbell' && <DumbbellView weight={weight} unit={unit} onChange={onChange} />}
      </Suspense>
      {rows > 1 && <p className="mt-2 text-[12.5px] text-muted-foreground">Cambia la serie activa y las siguientes con el mismo peso. Toca el peso de otra serie para editarla sola.</p>}
    </section>
  );
}
