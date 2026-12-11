import type { Equip, Exercise } from './rutina';
import { withVariant } from '@/lib/variants';

/*
 * Qué figura de ejecución le toca a cada ejercicio y variante (public/figuras/ejecucion.html#<movimiento>/<implemento>).
 * Los movimientos y sus implementos están en figures/movimientos.mjs; movimientos.test.ts comprueba que existan.
 */

type Impl = 'barra' | 'mancuerna' | 'polea' | 'maquina' | 'smith' | 'cuerpo' | 'disco';

const IMPL: Record<Equip, Impl> = { barbell: 'barra', dumbbell: 'mancuerna', cable: 'polea', machine: 'maquina', smith: 'smith', bodyweight: 'cuerpo' };

/**
 * Movimiento de cada ejercicio. Una lista da uno por variante (la 0 es la principal) y, si es más corta, el último se repite.
 * "x/impl" fija el implemento cuando no es el del equipo; null = no hay una figura que lo muestre bien.
 */
const MOVES: Record<string, string | (string | null)[]> = {
  'press-banca': 'press-plano',
  'press-militar-mancuernas': 'press-hombro',
  'remo-pecho-apoyado': ['remo', 'remo', 'remo', 'remo/barra'],
  'jalon-pecho': ['jalon', 'jalon/cuerpo', 'jalon'],
  'pec-deck-invertido': 'pajaros',
  'laterales-polea': 'lateral',
  'curl-ez': 'curl',
  'extension-triceps-polea': 'triceps-arriba',
  'cruces-polea-bajo-alto': ['cruces', 'cruces', 'aperturas'],
  'talones-prensa': ['talones-prensa', 'talones-pie'],
  sentadilla: ['sentadilla/barra', 'sentadilla/maquina', 'sentadilla', 'sentadilla/maquina', 'sentadilla/barra'],
  'peso-muerto-rumano': 'bisagra',
  prensa: ['prensa', 'prensa', 'sentadilla/maquina'],
  'curl-femoral-sentado': ['femoral-sentado', 'femoral-acostado', null],
  'talones-de-pie': 'talones-pie',
  encogimientos: 'encogimiento',
  'crunch-polea': ['crunch', 'crunch', 'crunch-banco/cuerpo'],
  'curl-polea-recta': 'curl',
  'press-triceps-v': ['triceps-abajo', 'triceps-abajo', null],
  'press-inclinado-mancuernas': 'press-inclinado',
  'press-pecho-maquina': ['press-plano', 'press-plano', 'press-plano', 'fondos/cuerpo'],
  aperturas: ['aperturas', 'cruces', 'aperturas'],
  'elevacion-frontal-polea': ['elevacion-frontal', 'elevacion-frontal', 'elevacion-frontal/disco', 'elevacion-frontal'],
  'laterales-mancuerna': 'lateral',
  'press-triceps-polea': 'triceps-abajo',
  'extension-triceps-mancuerna': 'triceps-arriba',
  'curl-concentrado': 'curl',
  'dominadas-neutro': ['jalon', 'jalon/cuerpo'],
  'remo-mancuerna': ['remo-una-mano', 'remo-una-mano/mancuerna', 'remo-una-mano'],
  'remo-sentado-polea': ['remo', 'remo', 'remo-una-mano/polea'],
  'pajaros-face-pull': 'pajaros',
  'pec-deck': 'aperturas',
  'curl-inclinado': ['curl', 'curl', 'curl/maquina'],
  'curl-predicador-martillo': 'curl',
  'press-triceps-unilateral': ['triceps-abajo', null, 'triceps-abajo'],
  bulgara: ['bulgara', 'bulgara', 'bulgara', null],
  'hip-thrust': 'hip-thrust',
  'extension-cuadriceps': 'extension-rodilla',
  'curl-femoral-acostado': ['femoral-acostado', 'femoral-sentado', null],
  aductores: ['aductor', null, 'aduccion-pie/polea'],
  'remo-maquina-abierto': ['remo', 'remo', 'remo'],
  'talones-sentado': 'talones-sentado/maquina',
  hiperextensiones: ['hiperextension', null, null],
  'elevaciones-piernas': ['elevacion-piernas', 'elevacion-piernas', null],
  'rec-rueda-abdominal': ['rueda', null, 'rueda/cuerpo'],
  'rec-curl-inverso': ['curl-inverso', 'curl-inverso', 'curl-inverso/mancuerna'],
  'rec-laterales-polea': 'lateral',
  'rec-curl-muneca': ['curl-muneca', null, 'curl-muneca'],
  'rec-pallof': 'pallof',
  'fondos-inclinados': ['fondos', 'press-plano', 'press-plano'],
  'pullover-polea': 'pullover',
  'rotacion-externa': ['rotacion-externa', null, null],
  'abduccion-cadera': ['abductor', 'abduccion-pie/polea', 'abductor'],
  'tibial-anterior': 'tibial/maquina',
  'curl-martillo': 'curl',
  'extension-cuadriceps-fuerza': 'extension-rodilla',
};

/** "movimiento/implemento" de la variante, o null si no hay una figura que la represente. */
export function figuraDe(ex: Exercise, variant: number): string | null {
  const move = MOVES[ex.id];
  const name = Array.isArray(move) ? move[Math.min(variant, move.length - 1)] : move;
  if (!name) return null;
  return name.includes('/') ? name : `${name}/${IMPL[withVariant(ex, variant).equip]}`;
}
