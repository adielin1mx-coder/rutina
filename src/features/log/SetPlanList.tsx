import { useState } from 'react';
import { ChevronDown, Zap } from 'lucide-react';
import { rirText, techLabel, techText, type PlannedSet, type Tech } from '@/lib/setPlan';
import { cn } from '@/lib/utils';

/**
 * Plan por serie en la vista previa: RIR esperado de cada una y la técnica de la última.
 * `later`: en arranque o descarga, la técnica que llevará en una semana normal.
 */
export function SetPlanList({ plan, later, className }: { plan: PlannedSet[]; later?: Tech; className?: string }) {
  const tech = plan.at(-1)?.tech;
  return (
    <div className={className}>
      <ol className="flex flex-wrap gap-1.5" aria-label="RIR esperado por serie">
        {plan.map((s, i) => (
          <li
            key={i}
            className={cn(
              'tabular flex min-w-[3.1rem] flex-col items-center rounded-lg border bg-surface-2 px-2 py-1 leading-tight',
              s.rir[1] === 0 && 'border-neon/60 bg-neon-soft',
            )}
          >
            <span className="text-[11px] text-muted-foreground">Serie {i + 1}</span>
            <span className="text-[13px] font-semibold">{s.rir[1] === 0 ? 'Fallo' : `RIR ${rirText(s.rir)}`}</span>
          </li>
        ))}
      </ol>
      {tech && <TechNote tech={tech} set={plan.length} className="mt-2" />}
      {!tech && later && <p className="mt-2 text-[13px] text-muted-foreground">Esta semana va sin técnica. En las normales, {techLabel(later).toLowerCase()} en la última serie.</p>}
    </div>
  );
}

/** Técnica de una serie; al tocarla dice cómo se hace. */
export function TechNote({ tech, set, className, startOpen = false }: { tech: Tech; set: number; className?: string; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-warn/50 bg-warn/10 px-2.5 py-1 text-[13px] font-semibold text-warn"
      >
        <Zap className="size-3.5" />
        {techLabel(tech)} en la serie {set}
        <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} />
      </button>
      {open && <p className="mt-1.5 text-[13.5px] text-foreground/80">{techText(tech)}</p>}
    </div>
  );
}
