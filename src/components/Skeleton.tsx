import { cn } from '@/lib/utils';

/** Bloque gris que late mientras algo carga ("reducir movimiento" lo deja quieto). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-2xl bg-surface-2/70', className)} />;
}

/** Esqueleto de una vista: título, una fila de cifras y tarjetas, con la forma de la página real. */
export function ViewSkeleton() {
  return (
    <div role="status" aria-label="Cargando" className="space-y-5">
      <Skeleton className="h-16 w-2/3 rounded-xl" />
      <Skeleton className="h-4 w-5/6 rounded-md" />
      <div className="grid grid-cols-3 gap-2">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <Skeleton className="h-40" />
      <Skeleton className="h-40" />
    </div>
  );
}

/** Esqueleto del registrador mientras se descarga. */
export function LoggerSkeleton() {
  return (
    <div role="status" aria-label="Cargando el registro" className="space-y-4 p-5">
      <Skeleton className="h-8 w-3/4 rounded-lg" />
      <Skeleton className="h-4 w-1/2 rounded-md" />
      <Skeleton className="h-24" />
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-12 rounded-xl" />
      ))}
      <Skeleton className="h-12 rounded-xl" />
    </div>
  );
}
