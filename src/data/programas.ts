import { DAYS, type Day, type DayId, type Exercise } from './rutina';
import { RECS } from './recomendaciones';
import { MUSCLE_OF, VOLUME_GROUPS } from './musculos';

/*
 * Programas: la misma rutina con prioridad en un músculo.
 * - "OG" es la rutina original, sin ningún cambio (`DAYS`).
 * - Los demás son una capa encima: suben o bajan series y agregan ejercicios AL FINAL del día.
 *   Nunca mueven ni quitan un ejercicio de la original.
 * Ningún día pasa de 3 series más que en OG (lo comprueba programas.test.ts).
 */

export type ProgramId = 'og' | 'pecho' | 'espalda' | 'hombro' | 'brazos' | 'piernas';

interface Program {
  id: ProgramId;
  name: string;
  /** Qué cambia, en una frase. */
  text: string;
  /** Series de más o de menos por ejercicio de la rutina. */
  sets: Record<string, number>;
  add: Partial<Record<DayId, Exercise[]>>;
}

const rec = (id: string) => RECS.find((r) => r.ex.id === id)!.ex;

/* ---------- Ejercicios nuevos ---------- */

const rotacionExterna: Exercise = {
  id: 'rotacion-externa', name: 'Rotación externa en polea', sets: 2, reps: [12, 15],
  grip: 'Neutro con manija D, codo pegado al cuerpo', effort: 'RIR 1–2', rir: 1,
  note: 'Poco peso y lento. Cuida el hombro con tanto volumen de press.', kind: 'isolation', equip: 'cable',
  variations: [
    ['Rotación externa acostado de lado con mancuerna', 'neutro'],
    ['Rotación externa en polea con el codo a la altura del hombro', 'prono'],
  ],
};
const abduccion: Exercise = {
  id: 'abduccion-cadera', name: 'Máquina de abductores', sets: 2, reps: [15, 20],
  grip: 'Manijas laterales', effort: 'RIR 0–1', rir: 0,
  note: 'Glúteo medio: estabiliza la rodilla en la búlgara y la sentadilla.', kind: 'isolation', equip: 'machine',
  variations: [
    ['Abducción en polea baja', 'tobillera, la otra mano apoyada'],
    ['Abducción en máquina con el torso inclinado', 'manijas al frente'],
  ],
};
const tibial: Exercise = {
  id: 'tibial-anterior', name: 'Elevación de puntas en máquina de tibial', sets: 2, reps: [15, 20],
  grip: 'Sin agarre, talones apoyados', effort: 'RIR 0–1', rir: 0,
  note: 'El frente de la espinilla, que la rutina no trabajaba.', kind: 'isolation', equip: 'machine',
  variations: [
    ['Elevación de puntas con mancuerna entre los pies', 'sentado en un banco'],
    ['Elevación de puntas en polea baja', 'correa en el empeine'],
  ],
};
const fondos: Exercise = {
  id: 'fondos-inclinados', name: 'Fondos con el torso inclinado', sets: 2, reps: [8, 12],
  grip: 'Neutro en paralelas, torso inclinado al frente', effort: 'RIR 0–1', rir: 0, priority: 'Pecho inferior',
  note: 'Anota solo el lastre; 0 si es tu peso corporal.', kind: 'compound', equip: 'bodyweight',
  variations: [
    ['Press declinado en máquina', 'prono o neutro según las manijas'],
    ['Press declinado con mancuernas', 'semineutro'],
  ],
};
const pullover: Exercise = {
  id: 'pullover-polea', name: 'Pullover en polea alta', sets: 2, reps: [12, 15],
  grip: 'Prono con barra o neutro con cuerda, brazos casi rectos', effort: 'Fallo + parciales en la última', rir: null,
  priority: 'Dorsal', note: 'El único trabajo de dorsal que no limita el bíceps.', kind: 'isolation', equip: 'cable',
  variations: [
    ['Pullover con mancuerna en banco', 'ambas manos bajo el disco'],
    ['Pullover en máquina', 'codos en las almohadillas'],
  ],
};
const martillo: Exercise = {
  id: 'curl-martillo', name: 'Curl martillo con mancuernas', sets: 2, reps: [10, 12],
  grip: 'Neutro', effort: 'Fallo en la última', rir: null, priority: 'Braquial',
  kind: 'isolation', equip: 'dumbbell',
  variations: [
    ['Curl martillo en polea con cuerda', 'neutro'],
    ['Curl martillo cruzado con mancuerna', 'neutro'],
  ],
};
const extensionFuerza: Exercise = {
  id: 'extension-cuadriceps-fuerza', name: 'Extensión de cuádriceps unilateral', sets: 2, reps: [12, 15],
  grip: 'Manijas laterales', effort: 'Fallo + myo-reps en la última', rir: null, priority: 'Cuádriceps',
  kind: 'isolation', equip: 'machine',
  variations: [
    ['Extensión de cuádriceps en máquina con pausa de 2 s arriba', 'manijas laterales'],
  ],
};

/* ---------- Programas ---------- */

/** Músculos que la rutina original no trabaja directo; van en todos los programas menos OG. */
const GAPS: Record<DayId, Exercise[]> = {
  empuje: [rotacionExterna],
  jalon: [rec('rec-curl-inverso')],
  'pierna-hipertrofia': [abduccion],
  torso: [],
  'pierna-fuerza': [tibial, rec('rec-pallof')],
};
/** Lo que se baja para hacer lugar a esos músculos. */
const GAPS_TRIM = { 'talones-de-pie': -1, 'curl-femoral-acostado': -1 };

export const PROGRAMS: Record<ProgramId, Program> = {
  og: { id: 'og', name: 'OG', text: 'Tu rutina original, sin ningún cambio.', sets: {}, add: {} },
  pecho: {
    id: 'pecho', name: 'Pecho', text: 'Más aislamiento de pecho y fondos para la parte inferior.',
    sets: { ...GAPS_TRIM, aperturas: 1, 'pec-deck': 1, 'elevacion-frontal-polea': -1, 'press-triceps-polea': -1, 'pajaros-face-pull': -1 },
    add: { empuje: [fondos] },
  },
  espalda: {
    id: 'espalda', name: 'Espalda', text: 'Más remos y jalones, y pullover para aislar el dorsal.',
    sets: { ...GAPS_TRIM, 'remo-sentado-polea': 1, 'jalon-pecho': 1, 'remo-maquina-abierto': 1, 'pec-deck': -1, 'cruces-polea-bajo-alto': -1, 'curl-inclinado': -1 },
    add: { jalon: [pullover] },
  },
  hombro: {
    id: 'hombro', name: 'Hombro', text: 'El deltoide lateral sube de 5 a 10 series y el frontal suma una.',
    sets: { ...GAPS_TRIM, 'laterales-polea': 1, 'laterales-mancuerna': 1, 'elevacion-frontal-polea': 1, 'pec-deck': -1, aperturas: -1, 'curl-ez': -1, 'talones-sentado': -1 },
    add: { 'pierna-hipertrofia': [{ ...rec('rec-laterales-polea'), name: 'Elevaciones laterales en polea', priority: 'Hombro lateral' }] },
  },
  brazos: {
    id: 'brazos', name: 'Brazos', text: 'Una serie más en bíceps y tríceps, y martillo para el braquial.',
    sets: {
      'curl-femoral-acostado': -1, 'talones-de-pie': -2, 'crunch-polea': -1,
      'curl-ez': 1, 'extension-triceps-polea': 1, 'press-triceps-polea': 1, 'curl-inclinado': 1,
      'cruces-polea-bajo-alto': -1, 'elevacion-frontal-polea': -1, 'pec-deck': -1, 'pajaros-face-pull': -1,
    },
    add: { 'pierna-fuerza': [martillo] },
  },
  piernas: {
    id: 'piernas', name: 'Piernas', text: 'Más cuádriceps y glúteo, con menos brazos el viernes.',
    sets: { bulgara: 1, 'hip-thrust': 1, 'curl-polea-recta': -1, 'press-triceps-v': -1, 'crunch-polea': -1, 'remo-maquina-abierto': -1 },
    add: { 'pierna-fuerza': [extensionFuerza] },
  },
};

export const PROGRAM_IDS = Object.keys(PROGRAMS) as ProgramId[];

const setsIn = (d: Day) => d.exercises.reduce((n, e) => n + e.sets, 0);

function build(program: Program, base: Day): Day {
  if (program.id === 'og') return base;
  const exercises = [
    ...base.exercises.map((e) => (program.sets[e.id] ? { ...e, sets: e.sets + program.sets[e.id] } : e)),
    ...(program.add[base.id] ?? []),
    ...GAPS[base.id],
  ];
  const day = { ...base, exercises };
  // Unos 2 min por serie extra, redondeado a 5.
  const extra = Math.round(((setsIn(day) - setsIn(base)) * 2) / 5) * 5;
  return { ...day, minutes: base.minutes.replace(/\d+/g, (m) => String(Number(m) + extra)) };
}

/** Días ya armados de cada programa (los objetos no cambian entre llamadas). */
const BUILT = Object.fromEntries(
  PROGRAM_IDS.map((p) => [p, Object.fromEntries(Object.entries(DAYS).map(([id, d]) => [id, build(PROGRAMS[p], d)]))]),
) as Record<ProgramId, Record<DayId, Day>>;

export const dayOf = (id: DayId, program: ProgramId): Day => BUILT[program][id];
export const daysOf = (program: ProgramId): Day[] => Object.values(BUILT[program]);

/** Todos los ejercicios que existen en algún programa y no en la rutina original. */
export const ADDED: Exercise[] = [
  ...new Map(
    PROGRAM_IDS.flatMap(daysOf)
      .flatMap((d) => d.exercises.filter((e) => !DAYS[d.id].exercises.some((x) => x.id === e.id)))
      .map((e) => [e.id, e]),
  ).values(),
];

/** Recomendaciones opcionales del día que el programa no trae ya como parte de la rutina. */
export const recsOf = (day: Day) => RECS.filter((r) => r.day === day.id && !day.exercises.some((e) => e.id === r.ex.id));

/** Series directas por semana de cada músculo. */
export function volumeOf(program: ProgramId) {
  const all = daysOf(program).flatMap((d) => d.exercises);
  return VOLUME_GROUPS.map((g) => ({
    muscle: g.muscle,
    indirect: g.indirect,
    sets: all.filter((e) => g.of.includes(MUSCLE_OF[e.id])).reduce((n, e) => n + e.sets, 0),
  })).filter((v) => v.sets > 0);
}

export interface ProgramChange {
  day: DayId;
  name: string;
  from: number;
  to: number;
}

/** Diferencias contra OG, por día: qué sube, qué baja y qué se agrega (from = 0). */
export function changesOf(program: ProgramId): ProgramChange[] {
  return daysOf(program).flatMap((d) =>
    d.exercises.flatMap((e) => {
      const from = DAYS[d.id].exercises.find((x) => x.id === e.id)?.sets ?? 0;
      return from === e.sets ? [] : [{ day: d.id, name: e.name, from, to: e.sets }];
    }),
  );
}

