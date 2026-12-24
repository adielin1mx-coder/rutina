// Cabeza del coloso, dibujada a mano como ilustración: bandas de músculo con sombra plana y fibras de tinta.
// Rasgos: cara larga, mirada vacía y hundida, dientes apretados sin labios y tiras de músculo en las mejillas.
// Se dibuja la mitad derecha (x = 0 es el centro) y se refleja. Devuelve un SVG del tamaño del busto.
export const INK = "#1c0508";
export const TONES = { deep: "#43100f", shade: "#7e2620", mid: "#b14a38", light: "#d97d5c", glow: "#f7b487" };
const PALE = { base: "#cf8765", shade: "#96503f", light: "#efbd92" };

const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const at = (c, u) => { const a = (1 - u) ** 3, b = 3 * u * (1 - u) ** 2, d = 3 * u * u * (1 - u), e = u ** 3; return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]]; };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const n1 = (v) => v.toFixed(1);
/** Trazo de pincel: grueso al centro y afilado en las puntas. */
export function brush(c, w, fill, u0 = 0, u1 = 1) {
  const L = [], R = [];
  for (let i = 0; i <= 14; i++) {
    const u = u0 + ((u1 - u0) * i) / 14, p = at(c, u), q = at(c, Math.min(1, u + 0.01)), o = at(c, Math.max(0, u - 0.01)), d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, r = (w / 2) * Math.sin((Math.PI * (i + 0.15)) / 14.3) ** 0.7;
    const nx = (-(q[1] - o[1]) / d) * r, ny = ((q[0] - o[0]) / d) * r;
    L.push(`${n1(p[0] + nx)} ${n1(p[1] + ny)}`); R.unshift(`${n1(p[0] - nx)} ${n1(p[1] - ny)}`);
  }
  return `<path d="M${L.concat(R).join("L")}Z" fill="${fill}"/>`;
}
/** Músculo entre dos curvas: las fibras corren de una punta a la otra. `sh` = parte en sombra, del lado de B. */
function band(A, B, { n = 7, seed = 1, base = TONES.mid, shade = TONES.shade, light = TONES.light, sh = 0.42, line = 3.2 } = {}) {
  const r = rng(seed * 977 + 13), area = (a, b) => { const p = []; for (let i = 0; i <= 16; i++) p.push(at(a, i / 16)); for (let i = 16; i >= 0; i--) p.push(at(b, i / 16)); return `M${p.map((q) => q.map(n1).join(" ")).join("L")}Z`; };
  let s = `<path d="${area(A, B)}" fill="${base}"/><path d="${area(mix(A, B, 1 - sh), B)}" fill="${shade}"/>`;
  s += brush(mix(A, B, 0.2), 5, light, 0.12, 0.72);
  for (let i = 1; i < n; i++) { const v = (i + (r() - 0.5) * 0.4) / n, u = r() * 0.3; s += brush(mix(A, B, v), 1.7 + r() * 1.5, v > 1 - sh ? TONES.deep : TONES.shade, u, Math.min(1, u + 0.45 + r() * 0.4)); }
  return s + `<path d="${area(A, B)}" fill="none" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>`;
}

const HEAD = "M0 22C58 22 108 46 124 98C134 138 128 176 118 208C120 232 112 252 104 268C98 300 98 334 92 366C82 402 54 430 26 434L0 435Z";
function neck() {
  const T = TONES;
  let s = `<path d="M0 340H96C98 392 120 424 178 446L120 476L0 482Z" fill="${T.deep}"/>`;
  s += band([70, 380, 78, 420, 100, 446, 140, 466], [52, 396, 44, 430, 40, 452, 22, 480], { n: 8, seed: 37, sh: 0.6, base: T.shade, shade: T.deep, light: T.mid });
  s += band([92, 336, 98, 390, 124, 424, 186, 442], [70, 380, 78, 420, 96, 448, 128, 464], { n: 7, seed: 31, sh: 0.5 });
  s += band([0, 400, 2, 430, 2, 450, 0, 478], [34, 410, 30, 436, 24, 456, 14, 478], { n: 4, seed: 33, sh: 0.5, base: T.shade, shade: T.deep, light: T.mid });
  return s + band([84, 372, 72, 414, 46, 448, 14, 478], [56, 398, 48, 424, 30, 452, 4, 474], { n: 5, seed: 35, sh: 0.45 });
}
function half() {
  const T = TONES;
  let s = `<path d="${HEAD}" fill="${T.deep}"/>`;
  // Cráneo: tiras largas de la coronilla al ceño, unas de músculo y otras de tendón claro
  const top = [[0, 24], [22, 25], [48, 31], [74, 43], [97, 62], [113, 84]], brow = [[0, 178], [13, 182], [34, 174], [62, 168], [90, 170], [112, 180]];
  for (let i = 0; i < 5; i++) {
    const c = (k) => [...top[k], top[k][0] * 1.1, top[k][1] + 44, brow[k][0] * 1.16 + 2 * k, brow[k][1] - 50, ...brow[k]];
    s += band(c(i), c(i + 1), { n: 5, seed: 3 + i * 4, sh: [0.3, 0.34, 0.38, 0.45, 0.6][i], line: i === 1 || i === 4 ? 2.6 : 1.4, ...(i === 0 || i === 3 ? PALE : {}) });
  }
  s += band([113, 84, 126, 114, 130, 148, 112, 180], [118, 88, 134, 130, 128, 178, 117, 210], { n: 3, seed: 25, sh: 0.6, line: 2.4 });
  // Mejilla hundida: tiras verticales del pómulo a la mandíbula
  const up = [[56, 262], [70, 262], [83, 256], [95, 248], [106, 236]], dn = [[62, 392], [72, 390], [80, 384], [87, 374], [92, 360]];
  for (let i = 0; i < 4; i++) { const c = (k) => [...up[k], up[k][0] - 3, up[k][1] + 40, dn[k][0] - 5, dn[k][1] - 44, ...dn[k]]; s += band(c(i), c(i + 1), { n: 4, seed: 41 + i * 3, sh: 0.5, line: 2.4, ...(i === 1 ? PALE : i === 3 ? { base: T.shade, shade: T.deep, light: T.mid } : {}) }); }
  // Barbilla
  s += band([0, 384, 8, 398, 8, 416, 0, 432], [28, 384, 32, 400, 30, 420, 22, 432], { n: 5, seed: 53, sh: 0.4, line: 2.4 });
  s += band([28, 384, 32, 400, 30, 420, 22, 432], [66, 380, 64, 402, 52, 420, 34, 432], { n: 6, seed: 55, sh: 0.5, line: 2.4 });
  // Cuenca: hueco redondeado y profundo; mirada fija y pequeña
  s += `<path d="M14 196C24 182 66 176 96 186C106 200 100 228 82 238C58 246 28 240 18 222C13 212 12 204 14 196Z" fill="#160406"/>`;
  s += brush([18, 218, 32, 244, 70, 246, 92, 226], 5, T.shade) + brush([26, 230, 44, 246, 70, 244, 88, 232], 2.6, T.light, 0.1, 0.8);
  s += `<path d="M31 212C38 203 62 201 73 210C66 221 42 223 31 212Z" fill="#e9d3b0"/><path d="M31 212C38 203 62 201 73 210C62 207 42 208 31 212Z" fill="#8d6a55"/><circle cx="52" cy="211.500" r="6.200" fill="#5b2a18"/><circle cx="52" cy="211.500" r="2.800" fill="#160406"/><circle cx="50" cy="209.500" r="1.400" fill="#fff"/>`;
  // Arco de la ceja: pesado y recto, sin gesto
  s += band([8, 180, 30, 170, 74, 162, 113, 178], [12, 198, 34, 188, 76, 184, 108, 198], { n: 3, seed: 61, sh: 0.5, line: 3.4 });
  // Pómulo: tendón claro que sobresale
  s += band([22, 252, 56, 254, 92, 240, 116, 204], [24, 254, 56, 280, 94, 270, 107, 250], { n: 6, seed: 63, sh: 0.5, line: 2.8, ...PALE });
  // Nariz corta: puente, ala y fosa
  s += band([0, 186, 3, 214, 3, 244, 0, 284], [11, 192, 10, 222, 14, 248, 23, 272], { n: 4, seed: 65, sh: 0.5, line: 2.8 });
  s += `<path d="M4 281C10 274 18 272 23 274C22 283 12 287 4 281Z" fill="#160406"/>` + brush([24, 270, 36, 282, 48, 292, 58, 312], 4, INK);
  // Encía superior e inferior, y dientes largos y apretados, sin labios
  s += `<path d="M0 291C26 288 50 291 68 302C74 322 72 358 66 380C44 390 20 391 0 391Z" fill="#160406"/><path d="M0 294C26 291 48 294 64 304V318H0Z" fill="#94403a"/><path d="M0 387C22 387 44 386 62 377L64 362H0Z" fill="#7b2f2b"/>`;
  const cut = [0, 16.5, 31, 43, 53, 61, 67], drop = (x) => (x / 67) ** 2, F = ["#f4e6cb", "#eedcbc", "#dfc39f", "#c79f7d", "#a57759", "#7c4d3c"];
  for (let i = 0; i < 6; i++) {
    const a = cut[i] + 0.6, b = cut[i + 1] - 0.6, m = (a + b) / 2, t0 = (x) => 303 + drop(x) * 8, md = 343 - drop(m) * 2, lo = (x) => 379 - drop(x) * 7, sh = `rgb(120 58 40 / 0.42)`;
    s += `<path d="M${n1(a)} ${n1(t0(a) + 6)}Q${n1(m)} ${n1(t0(m) - 5)} ${n1(b)} ${n1(t0(b) + 6)}L${n1(b - 0.7)} ${n1(md - 1)}Q${n1(m)} ${n1(md + 1.5)} ${n1(a + 0.5)} ${n1(md - 1)}Z" fill="${F[i]}"/><path d="M${n1(b - (b - a) * 0.3)} ${n1(t0(b) + 1)}L${n1(b)} ${n1(t0(b) + 6)}L${n1(b - 0.7)} ${n1(md - 1)}H${n1(b - (b - a) * 0.26)}Z" fill="${sh}"/>`;
    s += `<path d="M${n1(a + 0.8)} ${n1(md + 2.6)}H${n1(b - 0.8)}L${n1(b)} ${n1(lo(b) - 6)}Q${n1(m)} ${n1(lo(m) + 4)} ${n1(a)} ${n1(lo(a) - 6)}Z" fill="${F[i]}"/><path d="M${n1(a + 0.8)} ${n1(md + 2.6)}H${n1(b - 0.8)}L${n1(b)} ${n1(lo(b) - 6)}L${n1(m)} ${n1(lo(m))}L${n1(m)} ${n1(md + 9)}L${n1(a)} ${n1(md + 9)}Z" fill="${sh}"/>`;
  }
  // Tiras que sujetan la comisura, por encima de las muelas
  s += band([54, 276, 60, 304, 62, 336, 56, 392], [65, 272, 71, 304, 72, 340, 66, 392], { n: 3, seed: 71, sh: 0.45, line: 2.6 });
  s += brush([115, 80, 134, 120, 126, 176, 114, 208], 4.5, T.glow) + brush([101, 280, 97, 310, 98, 340, 89, 368], 4, T.glow);
  return s + `<path d="${HEAD.slice(0, -1)}" fill="none" stroke="${INK}" stroke-width="5.500" stroke-linecap="round"/>`;
}
export function headSvg(W, H) {
  const both = (s) => `<g transform="translate(${W / 2} 0)">${s}</g><g transform="translate(${W / 2} 0) scale(-1 1)">${s}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${both(neck())}${both(half())}</svg>`;
}
