// Piel de cabeza, manos y pies, ajustada al atlas y reducida → figures/cuerpo/piel.json.gz
// Solo hace falta repetirlo si cambian las fuentes (baja 80 MB): node figures/cuerpo/piel.mjs
import { writeFileSync } from "node:fs";
import { gzipSync, inflateRawSync } from "node:zlib";
import { source } from "./fuentes.mjs";

/** Junta los vértices que caen en la misma celda y descarta triángulos aplastados. */
function weld(tris, cell) {
  const at = new Map(), sum = [], idx = [];
  const add = (p) => {
    const k = p.map((v) => Math.round(v / cell)).join();
    let i = at.get(k);
    if (i === undefined) { at.set(k, (i = sum.length)); sum.push([0, 0, 0, 0]); }
    p.forEach((v, q) => (sum[i][q] += v)); sum[i][3]++;
    return i;
  };
  for (const t of tris) { const [a, b, c] = t.map(add); if (a !== b && b !== c && a !== c) idx.push(a, b, c); }
  return { pos: sum.flatMap(([x, y, z, n]) => [x / n, y / n, z / n].map((v) => Math.round(v * 1e4) / 1e4)), idx };
}
const boxOf = (pts) => pts.reduce(([lo, hi], p) => [lo.map((v, i) => Math.min(v, p[i])), hi.map((v, i) => Math.max(v, p[i]))], [[9, 9, 9], [-9, -9, -9]]);

// Huesos y tejido del atlas: de ahí salen las medidas a las que se ajusta la piel.
const glb = await source("male.glb"), L = glb.readUInt32LE(12), j = JSON.parse(glb.toString("utf8", 20, 20 + L)), base = 28 + L;
const ref = j.nodes.filter((n) => /^(skeleton|head_|connective)/.test(n.name)).flatMap((n) => {
  const a = j.accessors[j.meshes[n.mesh].primitives[0].attributes.POSITION], v = j.bufferViews[a.bufferView], o = base + (v.byteOffset ?? 0) + (a.byteOffset ?? 0), s = v.byteStride ?? 12;
  return Array.from({ length: a.count }, (_, i) => [0, 4, 8].map((q) => glb.readFloatLE(o + i * s + q)));
});

const stl = await source("skin.stl"), n = stl.readUInt32LE(80), S = 1.03;
const skin = [];
for (let i = 0; i < n; i++) skin.push([0, 1, 2].map((v) => { const o = 84 + i * 50 + 12 + v * 12; return [-stl.readFloatLE(o) * S / 1000, stl.readFloatLE(o + 8) * S / 1000, -stl.readFloatLE(o + 4) * S / 1000]; }));

/** Lleva una parte de la piel a la caja del atlas, con unos milímetros de margen. */
function fit(tris, cut, where, pad) {
  const [a0, a1] = boxOf(tris.flat().filter(where)), [b0, b1] = boxOf(ref.filter(cut));
  const k = a0.map((v, i) => (b1[i] - b0[i] + 2 * pad) / (a1[i] - v));
  return tris.map((t) => t.map((p) => p.map((v, i) => b0[i] - pad + (v - a0[i]) * k[i])));
}
const parts = {};
const headTop = skin.reduce((m, t) => Math.max(m, t[0][1]), 0);
const head = skin.filter((t) => t.every((p) => p[1] > headTop - 0.27 && Math.abs(p[0]) < 0.1));
// La piel del atlas tiene cara interior; solo sirve la de afuera, que es la de mayor superficie.
const out3 = ([a, b, c]) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), m = [a[0], a[1] - (headTop - 0.11), a[2] - 0.01]; return (u[1] * w[2] - u[2] * w[1]) * m[0] + (u[2] * w[0] - u[0] * w[2]) * m[1] + (u[0] * w[1] - u[1] * w[0]) * m[2]; };
const facing = Math.sign(head.reduce((s, t) => s + out3(t), 0));
const outer = head.filter((t) => out3(t) * facing > 0);
parts.cabeza = weld(fit(outer, (p) => p[1] > 1.56, (p) => p[1] > headTop - 0.145, 0.003), 0.0021);
for (const [name, side] of [["pie-izq", 1], ["pie-der", -1]]) {
  const foot = skin.filter((t) => t.every((p) => p[1] < 0.12 && p[0] * side > 0));
  parts[name] = weld(fit(foot, (p) => p[1] < 0.06 && p[0] * side > 0, (p) => p[1] < 0.045, 0.002), 0.0022);
}
const npz = await source("hand.npz");
for (let o = 0; o + 4 < npz.length && npz.readUInt32LE(o) === 0x04034b50; ) {
  let size = npz.readUInt32LE(o + 18); const method = npz.readUInt16LE(o + 8), nl = npz.readUInt16LE(o + 26), xl = npz.readUInt16LE(o + 28), name = npz.toString("utf8", o + 30, o + 30 + nl);
  if (size === 0xffffffff) size = Number(npz.readBigUInt64LE(o + 30 + nl + 4 + 8));
  const raw = npz.subarray(o + 30 + nl + xl, o + 30 + nl + xl + size), b = method ? inflateRawSync(raw) : raw;
  if (name.startsWith("male")) {
    const h = 10 + b.readUInt16LE(8), tris = [];
    for (let q = h; q + 36 <= b.length; q += 36) tris.push([0, 1, 2].map((v) => [0, 1, 2].map((c) => b.readFloatLE(q + v * 12 + c * 4))));
    parts[name.includes("left") ? "mano-izq" : "mano-der"] = weld(tris, 0.0017);
  }
  o += 30 + nl + xl + size;
}
const out = gzipSync(JSON.stringify(parts), { level: 9 });
writeFileSync("figures/cuerpo/piel.json.gz", out);
for (const [k, p] of Object.entries(parts)) { const pts = []; for (let i = 0; i < p.pos.length; i += 3) pts.push(p.pos.slice(i, i + 3)); console.log(k, p.idx.length / 3, "triángulos", JSON.stringify(boxOf(pts).map((v) => v.map((q) => +q.toFixed(3))))); }
console.log((out.length / 1024).toFixed(0), "KB");
