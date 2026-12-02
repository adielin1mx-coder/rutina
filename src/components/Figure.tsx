import { useEffect, useRef, useState } from 'react';
import { Skeleton } from './Skeleton';

/**
 * Figura interactiva hecha con anatomy (public/figuras/*.html, generadas con `npm run figuras`).
 * Va en un iframe perezoso: no carga hasta acercarse a la pantalla y ajusta su alto al contenido.
 */
export function Figure({ name, title, minHeight = 420 }: { name: string; title: string; minHeight?: number }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(minHeight);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const data = e.data as { figura?: string; alto?: number };
      if (data?.figura === `${name}.html` && typeof data.alto === 'number') setHeight(Math.ceil(data.alto));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [name]);

  return (
    <div className="relative" style={{ height }}>
      {!loaded && <Skeleton className="absolute inset-0" />}
      <iframe
        ref={frame}
        title={title}
        src={`${import.meta.env.BASE_URL}figuras/${name}.html`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        style={{ height }}
        className={`block w-full rounded-2xl border-0 bg-transparent transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
