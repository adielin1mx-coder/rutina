import { useEffect, useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import { fmtWeight, type Unit } from '@/lib/progression';
import { platesTotal, plateSpec, plateSpecs } from '@/lib/plates';
import { cn } from '@/lib/utils';
import { BarDrawing, SLEEVE, sideOf, thick } from './BarDrawing';

/**
 * Barra con discos. El peso anotado es el total de discos (los dos lados). Cada botón agrega un par
 * (uno por lado) que entra deslizándose a la manga; "Quitar" saca el último par.
 * La barra (20 kg / 45 lb) solo se suma para mostrar el total levantado.
 */
export default function PlateLoader({ weight, unit, bar, onChange }: { weight: number; unit: Unit; bar: number; onChange: (w: number) => void }) {
  const [side, setSide] = useState<number[]>(() => sideOf(weight, unit));

  // Si el peso cambia desde afuera (teclado, − / +, otra serie), se reacomodan los discos.
  useEffect(() => {
    if (Math.abs(platesTotal(side) - weight) > 1e-6) setSide(sideOf(weight, unit));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weight, unit, bar]);

  const used = side.reduce((n, w) => n + thick(plateSpec(w, unit).size) + 1.5, 0);
  const set = (next: number[]) => {
    setSide(next);
    onChange(platesTotal(next));
    navigator.vibrate?.(6);
  };
  const add = (w: number) => {
    if (used + thick(plateSpec(w, unit).size) > SLEEVE - 6) return;
    set([...side, w]);
  };

  const label = `${fmtWeight(weight)} ${unit} de discos${side.length ? `: ${side.map(fmtWeight).join(' + ')} por lado` : ''}${bar ? `; con la barra, ${fmtWeight(weight + bar)} ${unit}` : ''}`;

  return (
    <div>
      <BarDrawing side={side} unit={unit} label={label} />

      <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
        <span>
          <span className="font-semibold">Por lado:</span> <span className="tabular">{side.length ? side.map(fmtWeight).join(' + ') : 'sin discos'}</span>
        </span>
        <span className="text-muted-foreground">
          {bar ? (
            <>
              Con barra: <span className="tabular font-semibold text-foreground">{fmtWeight(weight + bar)} {unit}</span>
            </>
          ) : (
            'Sin contar la barra'
          )}
        </span>
      </p>

      <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-8" role="group" aria-label="Agregar un par de discos">
        {plateSpecs(unit).map((p) => (
          <button
            key={p.w}
            type="button"
            onClick={() => add(p.w)}
            className="flex h-12 min-w-0 items-center justify-center gap-1 rounded-xl border bg-surface-2 px-1 text-[14px] font-semibold transition active:scale-95"
            aria-label={`Agregar disco de ${fmtWeight(p.w)} ${unit} por lado`}
          >
            <span className="rounded-full ring-1 ring-foreground/25" style={{ background: p.color, width: 8 + 10 * p.size, height: 8 + 10 * p.size }} />
            <span className="tabular">{fmtWeight(p.w)}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => side.length && set(side.slice(0, -1))}
          disabled={!side.length}
          className={cn('flex h-12 min-w-0 items-center justify-center gap-1 rounded-xl border bg-surface-2 px-1 text-[13px] font-medium text-muted-foreground transition active:scale-95 disabled:opacity-40')}
        >
          <Undo2 className="size-4" /> Quitar
        </button>
        {side.length > 1 && (
          <button
            type="button"
            onClick={() => set([])}
            className="flex h-12 min-w-0 items-center justify-center gap-1 rounded-xl border bg-surface-2 px-1 text-[13px] font-medium text-muted-foreground transition active:scale-95"
          >
            <RotateCcw className="size-4" /> Vaciar
          </button>
        )}
      </div>
    </div>
  );
}
