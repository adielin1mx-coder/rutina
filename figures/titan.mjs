// El coloso del estilo Titanes: busto y mano. Uso: npm run figuras:titan → src/components/estilos/titan-{busto,mano}.webp
// El busto sale del mismo atlas que el cuerpo de los rangos (CC BY-SA 4.0, ver figures/cuerpo/LICENCIA.md), sin labios para
// que se vean los dientes. La mano es geometría propia. Diseño original: no es un personaje de la serie.
import sharp from "sharp";
import { meshes, norm, step } from "./cuerpo/modelo.mjs";

const OUT = process.env.TITAN_OUT ?? "src/components/estilos";
const SS = 3;
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const dotv = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
const fbm = (x, y) => 0.55 * noise(x, y) + 0.28 * noise(x * 2.1 + 7, y * 2.1) + 0.17 * noise(x * 4.3, y * 4.3 + 3);

// ---------- busto ----------
/** Separa una malla en piezas sueltas (cada músculo de la cara) para dar a cada una su dirección de fibras. */
function pieces(m) {
  const n = m.src.length / 3, up = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  const seen = new Map();
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((q) => Math.round(m.src[i * 3 + q] * 20000)).join(); if (seen.has(k)) up[find(i)] = find(seen.get(k)); else seen.set(k, i); }
  for (let t = 0; t < m.idx.length; t += 3) { up[find(m.idx[t])] = find(m.idx[t + 1]); up[find(m.idx[t + 2])] = find(m.idx[t + 1]); }
  const list = new Map();
  for (let t = 0; t < m.idx.length; t += 3) { const r = find(m.idx[t]); (list.get(r) ?? list.set(r, []).get(r)).push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); }
  return [...list.values()].map((idx) => {
    const c = [0, 0, 0], lo = [9, 9, 9], hi = [-9, -9, -9];
    for (const i of idx) for (let q = 0; q < 3; q++) { const v = m.src[i * 3 + q]; c[q] += v / idx.length; lo[q] = Math.min(lo[q], v); hi[q] = Math.max(hi[q], v); }
    const C = [0, 0, 0, 0, 0, 0];
    for (const i of idx) { const [x, y, z] = [0, 1, 2].map((q) => m.src[i * 3 + q] - c[q]); C[0] += x * x; C[1] += x * y; C[2] += x * z; C[3] += y * y; C[4] += y * z; C[5] += z * z; }
    let v = [0.3, 0.9, 0.2];
    for (let k = 0; k < 50; k++) v = norm([C[0] * v[0] + C[1] * v[1] + C[2] * v[2], C[1] * v[0] + C[3] * v[1] + C[4] * v[2], C[2] * v[0] + C[4] * v[1] + C[5] * v[2]]);
    return { ...m, idx, c, lo, hi, axis: v };
  });
}
const parts = meshes.filter((m) => !m.skin).flatMap(pieces).filter((p) => p.hi[1] > 1.1);
if (process.env.PIEZAS) for (const p of parts) if (/^head/.test(p.name) && p.c[1] > 1.47) console.log(p.idx.length / 3, "c", p.c.map((v) => v.toFixed(3)).join(" "), "lo", p.lo.map((v) => v.toFixed(3)).join(" "), "hi", p.hi.map((v) => v.toFixed(3)).join(" "));
/** Labios y piel de la barbilla: fuera, para dejar los dientes al aire. */
const lips = (p) => /^head/.test(p.name) && Math.abs(p.c[0]) < 0.022 && p.c[1] > 1.515 && p.c[1] < 1.552 && p.c[2] > 0.06;
const bust = parts.filter((p) => !lips(p));

async function bustImage() {
  const PX = 1180, HALF = 0.38, TOP = 1.8, LOW = 1.2;
  const W = Math.round(HALF * 2 * PX), H = Math.round((TOP - LOW) * PX), w = W * SS, h = H * SS, k = PX * SS;
  const depth = new Float32Array(w * h).fill(-9), id = new Int16Array(w * h).fill(-1), N = new Float32Array(w * h * 3), P = new Float32Array(w * h * 3);
  bust.forEach((m, mi) => {
    const { pos, src, nor, idx } = m;
    for (let t = 0; t < idx.length; t += 3) {
      const v = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
      // Se inclina hacia adelante, como quien mira por encima de la muralla.
      const lean = (o) => { const y = pos[o + 1], z = pos[o + 2], a = 0.1 * step(1.3, 1.5, y); return [y - Math.max(0, z) * a * 1.4, z + (y - 1.4) * a]; };
      // Cabeza más grande: es lo que asoma, y así pesa en la escena.
      const big = (o) => 1 + 0.42 * step(1.4, 1.52, src[o + 1]);
      const X = v.map((o) => (pos[o] * big(o) + HALF) * k), YZ = v.map(lean).map(([y, z], i) => { const g = big(v[i]); return [1.44 + (y - 1.44) * (y > 1.44 ? g * 0.92 : 1), z * g]; }), Y = YZ.map((q) => (TOP - q[0]) * k), Z = YZ.map((q) => q[1]);
      const area = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
      if (Math.abs(area) < 1e-9) continue;
      const y0 = Math.max(0, Math.ceil(Math.min(...Y) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(...Y) - 0.5)), x0 = Math.max(0, Math.ceil(Math.min(...X) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(...X) - 0.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5, a = ((X[1] - px) * (Y[2] - py) - (X[2] - px) * (Y[1] - py)) / area, b = ((X[2] - px) * (Y[0] - py) - (X[0] - px) * (Y[2] - py)) / area, c = 1 - a - b;
        if (a < 0 || b < 0 || c < 0) continue;
        const z = a * Z[0] + b * Z[1] + c * Z[2] - (m.name === "connective_tissue" ? 0.004 : 0), o = y * w + x;
        if (z <= depth[o]) continue;
        depth[o] = z; id[o] = mi;
        for (let q = 0; q < 3; q++) { N[o * 3 + q] = a * nor[v[0] + q] + b * nor[v[1] + q] + c * nor[v[2] + q]; P[o * 3 + q] = a * src[v[0] + q] + b * src[v[1] + q] + c * src[v[2] + q]; }
      }
    }
  });
  const blurred = blur(Float32Array.from(depth, (d) => (d < -8 ? -0.15 : d)), w, h, 6 * SS), wide = blur(Float32Array.from(depth, (d) => (d < -8 ? -0.15 : d)), w, h, 22 * SS);
  const under = norm([-0.25, -0.62, 0.74]), key = norm([-0.5, 0.55, 0.67]), rimL = norm([-1, 0.35, -0.15]), rimR = norm([1, 0.35, -0.15]);
  const rgba = Buffer.alloc(W * H * 4);
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    let cover = 0; const sum = [0, 0, 0];
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const x = X * SS + i, y = Y * SS + j, o = y * w + x, mi = id[o];
      if (mi < 0) continue;
      cover++;
      const m = bust[mi], p = [P[o * 3], P[o * 3 + 1], P[o * 3 + 2]];
      let n = norm([N[o * 3], N[o * 3 + 1], N[o * 3 + 2]]); if (n[2] < 0) n = n.map((q) => -q);
      const bone = m.name === "skeleton", tendon = m.name === "connective_tissue";
      const teeth = bone && p[1] > 1.524 && p[1] < 1.558 && Math.abs(p[0]) < 0.034 && p[2] > 0.05;
      // Fibras a lo largo de cada músculo: cambian el color y también el relieve.
      const A = m.axis, side = norm(Math.abs(A[2]) < 0.85 ? [A[1], -A[0], 0.0001] : [1, 0, 0]), al = dotv(p, A), ac = dotv(p, side);
      const f = fbm(ac * 900 + fbm(al * 30, ac * 60) * 3, al * 16 + mi * 3.7), f2 = fbm(ac * 900 + 0.9 + fbm(al * 30, ac * 60) * 3, al * 16 + mi * 3.7);
      if (!bone) n = norm(n.map((q, c) => q + side[c] * (f - f2) * 1.5));
      let base = teeth ? [232, 214, 178] : bone ? [150, 66, 48] : tendon ? [196, 120, 92] : mix([112, 20, 16], [206, 66, 44], f);
      if (!bone && f > 0.62) base = mix(base, [236, 150, 116], (f - 0.62) * 1.5); // hebras claras de tendón
      const dip = Math.max(0, blurred[o] - depth[o]) * 75 + Math.max(0, wide[o] - depth[o]) * 13, ao = 1 / (1 + dip);
      const L = 0.1 + 0.66 * Math.max(0, dotv(n, under)) + 0.5 * Math.max(0, dotv(n, key));
      const wet = Math.max(0, dotv(n, norm([key[0], key[1], key[2] + 1]))) ** 34 * 0.55 + Math.max(0, dotv(n, norm([under[0], under[1], under[2] + 1]))) ** 26 * 0.4;
      const rim = (1 - n[2]) ** 2.2 * (Math.max(0, dotv(n, rimL)) + Math.max(0, dotv(n, rimR)));
      let c = base.map((v, q) => v * L * ao * [1.12, 0.96, 0.86][q] + (wet * ao * 255 * (teeth ? 0.7 : 0.8)) * [1, 0.86, 0.74][q] + rim * [255, 150, 84][q] * 1.25);
      let edge = 0;
      for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (id[o + dy * w + dx] !== mi) edge++;
      c = c.map((v) => v * (1 - edge * 0.13));
      // Cuencas: negras y con una brasa al fondo.
      const ex = Math.abs(p[0]) - 0.0325, ey = p[1] - 1.594, sock = Math.hypot(ex / 0.0195, (ey + 0.001 - Math.abs(ex - 0.012) * 0.12) / 0.0125);
      if (p[2] > 0.03 && sock < 1.15) c = c.map((v) => v * (0.04 + 0.96 * step(0.75, 1.15, sock)));
      const iris = Math.hypot(ex + 0.001, ey) / 0.0042;
      if (p[2] > 0.03 && iris < 5) { const g = Math.exp(-(iris ** 2) * 0.9); c = c.map((v, q) => v + g * [255, 214, 140][q] * 1.6 + Math.exp(-(iris ** 2) * 0.16) * [190, 60, 14][q]); }
      // El pecho se pierde en la sombra de la muralla.
      const fade = 0.3 + 0.7 * step(1.2, 1.42, p[1]);
      for (let q = 0; q < 3; q++) sum[q] += Math.min(255, c[q] * fade);
    }
    if (!cover) continue;
    const o = (Y * W + X) * 4, low = step(0, 0.12, (H - Y) / H);
    for (let q = 0; q < 3; q++) rgba[o + q] = Math.round(sum[q] / cover);
    rgba[o + 3] = Math.round((255 * cover * low) / (SS * SS));
  }
  return save(rgba, W, H, "titan-busto", 74);
}
function blur(src, w, h, r) {
  let a = src;
  for (let pass = 0; pass < 2; pass++) {
    const t = new Float32Array(w * h), o = new Float32Array(w * h), n = 2 * r + 1, cx = (x) => Math.min(w - 1, Math.max(0, x)), cy = (y) => Math.min(h - 1, Math.max(0, y));
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + cx(x)]; for (let x = 0; x < w; x++) { t[y * w + x] = s / n; s += a[y * w + cx(x + r + 1)] - a[y * w + cx(x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[cy(y) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[cy(y + r + 1) * w + x] - t[cy(y - r) * w + x]; } }
    a = o;
  }
  return a;
}

// ---------- mano ----------
/** Cuatro dedos que rebasan el borde de la muralla: cápsulas unidas con suavidad y trazadas con rayos. */
async function handImage() {
  const W = 560, H = 430, S2 = 2, w = W * S2, h = H * S2;
  const fingers = [[-0.82, 0.225, -0.6, -0.1], [-0.29, 0.25, -0.84, -0.03], [0.27, 0.25, -0.8, 0.03], [0.8, 0.205, -0.48, 0.1]].map(([x, r, tip, tilt]) => ({
    r, pts: [[x * 0.72, 0.34, -1.2], [x * 0.96, 0.56, -0.25], [x + tilt * 0.4, 0.3, 0.22], [x + tilt, (tip + 0.3) / 2 - 0.05, 0.32], [x + tilt * 1.2, tip, 0.2]],
  }));
  const seg = (p, a, b) => { const pa = p.map((v, i) => v - a[i]), ba = b.map((v, i) => v - a[i]), k = Math.min(1, Math.max(0, dotv(pa, ba) / dotv(ba, ba))); return [Math.hypot(...pa.map((v, i) => v - ba[i] * k)), k]; };
  const smin = (a, b, k) => { const q = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (q * q * k) / 4; };
  const sdf = (p) => {
    let d = 9, who = 0, along = 0;
    fingers.forEach((f, i) => {
      let e = 9, s = 0;
      for (let j = 0; j < 4; j++) { const [q, k] = seg(p, f.pts[j], f.pts[j + 1]), joint = 0.016 * (Math.exp(-(((k - 0) / 0.2) ** 2)) + Math.exp(-(((k - 1) / 0.2) ** 2))) * (j < 3 ? 1 : 0.4), r = f.r * (1 - 0.05 * j) - (j === 3 ? 0.06 * k : 0) + joint; if (q - r < e) s = j + k; e = smin(e, q - r, 0.16); }
      if (e < d) { who = i; along = s; } d = i ? smin(d, e, 0.03) : e;
    });
    return [d, who, along];
  };
  const rgba = Buffer.alloc(W * H * 4), acc = new Float32Array(W * H * 4), under = norm([-0.2, -0.5, 0.8]), key = norm([-0.5, 0.75, 0.45]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = ((x + 0.5) / w - 0.5) * 2.6, py = 0.86 - ((y + 0.5) / h) * 2.0;
    let z = 1, hit = null;
    for (let i = 0; i < 70 && z > -1.4; i++) { const r = sdf([px, py, z]); if (r[0] < 0.002) { hit = r; break; } z -= Math.max(0.002, r[0] * 0.85); }
    if (!hit) continue;
    const p = [px, py, z], e = 0.004, g = (i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return sdf(a)[0] - sdf(b)[0]; };
    let n = norm([g(0), g(1), g(2)]);
    const [, who, al] = hit, f = fingers[who], J = Math.min(3, Math.floor(al)), ac = px - (f.pts[J][0] + (f.pts[J + 1][0] - f.pts[J][0]) * (al - J));
    const F = (d) => fbm((ac + d) * 34 + fbm(py * 2.6, ac * 5 + who) * 2.4, py * 1.8 + who * 5.3), v = F(0);
    n = norm([n[0] + (v - F(0.012)) * 1.7, n[1], n[2]]);
    const near = Math.min(...f.pts.slice(1, 4).map((q) => Math.hypot(...q.map((v, i) => v - p[i])))) - f.r, knuckle = Math.exp(-((Math.max(0, near) / 0.13) ** 2)), nail = step(3.5, 3.6, al) * step(0.62, 0.72, n[2]) * step(f.r * 0.62, f.r * 0.5, Math.abs(ac));
    let base = mix([112, 20, 16], [206, 66, 44], v); if (v > 0.6) base = mix(base, [236, 150, 116], (v - 0.6) * 1.6);
    base = mix(base, [222, 150, 112], knuckle * 0.5); base = mix(base, [214, 190, 156], nail * 0.85);
    const ao = Math.min(1, 0.25 + sdf([p[0] + n[0] * 0.1, p[1] + n[1] * 0.1, p[2] + n[2] * 0.1])[0] * 7.5);
    const L = 0.1 + 0.62 * Math.max(0, dotv(n, under)) + 0.62 * Math.max(0, dotv(n, key)), wet = Math.max(0, dotv(n, norm([key[0], key[1], key[2] + 1]))) ** 30 * 0.6, rim = (1 - Math.max(0, n[2])) ** 3 * 0.55;
    const o = (Math.floor(y / S2) * W + Math.floor(x / S2)) * 4;
    base.forEach((b, q) => { acc[o + q] += Math.min(255, b * L * ao * [1.12, 0.96, 0.86][q] + wet * ao * 255 * [1, 0.86, 0.74][q] + rim * [255, 150, 84][q]); }); acc[o + 3]++;
  }
  for (let o = 0; o < acc.length; o += 4) if (acc[o + 3]) { for (let q = 0; q < 3; q++) rgba[o + q] = acc[o + q] / acc[o + 3]; rgba[o + 3] = (255 * acc[o + 3]) / (S2 * S2); }
  return save(rgba, W, H, "titan-mano", 72);
}
async function save(rgba, W, H, name, quality) {
  const r = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality, alphaQuality: 80, effort: 6 }).toFile(`${OUT}/${name}.webp`);
  console.log(name, `${W}x${H}`, `${(r.size / 1024).toFixed(0)} KB`);
}
await bustImage();
await handImage();
