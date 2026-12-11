import type { Equip, Exercise } from '@/data/rutina';
import type { BlockInfo } from './progression';

/*
 * Variantes rotativas. El orden de la rutina nunca cambia; lo que cambia es la variante de cada lugar:
 * - Pesados (`kind: 'heavy'`): la misma variante todo el bloque de 6 semanas; cambia al empezar el siguiente.
 * - Todo lo demás: una variante distinta cada semana.
 * La variante 0 es el ejercicio principal; 1… son sus `variations` en orden.
 * Cada variante guarda su propio historial (Session.variant), así progresa contra la última vez que la hiciste.
 */

export const variantCount = (ex: Exercise) => 1 + ex.variations.length;

export const isHeavy = (ex: Exercise) => ex.kind === 'heavy';

/** Variante que toca esta semana. Antes del primer registro siempre es la principal. */
export function scheduledVariant(ex: Exercise, block: Pick<BlockInfo, 'started' | 'week' | 'block'>): number {
  if (!block.started) return 0;
  const n = variantCount(ex);
  const step = isHeavy(ex) ? block.block - 1 : block.week - 1;
  return ((step % n) + n) % n;
}

/** Equipo de una variante a partir de su nombre; si no se reconoce, el del ejercicio principal. */
export function inferEquip(name: string, fallback: Equip): Equip {
  const n = name.toLowerCase();
  if (n.includes('smith')) return 'smith';
  if (n.includes('mancuerna')) return 'dumbbell';
  // Agarres de polea, no barras olímpicas: no suman 20 kg ni llevan discos.
  if (n.includes('barra v') || n.includes('barra ancha')) return 'cable';
  if (n.includes('polea') || n.includes('cable') || n.includes('cuerda')) return 'cable';
  if (n.includes('máquina') || n.includes('maquina') || n.includes('pec deck') || n.includes('hammer') || n.includes('prensa')) return 'machine';
  if (n.includes('barra') || n.includes('landmine')) return 'barbell';
  return fallback;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** El ejercicio tal como se hace en la variante `i` (mismas series, rangos y esfuerzo). */
export function withVariant(ex: Exercise, i: number): Exercise {
  if (i <= 0 || i > ex.variations.length) return ex;
  const [name, grip] = ex.variations[i - 1];
  const equip = inferEquip(name, ex.equip);
  // Un pesado hecho con mancuernas progresa como compuesto (saltos más chicos).
  const kind = ex.kind === 'heavy' && equip === 'dumbbell' ? 'compound' : ex.kind;
  return { ...ex, name, grip: capitalize(grip), equip, kind };
}

/** Texto corto de cuándo cambia la variante. */
export const rotationHint = (ex: Exercise) => (isHeavy(ex) ? 'cambia con el bloque' : 'cambia el lunes');
