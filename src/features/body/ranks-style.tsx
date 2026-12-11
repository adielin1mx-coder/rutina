import type { RankId } from '@/lib/ranks';

/** Color base de cada rango (para texto, barras y bordes). */
export const RANK_COLOR: Record<RankId, string> = {
  hierro: '#8b9099',
  bronce: '#cd7f4a',
  plata: '#cfd6de',
  oro: '#f5b82e',
  platino: '#5fd3c4',
  diamante: '#8ab4ff',
};

/**
 * Texturas: cada rango se distingue también sin color. Van dentro de un <svg>; `id` evita choques entre dibujos.
 * Hierro fundido, bronce martillado, plata cepillada, oro pulido, platino en malla y diamante facetado.
 */
export function RankTextures({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-hierro`} width="7" height="7" patternUnits="userSpaceOnUse">
        <rect width="7" height="7" fill="#565b63" />
        <path d="M1 1.5h1.2M4.4 .8h.9M2.8 3.6h1.4M.6 5.4h.9M5 5.6h1.2" stroke="#2f3237" strokeWidth="1" strokeLinecap="round" />
        <path d="M3 2h.6M5.8 3.4h.5M2.2 6h.6" stroke="#8b9099" strokeWidth=".7" strokeLinecap="round" />
      </pattern>
      <pattern id={`${id}-bronce`} width="8" height="7" patternUnits="userSpaceOnUse">
        <rect width="8" height="7" fill="#a85f31" />
        <circle cx="2" cy="1.9" r="1.6" fill="#8a4a22" />
        <circle cx="6" cy="5.4" r="1.6" fill="#8a4a22" />
        <path d="M.9 2.6a1.6 1.6 0 0 0 2.3 0M4.9 6.1a1.6 1.6 0 0 0 2.3 0" stroke="#e9a673" strokeWidth=".6" fill="none" />
      </pattern>
      <pattern id={`${id}-plata`} width="14" height="5" patternUnits="userSpaceOnUse">
        <rect width="14" height="5" fill="#b4bcc6" />
        <path d="M0 .8h14M0 3.3h14" stroke="#eef2f6" strokeWidth=".6" />
        <path d="M2 2h8M6 4.3h8" stroke="#7d8692" strokeWidth=".5" />
      </pattern>
      <pattern id={`${id}-oro`} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <rect width="26" height="26" fill="#e6a31a" />
        <rect x="4" width="8" height="26" fill="#f9cf57" />
        <rect x="6.6" width="2.4" height="26" fill="#fff3c4" />
        <rect x="18" width="4" height="26" fill="#c98608" />
      </pattern>
      <pattern id={`${id}-platino`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="5" height="5" fill="#2f8f85" />
        <path d="M0 .6h5M.6 0v5" stroke="#a9f2e7" strokeWidth="1.1" />
      </pattern>
      <pattern id={`${id}-diamante`} width="14" height="12" patternUnits="userSpaceOnUse">
        <rect width="14" height="12" fill="#5b8def" />
        <path d="M0 0h7L3.5 6z" fill="#bcd6ff" />
        <path d="M7 0h7l-3.5 6z" fill="#7aa7ff" />
        <path d="M3.5 6h7L7 12z" fill="#e9f2ff" />
        <path d="M0 12h7L3.5 6z" fill="#8f7bf5" />
        <path d="M0 0l3.5 6L7 0l3.5 6L14 0M0 12l3.5-6L7 12l3.5-6L14 12M3.5 6h7" stroke="#fff" strokeOpacity=".75" strokeWidth=".5" fill="none" />
      </pattern>
    </defs>
  );
}

export const fillOf = (id: string, rank: RankId) => `url(#${id}-${rank})`;
