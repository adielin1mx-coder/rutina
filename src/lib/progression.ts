import type { Equip, Exercise } from '@/data/rutina';
import { daysBetween, mondayOf, parseIso } from './date';

export type Unit = 'kg' | 'lb';

export interface SetEntry {
  w: number;
  reps: number;
  rir?: number;
}

export interface Session {
  id: string;
  date: string; // YYYY-MM-DD
  exerciseId: string;
  unit: Unit;
  fst7: boolean;
  sets: SetEntry[];
  ts: number;
  /** Variante usada (0 o ausente = ejercicio principal). Ver lib/variants.ts. */
  variant?: number;
}

/* ---------- Bloques: arranque, descarga y FST-7 ---------- */

/** Ciclo de 6 semanas: 5 de trabajo + 1 de descarga (regla “Descarga”: cada 5–6 semanas). */
export const BLOCK_WEEKS = 6;

export interface BlockInfo {
  started: boolean;
  week: number; // semana absoluta desde el primer registro (1…)
  block: number; // bloque (1…)
  weekInBlock: number; // 1…6
  rampUp: boolean; // semanas 1–2: arranque
  deload: boolean; // semana 6 de cada bloque
  /** Fecha del primer registro: con ella se sabe qué sesiones pasadas fueron de descarga. */
  first?: string | null;
}

export function blockInfo(firstDate: string | null, today: Date): BlockInfo {
  if (!firstDate) return { started: false, week: 0, block: 1, weekInBlock: 0, rampUp: true, deload: false };
  const start = mondayOf(parseIso(firstDate));
  const week = Math.max(1, Math.floor(daysBetween(start, mondayOf(today)) / 7) + 1);
  const block = Math.ceil(week / BLOCK_WEEKS);
  const weekInBlock = ((week - 1) % BLOCK_WEEKS) + 1;
  return { started: true, week, block, weekInBlock, rampUp: week <= 2, deload: weekInBlock === BLOCK_WEEKS, first: firstDate };
}

/**
 * FST-7 recomendado por bloque. Siempre aislamientos que atacan los puntos rezagados
 * (hombro frontal y posterior); nunca compuestos ni hiperextensiones.
 */
export const FST7_PLAN: Record<'odd' | 'even', { id: string; why: string }[]> = {
  odd: [
    { id: 'elevacion-frontal-polea', why: 'Hombro frontal: aislamiento en polea, tensión constante y fácil de ajustar en descansos cortos.' },
    { id: 'pec-deck-invertido', why: 'Hombro posterior: máquina estable, sin fatiga lumbar; ideal para 7 series con 30–45 s.' },
  ],
  even: [
    { id: 'elevacion-frontal-polea', why: 'Hombro frontal: sigue si en tus fotos todavía va atrasado; si no, déjalo descansar este bloque.' },
    { id: 'pajaros-face-pull', why: 'Hombro posterior: rota el estímulo al día de Jalón para no estancarte con la misma máquina.' },
  ],
};

export const fst7For = (block: number) => FST7_PLAN[block % 2 === 1 ? 'odd' : 'even'];

export const FST7_SETS = 7;
export const FST7_REPS: [number, number] = [10, 12];

/* ---------- Doble progresión ---------- */

/**
 * Incremento real del equipo. Barra y Smith: un par de los discos más chicos (2.5 kg o 5 lb por lado).
 * Mancuernas: el paso del rack (por mancuerna).
 */
export function increment(equip: Equip, unit: Unit): number {
  if (equip === 'barbell' || equip === 'smith') return unit === 'kg' ? 5 : 10;
  return unit === 'kg' ? 2.5 : 5;
}

/** Con barra olímpica el peso anotado son solo los discos: para los porcentajes se cuenta la barra. */
const barWeight = (equip: Equip, unit: Unit) => (equip === 'barbell' ? (unit === 'kg' ? 20 : 45) : 0);

const roundTo = (x: number, step: number) => Math.round(x / step) * step;
/** Peso sin ceros de más: 80, 82.5, 81.25 (los discos de 1.25 necesitan dos decimales). */
const fmt = (x: number) => String(Math.round(x * 100) / 100);

export const workingWeight = (s: Session) => Math.max(...s.sets.map((x) => x.w));
export const e1rm = (w: number, reps: number) => w * (1 + reps / 30); // Epley
/** Mejor 1RM estimado de la sesión. `bar` suma la barra olímpica (con barra se anotan solo los discos). */
export const bestE1rm = (s: Session, bar = 0) => Math.max(...s.sets.map((x) => e1rm(x.w + bar, x.reps)));

/** Barra que hay que sumar al peso anotado para tener lo levantado. */
export const liftedBar = (equip: Equip, unit: Unit) => barWeight(equip, unit);

const KG_PER_LB = 0.45359237;

/** Peso anotado en la otra unidad, sin redondear. Con barra se convierte lo levantado y se vuelve a quitar la barra. */
export function toUnit(w: number, from: Unit, to: Unit, equip: Equip): number {
  if (from === to) return w;
  const lifted = w + barWeight(equip, from);
  return Math.max(0, (from === 'kg' ? lifted / KG_PER_LB : lifted * KG_PER_LB) - barWeight(equip, to));
}

/** Igual que `toUnit`, pero al peso más cercano que se puede armar con el equipo. */
export const convertWeight = (w: number, from: Unit, to: Unit, equip: Equip) => (from === to ? w : roundTo(toUnit(w, from, to, equip), increment(equip, to)));

const isDeload = (s: Session, first?: string | null) => !!first && blockInfo(first, parseIso(s.date)).deload;

/**
 * Historial sin las semanas de descarga: ese peso es a propósito más ligero y no sirve de base.
 * Si solo hay sesiones de descarga, se usan (es lo único que se sabe).
 */
export function workingHistory(history: Session[], first?: string | null): Session[] {
  const work = history.filter((s) => s.sets.length > 0 && !isDeload(s, first));
  return work.length ? work : history;
}

export type Verdict = 'first' | 'up' | 'hold' | 'down' | 'deload';

export interface Advice {
  verdict: Verdict;
  title: string;
  detail: string;
  /** Peso sugerido para la siguiente sesión. */
  next?: number;
  unit?: Unit;
}

/**
 * Recomendación para la próxima sesión según la regla “Doble progresión”
 * (todas las series en el tope del rango → +2.5–5% y volver al mínimo),
 * que es como Nippard plantea la progresión: reps dentro del rango a un RIR
 * objetivo y, al llegar al tope, carga.
 *
 * `all` va de la sesión más reciente a la más antigua y no incluye FST-7. Las semanas de descarga no cuentan.
 */
export function advise(ex: Exercise, all: Session[], block?: BlockInfo): Advice {
  const history = workingHistory(all, block?.first);
  if (block?.deload) {
    const last = history[0]?.sets.length ? history[0] : undefined;
    const base = last ? barWeight(ex.equip, last.unit) : 0;
    // Si lo único que hay ya es de descarga, no se vuelve a bajar.
    const share = last && isDeload(last, block.first) ? 1 : 0.9;
    const w = last ? Math.max(0, roundTo((workingWeight(last) + base) * share - base, increment(ex.equip, last.unit))) : undefined;
    return {
      verdict: 'deload',
      title: 'Semana de descarga',
      detail: `La mitad de las series (${Math.ceil(ex.sets / 2)}), RIR 3–4 y sin técnicas.${w ? ` Usa ~${fmt(w)} ${last!.unit}.` : ''}`,
      next: w,
      unit: last?.unit,
    };
  }

  const [min, max] = ex.reps;
  const last = history[0];
  if (!last || last.sets.length === 0) {
    return {
      verdict: 'first',
      title: 'Primera sesión',
      detail: `Elige un peso con el que llegues a ${min}–${max} reps ${ex.rir === null ? 'cerca del fallo' : `con RIR ${ex.rir}–${ex.rir + 1}`}. Anótalo y desde ahí progresamos.`,
    };
  }

  const unit = last.unit;
  const w = workingWeight(last);
  const inc = increment(ex.equip, unit);
  const base = barWeight(ex.equip, unit);
  const working = last.sets.filter((s) => s.w === w);
  const rirOk = (s: SetEntry) => s.rir === undefined || ex.rir === null || s.rir >= ex.rir;
  const allTop = working.length >= Math.min(ex.sets, last.sets.length) && working.every((s) => s.reps >= max && rirOk(s));

  if (allTop) {
    const pct = ex.kind === 'heavy' || (ex.kind === 'compound' && ex.equip !== 'dumbbell') ? 0.05 : 0.025;
    const next = w + Math.max(inc, roundTo((w + base) * pct, inc));
    const jump = (next - w) / (w + base);
    const stretched = working.every((s) => s.reps >= max + 2);
    if (jump > 0.1 && !stretched) {
      return {
        verdict: 'hold',
        title: `Casi: alarga el rango antes de subir`,
        detail: `El siguiente salto (+${fmt(next - w)} ${unit}) es del ${Math.round(jump * 100)}%. Llega a ${max + 2} reps en todas las series con ${fmt(w)} ${unit} y entonces sube a ${fmt(next)} ${unit}, volviendo a ${min} reps.`,
        next: w,
        unit,
      };
    }
    return {
      verdict: 'up',
      title: `Sube a ${fmt(next)} ${unit}`,
      detail:
        jump > 0.1
          ? `Llegaste a ${max + 2} reps en todas las series. El salto es grande (${Math.round(jump * 100)}%): vuelve a ${min} reps y, si no llegas, date otra sesión.`
          : `Completaste todas las series en el tope (${max} reps). Sube ${Math.round(pct * 1000) / 10}% y vuelve a ${min} reps.`,
      next,
      unit,
    };
  }

  const below = (s: Session) => s.sets.some((x) => x.reps < min);
  const prev = history[1];
  // Entre unidades distintas, medio salto de margen: 80 kg y 175 lb son el mismo peso de trabajo.
  const prevW = prev ? toUnit(workingWeight(prev), prev.unit, unit, ex.equip) - (prev.unit === unit ? 0 : inc / 2) : 0;
  if (below(last) && prev && below(prev) && prevW <= w) {
    const next = Math.max(base ? 0 : inc, roundTo((w + base) * 0.925 - base, inc));
    return {
      verdict: 'down',
      title: `Baja a ${fmt(next)} ${unit}`,
      detail: `Dos sesiones seguidas por debajo de ${min} reps. Baja 5–10% y revisa la regla “Si algo falla” (técnicas primero, luego series).`,
      next,
      unit,
    };
  }

  const lowest = last.sets.reduce((a, s, i) => (s.reps < last.sets[a].reps ? i : a), 0);
  return {
    verdict: 'hold',
    title: `Mantén ${fmt(w)} ${unit}`,
    detail: `Busca +1 rep, empezando por la serie ${lowest + 1} (${last.sets[lowest].reps} reps). Cuando todas lleguen a ${max}, sube.`,
    next: w,
    unit,
  };
}

export interface WeightTrend {
  current: number;
  unit: Unit;
  /** Peso de la primera sesión registrada (misma unidad). */
  start: number;
  /** Cambio desde la primera sesión. */
  delta: number;
  /** Cambio respecto a la sesión anterior. */
  prevDelta: number;
  sessions: number;
  /** Pesos de trabajo de las últimas sesiones, de la más antigua a la más reciente. */
  points: number[];
  date: string;
  /** Reps de esa sesión, por serie. */
  reps: number[];
}

/** Peso que cargas ahora y cómo ha cambiado, sin contar descargas (`first` = primer registro). `all` va de la más reciente a la más antigua. */
export function weightTrend(all: Session[], first?: string | null, span = 8): WeightTrend | null {
  const history = workingHistory(all, first);
  const last = history[0];
  if (!last || last.sets.length === 0) return null;
  const same = history.filter((s) => s.unit === last.unit && s.sets.length > 0);
  const weights = same.map(workingWeight);
  const current = weights[0];
  const start = weights.at(-1)!;
  return {
    current,
    unit: last.unit,
    start,
    delta: current - start,
    prevDelta: weights.length > 1 ? current - weights[1] : 0,
    sessions: same.length,
    points: weights.slice(0, span).reverse(),
    date: last.date,
    reps: last.sets.map((s) => s.reps),
  };
}

/** Peso con el que se abre el registro, ya en la unidad elegida: el sugerido o, si no hay, el último. */
export function startingWeight(ex: Exercise, history: Session[], unit: Unit, advice?: Advice): string {
  if (advice?.next !== undefined) return fmt(convertWeight(advice.next, advice.unit ?? unit, unit, ex.equip));
  const last = history[0];
  return last?.sets.length ? fmt(convertWeight(workingWeight(last), last.unit, unit, ex.equip)) : '';
}

export { fmt as fmtWeight };
