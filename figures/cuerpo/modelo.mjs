// El modelo del cuerpo: atlas anatómico 3D con complexión de alguien que entrena. Lo usan cuerpo.mjs y titan.mjs.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { source } from "./fuentes.mjs";

/** Cada malla del atlas y el músculo de la app al que pertenece. Lo que falta aquí queda neutro. */
export const MUSCLE = [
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
const GROW = { pecho: 11, "hombro-frontal": 9, "hombro-lateral": 12, "hombro-posterior": 10, dorsal: 9, trapecio: 10, "espalda-media": 9, manguito: 5, biceps: 8, triceps: 9, antebrazo: 3.5, abdomen: 3, cuadriceps: 7, isquios: 6, gluteo: 6, aductores: 4, pantorrilla: 6, tibial: 2 };

export const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };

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

export const bare = (m) => /^(skeleton|head_|connective)/.test(m.name);
/** Línea donde la piel de la cabeza se junta con los músculos del cuello: mandíbula de frente, nuca de espalda. */
const headLine = (p) => {
  const side = Math.min(1, Math.abs(p[0]) / 0.07) ** 2;
  return p[2] > -0.01 ? 1.474 + 0.012 * side : 1.54 - 0.04 * side;
};
/** Qué se ve en cada punto: la piel sustituye al atlas en cabeza, manos y pies. */
export function visible(m, p) {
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
export const meshes = [...atlas, ...piel];

// ---------- complexión ----------
/*
 * El atlas es de una persona promedio. Aquí todo el cuerpo se lleva a la complexión de alguien que entrena: hombros y
 * espalda anchos, brazos y piernas gruesos, cintura estrecha y cabeza algo menor. Se mueve la región completa, no
 * músculo por músculo, para que las piezas sigan encajando. Cada tabla es [altura en metros, valor].
 */
export const table = (rows) => (y) => {
  if (y >= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++) if (y >= rows[i][0]) { const [[b, B], [a, A]] = [rows[i - 1], rows[i]], k = (y - a) / (b - a); return A + (B - A) * k * k * (3 - 2 * k); }
  return rows.at(-1)[1];
};
const TORSO = table([[1.5, 1.08], [1.45, 1.1], [1.38, 1.16], [1.3, 1.19], [1.22, 1.18], [1.14, 1.06], [1.07, 0.96], [1.0, 0.97], [0.93, 1.03]]);
const LEG = table([[1.0, 1], [0.92, 1.06], [0.83, 1.15], [0.7, 1.21], [0.6, 1.17], [0.5, 1.05], [0.45, 1.04], [0.38, 1.17], [0.32, 1.21], [0.24, 1.1], [0.15, 1.01], [0.1, 1]]);
const LEG_IN = table([[0.8, 0.007], [0.6, 0.01], [0.5, 0.018], [0.35, 0.031], [0.2, 0.046], [0.1, 0.056]]);
const ARM = table([[1.45, 1.05], [1.38, 1.16], [1.3, 1.3], [1.2, 1.38], [1.11, 1.18], [1.04, 1.32], [0.98, 1.3], [0.92, 1.14], [0.86, 1.02], [0.8, 1]]);
const ARM_X = table([[1.4, 0.17], [1.3, 0.188], [1.2, 0.203], [1.1, 0.228], [1.0, 0.234], [0.9, 0.258], [0.8, 0.272]]);
const ARM_Z = table([[1.3, -0.04], [1.2, -0.039], [1.1, -0.034], [1.0, -0.014], [0.9, 0.008], [0.8, 0.02]]);
const ARM_OUT = table([[1.4, 0.032], [1.2, 0.038], [1.0, 0.036], [0.8, 0.03]]);
const HEAD = 0.93, NECK = 1.46;
export const step = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
for (const m of meshes) {
  m.src = Float32Array.from(m.pos);
  const arm = ["biceps", "triceps", "antebrazo"].includes(m.muscle) || m.name.startsWith("mano"), delt = m.muscle?.startsWith("hombro"), loose = bare(m);
  for (let i = 0; i < m.pos.length; i += 3) {
    const s = Math.sign(m.pos[i]) || 1, x = Math.abs(m.pos[i]), y = m.pos[i + 1], z = m.pos[i + 2];
    const trunk = x * TORSO(y), inner = LEG_IN(y), leg = x > inner ? inner + (x - inner) * LEG(y) : x;
    let nx = leg + (trunk - leg) * step(0.88, 1.0, y), nz = z;
    const w = arm ? 1 : delt ? step(0.1, 0.17, x) : loose && y < 1.4 ? step(ARM_X(y) - 0.05, ARM_X(y) - 0.03, x) : 0;
    if (w) {
      const thick = loose ? 0.8 : ARM(y); // el hueso no engorda: asomaría en el codo
      nx += (ARM_X(y) + ARM_OUT(y) + (x - ARM_X(y)) * thick - nx) * w;
      nz += (ARM_Z(y) + (z - ARM_Z(y)) * thick - nz) * w;
    }
    if (m.name === "cabeza") nx = x * HEAD;
    m.pos[i] = nx * s; m.pos[i + 2] = nz;
    if (y > NECK) m.pos[i + 1] = NECK + (y - NECK) * HEAD;
  }
}
/** La cabeza va lisa, como un maniquí: sin rasgos no distrae de los músculos. */
for (const m of piel) if (m.name === "cabeza") for (let i = 0; i < m.pos.length; i += 3) {
  const e = norm([m.src[i] / 0.0072, (m.src[i + 1] - 1.6) / 0.0135, (m.src[i + 2] - 0.0) / 0.0118]), n = norm([m.nor[i], m.nor[i + 1], m.nor[i + 2]]);
  for (let q = 0; q < 3; q++) m.nor[i + q] = e[q] * 0.94 + n[q] * 0.06;
}
