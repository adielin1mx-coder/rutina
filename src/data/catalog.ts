import { ALL_EXERCISES, type Exercise } from './rutina';
import { RECS } from './recomendaciones';
import { ADDED } from './programas';

/** Todos los ejercicios registrables: la rutina, los que agregan los programas y las recomendaciones (sin duplicar ids). */
export const CATALOG: Exercise[] = [
  ...new Map([...ADDED, ...RECS.map((r) => r.ex), ...ALL_EXERCISES].map((e) => [e.id, e])).values(),
];

export const exerciseById = (id: string) => CATALOG.find((e) => e.id === id);
