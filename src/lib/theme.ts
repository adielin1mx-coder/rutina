import { useSyncExternalStore } from 'react';
import type React from 'react';
import type { Day } from '@/data/rutina';
import type { Sex } from '@/data/estandares';
import { ESTILOS, isStyleId, RETIRED, STYLE_IDS, type StyleId, type Tones } from '@/data/estilos';
import { loadJson, saveJson } from './storage';

/** Tipo de día: hipertrofia (volumen) o fuerza (pesado). */
export type DayType = 'hyp' | 'str';
export const typeOf = (day: Day): DayType => (day.heavy ? 'str' : 'hyp');
export const TYPE_LABEL: Record<DayType, { long: string; tag: string }> = {
  hyp: { long: 'Hipertrofia', tag: 'HIP' },
  str: { long: 'Fuerza', tag: 'FZA' },
};

/** Colores personalizables: tipos de día y recomendaciones. */
export type Tone = DayType | 'rec';

/** Estilo guardado por el usuario: un estilo base con sus colores. */
export interface SavedStyle {
  id: string;
  name: string;
  base: StyleId;
  tones: Tones;
}

export const FX_LEVELS = ['full', 'moments', 'off'] as const;
export type FxLevel = (typeof FX_LEVELS)[number];

export interface Prefs {
  style: StyleId;
  /** Colores elegidos en cada estilo; sin entrada, los suyos de fábrica. */
  colors: Partial<Record<StyleId, Tones>>;
  saved: SavedStyle[];
  name: string;
  showRecs: boolean;
  /** Efectos del estilo: todos, sin el fondo vivo, o ninguno. */
  fx: FxLevel;
  fxSound: boolean;
  /** Comidas que se deben hacer al día (solo nombres, para el checklist). */
  meals: string[];
  /** Para los rangos por músculo. Solo en este dispositivo: no se sincroniza. */
  sex: Sex | null;
  bodyKg: number | null;
}

export const DEFAULT_MEALS = ['Desayuno', 'Comida', 'Pre-entreno', 'Post-entreno', 'Cena', 'Colación'];
export const DEFAULT_PREFS: Prefs = { style: 'gimnasio', colors: {}, saved: [], name: 'Ian', showRecs: true, fx: 'full', fxSound: false, meals: DEFAULT_MEALS, sex: null, bodyKg: null };
export const MAX_SAVED = 6;
export const STYLE_NAME_MAX = 20;

const KEY = 'rutina.prefs';
const VERSION = 3;
const HEX = /^#[0-9a-f]{6}$/i;
const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const hex = (x: unknown, fallback: string) => (typeof x === 'string' && HEX.test(x) ? x : fallback);
const tonesFrom = (x: unknown, base: Tones): Tones => {
  const t = obj(x);
  return { hyp: hex(t.hyp, base.hyp), str: hex(t.str, base.str), rec: hex(t.rec, base.rec) };
};
export const sameTones = (a: Tones, b: Tones) => a.hyp === b.hyp && a.str === b.str && a.rec === b.rec;

/** Ajustes válidos a partir de cualquier cosa guardada (o importada), de cualquier versión. */
export function sanitizePrefs(input: unknown): Prefs {
  const raw = { ...obj(input) };
  // v2 (2026-12-02): los colores por defecto anteriores pasan a la paleta nueva; los elegidos a mano se respetan.
  if (!raw.v) {
    if (raw.str === '#ff2d2d') raw.str = ESTILOS.gimnasio.tones.str;
    if (raw.rec === '#22d3ee') raw.rec = ESTILOS.gimnasio.tones.rec;
  }
  const colors: Prefs['colors'] = {};
  if (Number(raw.v) >= VERSION) {
    const c = obj(raw.colors);
    for (const id of STYLE_IDS) if (c[id]) colors[id] = tonesFrom(c[id], ESTILOS[id].tones);
  } else {
    // v3: los colores pasan a ser por estilo; los que tenías son del estilo Gimnasio.
    const old = tonesFrom(raw, ESTILOS.gimnasio.tones);
    if (!sameTones(old, ESTILOS.gimnasio.tones)) colors.gimnasio = old;
  }
  const saved = (Array.isArray(raw.saved) ? raw.saved : [])
    .map(obj)
    // Un estilo propio basado en uno retirado se queda, sobre Gimnasio y con sus colores.
    .map((s): Record<string, unknown> => (RETIRED.includes(s.base as string) ? { ...s, base: 'gimnasio' } : s))
    .filter((s) => typeof s.id === 'string' && typeof s.name === 'string' && s.name.trim() && isStyleId(s.base))
    .slice(0, MAX_SAVED)
    .map((s) => ({ id: s.id as string, name: (s.name as string).trim().slice(0, STYLE_NAME_MAX), base: s.base as StyleId, tones: tonesFrom(s.tones, ESTILOS[s.base as StyleId].tones) }));
  const meals = (Array.isArray(raw.meals) ? raw.meals : []).filter((m): m is string => typeof m === 'string' && !!m.trim()).map((m) => m.trim().slice(0, 30));
  return {
    style: isStyleId(raw.style) ? raw.style : 'gimnasio',
    colors,
    saved,
    showRecs: raw.showRecs !== false,
    fx: FX_LEVELS.includes(raw.fx as FxLevel) ? (raw.fx as FxLevel) : 'full',
    fxSound: raw.fxSound === true,
    meals: meals.length ? meals : DEFAULT_MEALS,
    sex: raw.sex === 'hombre' || raw.sex === 'mujer' ? raw.sex : null,
    bodyKg: typeof raw.bodyKg === 'number' && raw.bodyKg >= 30 && raw.bodyKg <= 300 ? raw.bodyKg : null,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 24) : DEFAULT_PREFS.name,
  };
}

let prefs = sanitizePrefs(loadJson<unknown>(KEY, {}));
const listeners = new Set<() => void>();

/* ---------- Color ---------- */

/** Luminancia relativa (WCAG). */
export function luminance(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const DARK_INK = '#0a0a0b';
const LIGHT_INK = '#ffffff';

/** Texto sobre un color. Gimnasio conserva su criterio original; los demás usan el de mayor contraste. */
export function inkOn(color: string, style: StyleId = 'gimnasio') {
  if (style !== 'gimnasio') return contrast(color, DARK_INK) >= contrast(color, LIGHT_INK) ? DARK_INK : LIGHT_INK;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? DARK_INK : LIGHT_INK;
}

/** Colores vigentes de un estilo. */
export const tonesOf = (p: Prefs, style: StyleId = p.style): Tones => p.colors[style] ?? ESTILOS[style].tones;

/** Variables CSS de los colores del tipo de día. */
export const toneVars = (t: Tones, style: StyleId) =>
  ({
    '--hyp': t.hyp,
    '--str': t.str,
    '--rec': t.rec,
    '--hyp-ink': inkOn(t.hyp, style),
    '--str-ink': inkOn(t.str, style),
    '--rec-ink': inkOn(t.rec, style),
  }) as React.CSSProperties;

/** Aplica estilo y colores; se llama antes del primer render. */
export function applyPrefs(p: Prefs = prefs) {
  const root = document.documentElement;
  const { scheme, background, loadFont } = ESTILOS[p.style];
  root.dataset.style = p.style;
  root.classList.toggle('dark', scheme === 'dark');
  for (const [k, v] of Object.entries(toneVars(tonesOf(p), p.style))) root.style.setProperty(k, String(v));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
  void loadFont().catch(() => undefined); // sin la fuente, se usa la de respaldo
}

/** Variables CSS `--c` y `--c-ink` con el color del tipo, para usar `bg-(--c)` etc. */
export const typeVars = (t: Tone | null) =>
  (t ? { '--c': `var(--${t})`, '--c-ink': `var(--${t}-ink)` } : { '--c': 'var(--muted-foreground)', '--c-ink': 'var(--background)' }) as React.CSSProperties;

/* ---------- Cambios ---------- */

export function setPrefs(patch: Partial<Prefs>) {
  prefs = { ...prefs, ...patch };
  saveJson(KEY, { ...prefs, v: VERSION });
  applyPrefs();
  listeners.forEach((l) => l());
}

export const getPrefs = () => prefs;

/** Ajustes para el respaldo, con su versión. */
export const exportPrefs = () => ({ ...prefs, v: VERSION });
export const importPrefs = (raw: unknown) => setPrefs(sanitizePrefs(raw));

/** Cambia un color del estilo activo. */
export const setTone = (tone: Tone, color: string) => setPrefs({ colors: { ...prefs.colors, [prefs.style]: { ...tonesOf(prefs), [tone]: color } } });

/** El estilo activo vuelve a sus colores de fábrica. */
export function resetTones() {
  const { [prefs.style]: _own, ...colors } = prefs.colors;
  setPrefs({ colors });
}

export function saveStyle(name: string) {
  const clean = name.trim().slice(0, STYLE_NAME_MAX);
  if (!clean || prefs.saved.length >= MAX_SAVED) return false;
  const id = `estilo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  setPrefs({ saved: [...prefs.saved, { id, name: clean, base: prefs.style, tones: tonesOf(prefs) }] });
  return true;
}
export const applySavedStyle = (s: SavedStyle) => setPrefs({ style: s.base, colors: { ...prefs.colors, [s.base]: s.tones } });
export const renameStyle = (id: string, name: string) =>
  name.trim() && setPrefs({ saved: prefs.saved.map((s) => (s.id === id ? { ...s, name: name.trim().slice(0, STYLE_NAME_MAX) } : s)) });
export const deleteStyle = (id: string) => setPrefs({ saved: prefs.saved.filter((s) => s.id !== id) });

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => prefs,
  );
}
