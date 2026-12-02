// Fig. 1 — Agarres. Un dial vertical que gira como el antebrazo, con una manija montada al frente.
// El punto iluminado es donde apoya la palma: arriba (prono), a 45° (semineutro), de lado (neutro) o abajo (supino).
// Uso: node figures/agarres.mjs  → public/figuras/agarres.html
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { kitScript, latheScript, write } from "./shared.mjs";

const WIDTH = 600;
const HEIGHT = 420;

// ---------- Modelo (verdad) ----------
const GRIPS = [
  { name: "Prono", deg: 0, text: "palmas abajo. Trabaja más dorsal superior, deltoide posterior y braquiorradial" },
  { name: "Semineutro", deg: 45, text: "palmas a 45°. Es el de la barra EZ y los press con mancuerna" },
  { name: "Neutro", deg: 90, text: "palmas enfrentadas, como un martillo. Más cómodo para hombros y codos" },
  { name: "Supino", deg: 180, text: "palmas arriba. Máximo trabajo de bíceps" },
];

// ---------- Mundo ----------
const PLATE = { x: -74, y: -60, w: 148, d: 116, r: 8 };
const PLATE_H = 12;
const FOOT_H = 5;
const FOOT = { x: -34, y: -48, w: 68, d: 36, r: 4 }; // base de la columna
const FOOT_TOP = 9;
const COLUMN = { x: -15, y: -42, w: 30, d: 22, r: 3 };
const HUB_Z = 84; // altura del eje
const COLUMN_TOP = HUB_Z + 10;
const Y_HOUSING = -20; // cara frontal de la columna
const Y_BEZEL = [-16, -8]; // aro fijo con la escala
const Y_DIAL = [-12, -3]; // dial que gira
const R_BEZEL = [43, 52];
const R_DIAL = 41;
const Y_BAR = 11; // eje de la manija
const R_BAR = 5.2;
const HALF_BAR = 30;
const STANDOFF = 20; // distancia de cada soporte al centro

const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [0, Y_BEZEL[0], HUB_Z + R_BEZEL[1]],
    [R_BEZEL[1], Y_BEZEL[1], HUB_Z],
    [-R_BEZEL[1], Y_BEZEL[1], HUB_Z],
    [0, Y_BAR + 10, HUB_Z - R_BEZEL[1]],
  ],
  WIDTH,
  HEIGHT,
  { pad: 22, azimuth: 60, elevation: 26 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

// Marco del dial: eje +y (hacia quien agarra), ángulo 0 = +x, 90° = arriba.
const FD = (y) => G.frameOf([0, y, HUB_Z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
const RAD = Math.PI / 180;

function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 20))) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // Placa de identificación con tres renglones
  const label = { x: 22, y: 24, w: 40, d: 20, r: 1.5 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.8, P, 4), { tone: "faint" }));
  [[6, 30], [6, 22], [6, 26]].forEach(([dx, w], i) =>
    out.push(L(k.lineOnTop([label.x + dx, label.y + 6 + i * 5], [label.x + dx + w, label.y + 6 + i * 5], 0.8, P), { tone: "lo", free: true })),
  );
  out.push(D([at([label.x + 3, label.y + 3, 0.8]), at([label.x + label.w - 3, label.y + label.d - 3, 0.8])], { size: 0.4 }));
  // Regla con marcas en el borde frontal
  const strip = { x: -62, y: PLATE.y + PLATE.d - 13, w: 76, d: 6, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y, 0.6, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  return out.join("");
}

function column() {
  const out = [];
  out.push(S(k.slabOf(FOOT, 0, FOOT_TOP, P, 4, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(FOOT, 3), FOOT_TOP, P, 4), { tone: "faint" }));
  const bolts = k.corners(FOOT, 5);
  out.push(...byDepth(bolts).map(([x, y]) => S(k.cylinder(x, y, 2.4, FOOT_TOP, 1.6, P, 16), { tone: "mid" })));
  out.push(S(k.slabOf(COLUMN, FOOT_TOP, COLUMN_TOP - FOOT_TOP, P, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(COLUMN, 40, P, 4), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(COLUMN, 2.5), COLUMN_TOP, P, 4), { tone: "faint" }));
  // Alojamiento del rodamiento en la cara frontal
  const FH = FD(Y_HOUSING);
  out.push(S(G.disc(0, 4, 16, FH, P), { tone: "mid", inner: L(G.arcOf(FH, 2, 16, P), { tone: "faint" }) }));
  out.push(D(G.dotsOf(FH, 4, 12.5, 6, P, { all: true, phase: Math.PI / 6 }), { size: 0.45 }));
  return out.join("");
}

function bezel() {
  const out = [];
  const FB = FD(Y_BEZEL[0]);
  const len = Y_BEZEL[1] - Y_BEZEL[0];
  out.push(S(G.ringBand(0, len, R_BEZEL[0], R_BEZEL[1], FB, P, { bevel: 0.6 }), { tone: "mid" }));
  // Escala fija: de 90° (prono) a 270° (supino), una marca cada 15° y las cuatro posiciones más largas.
  const face = len;
  const minor = [];
  for (let a = 90; a <= 270; a += 15) if (!GRIPS.some((g) => g.deg + 90 === a)) minor.push(a);
  out.push(L(minor.map((a) => G.spokesOf(FB, face, R_BEZEL[1], R_BEZEL[1] - 3.5, 1, P, { phase: a * RAD })).join(""), { tone: "lo", free: "end" }));
  out.push(L(GRIPS.map((g) => G.spokesOf(FB, face, R_BEZEL[1], R_BEZEL[0], 1, P, { phase: (g.deg + 90) * RAD })).join(""), { tone: "mid", free: "end" }));
  out.push(D(G.dotsOf(FB, face, (R_BEZEL[0] + R_BEZEL[1]) / 2, 4, P, { all: true, phase: Math.PI / 4 }), { size: 0.45 }));
  return out.join("");
}

function dial() {
  const out = [];
  const F = FD(Y_DIAL[0]);
  const len = Y_DIAL[1] - Y_DIAL[0];
  out.push(S(G.disc(0, len, R_DIAL, F, P, { bevel: 0.8 }), { tone: "hi", crease: "lo" }));
  out.push(k.fadedSvg(G.ribsOf(F, 0, len, R_DIAL, 120, P, { fade: [0.04, 0.42] }), { tone: "lo" }));
  out.push(L(G.circleOf(F, len, R_DIAL - 4, P), { tone: "lo" }));
  out.push(L(G.circleOf(F, len, 22, P), { tone: "faint" }));
  // Cubo central
  out.push(S(G.disc(len, len + 3, 9, F, P), { tone: "mid" }));
  out.push(D(G.dotsOf(F, len + 3, 6, 5, P, { all: true }), { size: 0.4 }));
  return out.join("");
}

// ---------- Lo que gira: se reconstruye en cada cuadro (también en el navegador) ----------
// `deg` es el giro del antebrazo: 0 prono, 45 semineutro, 90 neutro, 180 supino.
function handleSvg(deg, P, k, G, cfg) {
  const { HUB_Z, Y_DIAL, Y_BAR, R_BAR, HALF_BAR, STANDOFF, R_DIAL } = cfg;
  const t = (deg * Math.PI) / 180;
  const axis = [Math.cos(t), 0, Math.sin(t)]; // dirección de la manija
  const palm = [-Math.sin(t), 0, Math.cos(t)]; // hacia dónde apoya la palma
  const centre = [0, Y_BAR, HUB_Z];
  const F = G.frameOf(centre, axis, [0, 1, 0], palm);
  const FD = G.frameOf([0, Y_DIAL[1], HUB_Z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const parts = [];
  // Índice grabado en el dial que apunta a la escala
  const pointer = G.spokesOf(FD, 0, R_DIAL - 12, R_DIAL - 4.5, 1, P, { phase: t + Math.PI / 2 });
  parts.push({ depth: -1e9, svg: k.lineSvg(pointer, { tone: "hi", free: true }) });
  // Soportes del dial a la manija
  for (const side of [-1, 1]) {
    const o = [axis[0] * STANDOFF * side, Y_DIAL[1], HUB_Z + axis[2] * STANDOFF * side];
    const FS = G.frameOf(o, [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const paths = G.disc(0, Y_BAR - Y_DIAL[1], 3.4, FS, P);
    parts.push({ depth: k.depthOf(o, P) - 1e6, svg: k.solidSvg(paths, { tone: "mid" }) });
  }
  // Manija con moleteado y tapas
  const bar = G.disc(-HALF_BAR, HALF_BAR, R_BAR, F, P, { bevel: 0.4 });
  let barSvg = k.solidSvg(bar, { tone: "hi", crease: "lo" });
  barSvg += k.fadedSvg(G.ribsOf(F, -HALF_BAR + 9, HALF_BAR - 9, R_BAR, 40, P, { fade: [0.04, 0.42], seams: true }), { tone: "lo" });
  const caps = [-1, 1].map((side) => {
    const s0 = side > 0 ? HALF_BAR : -HALF_BAR - 3;
    return { depth: k.depthOf(G.pointOf(F, side * (HALF_BAR + 1.5), 0, 0), P), svg: k.solidSvg(G.disc(s0, s0 + 3, R_BAR + 1.4, F, P), { tone: "mid" }) };
  });
  caps.sort((a, b) => a.depth - b.depth);
  parts.push({ depth: 0, svg: caps[0].svg + barSvg + caps[1].svg });
  // Punto de la palma (lo único iluminado)
  const stud = [centre[0] + palm[0] * (R_BAR + 2.4), centre[1], centre[2] + palm[2] * (R_BAR + 2.4)];
  const front = k.depthOf(stud, P) > k.depthOf(centre, P);
  parts.push({ depth: front ? 1 : -0.5, svg: k.solidSvg(G.sphereOf(stud, 3, P), { tone: "hi", lit: true }) });
  parts.sort((a, b) => a.depth - b.depth);
  return parts.map((p) => p.svg).join("");
}

const CFG = { HUB_Z, Y_DIAL, Y_BAR, R_BAR, HALF_BAR, STANDOFF, R_DIAL };
const readoutOf = (g) => `${g.name}, ${g.deg}°`;

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "Un selector de agarres: sobre una base, una columna sostiene un dial que gira como el antebrazo, con una manija montada al frente. Un punto marca dónde apoya la palma: arriba en prono, a 45 grados en semineutro, de lado en neutro y abajo en supino.",
  body: [plate(), column(), bezel(), dial(), `<g data-part="handle">${handleSvg(0, P, k, G, CFG)}</g>`],
});

const live = `
const k = { solidSvg, lineSvg, fadedSvg, depthOf };
const P = ${JSON.stringify(P)};
const CFG = ${JSON.stringify(CFG)};
const GRIPS = ${JSON.stringify(GRIPS)};
const handleSvg = ${handleSvg.toString()};
const stage = document.querySelector(".iso-stage");
const handle = stage.querySelector('[data-part="handle"]');
const readout = document.querySelector("[data-readout]");
const caption = document.querySelector("[data-grip-text]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let deg = 0, rate = 0, target = 0, index = 0, touring = !still.matches, clock = 0, last = 0, frame = 0, visible = false, idle = 0, drawn = -1;
function show(i) {
  const g = GRIPS[i];
  const text = g.name + ", " + g.deg + "°";
  if (readout.textContent !== text) readout.textContent = text;
  if (caption && caption.textContent !== g.text) caption.textContent = g.name + ": " + g.text + ".";
  stage.setAttribute("aria-valuenow", String(g.deg));
  stage.setAttribute("aria-valuetext", g.name + ", " + g.text);
}
function nearest(d) { return GRIPS.reduce((b, g, i) => (Math.abs(g.deg - d) < Math.abs(GRIPS[b].deg - d) ? i : b), 0); }
function draw() {
  const q = Math.round(deg * 2) / 2;
  if (q !== drawn) { handle.innerHTML = handleSvg(q, P, k, G, CFG); drawn = q; }
  show(nearest(deg));
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (touring) { clock += dt; index = Math.floor(clock / 2.6) % GRIPS.length; target = GRIPS[index].deg; }
  if (still.matches) { deg = target; rate = 0; }
  else for (let i = 0; i < 4; i++) { rate += ((target - deg) * 60 - rate * 13) * dt / 4; deg += rate * dt / 4; }
  if (Math.abs(target - deg) < 0.05 && Math.abs(rate) < 0.05) { deg = target; rate = 0; }
  draw();
  const settled = !touring && deg === target;
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
function steer(i) {
  touring = false; index = i; target = GRIPS[i].deg;
  clearTimeout(idle);
  idle = setTimeout(() => { if (!still.matches) { touring = true; clock = index * 2.6; run(); } }, 5000);
  run();
}
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
stage.addEventListener("pointermove", (e) => {
  const box = stage.getBoundingClientRect();
  const share = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
  const i = Math.min(GRIPS.length - 1, Math.floor(share * GRIPS.length));
  if (i !== index || touring) steer(i);
});
stage.addEventListener("click", () => steer((index + 1) % GRIPS.length));
stage.addEventListener("keydown", (e) => {
  let to = null;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = Math.min(GRIPS.length - 1, index + 1);
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = Math.max(0, index - 1);
  if (e.key === "Home") to = 0;
  if (e.key === "End") to = GRIPS.length - 1;
  if (to === null) return;
  e.preventDefault();
  steer(to);
});
show(0);
`;

const body = k.plateHtml({
  fig: "Fig 1",
  title: "Agarres",
  hint: "Toca o usa las flechas",
  readout: readoutOf(GRIPS[0]),
  keys: [
    { mark: "lit", label: "Donde apoya la palma" },
    { mark: "raised", label: "Dial: gira como tu antebrazo" },
  ],
  caption: `${GRIPS[0].name}: ${GRIPS[0].text}.`,
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Selector de agarres: las flechas cambian entre prono, semineutro, neutro y supino" aria-valuemin="0" aria-valuemax="180" aria-valuenow="0">${svg}</div>`,
}).replace('<span class="iso-caption">', '<span class="iso-caption" data-grip-text>');

write("agarres.html", k.pageHtml({ title: "Agarres", theme: "dark", body, script: kitScript() + latheScript() + live }));
