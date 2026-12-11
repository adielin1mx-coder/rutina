import type { MuscleId } from '@/data/musculos';

/*
 * Cuerpo de frente y de espalda, dibujado para esta app. Solo se dibuja la mitad derecha del lienzo
 * (x de 0 al borde, con el eje del cuerpo en x = 0) y la otra mitad es su espejo.
 * Cada región es una lista de puntos que se une con una curva cerrada.
 */

export type Pt = [number, number];
export interface Region {
  muscle: MuscleId;
  points: Pt[];
}

/** Mitad del ancho y alto del dibujo. */
export const HALF = 88;
export const HEIGHT = 420;

/** Curva cerrada y suave por los puntos (Catmull-Rom a Bézier). `tension` menor = más recta. */
export function smooth(points: Pt[], tension = 0.8): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n];
  const f = (v: number) => Math.round(v * 10) / 10;
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = tension / 6;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

/** Silueta (media figura) que queda detrás de los músculos: cabeza, manos, rodillas y pies. */
export const SILHOUETTE: Pt[] = [
  [0, 6], [9, 8], [15, 17], [16, 29], [13, 41], [10, 48], [11, 58], [22, 64], [38, 69], [51, 77], [57, 91], [59, 108], [63, 126], [67, 143],
  [72, 162], [76, 182], [79, 198], [84, 210], [84, 224], [78, 232], [71, 224], [69, 208], [65, 192], [58, 172], [52, 152], [47, 132], [43, 122],
  [41, 140], [37, 160], [37, 176], [42, 194], [46, 214], [46, 240], [42, 264], [37, 284], [36, 298], [39, 316], [37, 340], [31, 364], [27, 384], [30, 398], [31, 408], [17, 409], [13, 398],
  [13, 380], [12, 352], [12, 322], [13, 300], [12, 280], [8, 250], [4, 226], [0, 216],
];

export const FRONT: Region[] = [
  { muscle: 'trapecio', points: [[11, 52], [13, 60], [24, 65], [34, 68], [22, 70], [11, 67]] },
  // Clavicular y esternal van separadas para que se lea el pecho superior, pero comparten rango.
  { muscle: 'pecho', points: [[2, 76], [14, 72], [28, 72], [38, 76], [41, 84], [30, 86], [14, 87], [2, 88]] },
  { muscle: 'pecho', points: [[2, 90], [15, 89], [31, 88], [42, 87], [42, 98], [36, 108], [22, 113], [8, 111], [2, 106]] },
  { muscle: 'hombro-frontal', points: [[36, 71], [45, 74], [49, 83], [48, 95], [44, 98], [43, 86], [39, 76]] },
  { muscle: 'hombro-lateral', points: [[47, 75], [54, 82], [58, 95], [58, 110], [53, 107], [50, 97], [51, 84]] },
  { muscle: 'biceps', points: [[46, 100], [51, 103], [57, 113], [61, 128], [61, 140], [55, 142], [50, 133], [46, 118]] },
  { muscle: 'triceps', points: [[59, 112], [62, 120], [65, 134], [65, 142], [63, 139], [62, 127]] },
  { muscle: 'antebrazo', points: [[54, 145], [62, 143], [68, 150], [73, 168], [77, 188], [77, 197], [71, 198], [65, 184], [58, 164]] },
  { muscle: 'abdomen', points: [[2, 112], [9, 114], [17, 115], [18, 124], [10, 126], [2, 126]] },
  { muscle: 'abdomen', points: [[2, 128], [10, 128], [18, 127], [18, 140], [10, 142], [2, 142]] },
  { muscle: 'abdomen', points: [[2, 144], [10, 144], [18, 143], [18, 158], [10, 160], [2, 160]] },
  { muscle: 'abdomen', points: [[2, 162], [10, 162], [18, 161], [17, 178], [11, 194], [4, 204], [2, 204]] },
  { muscle: 'oblicuos', points: [[21, 117], [31, 113], [39, 108], [39, 126], [36, 146], [35, 166], [37, 178], [28, 182], [21, 172], [20, 144]] },
  { muscle: 'aductores', points: [[6, 214], [13, 206], [20, 214], [22, 232], [19, 254], [15, 268], [11, 252], [8, 232]] },
  { muscle: 'cuadriceps', points: [[17, 200], [28, 192], [36, 198], [37, 222], [33, 250], [28, 270], [23, 266], [24, 238], [23, 216]] },
  { muscle: 'cuadriceps', points: [[39, 194], [43, 206], [45, 226], [43, 250], [38, 272], [33, 282], [31, 270], [36, 250], [40, 222]] },
  { muscle: 'cuadriceps', points: [[21, 254], [25, 268], [26, 280], [22, 290], [15, 286], [14, 274], [17, 266]] },
  { muscle: 'tibial', points: [[25, 310], [32, 308], [34, 320], [31, 342], [26, 366], [23, 372], [22, 350], [23, 326]] },
  { muscle: 'pantorrilla', points: [[14, 308], [20, 314], [20, 334], [17, 354], [14, 342], [13, 322]] },
  { muscle: 'pantorrilla', points: [[36, 312], [38, 324], [36, 342], [32, 354], [34, 334]] },
];

export const BACK: Region[] = [
  { muscle: 'trapecio', points: [[1, 48], [9, 50], [13, 60], [26, 66], [38, 70], [30, 76], [18, 78], [1, 80]] },
  { muscle: 'espalda-media', points: [[1, 82], [16, 80], [25, 81], [23, 92], [16, 106], [8, 124], [1, 138]] },
  { muscle: 'hombro-posterior', points: [[33, 76], [42, 72], [51, 78], [51, 88], [43, 92], [34, 87]] },
  { muscle: 'hombro-lateral', points: [[53, 81], [57, 92], [58, 108], [53, 106], [49, 97], [53, 90]] },
  { muscle: 'manguito', points: [[27, 80], [33, 89], [43, 94], [43, 102], [34, 103], [25, 97]] },
  { muscle: 'dorsal', points: [[24, 99], [33, 105], [43, 104], [42, 120], [37, 140], [28, 156], [15, 164], [9, 152], [10, 128], [17, 110]] },
  { muscle: 'triceps', points: [[46, 100], [53, 109], [59, 112], [63, 128], [64, 140], [58, 139], [51, 133], [46, 118]] },
  { muscle: 'antebrazo', points: [[53, 144], [63, 143], [69, 152], [74, 170], [78, 190], [77, 198], [71, 198], [65, 184], [58, 164]] },
  { muscle: 'espalda-baja', points: [[1, 142], [7, 150], [10, 164], [18, 168], [17, 180], [9, 184], [1, 190]] },
  { muscle: 'oblicuos', points: [[37, 146], [36, 160], [37, 174], [30, 180], [20, 180], [21, 168], [30, 159]] },
  { muscle: 'gluteo', points: [[2, 192], [12, 185], [26, 184], [38, 188], [44, 204], [43, 220], [33, 229], [18, 231], [6, 226], [2, 214]] },
  { muscle: 'isquios', points: [[10, 232], [21, 234], [23, 250], [22, 272], [18, 292], [14, 290], [13, 270], [10, 250]] },
  { muscle: 'isquios', points: [[24, 234], [36, 231], [43, 225], [43, 246], [38, 270], [34, 292], [29, 290], [26, 270], [26, 250]] },
  { muscle: 'pantorrilla', points: [[14, 304], [20, 300], [24, 306], [24, 328], [21, 350], [16, 350], [13, 332]] },
  { muscle: 'pantorrilla', points: [[26, 306], [31, 300], [37, 310], [37, 328], [32, 350], [26, 352], [25, 330]] },
  { muscle: 'pantorrilla', points: [[17, 354], [24, 355], [30, 354], [27, 374], [23, 390], [18, 374]] },
];
