/*
 * Estándares de fuerza: 1RM estimado como múltiplo del peso corporal, en cinco niveles
 * (principiante, novato, intermedio, avanzado, élite).
 * Fuente: strengthlevel.com/strength-standards, tablas "Entire Community" (datos a marzo de 2026, leídas el 2026-12-11).
 * Barra: incluye la barra de 20 kg. Mancuerna: por mancuerna.
 */

export type Sex = 'hombre' | 'mujer';
export type Levels = [number, number, number, number, number];

const L = (hombre: Levels, mujer: Levels) => ({ hombre, mujer });

export const LIFTS = {
  bench: L([0.5, 1, 1.25, 1.5, 2], [0.3, 0.5, 0.75, 1.1, 1.45]),
  squat: L([0.75, 1.25, 1.75, 2.25, 2.75], [0.5, 0.75, 1.25, 1.75, 2.25]),
  rdl: L([0.75, 1, 1.5, 2, 2.75], [0.5, 0.75, 1, 1.5, 2]),
  ohp: L([0.35, 0.55, 0.8, 1.05, 1.35], [0.2, 0.35, 0.5, 0.7, 0.95]),
  dbOhp: L([0.15, 0.25, 0.4, 0.55, 0.7], [0.1, 0.15, 0.25, 0.35, 0.45]),
  dbBench: L([0.2, 0.35, 0.5, 0.7, 0.9], [0.1, 0.2, 0.3, 0.45, 0.6]),
  dbIncline: L([0.25, 0.35, 0.5, 0.65, 0.85], [0.1, 0.2, 0.3, 0.45, 0.55]),
  chestPress: L([0.5, 0.75, 1, 1.5, 2], [0.15, 0.35, 0.55, 0.85, 1.2]),
  machineFly: L([0.5, 0.75, 1, 1.5, 2], [0.2, 0.35, 0.6, 0.9, 1.2]),
  cableFly: L([0.1, 0.25, 0.45, 0.75, 1.1], [0.05, 0.15, 0.3, 0.45, 0.7]),
  pulldown: L([0.5, 0.75, 1, 1.5, 1.75], [0.35, 0.5, 0.75, 0.95, 1.25]),
  cableRow: L([0.5, 0.75, 1, 1.5, 1.75], [0.35, 0.5, 0.75, 1, 1.3]),
  dbRow: L([0.2, 0.35, 0.55, 0.75, 1], [0.15, 0.25, 0.35, 0.45, 0.6]),
  tbar: L([0.5, 0.75, 1, 1.5, 2], [0.25, 0.4, 0.7, 1, 1.35]),
  dbCurl: L([0.1, 0.15, 0.3, 0.4, 0.55], [0.05, 0.1, 0.2, 0.3, 0.4]),
  ezCurl: L([0.3, 0.4, 0.6, 0.8, 1], [0.2, 0.3, 0.4, 0.55, 0.75]),
  hammer: L([0.1, 0.2, 0.3, 0.4, 0.55], [0.1, 0.15, 0.2, 0.25, 0.35]),
  reverseCurl: L([0.15, 0.3, 0.5, 0.75, 1], [0.1, 0.2, 0.35, 0.5, 0.65]),
  // La tabla de mujeres muestra 0.00 para principiante; se usa 0.05 para poder medir.
  wristCurl: L([0.1, 0.25, 0.55, 0.95, 1.45], [0.05, 0.15, 0.35, 0.7, 1.15]),
  cableLateral: L([0.05, 0.1, 0.2, 0.35, 0.5], [0.05, 0.1, 0.15, 0.25, 0.4]),
  dbLateral: L([0.05, 0.1, 0.2, 0.3, 0.45], [0.05, 0.1, 0.15, 0.2, 0.3]),
  dbFront: L([0.05, 0.1, 0.2, 0.35, 0.5], [0.05, 0.1, 0.15, 0.25, 0.3]),
  reverseFly: L([0.25, 0.5, 0.75, 1.25, 1.5], [0.15, 0.3, 0.45, 0.65, 0.9]),
  pushdown: L([0.25, 0.45, 0.7, 1.05, 1.4], [0.15, 0.25, 0.45, 0.7, 0.95]),
  dbTriceps: L([0.05, 0.15, 0.25, 0.45, 0.6], [0.05, 0.1, 0.2, 0.3, 0.4]),
  overheadTriceps: L([0.15, 0.3, 0.55, 0.8, 1.15], [0.1, 0.2, 0.35, 0.5, 0.7]),
  legPress: L([1.25, 2, 2.75, 4, 5.25], [0.75, 1.5, 2.25, 3.25, 4.5]),
  legExt: L([0.5, 1, 1.25, 1.75, 2.5], [0.25, 0.5, 1, 1.25, 1.75]),
  seatedCurl: L([0.5, 0.75, 1, 1.5, 2], [0.3, 0.5, 0.75, 1.05, 1.4]),
  lyingCurl: L([0.25, 0.5, 0.75, 1.25, 1.5], [0.25, 0.4, 0.6, 0.85, 1.1]),
  hipThrust: L([0.5, 1.25, 1.75, 2.75, 3.75], [0.5, 1, 1.75, 2.5, 3.25]),
  bulgarian: L([0.15, 0.25, 0.4, 0.6, 0.85], [0.1, 0.2, 0.35, 0.5, 0.65]),
  calf: L([0.5, 1, 1.75, 2.75, 3.75], [0.25, 0.75, 1.25, 2.25, 3]),
  seatedCalf: L([0.25, 0.75, 1.25, 1.75, 2.5], [0.25, 0.5, 1, 1.75, 2.25]),
  shrug: L([0.2, 0.35, 0.55, 0.8, 1.1], [0.1, 0.2, 0.4, 0.6, 0.85]),
  crunch: L([0.25, 0.5, 0.75, 1.25, 1.75], [0.25, 0.5, 0.75, 1.25, 1.5]),
  adduction: L([0.5, 0.75, 1.25, 2, 2.5], [0.25, 0.75, 1, 1.5, 2]),
  abduction: L([0.5, 0.75, 1.25, 1.75, 2.25], [0.5, 0.75, 1, 1.5, 2]),
  // Con el peso corporal incluido. La fuente da el lastre en kg; se pasó a múltiplos suponiendo 85 kg (hombre) y 65 kg (mujer).
  pullUp: L([0.96, 1.15, 1.36, 1.61, 1.86], [0.75, 0.92, 1.12, 1.35, 1.58]),
  dip: L([1.04, 1.28, 1.58, 1.92, 2.28], [0.77, 0.98, 1.26, 1.57, 1.91]),
} satisfies Record<string, Record<Sex, Levels>>;

export type Lift = keyof typeof LIFTS;

/**
 * Con qué tabla se compara: el levantamiento tal cual, `[levantamiento, factor]` si se estima a partir
 * de uno parecido, o null si no hay con qué comparar.
 */
export type Ref = Lift | [Lift, number] | null;

/** Levantamientos que cargan también el peso corporal (el anotado es el lastre). */
export const BODYWEIGHT: Lift[] = ['pullUp', 'dip'];

/** Por ejercicio, una referencia por variante (la 0 es el ejercicio principal). */
export const STANDARD_OF: Record<string, Ref[]> = {
  'press-banca': ['bench', 'dbBench', ['bench', 0.85], 'chestPress'],
  'press-militar-mancuernas': ['dbOhp', 'ohp', ['ohp', 1.1], ['ohp', 0.85]],
  'remo-pecho-apoyado': [['cableRow', 0.9], ['tbar', 0.8], ['tbar', 1], ['tbar', 0.9]],
  'jalon-pecho': ['pulldown', ['pullUp', 1], ['pulldown', 1], ['pulldown', 0.5]],
  'pec-deck-invertido': ['reverseFly', ['dbLateral', 0.8], ['cableLateral', 0.8]],
  'laterales-polea': ['cableLateral', ['cableLateral', 1], ['reverseFly', 0.8], ['cableLateral', 0.7]],
  'curl-ez': ['ezCurl', ['ezCurl', 1], ['ezCurl', 0.9]],
  'extension-triceps-polea': ['overheadTriceps', ['overheadTriceps', 1], ['overheadTriceps', 0.5], ['overheadTriceps', 0.5]],
  'cruces-polea-bajo-alto': [['cableFly', 0.7], ['cableFly', 0.35], ['dbBench', 0.5]],
  'talones-prensa': [['calf', 1], 'calf', ['calf', 0.85]],
  sentadilla: ['squat', ['squat', 1.1], ['squat', 0.85], ['squat', 0.9], ['squat', 0.8]],
  'peso-muerto-rumano': ['rdl', ['rdl', 0.4], ['rdl', 0.85], ['rdl', 0.6]],
  prensa: ['legPress', ['legPress', 0.85], ['squat', 0.9], ['squat', 0.9]],
  'curl-femoral-sentado': ['seatedCurl', 'lyingCurl', null],
  'talones-de-pie': ['calf', ['calf', 0.85], ['calf', 0.3]],
  encogimientos: ['shrug', ['shrug', 2.1], ['shrug', 1.9], ['shrug', 1.6]],
  'crunch-polea': ['crunch', ['crunch', 1], null],
  'curl-polea-recta': [['ezCurl', 0.9], ['ezCurl', 0.9], 'dbCurl'],
  'press-triceps-v': ['pushdown', ['pushdown', 0.9], null],
  'press-inclinado-mancuernas': ['dbIncline', ['bench', 0.8], ['bench', 0.7], ['chestPress', 0.9]],
  'press-pecho-maquina': ['chestPress', 'dbBench', ['bench', 1.05], null],
  aperturas: ['cableFly', ['cableFly', 0.7], ['dbBench', 0.5]],
  'elevacion-frontal-polea': [['dbFront', 1], 'dbFront', ['dbFront', 1.4], ['dbFront', 1.9]],
  'laterales-mancuerna': ['dbLateral', ['dbLateral', 0.9], ['reverseFly', 0.8]],
  'press-triceps-polea': ['pushdown', ['pushdown', 1.05], ['pushdown', 0.4]],
  'extension-triceps-mancuerna': ['dbTriceps', ['ezCurl', 0.9], ['dbTriceps', 0.5]],
  'curl-concentrado': [['dbCurl', 0.9], ['ezCurl', 0.9], ['ezCurl', 0.4]],
  'dominadas-neutro': [['pulldown', 1], ['pullUp', 1], ['pullUp', 1], null],
  'remo-mancuerna': ['dbRow', ['dbRow', 1.2], ['dbRow', 1], ['dbRow', 1.1]],
  'remo-sentado-polea': ['cableRow', ['cableRow', 1], ['cableRow', 0.5]],
  'pajaros-face-pull': ['reverseFly', ['cableLateral', 0.8], ['dbLateral', 0.8]],
  'pec-deck': ['machineFly', ['cableFly', 1], ['dbBench', 0.55]],
  'curl-inclinado': [['dbCurl', 0.85], ['ezCurl', 0.4], ['dbCurl', 0.8]],
  'curl-predicador-martillo': [['hammer', 1], ['ezCurl', 0.85], ['dbCurl', 0.85]],
  'press-triceps-unilateral': [['pushdown', 0.4], ['pushdown', 0.25], ['pushdown', 0.4]],
  bulgara: ['bulgarian', ['squat', 0.45], ['squat', 0.5], ['bulgarian', 1]],
  'hip-thrust': ['hipThrust', ['hipThrust', 1], ['hipThrust', 0.9]],
  'extension-cuadriceps': ['legExt', ['legExt', 0.5], ['legExt', 0.9]],
  'curl-femoral-acostado': ['lyingCurl', 'seatedCurl', ['lyingCurl', 0.45]],
  aductores: ['adduction', null, ['adduction', 0.25]],
  'remo-maquina-abierto': [['cableRow', 0.9], ['tbar', 0.8], ['cableRow', 0.9]],
  'talones-sentado': ['seatedCalf', ['seatedCalf', 0.9], ['seatedCalf', 0.4]],
  hiperextensiones: [null, null, null],
  'elevaciones-piernas': [null, null, null],
  'rec-rueda-abdominal': [null, null, null],
  'rec-curl-inverso': ['reverseCurl', ['reverseCurl', 0.9], ['hammer', 1]],
  'rec-laterales-polea': ['cableLateral', ['dbLateral', 0.9], ['reverseFly', 0.8]],
  'rec-curl-muneca': ['wristCurl', null, ['wristCurl', 0.3]],
  'rec-pallof': [null, null, null],
  'fondos-inclinados': [['dip', 1], ['chestPress', 1], ['dbBench', 1]],
  'pullover-polea': [['pulldown', 0.6], ['dbBench', 0.7], ['pulldown', 0.9]],
  'rotacion-externa': [null, null, null],
  'abduccion-cadera': ['abduction', ['abduction', 0.2], ['abduction', 1]],
  'tibial-anterior': [null, null, null],
  'curl-martillo': ['hammer', ['ezCurl', 0.85], ['hammer', 1]],
  'extension-cuadriceps-fuerza': [['legExt', 0.5], ['legExt', 0.9]],
};
