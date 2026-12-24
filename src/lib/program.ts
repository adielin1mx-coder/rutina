import { useSyncExternalStore } from 'react';
import { PROGRAMS, type ProgramId } from '@/data/programas';
import { isoDate } from './date';
import { saveJson } from './storage';

/*
 * Programa activo. Se guarda desde qué fecha rige cada uno, para que el mapa de calor
 * compare cada día pasado con la rutina que tocaba entonces. Antes del primer cambio era OG.
 */

export interface ProgramChangeEntry {
  desde: string;
  id: ProgramId;
}

const KEY = 'rutina.programa.v1';
const valid = (e: unknown): e is ProgramChangeEntry =>
  !!e && typeof (e as ProgramChangeEntry).desde === 'string' && (e as ProgramChangeEntry).id in PROGRAMS;

const save = (log: ProgramChangeEntry[]) => saveJson(KEY, log);

function load(): ProgramChangeEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as unknown;
    if (Array.isArray(raw) && raw.some(valid)) return raw.filter(valid);
  } catch {
    /* dato dañado: se empieza de nuevo */
  }
  // Primera vez con programas: desde hoy rige la prioridad de pecho.
  const first: ProgramChangeEntry[] = [{ desde: isoDate(new Date()), id: 'pecho' }];
  save(first);
  return first;
}

/** Programa que regía en una fecha (YYYY-MM-DD). `log` va del más antiguo al más reciente. */
export const programOn = (log: ProgramChangeEntry[], date: string): ProgramId => log.filter((e) => e.desde <= date).at(-1)?.id ?? 'og';

/** Cambia de programa desde `date`; dos cambios el mismo día dejan solo el último. */
export const withChange = (log: ProgramChangeEntry[], date: string, id: ProgramId) => [...log.filter((e) => e.desde < date), { desde: date, id }];

let log = load();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const activeProgram = (): ProgramId => log.at(-1)?.id ?? 'og';

export function setProgram(id: ProgramId) {
  if (id === activeProgram()) return;
  log = withChange(log, isoDate(new Date()), id);
  save(log);
  listeners.forEach((l) => l());
}

export const useProgram = () => useSyncExternalStore(subscribe, activeProgram);
export const useProgramLog = () => useSyncExternalStore(subscribe, () => log);

/** Programas guardados, para el respaldo. */
export const exportProgramLog = () => log;
export function importProgramLog(raw: unknown) {
  const next = Array.isArray(raw) ? raw.filter(valid).sort((a, b) => a.desde.localeCompare(b.desde)) : [];
  if (!next.length) return;
  log = next;
  save(log);
  listeners.forEach((l) => l());
}
