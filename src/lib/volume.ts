import { daysOf, type ProgramId } from '@/data/programas';
import { MUSCLE_OF, VOLUME_GROUPS, type MuscleId } from '@/data/musculos';
import type { Session } from './progression';
import { targetSets } from './setPlan';

/** Series directas por músculo registradas en unas fechas, contra las que pide el programa. */
export interface MuscleVolume {
  muscle: string;
  done: number;
  /** Meta de la semana (0 = el programa no lo trabaja directo). */
  target: number;
  /** También recibe trabajo indirecto, que aquí no se cuenta. */
  indirect: boolean;
}

export function weekVolume(sessions: Session[], dates: string[], program: ProgramId, deload: boolean): MuscleVolume[] {
  const week = new Set(dates);
  const done = new Map<MuscleId, number>();
  const target = new Map<MuscleId, number>();
  const add = (map: Map<MuscleId, number>, id: string, n: number) => {
    const m = MUSCLE_OF[id];
    if (m) map.set(m, (map.get(m) ?? 0) + n);
  };
  for (const s of sessions) if (week.has(s.date)) add(done, s.exerciseId, s.sets.length);
  for (const d of daysOf(program)) for (const e of d.exercises) add(target, e.id, targetSets(e, { deload }));
  const sum = (map: Map<MuscleId, number>, of: MuscleId[]) => of.reduce((n, m) => n + (map.get(m) ?? 0), 0);
  return VOLUME_GROUPS.map((g) => ({ muscle: g.muscle, indirect: g.indirect, done: sum(done, g.of), target: sum(target, g.of) })).filter((v) => v.done > 0 || v.target > 0);
}
