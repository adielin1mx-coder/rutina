import { lazy, Suspense } from 'react';
import type React from 'react';
import type { StyleId } from '@/data/estilos';
import { prefersReducedMotion } from '@/hooks/useAnime';
import { usePrefs } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { LiveBackdrop } from './fx/LiveBackdrop';
import type { StyleScene } from './estilos/shared';

/*
 * Fondos ilustrados de cada estilo: SVG propio y quieto, encima el fondo vivo si está activado y, arriba de los dos, el símbolo. Siempre detrás del contenido y fuera
 * de la lectura de pantalla. Cada estilo vive en su archivo y se descarga solo cuando se usa.
 */
export const SCENES: Record<Exclude<StyleId, 'gimnasio'>, () => Promise<StyleScene>> = {
  berserk: () => import('./estilos/berserk'),
  uchiha: () => import('./estilos/uchiha'),
  uzumaki: () => import('./estilos/uzumaki'),
  zoro: () => import('./estilos/zoro'),
  piratas: () => import('./estilos/piratas'),
  marina: () => import('./estilos/marina'),
  titanes: () => import('./estilos/titanes'),
  exploradores: () => import('./estilos/exploradores'),
  alquimista: () => import('./estilos/alquimista'),
};
const BACKDROPS: Partial<Record<StyleId, React.ComponentType>> = Object.fromEntries(
  Object.entries(SCENES).map(([id, load]) => [id, lazy(() => load().then((m) => ({ default: m.Backdrop })))]),
);

const MARKS: Partial<Record<StyleId, React.ComponentType<{ live?: boolean }>>> = Object.fromEntries(
  Object.entries(SCENES).map(([id, load]) => [id, lazy(() => load().then((m) => ({ default: m.Mark })))]),
);

/** Fondo fijo del estilo. Gimnasio no lleva. `preview` lo dibuja quieto dentro de una miniatura; `calm` lo atenúa al entrenar. */
export function StyleBackdrop({ style: forced, preview, calm }: { style?: StyleId; preview?: boolean; calm?: boolean }) {
  const { style: active, fx } = usePrefs();
  const style = forced ?? active;
  const Scene = BACKDROPS[style];
  const Mark = MARKS[style];
  if (!Scene || !Mark) return null;
  const live = fx === 'full' && !prefersReducedMotion();
  return (
    <>
    <svg
      aria-hidden
      viewBox="0 0 400 800"
      preserveAspectRatio="xMaxYMin slice"
      className={cn('pointer-events-none inset-0 size-full', preview ? 'absolute' : 'fixed -z-10')}
    >
      <Suspense fallback={null}>
        <Scene />
        {preview && <Mark />}
      </Suspense>
    </svg>
    {!preview && <LiveBackdrop calm={calm} />}
    {!preview && (
      <svg aria-hidden viewBox="0 0 400 800" preserveAspectRatio="xMaxYMin meet" className="pointer-events-none fixed inset-0 -z-10 size-full">
        <Suspense fallback={null}>
          <Mark live={live} />
        </Suspense>
      </svg>
    )}
    </>
  );
}
