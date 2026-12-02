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
    <section className="min-w-0 rounded-xl border bg-surface p-3" aria-label={`${TITLE[kind]}, serie ${row + 1} de ${rows}`}>
      <Suspense fallback={<Skeleton className="h-40" />}>
        {kind === 'plates' && <PlateLoader weight={weight} unit={unit} bar={barFor(ex, unit)} onChange={onChange} />}
        {kind === 'stack' && <WeightStack weight={weight} unit={unit} onChange={onChange} />}
        {kind === 'dumbbell' && <DumbbellView weight={weight} unit={unit} onChange={onChange} />}
      </Suspense>
    </section>
  );
}
