import { useSyncExternalStore } from 'react';
import type React from 'react';
import type { Day } from '@/data/rutina';
import type { Sex } from '@/data/estandares';

/** Tipo de día: hipertrofia (volumen) o fuerza (pesado). */
export type DayType = 'hyp' | 'str';
export const typeOf = (day: Day): DayType => (day.heavy ? 'str' : 'hyp');
export const TYPE_LABEL: Record<DayType, { long: string; tag: string }> = {
  hyp: { long: 'Hipertrofia', tag: 'HIP' },
  str: { long: 'Fuerza', tag: 'FZA' },
};

/** Colores personalizables: tipos de día y recomendaciones. */
export type Tone = DayType | 'rec';

export interface Prefs {
  hyp: string;
  str: string;
  rec: string;
  name: string;
  showRecs: boolean;
  /** Comidas que se deben hacer al día (solo nombres, para el checklist). */
  meals: string[];
  /** Para los rangos por músculo. Solo en este dispositivo: no se sincroniza. */
  sex: Sex | null;
  bodyKg: number | null;
}

export const DEFAULT_MEALS = ['Desayuno', 'Comida', 'Pre-entreno', 'Post-entreno', 'Cena', 'Colación'];
/** Paleta validada con dataviz (validate_palette.js, oscuro sobre #121214). */
export const DEFAULT_PREFS: Prefs = { hyp: '#a855f7', str: '#f2640f', rec: '#0aa8c2', name: 'Ian', showRecs: true, meals: DEFAULT_MEALS, sex: null, bodyKg: null };
export const PRESETS = ['#ff2d2d', '#f2640f', '#ffc21a', '#3ddc84', '#0aa8c2', '#3b82f6', '#a855f7', '#f472b6'];

const KEY = 'rutina.prefs';
const HEX = /^#[0-9a-f]{6}$/i;

function read(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Prefs> & { v?: number };
    // v2 (2026-12-02): los colores por defecto anteriores pasan a la paleta nueva; los elegidos a mano se respetan.
    if (!raw.v) {
      if (raw.str === '#ff2d2d') raw.str = DEFAULT_PREFS.str;
      if (raw.rec === '#22d3ee') raw.rec = DEFAULT_PREFS.rec;
    }
    return {
      hyp: raw.hyp && HEX.test(raw.hyp) ? raw.hyp : DEFAULT_PREFS.hyp,
      str: raw.str && HEX.test(raw.str) ? raw.str : DEFAULT_PREFS.str,
      rec: raw.rec && HEX.test(raw.rec) ? raw.rec : DEFAULT_PREFS.rec,
      showRecs: raw.showRecs !== false,
      meals:
        Array.isArray(raw.meals) && raw.meals.some((m) => typeof m === 'string' && m.trim())
          ? raw.meals.filter((m) => typeof m === 'string' && m.trim()).map((m) => m.trim().slice(0, 30))
          : DEFAULT_MEALS,
      sex: raw.sex === 'hombre' || raw.sex === 'mujer' ? raw.sex : null,
      bodyKg: typeof raw.bodyKg === 'number' && raw.bodyKg >= 30 && raw.bodyKg <= 300 ? raw.bodyKg : null,
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 24) : DEFAULT_PREFS.name,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

let prefs = read();
const listeners = new Set<() => void>();

/** Texto legible sobre un color: negro sobre colores claros, blanco sobre oscuros. */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.6 ? '#0a0a0b' : '#ffffff';
}

/** Aplica los colores como variables CSS; se llama antes del primer render. */
export function applyPrefs(p: Prefs = prefs) {
  const root = document.documentElement.style;
  root.setProperty('--hyp', p.hyp);
  root.setProperty('--str', p.str);
  root.setProperty('--hyp-ink', inkOn(p.hyp));
  root.setProperty('--str-ink', inkOn(p.str));
  root.setProperty('--rec', p.rec);
  root.setProperty('--rec-ink', inkOn(p.rec));
}

/** Variables CSS `--c` y `--c-ink` con el color del tipo, para usar `bg-(--c)` etc. */
export const typeVars = (t: Tone | null) =>
  (t ? { '--c': `var(--${t})`, '--c-ink': `var(--${t}-ink)` } : { '--c': 'var(--muted-foreground)', '--c-ink': 'var(--background)' }) as React.CSSProperties;

export function setPrefs(patch: Partial<Prefs>) {
  prefs = { ...prefs, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...prefs, v: 2 }));
  } catch {
    /* sin almacenamiento: vale para esta sesión */
  }
  applyPrefs();
  listeners.forEach((l) => l());
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => prefs,
  );
}
