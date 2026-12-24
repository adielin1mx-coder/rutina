/*
 * Estilos visuales de la app. Los colores base, la forma y las tramas de cada uno viven en
 * src/styles/estilos.css (`[data-style]`); aquí está lo que necesita la interfaz.
 * Los estilos de series son un homenaje de fan: emblemas y fondos dibujados para esta app, sin personajes ni material oficial.
 */

export const STYLE_IDS = ['gimnasio', 'berserk', 'uchiha', 'uzumaki', 'zoro', 'piratas', 'marina', 'titanes', 'exploradores', 'alquimista'] as const;
export type StyleId = (typeof STYLE_IDS)[number];

/** Estilos retirados el 2026-12-24: quien los usaba pasa a Gimnasio y conserva sus colores guardados. */
export const RETIRED = ['manga', 'shonen', 'mecha', 'sakura'];

/** Colores del tipo de día y de las recomendaciones. Todos los tríos pasan `validate_palette.js` (dataviz) sobre la superficie de su estilo. */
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

const ON_DEEP = ['#ff6b5e', '#f5812a', '#f2c14e', '#5fd08a', '#2bb8b0', '#5aa2f5', '#a98bf5', '#f07ab8'];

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
  berserk: {
    id: 'berserk',
    name: 'Berserk',
    desc: 'Hierro, noche y la marca del sacrificio.',
    scheme: 'dark',
    background: '#0b0909',
    tones: { hyp: '#ea5a50', str: '#a587f6', rec: '#14a9a0' },
    presets: ON_DEEP,
    loadFont: () => import('@fontsource/new-rocker/latin-400'),
  },
  uchiha: {
    id: 'uchiha',
    name: 'Uchiha',
    desc: 'El abanico del clan en una noche roja.',
    scheme: 'dark',
    background: '#0b0e1a',
    tones: { hyp: '#ea4b50', str: '#6f86f0', rec: '#14a39b' },
    presets: ON_DEEP,
    loadFont: () => import('@fontsource/knewave/latin-400'),
  },
  uzumaki: {
    id: 'uzumaki',
    name: 'Uzumaki',
    desc: 'Naranja, azul marino y la espiral.',
    scheme: 'dark',
    background: '#10182f',
    tones: { hyp: '#f0701c', str: '#4a9bee', rec: '#22b07a' },
    presets: ON_DEEP,
    loadFont: () => import('@fontsource/bangers/latin-400'),
  },
  zoro: {
    id: 'zoro',
    name: 'Zoro',
    desc: 'Tres espadas sobre verde profundo.',
    scheme: 'dark',
    background: '#08130e',
    tones: { hyp: '#2faf6b', str: '#d08a12', rec: '#8f86ee' },
    presets: ON_DEEP,
    loadFont: () => import('@fontsource/protest-guerrilla/latin-400'),
  },
  piratas: {
    id: 'piratas',
    name: 'Piratas',
    desc: 'Mar abierto y sombrero de paja.',
    scheme: 'dark',
    background: '#0a1a26',
    tones: { hyp: '#d08a12', str: '#4aa0f0', rec: '#e8609a' },
    presets: ON_DEEP,
    loadFont: () => import('@fontsource/pirata-one/latin-400'),
  },
  marina: {
    id: 'marina',
    name: 'Marina',
    desc: 'Blanco, azul y oro. El único claro.',
    scheme: 'light',
    background: '#eef4fa',
    tones: { hyp: '#1b66b5', str: '#a65300', rec: '#c02a6e' },
    presets: ['#b3261e', '#a65300', '#7a5c00', '#1b7037', '#0b6f80', '#1b66b5', '#7a3fb0', '#a82c6e'],
    loadFont: () => import('@fontsource/cinzel/latin-800'),
  },
  titanes: {
    id: 'titanes',
    name: 'Titanes',
    desc: 'La muralla, el vapor y el coloso.',
    scheme: 'dark',
    background: '#141110',
    tones: { hyp: '#ea5a50', str: '#18b2b0', rec: '#a587f6' },
    presets: ON_DEEP,
    loadFont: () => import('@fontsource/anton/latin-400'),
  },
  exploradores: {
    id: 'exploradores',
    name: 'Exploradores',
    desc: 'Capa verde y alas de la libertad.',
    scheme: 'dark',
    background: '#10150f',
    tones: { hyp: '#1fa894', str: '#cc8a2a', rec: '#5b9aea' },
    presets: ON_DEEP,
    loadFont: () => import('@fontsource/grenze-gotisch/latin-800'),
  },
  alquimista: {
    id: 'alquimista',
    name: 'Alquimista',
    desc: 'Abrigo rojo, oro y transmutación.',
    scheme: 'dark',
    background: '#120c0c',
    tones: { hyp: '#c48a14', str: '#3f9fe6', rec: '#e0609a' },
    presets: ON_DEEP,
    loadFont: () => import('@fontsource/almendra/latin-700'),
  },
};

export const isStyleId = (x: unknown): x is StyleId => typeof x === 'string' && (STYLE_IDS as readonly string[]).includes(x);
