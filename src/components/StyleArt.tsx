import type { StyleId } from '@/data/estilos';
import { usePrefs } from '@/lib/theme';
import { cn } from '@/lib/utils';

/*
 * Fondos ilustrados de cada estilo: SVG propio y quieto (sin costo por cuadro), siempre detrás del
 * contenido y fuera de la lectura de pantalla.
 */

/** Rayos desde un punto, con largos y grosores irregulares pero siempre iguales. */
function rays(n: number, cx: number, cy: number, inner: number, outer: number, width: number) {
  return Array.from({ length: n }, (_, i) => {
    const wobble = ((i * 37) % 11) / 11;
    const a = ((i + wobble * 0.6) / n) * Math.PI * 2;
    const half = (width * (0.35 + wobble)) / outer;
    const r = inner * (0.85 + wobble * 0.5);
    const at = (angle: number, radius: number) => `${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`;
    return `M${at(a, r)}L${at(a - half, outer)}L${at(a + half, outer)}Z`;
  }).join('');
}

const PETAL = 'M0,0C5,-7 13,-8 17,-3L14,0L17,3C13,8 5,7 0,0Z';
export const Petal = ({ x, y, s = 1, r = 0, o = 1 }: { x: number; y: number; s?: number; r?: number; o?: number }) => (
  <path d={PETAL} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="var(--neon)" opacity={o} />
);

const MANGA_LINES = rays(64, 400, 0, 250, 950, 5);
const SHONEN_RAYS = rays(26, 200, 900, 120, 1200, 60);

function Scene({ style }: { style: Exclude<StyleId, 'gimnasio'> }) {
  if (style === 'manga')
    return (
      <>
        <defs>
          <pattern id="m-dots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <circle cx="4.5" cy="4.5" r="1.7" fill="var(--foreground)" />
          </pattern>
          <linearGradient id="m-fade" x1="0" y1="1" x2="0.5" y2="0.45">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id="m-mask">
            <rect width="400" height="800" fill="url(#m-fade)" />
          </mask>
        </defs>
        <path d={MANGA_LINES} fill="var(--foreground)" opacity="0.1" />
        <rect width="400" height="800" fill="url(#m-dots)" mask="url(#m-mask)" opacity="0.2" />
      </>
    );
  if (style === 'shonen')
    return (
      <>
        <defs>
          <radialGradient id="s-glow" cx="0.5" cy="1.05" r="0.75">
            <stop offset="0" stopColor="#ff7a1a" stopOpacity="0.5" />
            <stop offset="0.5" stopColor="#7a2bd6" stopOpacity="0.2" />
            <stop offset="1" stopColor="#0a1030" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="800" fill="url(#s-glow)" />
        <path d={SHONEN_RAYS} fill="var(--neon)" opacity="0.06" />
      </>
    );
  if (style === 'mecha')
    return (
      <>
        <defs>
          <pattern id="k-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="var(--neon)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="400" height="800" fill="url(#k-grid)" opacity="0.13" />
        <g fill="none" stroke="var(--neon)" opacity="0.2">
          <circle cx="400" cy="150" r="130" />
          <circle cx="400" cy="150" r="112" strokeDasharray="3 9" strokeWidth="7" />
          <circle cx="400" cy="150" r="76" strokeDasharray="60 24" strokeWidth="2" />
          <path d="M250 150H200M400 300V340" />
        </g>
        <path d="M0 610H70L96 636V800H0Z" fill="var(--hyp)" opacity="0.07" />
        <path d="M0 610H70L96 636V800" fill="none" stroke="var(--hyp)" opacity="0.35" />
      </>
    );
  return (
    <>
      <defs>
        <radialGradient id="k-moon" cx="0.4" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#fff3f9" />
          <stop offset="1" stopColor="#d9b8f0" />
        </radialGradient>
        <radialGradient id="k-halo">
          <stop offset="0" stopColor="#ffb9dc" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffb9dc" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="318" cy="150" r="170" fill="url(#k-halo)" />
      <circle cx="318" cy="150" r="58" fill="url(#k-moon)" opacity="0.14" />
      <g fill="none" stroke="#6b4a78" strokeLinecap="round" opacity="0.5">
        <path d="M410 40C350 62 300 52 238 88" strokeWidth="7" />
        <path d="M322 58C300 84 292 98 262 116" strokeWidth="4" />
        <path d="M368 52C352 88 350 104 334 126" strokeWidth="3.5" />
      </g>
      {[[238, 88], [262, 116], [334, 126], [300, 58], [352, 46], [282, 98], [382, 40], [346, 98]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 31}) scale(${0.62 + (i % 3) * 0.14})`} opacity="0.4">
          {[0, 72, 144, 216, 288].map((r) => (
            <Petal key={r} x={0} y={0} r={r} />
          ))}
          <circle r="2.6" fill="#fff3f9" />
        </g>
      ))}
      <Petal x={60} y={250} s={0.8} r={40} o={0.4} />
      <Petal x={150} y={410} s={0.6} r={120} o={0.3} />
      <Petal x={330} y={520} s={0.9} r={200} o={0.35} />
      <Petal x={90} y={640} s={0.7} r={300} o={0.3} />
    </>
  );
}

/** Fondo fijo del estilo. Gimnasio no lleva. `preview` lo dibuja dentro de una miniatura. */
export function StyleBackdrop({ style: forced, preview }: { style?: StyleId; preview?: boolean }) {
  const active = usePrefs().style;
  const style = forced ?? active;
  if (style === 'gimnasio') return null;
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 800"
      preserveAspectRatio="xMaxYMin slice"
      className={cn('pointer-events-none inset-0 size-full', preview ? 'absolute' : 'fixed -z-10')}
    >
      <Scene style={style} />
    </svg>
  );
}
