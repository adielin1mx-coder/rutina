// El cuerpo de los rangos: frente y espalda a partir de un atlas anatómico 3D real (Z-Anatomy / BodyParts3D).
// Uso: npm run figuras:cuerpo  → src/features/body/cuerpo.gen.ts y src/features/body/cuerpo-{frente,espalda}.webp
// El modelo no entra al repositorio ni a la app: se baja una vez a node_modules/.cache. La piel sale de figures/cuerpo/piel.mjs.
// Licencia de las figuras: CC BY-SA 4.0, ver figures/cuerpo/LICENCIA.md.
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { bare, meshes, MUSCLE, norm, step, visible } from "./cuerpo/modelo.mjs";

const OUT = process.env.CUERPO_OUT ?? "src/features/body";

// ---------- dibujo ----------
const SS = 3; // sobremuestreo
const PX = 800; // pixeles por metro en la imagen final
const HALF_W = 0.4, TOP = 1.712, BOTTOM = -0.012;
const W = Math.round(HALF_W * 2 * PX), H = Math.round((TOP - BOTTOM) * PX);
function blur(src, w, h, r) {
  let a = src;
  for (let pass = 0; pass < 2; pass++) {
    const t = new Float32Array(w * h), o = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[y * w + x] = s / n; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
    a = o;
  }
  return a;
}

/**
 * Orden de las capas. El atlas cubre el abdomen con la lámina de los oblicuos: aquí el recto pasa al frente, como en una
 * lámina de anatomía. Los músculos profundos ceden unos milímetros para no asomar entre los de encima.
 */
function lift(m, back, p) {
  if (!back && /^rectus_abdominis/.test(m.name)) return 0.05 * Math.min(1, Math.max(0, (1.235 - p[1]) / 0.02));
  if (!back && /^pectoralis_major/.test(m.name)) return 0.05;
  if (m.deep || /^plantaris/.test(m.name)) return -0.007;
  return bare(m) ? (p[1] > 1.37 || (p[1] > 0.6 && p[1] < 0.8) ? -0.014 : -0.002) : 0;
}
/** Zona lumbar: rombo donde los erectores se marcan bajo el tendón del dorsal. Devuelve su medio ancho a esa altura. */
const lumbar = (y) => (y > 0.885 && y < 1.165 ? 0.056 * Math.sin(Math.PI * ((y - 0.885) / 0.28) ** 0.8) : 0);

/** Altura de los tendones que cruzan el recto abdominal. */
const ABS = [1.178, 1.118, 1.058];
const RING = [3, 5].flatMap((r) => Array.from({ length: 8 }, (_, i) => [Math.round(r * Math.cos((i * Math.PI) / 4)), Math.round(r * Math.sin((i * Math.PI) / 4))]));
function render(back) {
  const w = W * SS, h = H * SS, k = PX * SS, dir = back ? -1 : 1;
  const depth = new Float32Array(w * h).fill(-9), rank = new Float32Array(w * h).fill(-9), id = new Int16Array(w * h).fill(-1), low = new Uint8Array(w * h), N = new Float32Array(w * h * 3), P = new Float32Array(w * h * 3);
  meshes.forEach((m, mi) => {
    const { pos, nor, idx, src } = m;
    for (let t = 0; t < idx.length; t += 3) {
      const v = [idx[t], idx[t + 1], idx[t + 2]];
      const X = v.map((q) => (pos[q * 3] * dir + HALF_W) * k), Y = v.map((q) => (TOP - pos[q * 3 + 1]) * k), Z = v.map((q) => pos[q * 3 + 2] * dir);
      const area = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
      if (Math.abs(area) < 1e-9) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(...X) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(...X) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(...Y) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(...Y) - 0.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const a = ((X[1] - px) * (Y[2] - py) - (X[2] - px) * (Y[1] - py)) / area, b = ((X[2] - px) * (Y[0] - py) - (X[0] - px) * (Y[2] - py)) / area, c = 1 - a - b;
        if (a < 0 || b < 0 || c < 0) continue;
        const z = a * Z[0] + b * Z[1] + c * Z[2], o = y * w + x;
        const at = [0, 1, 2].map((q) => a * src[v[0] * 3 + q] + b * src[v[1] * 3 + q] + c * src[v[2] * 3 + q]); // en el atlas original
        if (!visible(m, at)) continue;
        const front = z + lift(m, back, at);
        if (front <= rank[o]) continue;
        rank[o] = front;
        depth[o] = z; id[o] = mi; low[o] = back && /^latissimus/.test(m.name) && Math.abs(at[0]) < lumbar(at[1]) ? 1 : 0;
        for (let q = 0; q < 3; q++) { N[o * 3 + q] = a * nor[v[0] * 3 + q] + b * nor[v[1] * 3 + q] + c * nor[v[2] * 3 + q]; P[o * 3 + q] = at[q]; }
      }
    }
  });
  // Sombra de contacto: qué tan hundido está cada punto respecto a su alrededor, cerca y lejos.
  const flat = Float32Array.from(depth, (d) => (d < -8 ? -0.05 : d));
  const near = blur(flat, w, h, 5 * SS), far = blur(flat, w, h, 16 * SS);
  const key = norm([-0.45, 0.62, 0.72]), fill = norm([0.8, 0.1, 0.5]), half = norm([key[0], key[1], key[2] + 1]);
  const light = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * w + x, mi = id[o];
    if (mi < 0) continue;
    let n = norm([N[o * 3] * dir, N[o * 3 + 1], N[o * 3 + 2] * dir]);
    if (n[2] < 0) n = n.map((q) => -q);
    // Dos columnas a los lados de la espalda: el volumen de los erectores.
    if (low[o]) { const x = P[o * 3] * dir, c = Math.sign(x) * 0.029; n = norm([n[0] + ((x - c) / 0.029) * 0.75, n[1], n[2]]); }
    // Los cuadros del abdomen: cada tramo del recto se abomba entre sus tres tendones.
    const abs = !back && /^rectus_abdominis/.test(meshes[mi].name), ay = P[o * 3 + 1];
    if (abs && ay > ABS[2] - 0.06) {
      const from = ABS.find((q) => q < ay) ?? ABS[2] - 0.06, to = ABS.findLast((q) => q >= ay) ?? 1.235, u = ((ay - from) / (to - from)) * 2 - 1;
      n = norm([n[0], n[1] + (ay > ABS[2] ? u : Math.max(0, u)) ** 3 * 0.75, n[2]]);
    }
    const m = meshes[mi], dot = (l) => Math.max(0, n[0] * l[0] + n[1] * l[1] + n[2] * l[2]);
    const head = m.name === "cabeza";
    let L = 0.16 + 0.66 * dot(key) + 0.16 * dot(fill);
    const dip = head ? 0 : Math.max(0, near[o] - flat[o]) * 60 + Math.max(0, far[o] - flat[o]) * 16;
    L *= 1 / (1 + dip);
    L *= 0.6 + 0.4 * Math.min(1, n[2] * 1.8);
    // Acabado de ilustración: sombra, tono base y luz por planos, con un paso corto entre ellos.
    L = 0.2 + 0.17 * step(0.24, 0.32, L) + 0.15 * step(0.4, 0.5, L) + 0.13 * step(0.62, 0.7, L) + 0.2 * step(0.55, 0.72, dot(half) ** 14);
    // Surco entre un músculo y otro
    let edge = 0;
    const kind = low[o] ? "lumbar" : (m.muscle ?? (m.skin ? m.name : "neutro"));
    for (const [dx, dy] of RING) {
      const q = (y + dy) * w + x + dx, other = id[q];
      if (other === mi && low[q] === low[o]) continue;
      if (other < 0 || other === undefined) edge += 1;
      else { const om = meshes[other], ok = low[q] ? "lumbar" : (om.muscle ?? (om.skin ? om.name : "neutro")); edge += ok !== kind ? 1 : m.muscle ? 0.42 : 0.12; }
    }
    if (abs) L *= 1 - 0.5 * Math.max(...ABS.map((q) => Math.exp(-(((ay - q) / 0.0022) ** 2))));
    light[o] = L * (1 - Math.min(0.9, (edge / RING.length) * 1.7));
  }
  return { w, h, id, low, light };
}

// ---------- contornos ----------
/** Contorno de una máscara siguiendo el borde de los pixeles; el interior queda a la derecha. */
function trace(mask, w, h) {
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
  const next = new Map(), add = (a, b) => { const l = next.get(a); if (l) l.push(b); else next.set(a, [b]); };
  const S = w + 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) {
    if (!at(x, y - 1)) add(y * S + x, y * S + x + 1);
    if (!at(x + 1, y)) add(y * S + x + 1, (y + 1) * S + x + 1);
    if (!at(x, y + 1)) add((y + 1) * S + x + 1, (y + 1) * S + x);
    if (!at(x - 1, y)) add((y + 1) * S + x, y * S + x);
  }
  const loops = [];
  for (const start of next.keys()) while (next.get(start)?.length) {
    const loop = []; let p = start;
    do { loop.push([p % S, Math.floor(p / S)]); p = next.get(p).pop(); } while (p !== start && next.get(p)?.length);
    loops.push(loop);
  }
  return loops;
}
const areaOf = (l) => l.reduce((s, [x, y], i) => { const [a, b] = l[(i + 1) % l.length]; return s + x * b - a * y; }, 0) / 2;
/** Suaviza la escalera de pixeles y quita puntos que sobran (Douglas-Peucker). */
function simplify(loop, tol) {
  const n = loop.length, r = 3;
  const soft = loop.map((_, i) => { let x = 0, y = 0; for (let q = -r; q <= r; q++) { const p = loop[(i + q + n) % n]; x += p[0]; y += p[1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; });
  const keep = new Set(), stack = [[0, Math.floor(n / 2)], [Math.floor(n / 2), n]];
  while (stack.length) {
    const [a, b] = stack.pop(); keep.add(a);
    const [A, B] = [soft[a], soft[b % n]], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    let best = tol, at = -1;
    for (let i = a + 1; i < b; i++) { const p = soft[i], d = Math.abs((B[0] - A[0]) * (A[1] - p[1]) - (A[0] - p[0]) * (B[1] - A[1])) / l; if (d > best) { best = d; at = i; } }
    if (at > 0) stack.push([a, at], [at, b]);
  }
  return [...keep].sort((a, b) => a - b).map((i) => soft[i]);
}
const UNIT = 420 / H; // el dibujo mide 420 de alto en la app
const pathOf = (mask, min) => trace(mask, W, H).filter((l) => Math.abs(areaOf(l)) >= min).map((l) => "M" + simplify(l, 0.45).map(([x, y]) => `${((x - W / 2) * UNIT).toFixed(1)} ${(y * UNIT).toFixed(1)}`).join("L") + "Z").join("");

const views = {};
for (const [name, back] of [["frente", false], ["espalda", true]]) {
  const { w, id, low, light } = render(back);
  const rgba = Buffer.alloc(W * H * 4), owner = new Array(W * H).fill(null), body = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let sum = 0, cover = 0; const votes = {};
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const o = (y * SS + j) * w + x * SS + i; if (id[o] < 0) continue; cover++; sum += light[o]; const m = low[o] ? "espalda-baja" : (meshes[id[o]].muscle ?? "-"); votes[m] = (votes[m] ?? 0) + 1; }
    const o = y * W + x;
    if (cover * 2 >= SS * SS) { body[o] = 1; owner[o] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0]; }
    if (!cover) continue;
    // Una sola imagen lleva sombra (negro) y luz (blanco) con transparencia: se pone encima de cualquier color.
    const l = sum / cover, mid = 0.52, dark = l < mid;
    const alpha = dark ? ((mid - l) / mid) ** 0.9 : ((l - mid) / (1 - mid)) * 0.8;
    rgba.fill(dark ? 0 : 255, o * 4, o * 4 + 3);
    rgba[o * 4 + 3] = Math.round(255 * Math.min(1, alpha) * (cover / (SS * SS)));
  }
  const file = `cuerpo-${name}.webp`;
  const img = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 50, alphaQuality: 62, effort: 6 }).toFile(`${OUT}/${file}`);
  const muscles = [...new Set(MUSCLE.map((m) => m[1]))].flatMap((m) => { const d = pathOf(owner.map((q) => q === m), 60); return d ? [{ muscle: m, d }] : []; });
  views[name] = { body: pathOf(body, 200), muscles };
  console.log(name, `${W}x${H}`, `${(img.size / 1024).toFixed(0)} KB`, muscles.map((m) => m.muscle).join(" "));
}
const ts = `// Generado por figures/cuerpo.mjs; no editar a mano. Figuras CC BY-SA 4.0: ver figures/cuerpo/LICENCIA.md.
import type { MuscleId } from '@/data/musculos';

/** Mitad del ancho y alto del dibujo; el eje del cuerpo está en x = 0. */
export const HALF = ${((W / 2) * UNIT).toFixed(1)};
export const HEIGHT = 420;
export interface BodyView { body: string; muscles: { muscle: MuscleId; d: string }[] }
export const FRONT: BodyView = ${JSON.stringify(views.frente)};
export const BACK: BodyView = ${JSON.stringify(views.espalda)};
`;
writeFileSync(`${OUT}/cuerpo.gen.ts`, ts);
console.log("contornos", (ts.length / 1024).toFixed(0), "KB");
