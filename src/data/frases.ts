import type { DayType } from '@/lib/theme';

/*
 * Frases de la bienvenida. Cada día toma una del día de la semana, del tipo de día
 * (hipertrofia, fuerza o descanso) o de las de humor. Es estable durante toda la fecha.
 */

/** Propias de cada día de la semana (índice JS: 0 = domingo). */
const POR_DIA: Record<number, string[]> = {
  0: [
    'Domingo de recarga: descansa, duerme y llega con todo al lunes.',
    'Hoy se entrena el sofá. Con buena técnica, eso sí.',
    'Prepara la semana: comida, ropa y ganas.',
    'Domingo: el único día en que el músculo trabaja y tú no.',
  ],
  1: [
    'Lunes de empuje: el pecho se construye serie a serie.',
    'Lunes internacional de press. Hoy no se negocia.',
    'Empieza la semana empujando: el resto se acomoda solo.',
    'El lunes no es difícil, solo es pesado. Como te gusta.',
  ],
  2: [
    'Martes de jalón: espalda ancha, codos atrás y control en la bajada.',
    'Hoy la espalda trabaja y el pecho llega fresco al pec deck.',
    'Jala con la espalda, no con el ego.',
    'Martes: día de que la camiseta te quede chica de los hombros para abajo.',
  ],
  3: [
    'Miércoles de pierna: el volumen de hoy es el músculo de mañana.',
    'Mitad de semana, piernas completas.',
    'Hoy las escaleras van a ser tu rival. Gánales mañana.',
    'Nadie se arrepiente de no saltarse la pierna.',
  ],
  4: [
    'Jueves pesado: técnica limpia, nada al fallo y que la barra suba.',
    'Jueves de torso: press, remo y cruces para el pecho superior.',
    'Hoy la barra pesa lo mismo que la semana pasada… o un poquito más.',
    'Fuerza y pecho superior: el jueves viene completo.',
  ],
  5: [
    'Viernes de fuerza: piernas firmes, espalda neutra y a mover hierro.',
    'Último día de la semana: que se note en las piernas el fin de semana.',
    'Viernes: sentadilla primero, planes después.',
    'Cierra la semana fuerte y el sábado descansa con la conciencia tranquila.',
  ],
  6: [
    'Sábado de descanso: el crecimiento también se entrena durmiendo.',
    'Sábado: el músculo crece y tú solo tienes que no estorbarle.',
    'Camina, come bien y deja que la semana haga efecto.',
    'Hoy toca recuperar. Mañana también. El lunes, a empujar.',
  ],
};

const POR_TIPO: Record<DayType | 'rest', string[]> = {
  hyp: [
    'Hoy cuenta el volumen: cada rep cerca del fallo suma.',
    'Estira, aprieta, controla. La tensión es la que construye.',
    'Una rep más que la semana pasada. Así se crece.',
    'Rango completo y bombeo: hoy se esculpe.',
    'Concéntrate en el músculo, no en el peso.',
    'Series de calidad, descansos medidos. A trabajar.',
    'Variante nueva esta semana: el músculo no se aburre, tú tampoco.',
    'La última rep es la que cuenta. Las anteriores son para llegar a ella.',
  ],
  str: [
    'Día pesado: calienta bien y que cada rep sea perfecta.',
    'La fuerza de hoy es el volumen que moverás mañana.',
    'Respira, aprieta el core y empuja.',
    'Pocas reps, mucha intención.',
    'Hoy toca romper tu marca, no tu técnica.',
    'Barra cargada, mente tranquila.',
    'Carga los discos con calma: el peso no se va a ir.',
    'Lo pesado se respeta. Lo que no se respeta es saltarse el calentamiento.',
  ],
  rest: [
    'Recupera: 7–9 horas de sueño y mañana se vuelve más fuerte.',
    'El músculo crece cuando descansas. Hoy también cuenta.',
    'Camina, estírate y prepárate para la próxima sesión.',
    'Hidrátate. Sí, otra vez.',
  ],
};

/** Para cualquier día. */
const HUMOR = [
  'Hoy no se falta. El gimnasio ya te vio llegar ayer.',
  'Si duele un poco, es progreso. Si duele mucho, es la técnica.',
  'Las mancuernas no se van a regresar solas a su lugar. Ni tú al gimnasio.',
  'Nadie te pidió que cargaras todo de una vez, pero aquí estamos.',
  'El espejo no miente, pero la luz del gimnasio sí ayuda.',
  'Descanso de 2 minutos, no de 2 canciones completas.',
  'Tu yo del próximo mes te está viendo. Sin presión.',
  'Hoy se suda. Mañana se presume.',
  'El celular es para el temporizador, no para el scroll entre series.',
  'Proteína, sueño y constancia. Lo demás es marketing.',
];

/** Frase del día: alterna entre la del día, la del tipo y una de humor; estable durante toda la fecha. */
export function fraseDelDia(date: Date, type: DayType | 'rest'): string {
  const seed = date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate();
  const pool = [...POR_DIA[date.getDay()], ...POR_TIPO[type], ...HUMOR];
  return pool[seed % pool.length];
}

