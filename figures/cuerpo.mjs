// El cuerpo de los rangos: frente y espalda a partir de un atlas anatómico 3D real (Z-Anatomy / BodyParts3D).
// Uso: npm run figuras:cuerpo  → src/features/body/cuerpo.gen.ts y src/features/body/cuerpo-{frente,espalda}.webp
// El modelo no entra al repositorio ni a la app: se baja una vez a node_modules/.cache. La piel sale de figures/cuerpo/piel.mjs.
// Licencia de las figuras: CC BY-SA 4.0, ver figures/cuerpo/LICENCIA.md.
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import sharp from "sharp";
import { source } from "./cuerpo/fuentes.mjs";

const OUT = process.env.CUERPO_OUT ?? "src/features/body";

/** Cada malla del atlas y el músculo de la app al que pertenece. Lo que falta aquí queda neutro. */
const MUSCLE = [
  [/^pectoralis_major/, "pecho"],
  [/^deltoid_anterior/, "hombro-frontal"],
  [/^deltoid_lateral/, "hombro-lateral"],
  [/^deltoid_posterior/, "hombro-posterior"],
  // El atlas trae cruzados los nombres del trapecio superior y el inferior.
  [/^trapezius_lower/, "trapecio"],
  [/^(trapezius_(middle|upper)|rhomboid)/, "espalda-media"],
  [/^(infraspinatus|supraspinatus|teres_minor|subscapularis)/, "manguito"],
  [/^(latissimus|teres_major)/, "dorsal"],
  [/^(iliocostalis|longissimus|spinalis|multifidus|quadratus_lumborum|serratus_posterior)/, "espalda-baja"],
  [/^(biceps_brachii|brachialis|coracobrachialis)/, "biceps"],
  [/^(triceps|anconeus)/, "triceps"],
  [/^(brachioradialis|.*carpi|palmaris|.*digitorum_(superficialis|profundus)|extensor_digitorum_(left|right)|.*pronator|pronator|supinator|extensor_(digiti|indicis|pollicis)|abductor_pollicis|flexor_pollicis)/, "antebrazo"],
  [/^(rectus_abdominis)/, "abdomen"],
  [/^(external_oblique|internal_oblique|transversus|serratus_anterior)/, "oblicuos"],
  [/^(rectus_femoris|vastus|sartorius)/, "cuadriceps"],
  [/^(biceps_femoris|semi)/, "isquios"],
  [/^(gluteus|tensor)/, "gluteo"],
  [/^(adductor|gracilis|pectineus)/, "aductores"],
  [/^(gastrocnemius|soleus|plantaris)/, "pantorrilla"],
  [/^(tibialis_anterior|extensor_digitorum_longus|extensor_hallucis|fibularis)/, "tibial"],
];
const muscleOf = (name) => (/^(extensor_digitorum_longus)/.test(name) ? "tibial" : (MUSCLE.find(([re]) => re.test(name))?.[1] ?? null));

/** Masa atlética: milímetros que crece cada músculo hacia afuera. Cintura y articulaciones se quedan igual. */
const GROW = { pecho: 9, "hombro-frontal": 9, "hombro-lateral": 11, "hombro-posterior": 9, dorsal: 8, trapecio: 5, "espalda-media": 8, manguito: 4, biceps: 7, triceps: 8, antebrazo: 3.5, abdomen: 2, cuadriceps: 7, isquios: 6, gluteo: 4, aductores: 4, pantorrilla: 5, tibial: 2 };

// ---------- modelo ----------
async function load() {
  const b = await source("male.glb");
  const jsonLength = b.readUInt32LE(12);
  const j = JSON.parse(b.toString("utf8", 20, 20 + jsonLength));
  const bin = b.subarray(28 + jsonLength);
  const read = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView];
    const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
    const [T, size] = { 5126: [Float32Array, 4], 5125: [Uint32Array, 4], 5123: [Uint16Array, 2], 5121: [Uint8Array, 1] }[a.componentType];
    const start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), step = v.byteStride ?? n * size;
    const out = new T(a.count * n), get = { 5126: "readFloatLE", 5125: "readUInt32LE", 5123: "readUInt16LE", 5121: "readUInt8" }[a.componentType];
    for (let q = 0; q < a.count; q++) for (let c = 0; c < n; c++) out[q * n + c] = bin[get](start + q * step + c * size);
    return out;
  };
  return j.nodes.filter((n) => n.mesh != null).flatMap((n) => {
    if (n.matrix || n.rotation || n.scale || n.translation) throw new Error(`Nodo con transformación: ${n.name}`);
    const name = n.name.replace(/__mobile.*/, "");
    return j.meshes[n.mesh].primitives.map((p) => ({ name, deep: n.extras?.layer === "deep", muscle: muscleOf(name), pos: read(p.attributes.POSITION), nor: read(p.attributes.NORMAL), idx: read(p.indices) }));
  });
}

/** Eje más largo del músculo: por ahí corren sus fibras. */
function axis(pos) {
  const n = pos.length / 3, m = [0, 0, 0];
  for (let i = 0; i < pos.length; i++) m[i % 3] += pos[i] / n;
  const c = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < pos.length; i += 3) {
    const [x, y, z] = [pos[i] - m[0], pos[i + 1] - m[1], pos[i + 2] - m[2]];
    c[0] += x * x; c[1] += x * y; c[2] += x * z; c[3] += y * y; c[4] += y * z; c[5] += z * z;
  }
  let v = [0.3, 0.9, 0.2];
  for (let k = 0; k < 60; k++) {
    v = [c[0] * v[0] + c[1] * v[1] + c[2] * v[2], c[1] * v[0] + c[3] * v[1] + c[4] * v[2], c[2] * v[0] + c[4] * v[1] + c[5] * v[2]];
    const l = Math.hypot(...v); v = v.map((q) => q / l);
  }
  return v;
}

const bare = (m) => /^(skeleton|head_|connective)/.test(m.name);
/** Línea donde la piel de la cabeza se junta con los músculos del cuello: mandíbula de frente, nuca de espalda. */
const headLine = (p) => {
  const side = Math.min(1, Math.abs(p[0]) / 0.07) ** 2;
  return p[2] > -0.01 ? 1.474 + 0.012 * side : 1.54 - 0.04 * side;
};
/** Qué se ve en cada punto: la piel sustituye al atlas en cabeza, manos y pies. */
function visible(m, p) {
  if (m.name === "cabeza") return p[1] > headLine(p);
  if (m.name.startsWith("pie")) return p[1] < 0.088;
  if (m.skin) return true;
  if (Math.abs(p[0]) > 0.215 && p[1] < 0.845) return false;
  if (p[1] < (bare(m) ? 0.086 : 0.07)) return false;
  return !(p[1] > headLine(p) + 0.004);
}
const atlas = await load();
for (const m of atlas) {
  const mm = m.deep ? 0 : (GROW[m.muscle] ?? 0) / 1000;
  if (mm) for (let i = 0; i < m.pos.length; i++) m.pos[i] += m.nor[i] * mm;
  m.axis = axis(m.pos);
}
const piel = Object.entries(JSON.parse(gunzipSync(readFileSync("figures/cuerpo/piel.json.gz")))).map(([name, { pos, idx }]) => {
  const nor = new Float32Array(pos.length);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
    const u = [0, 1, 2].map((q) => pos[b + q] - pos[a + q]), v = [0, 1, 2].map((q) => pos[c + q] - pos[a + q]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const o of [a, b, c]) for (let q = 0; q < 3; q++) nor[o + q] += n[q];
  }
  if (name.startsWith("pie")) {
    // El tobillo de la piel se lleva al ancho de la pierna del atlas, para que no quede como el borde de un calcetín.
    const s = name === "pie-izq" ? 1 : -1, leg = [], skin = [];
    for (const m of atlas) for (let i = 0; i < m.pos.length; i += 3) if (m.pos[i] * s > 0.02 && m.pos[i + 1] > 0.085 && m.pos[i + 1] < 0.1) leg.push([m.pos[i], m.pos[i + 2]]);
    for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > 0.08 && pos[i + 1] < 0.095) skin.push([pos[i], pos[i + 2]]);
    const range = (l, q) => [Math.min(...l.map((p) => p[q])), Math.max(...l.map((p) => p[q]))];
    for (const [q, axis] of [[0, 0], [1, 2]]) {
      const [a0, a1] = range(leg, q), [b0, b1] = range(skin, q);
      for (let i = 0; i < pos.length; i += 3) {
        const k = Math.min(1, Math.max(0, (pos[i + 1] - 0.03) / 0.05)), e = k * k * (3 - 2 * k), v = pos[i + axis];
        pos[i + axis] = v + (a0 + ((v - b0) / (b1 - b0)) * (a1 - a0) - v) * e;
      }
    }
  }
  return { name, skin: true, muscle: null, pos, nor, idx };
});
const meshes = [...atlas, ...piel];

// ---------- dibujo ----------
const SS = 3; // sobremuestreo
const PX = 800; // pixeles por metro en la imagen final
const HALF_W = 0.37, TOP = 1.725, BOTTOM = -0.012;
const W = Math.round(HALF_W * 2 * PX), H = Math.round((TOP - BOTTOM) * PX);
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => {
  const [i, j] = [Math.floor(x), Math.floor(y)], [u, v] = [x - i, y - j].map((t) => t * t * (3 - 2 * t));
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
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
  return bare(m) ? (p[1] > 1.37 ? -0.012 : -0.002) : 0;
}
/** Zona lumbar: rombo donde los erectores se marcan bajo el tendón del dorsal. Devuelve su medio ancho a esa altura. */
const lumbar = (y) => (y > 0.885 && y < 1.165 ? 0.056 * Math.sin(Math.PI * ((y - 0.885) / 0.28) ** 0.8) : 0);

function render(back) {
  const w = W * SS, h = H * SS, k = PX * SS, dir = back ? -1 : 1;
  const depth = new Float32Array(w * h).fill(-9), rank = new Float32Array(w * h).fill(-9), id = new Int16Array(w * h).fill(-1), low = new Uint8Array(w * h), N = new Float32Array(w * h * 3), P = new Float32Array(w * h * 3);
  meshes.forEach((m, mi) => {
    const { pos, nor, idx } = m;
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
        const at = [0, 1, 2].map((q) => a * pos[v[0] * 3 + q] + b * pos[v[1] * 3 + q] + c * pos[v[2] * 3 + q]);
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
    const m = meshes[mi], dot = (l) => Math.max(0, n[0] * l[0] + n[1] * l[1] + n[2] * l[2]);
    let L = 0.13 + 0.62 * dot(key) + 0.16 * dot(fill) + 0.42 * dot(half) ** 26;
    const dip = Math.max(0, near[o] - flat[o]) * 90 + Math.max(0, far[o] - flat[o]) * 16;
    L *= 1 / (1 + dip);
    L *= 0.55 + 0.45 * Math.min(1, n[2] * 1.7); // el contorno se oscurece: da redondez
    if (m.muscle) {
      const p = [P[o * 3], P[o * 3 + 1], P[o * 3 + 2]], A = m.axis;
      const side = norm(Math.abs(A[2]) < 0.8 ? [A[1], -A[0], 0] : [1, 0, 0]), along = p[0] * A[0] + p[1] * A[1] + p[2] * A[2], across = p[0] * side[0] + p[1] * side[1];
      L *= 0.9 + 0.2 * noise(across * 620 + noise(along * 22, across * 40) * 2.2, along * 14 + mi);
    }
    // Surco entre un músculo y otro
    let edge = 0;
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4]]) { const q = (y + dy) * w + x + dx; if (id[q] !== mi || low[q] !== low[o]) edge++; }
    light[o] = Math.min(1, L * (1 - 0.075 * edge));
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
