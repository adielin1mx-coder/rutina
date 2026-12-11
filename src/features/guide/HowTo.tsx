import { useState } from 'react';
import { ChevronDown, PersonStanding } from 'lucide-react';
import { Figure } from '@/components/Figure';
import type { Exercise } from '@/data/rutina';
import { figuraDe } from '@/data/movimientos';
import { withVariant } from '@/lib/variants';
import { cn } from '@/lib/utils';

/** "Cómo se hace": la figura del movimiento con el implemento de la variante. Se carga solo al abrirla. */
export function HowTo({ ex, variant, className }: { ex: Exercise; variant: number; className?: string }) {
  const [open, setOpen] = useState(false);
  const fig = figuraDe(ex, variant);
  if (!fig) return null;
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border bg-surface-2 px-3.5 text-[14px] font-semibold"
      >
        <PersonStanding className="size-4" />
        Cómo se hace
        <ChevronDown className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-2">
          <Figure key={fig} name="ejecucion" hash={fig} title={`Cómo se hace: ${withVariant(ex, variant).name}`} minHeight={520} />
        </div>
      )}
    </div>
  );
}
