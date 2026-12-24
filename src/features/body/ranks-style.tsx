import type { RankId } from '@/lib/ranks';

/** Color base de cada rango (para texto, barras y bordes). */
export const RANK_COLOR: Record<RankId, string> = {
  hierro: '#8b9099',
  bronce: '#d98a55',
  plata: '#cfd6de',
  oro: '#f5b82e',
  platino: '#5fd3c4',
  diamante: '#8ab4ff',
};

/** Reflejos del metal: bandas oscuras y claras alternadas, como una pieza pulida bajo una lámpara. */
const METAL: Record<RankId, string[]> = {
  hierro: ['#6d737d', '#3b3f46', '#59606a', '#2a2d32', '#474c54'],
  bronce: ['#f0b184', '#a85a2a', '#cf7f48', '#5f2f15', '#97522a'],
  plata: ['#ffffff', '#98a3b0', '#dfe6ed', '#66707d', '#a9b3bf'],
  oro: ['#fff2b8', '#e19a12', '#ffcf4d', '#8a5200', '#d9950f'],
  platino: ['#e2fffa', '#2faea2', '#7fe9da', '#0c5c59', '#33a99d'],
  diamante: ['#ffffff', '#6f9bff', '#bcd4ff', '#3d3fb5', '#8a72f5'],
};
const STOPS = [0, 30, 48, 76, 100];

/** Rangos con un destello que los recorre. */
const SHINY: RankId[] = ['oro', 'platino', 'diamante'];
export const isShiny = (rank: RankId) => SHINY.includes(rank);

/**
 * Degradados y texturas de los rangos. Van dentro de un <svg>; `id` evita choques entre dibujos.
 * Cada rango se distingue también sin color: hierro poroso, bronce martillado, plata cepillada,
 * oro pulido con chispas, platino en malla y diamante facetado.
 */
export function RankTextures({ id, shine = false }: { id: string; shine?: boolean }) {
  return (
    <defs>
      {(Object.keys(METAL) as RankId[]).map((r) => (
        <linearGradient key={r} id={`${id}-${r}`} x1="0.1" y1="0" x2="0.75" y2="1">
          {METAL[r].map((c, i) => (
            <stop key={i} offset={`${STOPS[i]}%`} stopColor={c} />
          ))}
        </linearGradient>
      ))}
      {/* Músculo sin rango: grafito mate */}
      <linearGradient id={`${id}-vacio`} x1="0.1" y1="0" x2="0.75" y2="1">
        <stop offset="0%" stopColor="#4a4a52" />
        <stop offset="55%" stopColor="#2d2d33" />
        <stop offset="100%" stopColor="#1d1d21" />
      </linearGradient>
      {/* Volumen: luz arriba al centro, sombra en los bordes */}
      <radialGradient id={`${id}-volumen`} cx="0.4" cy="0.28" r="0.8">
        <stop offset="0%" stopColor="#fff" stopOpacity="0.42" />
        <stop offset="32%" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="62%" stopColor="#000" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.62" />
      </radialGradient>

      <pattern id={`${id}-t-hierro`} width="9" height="8" patternUnits="userSpaceOnUse">
        <path d="M1 1.4h1.1M5.6 .9h.8M3.3 3.4h1.2M7.2 4.2h.9M.8 5.6h.8M5 6.6h1.3" stroke="#0d0e10" strokeOpacity=".75" strokeWidth="1" strokeLinecap="round" />
        <path d="M1.2 2.1h.9M5.8 1.6h.6M3.5 4.1h1M7.3 4.9h.7M5.2 7.3h1" stroke="#c3cad4" strokeOpacity=".4" strokeWidth=".5" strokeLinecap="round" />
      </pattern>
      <pattern id={`${id}-t-bronce`} width="6.4" height="5.6" patternUnits="userSpaceOnUse">
        <g fill="#3d1a08" fillOpacity=".38">
          <ellipse cx="1.6" cy="1.4" rx="1.5" ry="1.2" />
          <ellipse cx="4.8" cy="4.2" rx="1.5" ry="1.2" />
        </g>
        <path d="M.5 2a1.5 1.2 0 0 0 2.2 0M3.7 4.8a1.5 1.2 0 0 0 2.2 0" stroke="#ffd9b8" strokeOpacity=".75" strokeWidth=".45" fill="none" />
      </pattern>
      <pattern id={`${id}-t-plata`} width="23" height="4.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
        <path d="M0 .5h15M18 .5h5M4 2.6h19" stroke="#fff" strokeOpacity=".6" strokeWidth=".4" />
        <path d="M0 1.5h8M11 1.5h12M0 3.6h17" stroke="#3c4550" strokeOpacity=".5" strokeWidth=".4" />
      </pattern>
      <pattern id={`${id}-t-oro`} width="26" height="30" patternUnits="userSpaceOnUse">
        <g fill="#fffbe6">
          <path d="M6 3.4l.7 2.4 2.4.7-2.4.7L6 9.6l-.7-2.4-2.4-.7 2.4-.7z" fillOpacity=".95" />
          <path d="M19 17.6l.5 1.7 1.7.5-1.7.5-.5 1.7-.5-1.7-1.7-.5 1.7-.5z" fillOpacity=".8" />
          <circle cx="15" cy="7" r=".5" fillOpacity=".7" />
          <circle cx="7" cy="23" r=".6" fillOpacity=".7" />
          <circle cx="23" cy="28" r=".4" fillOpacity=".7" />
        </g>
      </pattern>
      <pattern id={`${id}-t-platino`} width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 .5h4.2M.5 0v4.2" stroke="#eafffb" strokeOpacity=".7" strokeWidth=".55" />
        <path d="M0 1.1h4.2M1.1 0v4.2" stroke="#033d3a" strokeOpacity=".6" strokeWidth=".55" />
      </pattern>
      <pattern id={`${id}-t-diamante`} width="12" height="10.4" patternUnits="userSpaceOnUse">
        <path d="M0 0h6L3 5.2z" fill="#fff" fillOpacity=".5" />
        <path d="M6 0h6L9 5.2z" fill="#1b2f9e" fillOpacity=".35" />
        <path d="M3 5.2h6l-3 5.2z" fill="#fff" fillOpacity=".28" />
        <path d="M0 10.4h6L3 5.2z" fill="#7b4df0" fillOpacity=".4" />
        <path d="M9 5.2l3 5.2H6z" fill="#8ff0ff" fillOpacity=".35" />
        <path d="M0 0l3 5.2L6 0l3 5.2L12 0M0 10.4l3-5.2 3 5.2 3-5.2 3 5.2M3 5.2h6" stroke="#fff" strokeOpacity=".8" strokeWidth=".35" fill="none" />
      </pattern>

      {shine && (
        // Destello que baja en diagonal: pasa en 1.5 s y descansa 4 s, para no distraer.
        <linearGradient id={`${id}-destello`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="30" y2="30">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          <animateTransform attributeName="gradientTransform" type="translate" values="-190 -90; 170 420; 170 420" keyTimes="0; 0.27; 1" dur="5.5s" repeatCount="indefinite" />
        </linearGradient>
      )}
    </defs>
  );
}

export const fillOf = (id: string, rank: RankId | undefined) => `url(#${id}-${rank ?? 'vacio'})`;
export const textureOf = (id: string, rank: RankId) => `url(#${id}-t-${rank})`;
