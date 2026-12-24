import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { EMBLEMS } from '@/components/emblemas';
import type { StyleId } from '@/data/estilos';
import type { Scene } from './frame';

/* Descarga y prepara la escena de un estilo: su código, sus imágenes, su emblema y su letra. */

export type FxStyle = Exclude<StyleId, 'gimnasio'>;
const LOAD: Record<FxStyle, () => Promise<{ scene: Scene }>> = {
  berserk: () => import('../estilos/berserk.fx'),
  uchiha: () => import('../estilos/uchiha.fx'),
  uzumaki: () => import('../estilos/uzumaki.fx'),
  zoro: () => import('../estilos/zoro.fx'),
  piratas: () => import('../estilos/piratas.fx'),
  marina: () => import('../estilos/marina.fx'),
  titanes: () => import('../estilos/titanes.fx'),
  exploradores: () => import('../estilos/exploradores.fx'),
  alquimista: () => import('../estilos/alquimista.fx'),
};
export interface Ready {
  style: FxStyle;
  scene: Scene;
  img: Record<string, HTMLImageElement>;
  emblem: HTMLImageElement | null;
}

const picture = (src: string) =>
  new Promise<HTMLImageElement | null>((done) => {
    const i = new Image();
    i.onload = () => done(i);
    i.onerror = () => done(null);
    i.src = src;
  });

/** El emblema es un componente SVG: se dibuja aparte y se convierte en imagen para el lienzo. */
function emblemImage(style: FxStyle) {
  const Mark = EMBLEMS[style]!;
  const box = document.createElement('div');
  const root = createRoot(box);
  flushSync(() =>
    root.render(
      <svg xmlns="http://www.w3.org/2000/svg" width={512} height={512} viewBox="0 0 100 100">
        <Mark />
      </svg>,
    ),
  );
  const svg = new XMLSerializer().serializeToString(box.firstElementChild!);
  root.unmount();
  return picture(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
}

const jobs = new Map<FxStyle, Promise<Ready>>();
export function loadReady(style: FxStyle): Promise<Ready> {
  let job = jobs.get(style);
  if (!job) {
    job = LOAD[style]().then(async ({ scene }) => {
      const names = Object.entries(scene.images ?? {});
      const [emblem, ...pics] = await Promise.all([emblemImage(style), ...names.map(([, src]) => picture(src))]);
      const img = Object.fromEntries(names.flatMap(([n], i) => (pics[i] ? [[n, pics[i]]] : [])));
      return { style, scene, img, emblem };
    });
    // Sin conexión puede fallar: se vuelve a intentar la próxima vez.
    job.catch(() => jobs.delete(style));
    jobs.set(style, job);
  }
  return job;
}

/** Letra de títulos del estilo activo, con `%` donde va el tamaño. */
export function titleFont(scene: Scene) {
  const probe = document.createElement('span');
  probe.className = 'font-display';
  document.body.append(probe);
  const family = getComputedStyle(probe).fontFamily;
  probe.remove();
  const font = `${scene.weight ?? 400} %px ${family}`;
  void document.fonts?.load(font.replace('%', '40'), 'AÉ¡').catch(() => undefined);
  return font;
}
