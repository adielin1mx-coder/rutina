import { motion } from 'motion/react';

const REASONS = ['Máquina ocupada', 'Molestia o dolor', 'Sin tiempo', 'Otro'];

/** Qué hacer con un ejercicio que hoy no se puede: otra variante o saltarlo con motivo. */
export function SkipSheet({ canChangeVariant, onVariant, onSkip, onClose }: { canChangeVariant: boolean; onVariant: () => void; onSkip: (r: string) => void; onClose: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-label="No puedo hacer este ejercicio"
        className="mx-auto w-full max-w-xl space-y-2 rounded-t-3xl border bg-popover p-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)]"
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 40 }}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-semibold">¿Qué pasa?</p>
        {canChangeVariant && (
          <button onClick={onVariant} className="h-12 w-full rounded-xl bg-foreground text-[15px] font-semibold text-background">
            Cambiar a otra variante
          </button>
        )}
        <p className="pt-2 text-[13px] text-muted-foreground">O sáltalo; queda anotado el motivo:</p>
        <div className="grid grid-cols-2 gap-2">
          {REASONS.map((r) => (
            <button key={r} onClick={() => onSkip(r)} className="h-12 rounded-xl border bg-surface text-[14px] font-medium">
              {r}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="h-11 w-full text-[14px] text-muted-foreground">
          Seguir con el ejercicio
        </button>
      </motion.div>
    </motion.div>
  );
}
