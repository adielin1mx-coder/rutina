/*
 * Estilos visuales de la app. Los colores base, la forma y las tramas de cada uno viven en
 * src/styles/estilos.css (`[data-style]`); aquí está lo que necesita la interfaz.
 * Todo el arte es original: sin personajes, logos ni nombres de series.
 */

export const STYLE_IDS = ['gimnasio', 'manga', 'shonen', 'mecha', 'sakura'] as const;
export type StyleId = (typeof STYLE_IDS)[number];

/** Colores del tipo de día y de las recomendaciones. Los cinco tríos pasan `validate_palette.js` (dataviz) sobre la superficie de su estilo. */
export interface Tones {
  hyp: string;
  str: string;
  rec: string;
}

export interface Estilo {
  id: StyleId;
  name: string;
  desc: string;
  scheme: 'dark' | 'light';
  /** Fondo, para la barra del sistema (`theme-color`). */
  background: string;
  tones: Tones;
  /** Colores sugeridos que se leen bien sobre este fondo. */
  presets: string[];
  /** Descarga su fuente de títulos. */
  loadFont: () => Promise<unknown>;
}

/** Tonos claros y vivos para los estilos oscuros. */
const ON_DARK = ['#ff2d2d', '#f2640f', '#ffc21a', '#3ddc84', '#0aa8c2', '#3b82f6', '#a855f7', '#f472b6'];

export const ESTILOS: Record<StyleId, Estilo> = {
  gimnasio: {
    id: 'gimnasio',
    name: 'Gimnasio',
    desc: 'Grafito y rojo. El de siempre.',
    scheme: 'dark',
    background: '#0a0a0b',
    tones: { hyp: '#a855f7', str: '#f2640f', rec: '#0aa8c2' },
    presets: ON_DARK,
    loadFont: () => Promise.all([import('@fontsource/big-shoulders-display/latin-600'), import('@fontsource/big-shoulders-display/latin-800'), import('@fontsource/big-shoulders-display/latin-900')]),
  },
  manga: {
    id: 'manga',
    name: 'Manga',
    desc: 'Papel, tinta y tramas. El único claro.',
    scheme: 'light',
    background: '#f6f2e9',
    tones: { hyp: '#7c3aed', str: '#c2410c', rec: '#00789a' },
    presets: ['#c81e1e', '#c2410c', '#92600a', '#15803d', '#00789a', '#1d4ed8', '#7c3aed', '#be185d'],
    loadFont: () => import('@fontsource/bangers/latin-400'),
  },
  shonen: {
    id: 'shonen',
    name: 'Shonen',
    desc: 'Azul noche con energía naranja y amarilla.',
    scheme: 'dark',
    background: '#0a1030',
    tones: { hyp: '#4c9bff', str: '#f5700f', rec: '#1cb58a' },
    presets: ['#ff5a4f', '#f5700f', '#ffd02e', '#4ade80', '#1cb58a', '#4c9bff', '#b388ff', '#ff7ac0'],
    loadFont: () => import('@fontsource/anton/latin-400'),
  },
  mecha: {
    id: 'mecha',
    name: 'Mecha',
    desc: 'Cabina de piloto: cian, magenta y cortes rectos.',
    scheme: 'dark',
    background: '#070b10',
    tones: { hyp: '#e85bd0', str: '#d98900', rec: '#389ff5' },
    presets: ['#ff5c5c', '#d98900', '#e8e337', '#38e08b', '#1fd6e6', '#389ff5', '#b07cff', '#e85bd0'],
    loadFont: () => import('@fontsource/saira-extra-condensed/latin-800'),
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura',
    desc: 'Noche violeta, luna y pétalos.',
    scheme: 'dark',
    background: '#150f26',
    tones: { hyp: '#a587f6', str: '#ef7559', rec: '#18b2b0' },
    presets: ['#ff7f8f', '#ef7559', '#ffd48a', '#8fe0a8', '#18b2b0', '#8ab4ff', '#a587f6', '#ff9ecb'],
    loadFont: () => import('@fontsource/dosis/latin-800'),
  },
};

export const isStyleId = (x: unknown): x is StyleId => typeof x === 'string' && (STYLE_IDS as readonly string[]).includes(x);
