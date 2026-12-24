import type { MuscleId } from '@/data/musculos';

/*
 * Cuerpo atlético de frente y de espalda, dibujado para esta app sobre una guía de casi 8 cabezas:
 * hombros 0.30 de la altura, cadera 0.20 y hombros 1.7 veces la cintura (lo cuida body-shapes.test.ts).
 * Solo se dibuja la mitad derecha del lienzo (x de 0 al borde, con el eje del cuerpo en x = 0); la otra es su espejo.
 * Cada región es una lista de puntos que se une con una curva cerrada.
 */

export type Pt = [number, number];
export interface Region {
  muscle: MuscleId;
  points: Pt[];
  /** Hacia dónde corren las fibras: un ángulo en grados (90 = vertical) o el punto del que salen en abanico. */
  fibers: number | Pt;
}

/** Mitad del ancho y alto del dibujo. */
export const HALF = 83;
export const HEIGHT = 420;

const f = (v: number) => Math.round(v * 10) / 10;

/** Curva cerrada y suave por los puntos (Catmull-Rom a Bézier). `tension` menor = más recta. */
export function smooth(points: Pt[], tension = 0.85): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n];
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = tension / 6;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

/** Estrías de una región: líneas un poco curvas en la dirección de sus fibras. Se recortan con la forma del músculo. */
export function fiberPath({ points, fibers }: Region, gap = 3.4): string {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const reach = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 2;
  let d = '';
  if (Array.isArray(fibers)) {
    const [ox, oy] = fibers;
    const to = points.map(([x, y]) => Math.atan2(y - oy, x - ox));
    // Ángulos medidos desde el centro del músculo, para que el abanico no salte en ±180°.
    const mid = Math.atan2(cy - oy, cx - ox);
    const rel = to.map((a) => Math.atan2(Math.sin(a - mid), Math.cos(a - mid)));
    const [lo, hi] = [Math.min(...rel), Math.max(...rel)];
    const far = Math.max(...points.map(([x, y]) => Math.hypot(x - ox, y - oy))) + 2;
    const n = Math.max(3, Math.round(((hi - lo) * far * 0.7) / gap));
    for (let i = 1; i < n; i++) {
      const a = mid + lo + ((hi - lo) * i) / n;
      const bow = 0.05 * (i / n - 0.5);
      d += `M${f(ox)} ${f(oy)}Q${f(ox + Math.cos(a + bow) * far * 0.5)} ${f(oy + Math.sin(a + bow) * far * 0.5)} ${f(ox + Math.cos(a) * far)} ${f(oy + Math.sin(a) * far)}`;
    }
    return d;
  }
  const a = (fibers * Math.PI) / 180;
  const [ux, uy] = [Math.cos(a), Math.sin(a)];
  for (let s = -reach + gap / 2; s < reach; s += gap) {
    const [mx, my] = [cx - uy * s, cy + ux * s];
    const bulge = s * 0.22; // las de afuera se arquean más: se lee redondo
    d += `M${f(mx - ux * reach)} ${f(my - uy * reach)}Q${f(mx - uy * bulge)} ${f(my + ux * bulge)} ${f(mx + ux * reach)} ${f(my + uy * reach)}`;
  }
  return d;
}

/** Silueta (media figura) que queda detrás de los músculos: cabeza, manos, rodillas y pies. */
export const SILHOUETTE: Pt[] = [
  [0, 3], [9, 4.5], [16, 10], [19, 20], [18.5, 28], [20.5, 29], [20, 36], [17.5, 39], [16, 46], [12.8, 52], [12.5, 58], [13.5, 64], [19, 68], [30, 71.5], [43, 74], [53, 78], [60, 86], [62.4, 97], [62.8, 109], [65, 121],
  [67.3, 133], [68, 145], [72, 156], [76.3, 169], [77, 182], [75.8, 196], [75.5, 207], [78.5, 215], [80, 226], [79, 237], [76, 245], [72.5, 245], [69.5, 238], [68, 230], [65, 231], [63.5, 225], [65, 215], [66.5, 206],
  [63.5, 194], [59.5, 180], [56.5, 166], [54.5, 153], [51, 140], [48.5, 126], [47, 112],
  [46.3, 122], [43.5, 135], [38.8, 148], [35.8, 160], [36.3, 170], [39, 183], [41.5, 199], [44, 217], [44.5, 236], [42, 256], [38.5, 274], [35.5, 290], [35.5, 302], [37.5, 316], [39.5, 330], [38.5, 346], [34, 364], [29, 380],
  [28, 391], [32, 401], [34, 408], [30, 411], [18, 411], [14, 406], [16, 394], [17, 382], [15.5, 366], [12, 348], [10, 330], [11.5, 314], [13.5, 300], [12.5, 286], [9.5, 266], [6, 246], [3, 228], [1.5, 216], [0, 211],
];

/** Dedos, iguales en las dos vistas. */
const FINGERS: Pt[][] = [
  [[69, 222], [71.3, 221], [72, 238], [70.5, 240]],
  [[72.5, 221], [75, 221], [75.3, 241], [73.2, 243]],
  [[76.2, 219], [78.6, 220], [78, 236], [76.4, 238]],
];

/** Zonas sin músculo con rango: solo dan forma (cuello, rótula y clavícula de frente; codo y talón de espalda). */
export const FRONT_DETAIL: Pt[][] = [
  ...FINGERS,
  [[1, 58], [8, 54], [11.5, 50], [12, 58], [9, 68], [2, 75]],
  [[19, 295], [25, 290], [31, 294], [30.5, 303], [25, 308], [19, 303]],
];
export const BACK_DETAIL: Pt[][] = [
  ...FINGERS,
  [[15, 299], [23, 297], [32, 299], [31, 304], [23, 306], [16, 304]],
  [[19, 392], [25, 391], [28, 401], [23, 406], [17, 402]],
];

export const FRONT: Region[] = [
  { muscle: 'trapecio', fibers: [38, 74], points: [[12.5, 58], [15, 65], [26, 70.5], [40, 74], [28, 75.5], [14, 74], [11, 67]] },
  // El pecho va en dos porciones (clavicular y esternal), separadas en diagonal hacia la axila; comparten rango.
  { muscle: 'pecho', fibers: [52, 96], points: [[1.5, 79], [12, 77], [28, 77.5], [40, 80], [46, 87], [46, 94], [38, 93], [22, 89], [8, 84.5], [1.5, 83]] },
  { muscle: 'pecho', fibers: [54, 94], points: [[1.5, 85], [8, 86.5], [22, 91], [37, 95], [46, 96.5], [46, 104], [42, 112], [33, 118], [19, 118.5], [7, 115], [1.5, 109]] },
  { muscle: 'hombro-frontal', fibers: [52, 122], points: [[42, 78], [49, 79], [54, 87], [55.5, 99], [53, 112], [49, 104], [48, 92], [46, 84]] },
  { muscle: 'hombro-lateral', fibers: [56, 124], points: [[51, 78.5], [58, 84.5], [61.8, 95], [62, 107], [58.3, 118], [54.5, 113], [57, 101], [55.8, 89]] },
  { muscle: 'biceps', fibers: 82, points: [[49.5, 112], [53.5, 114.5], [59, 119], [62.5, 131], [62, 144], [57.5, 152], [53.5, 144], [50, 129]] },
  { muscle: 'triceps', fibers: 80, points: [[60, 116.5], [63.5, 118], [66.3, 131], [67, 143], [64.3, 148], [64.2, 132]] },
  { muscle: 'antebrazo', fibers: 72, points: [[62, 150], [66.5, 147], [71.5, 156.5], [75.3, 169], [76, 184], [73, 189], [68.5, 174]] },
  { muscle: 'antebrazo', fibers: 72, points: [[55.8, 156], [60.5, 152.5], [67, 172], [72, 189], [74, 204], [68, 204], [64, 192], [59.3, 176]] },
  // Recto abdominal: se estrecha hacia el pubis, con el escalón natural entre filas.
  { muscle: 'abdomen', fibers: 90, points: [[1.5, 119], [8, 121], [15, 122], [16.5, 130], [9, 133], [1.5, 131.5]] },
  { muscle: 'abdomen', fibers: 90, points: [[1.5, 134], [9, 135.5], [16.5, 132.5], [16.5, 145], [9, 148], [1.5, 146.5]] },
  { muscle: 'abdomen', fibers: 90, points: [[1.5, 149], [9, 150.5], [16.5, 147.5], [16, 162], [9, 165], [1.5, 164]] },
  { muscle: 'abdomen', fibers: 90, points: [[1.5, 166.5], [9, 167.5], [16, 164.5], [15.5, 178], [11, 194], [4, 207], [1.5, 207]] },
  // Serratos: los dedos bajo el pecho.
  { muscle: 'oblicuos', fibers: 150, points: [[32, 121], [42, 115], [43.5, 121], [37, 127], [31, 126.5]] },
  { muscle: 'oblicuos', fibers: 150, points: [[31, 129], [41.5, 123.5], [41, 131], [35, 137], [30, 136]] },
  { muscle: 'oblicuos', fibers: 112, points: [[18.5, 123], [28.5, 121.5], [28.5, 137.5], [37.5, 139], [36.5, 149], [33.8, 160], [34.3, 170], [36.3, 182], [27, 189], [17, 196], [17.5, 180], [18.5, 163], [19, 144]] },
  { muscle: 'dorsal', fibers: 106, points: [[45, 111], [45.6, 122], [42.6, 135], [38.2, 147], [39, 137], [43, 127], [44.3, 118]] },
  { muscle: 'aductores', fibers: 74, points: [[3.5, 216], [10, 206], [16.5, 211], [20.5, 231], [20, 251], [15.5, 265], [10.5, 252], [6, 234]] },
  { muscle: 'cuadriceps', fibers: 88, points: [[17.5, 202], [27.5, 193.5], [33, 206], [35, 228], [32, 254], [27, 271], [22.5, 257], [22, 237], [20, 217]] },
  { muscle: 'cuadriceps', fibers: 96, points: [[33, 190], [39, 193], [42.3, 208], [43.6, 224], [43, 242], [39.8, 262], [35.6, 281], [30.5, 286], [29.3, 272], [34, 254], [36.8, 230], [35, 208]] },
  { muscle: 'cuadriceps', fibers: 66, points: [[20.8, 256], [25.5, 271], [27.5, 284], [22.5, 292], [15, 289], [12.4, 275], [16.5, 266]] },
  { muscle: 'tibial', fibers: 97, points: [[26, 311], [32, 307], [35, 320], [33.5, 342], [29, 362], [24.5, 378], [24, 352], [24.5, 328]] },
  { muscle: 'pantorrilla', fibers: 86, points: [[13.5, 307], [20.5, 312], [23, 330], [21, 352], [16, 355], [11.3, 331]] },
  { muscle: 'pantorrilla', fibers: 96, points: [[35.5, 312], [38.5, 326], [38, 342], [33, 358], [35.5, 336]] },
];

export const BACK: Region[] = [
  { muscle: 'trapecio', fibers: [44, 76], points: [[1, 50], [9, 54], [13, 64], [26, 70.5], [42, 75], [34, 82], [19, 84], [1, 88]] },
  { muscle: 'espalda-media', fibers: [31, 86], points: [[1, 90], [17, 86], [28, 87], [26, 98], [18, 112], [9, 130], [1, 145]] },
  { muscle: 'hombro-posterior', fibers: [57, 108], points: [[33.5, 84], [43, 77], [52, 79.5], [56.5, 90], [54, 103], [48.5, 104], [41.5, 95]] },
  { muscle: 'hombro-lateral', fibers: [55, 122], points: [[54.5, 80.5], [60, 87], [62, 99], [61.5, 111], [58, 117], [55, 108], [58.5, 94]] },
  { muscle: 'manguito', fibers: [49, 104], points: [[30.5, 87], [38, 95], [46.5, 104.5], [45.5, 111], [37, 114], [26, 108.5], [26.5, 97]] },
  { muscle: 'dorsal', fibers: [49, 110], points: [[25, 111], [36, 117], [46, 113], [45.5, 126], [41.5, 141], [36, 153], [27, 165], [17, 173], [10, 163], [10, 145], [16, 126]] },
  { muscle: 'triceps', fibers: 80, points: [[47.8, 111], [52.5, 107.5], [57, 117], [60.5, 131], [59, 146], [53.8, 144], [49.5, 130]] },
  { muscle: 'triceps', fibers: 78, points: [[58.5, 120], [62.5, 115], [66, 127], [67.3, 141], [65, 149], [61, 147], [62.2, 132]] },
  { muscle: 'antebrazo', fibers: 72, points: [[55.8, 155], [62, 152.5], [68, 168], [72.3, 187], [74, 204], [68, 204], [63.7, 191], [59, 174]] },
  { muscle: 'antebrazo', fibers: 76, points: [[64.5, 152], [69, 151], [74, 163], [76.2, 179], [75, 197], [73, 183], [69, 167]] },
  { muscle: 'espalda-baja', fibers: 88, points: [[1, 149], [7, 156], [10, 170], [17, 177], [16.5, 188], [8, 193], [1, 198]] },
  { muscle: 'oblicuos', fibers: 66, points: [[37.8, 151], [35, 160], [35.4, 170], [37.8, 181.5], [29, 187.5], [18.5, 186], [19.5, 177], [28.5, 167]] },
  { muscle: 'gluteo', fibers: 60, points: [[17, 190], [28.5, 190.5], [38.8, 185], [41.5, 198], [42, 210], [33.5, 202.5], [23, 196.5]] },
  { muscle: 'gluteo', fibers: [44, 220], points: [[1.8, 203], [8, 194], [20, 198], [32, 204.5], [40, 212], [40.5, 221], [32, 229], [19, 234], [7, 231], [1.8, 220]] },
  { muscle: 'isquios', fibers: 86, points: [[6.5, 235], [18, 237.5], [23, 258], [23.5, 280], [19, 297], [14.3, 294], [12.5, 274], [9.5, 256]] },
  { muscle: 'isquios', fibers: 97, points: [[20.5, 237.5], [32, 233], [42.8, 223], [43.3, 242], [39.8, 262], [35.3, 284], [33.5, 296], [28.5, 293], [26.3, 274], [25.3, 256]] },
  { muscle: 'pantorrilla', fibers: 86, points: [[13, 309], [19, 304], [24, 311], [25, 332], [22, 353], [16, 352], [11.5, 332]] },
  { muscle: 'pantorrilla', fibers: 95, points: [[26.5, 311], [33, 304], [37, 316], [39, 331], [34.5, 350], [28, 354], [27.5, 332]] },
  { muscle: 'pantorrilla', fibers: 90, points: [[17, 357], [25, 359], [33, 355], [29.5, 374], [25, 389], [20, 376]] },
];
