/*
 * Músculo principal de cada ejercicio. Lo usan el volumen semanal y los rangos del cuerpo.
 * Uno por ejercicio: el trabajo indirecto no cuenta.
 */

export type MuscleId =
  | 'pecho' | 'dorsal' | 'espalda-media' | 'hombro-frontal' | 'hombro-lateral' | 'hombro-posterior'
  | 'trapecio' | 'espalda-baja' | 'biceps' | 'triceps' | 'antebrazo' | 'abdomen' | 'oblicuos'
  | 'cuadriceps' | 'isquios' | 'gluteo' | 'aductores' | 'pantorrilla' | 'tibial' | 'manguito';

export const MUSCLE_NAME: Record<MuscleId, string> = {
  pecho: 'Pecho',
  dorsal: 'Dorsal',
  'espalda-media': 'Espalda media',
  'hombro-frontal': 'Hombro frontal',
  'hombro-lateral': 'Hombro lateral',
  'hombro-posterior': 'Hombro posterior',
  trapecio: 'Trapecio',
  'espalda-baja': 'Espalda baja',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebrazo: 'Antebrazo',
  abdomen: 'Abdomen',
  oblicuos: 'Oblicuos',
  cuadriceps: 'Cuádriceps',
  isquios: 'Isquios',
  gluteo: 'Glúteo',
  aductores: 'Aductores',
  pantorrilla: 'Pantorrilla',
  tibial: 'Tibial anterior',
  manguito: 'Manguito rotador',
};

export const MUSCLE_OF: Record<string, MuscleId> = {
  // Torso
  'press-banca': 'pecho',
  'press-militar-mancuernas': 'hombro-frontal',
  'remo-pecho-apoyado': 'espalda-media',
  'jalon-pecho': 'dorsal',
  'pec-deck-invertido': 'hombro-posterior',
  'laterales-polea': 'hombro-lateral',
  'curl-ez': 'biceps',
  'extension-triceps-polea': 'triceps',
  'cruces-polea-bajo-alto': 'pecho',
  'talones-prensa': 'pantorrilla',
  // Pierna fuerza
  sentadilla: 'cuadriceps',
  'peso-muerto-rumano': 'isquios',
  prensa: 'cuadriceps',
  'curl-femoral-sentado': 'isquios',
  'talones-de-pie': 'pantorrilla',
  encogimientos: 'trapecio',
  'crunch-polea': 'abdomen',
  'curl-polea-recta': 'biceps',
  'press-triceps-v': 'triceps',
  // Empuje
  'press-inclinado-mancuernas': 'pecho',
  'press-pecho-maquina': 'pecho',
  aperturas: 'pecho',
  'elevacion-frontal-polea': 'hombro-frontal',
  'laterales-mancuerna': 'hombro-lateral',
  'press-triceps-polea': 'triceps',
  'extension-triceps-mancuerna': 'triceps',
  'curl-concentrado': 'biceps',
  // Jalón
  'dominadas-neutro': 'dorsal',
  'remo-mancuerna': 'dorsal',
  'remo-sentado-polea': 'espalda-media',
  'pajaros-face-pull': 'hombro-posterior',
  'pec-deck': 'pecho',
  'curl-inclinado': 'biceps',
  'curl-predicador-martillo': 'biceps',
  'press-triceps-unilateral': 'triceps',
  // Pierna hipertrofia
  bulgara: 'cuadriceps',
  'hip-thrust': 'gluteo',
  'extension-cuadriceps': 'cuadriceps',
  'curl-femoral-acostado': 'isquios',
  aductores: 'aductores',
  'remo-maquina-abierto': 'espalda-media',
  'talones-sentado': 'pantorrilla',
  hiperextensiones: 'espalda-baja',
  'elevaciones-piernas': 'abdomen',
  // Recomendaciones
  'rec-rueda-abdominal': 'abdomen',
  'rec-curl-inverso': 'antebrazo',
  'rec-laterales-polea': 'hombro-lateral',
  'rec-curl-muneca': 'antebrazo',
  'rec-pallof': 'oblicuos',
  // Agregados por los programas
  'fondos-inclinados': 'pecho',
  'pullover-polea': 'dorsal',
  'rotacion-externa': 'manguito',
  'abduccion-cadera': 'gluteo',
  'tibial-anterior': 'tibial',
  'curl-martillo': 'biceps',
  'extension-cuadriceps-fuerza': 'cuadriceps',
};

/** Cómo se agrupan en el volumen semanal de la Guía (en el orden en que salen). */
export const VOLUME_GROUPS: { muscle: string; of: MuscleId[]; indirect: boolean }[] = [
  { muscle: 'Pecho', of: ['pecho'], indirect: false },
  { muscle: 'Espalda (dorsal y media)', of: ['dorsal', 'espalda-media'], indirect: false },
  { muscle: 'Cuádriceps', of: ['cuadriceps'], indirect: false },
  { muscle: 'Isquios y glúteo', of: ['isquios', 'gluteo'], indirect: false },
  { muscle: 'Bíceps', of: ['biceps'], indirect: true },
  { muscle: 'Tríceps', of: ['triceps'], indirect: true },
  { muscle: 'Pantorrilla', of: ['pantorrilla'], indirect: false },
  { muscle: 'Hombro frontal', of: ['hombro-frontal'], indirect: true },
  { muscle: 'Hombro posterior', of: ['hombro-posterior'], indirect: true },
  { muscle: 'Abdomen', of: ['abdomen'], indirect: false },
  { muscle: 'Hombro lateral', of: ['hombro-lateral'], indirect: true },
  { muscle: 'Espalda baja', of: ['espalda-baja'], indirect: true },
  { muscle: 'Trapecio superior', of: ['trapecio'], indirect: true },
  { muscle: 'Aductores', of: ['aductores'], indirect: true },
  { muscle: 'Oblicuos', of: ['oblicuos'], indirect: true },
  { muscle: 'Antebrazo', of: ['antebrazo'], indirect: true },
  { muscle: 'Tibial anterior', of: ['tibial'], indirect: false },
  { muscle: 'Manguito rotador', of: ['manguito'], indirect: true },
];
