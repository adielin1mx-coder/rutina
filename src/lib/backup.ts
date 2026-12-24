import { exerciseById } from '@/data/catalog';
import { isoDate, parseIso } from './date';
import { migrateBarbell } from './migrations';
import { liftedBar, type Session, type SetEntry, type Unit } from './progression';
import { withVariant } from './variants';

/*
 * Respaldo en un archivo. Lleva el registro y los ajustes, pero nunca la URL ni el token de la hoja.
 * Leer valida el archivo completo: o se importa entero o no se toca nada.
 */

export type Skips = Record<string, Record<string, string>>;

export interface BackupData {
  sessions: Session[];
  meals: Record<string, string[]>;
  units?: Record<string, Unit>;
  fst7?: Record<string, boolean>;
  prefs?: unknown;
  program?: unknown;
  skips?: Skips;
}
export interface Backup extends BackupData {
  format: 'rutina';
  version: 2;
  createdAt: string;
}

export const buildBackup = (d: BackupData, now = new Date()): Backup => ({
  format: 'rutina',
  version: 2,
  createdAt: now.toISOString(),
  sessions: d.sessions,
  meals: d.meals,
  units: d.units,
  fst7: d.fst7,
  prefs: d.prefs,
  program: d.program,
  skips: d.skips,
});

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const isDate = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && isoDate(parseIso(x)) === x;
const isNum = (x: unknown, min: number): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min;

function readSet(x: unknown): SetEntry | null {
  if (!isObj(x) || !isNum(x.w, 0) || !isNum(x.reps, 1)) return null;
  if (x.rir !== undefined && x.rir !== null && !isNum(x.rir, 0)) return null;
  return { w: x.w, reps: x.reps, ...(isNum(x.rir, 0) ? { rir: x.rir } : {}) };
}

function readSession(x: unknown): Session | null {
  if (!isObj(x) || typeof x.id !== 'string' || !x.id || typeof x.exerciseId !== 'string' || !x.exerciseId || !isDate(x.date)) return null;
  if ((x.unit !== 'kg' && x.unit !== 'lb') || !Array.isArray(x.sets) || !x.sets.length) return null;
  const sets = x.sets.map(readSet);
  if (sets.some((s) => !s)) return null;
  return {
    id: x.id,
    date: x.date,
    exerciseId: x.exerciseId,
    unit: x.unit,
    fst7: x.fst7 === true,
    sets: sets as SetEntry[],
    ts: isNum(x.ts, 0) ? x.ts : 0,
    ...(isNum(x.variant, 0) ? { variant: x.variant } : {}),
  };
}

const record = <T,>(x: unknown, ok: (v: unknown) => v is T, key: (k: string) => boolean = () => true): Record<string, T> =>
  isObj(x) ? (Object.fromEntries(Object.entries(x).filter(([k, v]) => key(k) && ok(v))) as Record<string, T>) : {};
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((m) => typeof m === 'string');
const isReasons = (v: unknown): v is Record<string, string> => isObj(v) && Object.values(v).every((r) => typeof r === 'string');

/** Desde esta fecha se anotan solo los discos; antes, el total con la barra. */
export const PLATES_SINCE = new Date(2026, 11, 9).getTime();

export interface ReadBackup extends BackupData {
  /** Sesiones de un respaldo anterior que quizá incluyen la barra: hay que preguntar. */
  oldBar: number;
}

/** Lee un respaldo de cualquier versión. Lanza un error con el motivo si no es válido. */
export function parseBackup(text: string): ReadBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un respaldo válido.');
  }
  // El más antiguo era solo la lista de sesiones; el siguiente, { sessions, meals }.
  const root = Array.isArray(data) ? { sessions: data } : data;
  if (!isObj(root) || !Array.isArray(root.sessions)) throw new Error('El archivo no es un respaldo de Rutina.');
  if (isNum(root.version, 3)) throw new Error('El respaldo es de una versión más nueva de la app. Actualízala y vuelve a intentar.');
  const sessions = root.sessions.map(readSession);
  const bad = sessions.filter((s) => !s).length;
  if (bad) throw new Error(`El respaldo está dañado: ${bad} ${bad === 1 ? 'sesión no se puede' : 'sesiones no se pueden'} leer. No se importó nada.`);
  const list = sessions as Session[];
  const isV2 = root.format === 'rutina' && root.version === 2;
  return {
    sessions: list,
    meals: record(root.meals, isStrings, isDate),
    ...(isV2
      ? {
          units: record(root.units, (v): v is Unit => v === 'kg' || v === 'lb'),
          fst7: record(root.fst7, (v): v is boolean => typeof v === 'boolean'),
          skips: record(root.skips, isReasons, isDate),
          prefs: isObj(root.prefs) ? root.prefs : undefined,
          program: Array.isArray(root.program) ? root.program : undefined,
        }
      : {}),
    oldBar: isV2 ? 0 : list.filter((s) => s.ts < PLATES_SINCE && usesBar(s)).length,
  };
}

function usesBar(s: Session) {
  const ex = exerciseById(s.exerciseId);
  return !!ex && liftedBar(withVariant(ex, s.variant ?? 0).equip, s.unit) > 0;
}

/** Quita la barra a las sesiones de un respaldo anterior al cambio. */
export function withoutBar(sessions: Session[], now: number): Session[] {
  return Object.values(migrateBarbell(Object.fromEntries(sessions.map((s) => [s.id, s])), PLATES_SINCE, now).sessions);
}

/** Une lo importado con lo que ya hay: de cada sesión queda la edición más reciente. */
export function mergeImported(local: Record<string, Session>, incoming: Session[]) {
  const sessions = { ...local };
  const changed: string[] = [];
  for (const s of incoming) {
    if (sessions[s.id] && sessions[s.id].ts >= s.ts) continue;
    sessions[s.id] = s;
    changed.push(s.id);
  }
  return { sessions, changed };
}
