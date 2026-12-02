import { exerciseById } from '@/data/catalog';
import type { Session } from './progression';
import { liftedBar } from './progression';
import { withVariant } from './variants';

/*
 * Migración única (diciembre 2026): con barra olímpica antes se anotaba el total CON barra;
 * ahora se anotan solo los discos. A las sesiones anteriores se les resta la barra.
 *
 * Qué es "anterior": `ts` menor al momento en que se compiló esta versión. Al migrar, `ts` pasa a
 * ahora, así otro dispositivo que baje esa sesión de la hoja ya no la vuelve a corregir.
 */

export function migrateBarbell(sessions: Record<string, Session>, cutoff: number, now: number) {
  const changed: string[] = [];
  const out: Record<string, Session> = {};
  for (const [id, s] of Object.entries(sessions)) {
    const ex = exerciseById(s.exerciseId);
    const bar = ex && s.ts < cutoff ? liftedBar(withVariant(ex, s.variant ?? 0).equip, s.unit) : 0;
    if (!bar) {
      out[id] = s;
      continue;
    }
    out[id] = { ...s, ts: now, sets: s.sets.map((x) => ({ ...x, w: Math.max(0, Math.round((x.w - bar) * 100) / 100) })) };
    changed.push(id);
  }
  return { sessions: out, changed };
}
