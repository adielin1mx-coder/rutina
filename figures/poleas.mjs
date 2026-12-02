// Fig. 2 — Cruces en polea de abajo hacia arriba.
// Una estación de cable: la manija sale de la polea baja y sube en arco hasta la altura de la barbilla;
// el cable pasa por la polea alta y levanta la pila de placas. Relación 2:1: la pila sube la mitad de lo que sale el cable.
// Uso: node figures/poleas.mjs  → public/figuras/poleas.html
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { kitScript, latheScript, write } from "./shared.mjs";

const WIDTH = 600;
const HEIGHT = 440;

// ---------- Mundo (1 unidad ≈ 1 cm) ----------
const PLATE = { x: -46, y: -64, w: 92, d: 150, r: 8 };
const PLATE_H = 10;
const FOOT_H = 4;
const FRAME = { x: -30, y: -58, w: 60, d: 12, r: 2 }; // panel trasero
const FRAME_TOP = 178;
const RODS = [-21, 21];
const ROD_Y = -38;
const ROD_TOP = 158;
const STACK = { x: -16, y: -45, w: 32, d: 14, r: 1.5 };
const PLATES = 10;
const PLATE_T = 5.2;
const STACK_Z = 6;
const TOP_PULLEY = { y: ROD_Y, z: 168, r: 9 };
const LOW = [0, 14, 16]; // polea baja (salida del cable)
const LOW_R = 6.5;
const RATIO = 0.5;

// Trayectoria de la manija: de abajo (junto a la polea) hacia arriba y al frente, hasta la barbilla.
const H0 = [0, 40, 22];
const HC = [0, 112, 34];
const H1 = [0, 96, 128];
const along = (t) => {
  const u = 1 - t;
  return [0, u * u * H0[1] + 2 * u * t * HC[1] + t * t * H1[1], u * u * H0[2] + 2 * u * t * HC[2] + t * t * H1[2]];
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const REST = dist(H0, LOW);
const riseAt = (t) => (dist(along(t), LOW) - REST) * RATIO;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [FRAME.x, FRAME.y, FRAME_TOP], [FRAME.x + FRAME.w, FRAME.y, FRAME_TOP], H1, [0, H1[1] + 8, H1[2] + 8], HC],
  WIDTH,
  HEIGHT,
  { pad: 22, azimuth: 24, elevation: 24 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const FX = (o) => G.frameOf(o, [1, 0, 0], [0, 1, 0], [0, 0, 1]); // eje de polea a lo largo de x

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 14))) {
    out.push(S(k.cylinder(x, y, 6, -PLATE_H - FOOT_H, 1.4, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 4.6, -PLATE_H - FOOT_H + 1.4, FOOT_H - 1.4, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 4.5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // Regla lateral para leer la distancia
  const strip = { x: PLATE.x + PLATE.w - 12, y: -6, w: 6, d: 80, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.y + 4, strip.y + strip.d - 4, 4, 5, strip.x, 0.6, [1.8, 3.4], P, "y");
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  return out.join("");
}

function frame() {
  const out = [];
  out.push(S(k.slabOf(FRAME, 0, FRAME_TOP, P, 3, 0.6), { tone: "mid", inner: L([60, 120].map((z) => k.sideSeam(FRAME, z, P, 3)).join(""), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(FRAME, 2), FRAME_TOP, P, 3), { tone: "faint" }));
  // Travesaño superior que sostiene la polea alta
  const beam = { x: -26, y: FRAME.y + FRAME.d, w: 52, d: 30, r: 2 };
  out.push(S(k.slabOf(beam, FRAME_TOP - 8, 8, P, 3, 0.5), { tone: "mid" }));
  out.push(D([at([beam.x + 4, beam.y + 4, FRAME_TOP]), at([beam.x + beam.w - 4, beam.y + 4, FRAME_TOP])], { size: 0.45 }));
  // Tope inferior de la pila
  const pad = { x: STACK.x - 2, y: STACK.y - 2, w: STACK.w + 4, d: STACK.d + 4, r: 2 };
  out.push(S(k.slabOf(pad, 0, STACK_Z, P, 4), { tone: "lo" }));
  return out.join("");
}

function rod(x) {
  return S(k.cylinder(x, ROD_Y, 1.6, STACK_Z, ROD_TOP - STACK_Z, P, 16), { tone: "mid", crease: "none" });
}

function topPulley() {
  const out = [];
  const F = FX([-4, TOP_PULLEY.y, TOP_PULLEY.z]);
  // Horquilla colgada del travesaño
  for (const x of [-6.5, 4.5]) out.push(S(k.slabOf({ x, y: TOP_PULLEY.y - 4, w: 2, d: 8, r: 0.6 }, TOP_PULLEY.z - 2, FRAME_TOP - 8 - TOP_PULLEY.z + 2, P, 2), { tone: "mid" }));
  out.push(S(G.disc(0, 8, TOP_PULLEY.r, F, P, { bevel: 0.4 }), { tone: "hi", crease: "lo", inner: L(G.arcOf(F, 4, TOP_PULLEY.r - 1.2, P), { tone: "faint" }) }));
  out.push(D(G.dotsOf(F, 8, 2, 1, P, { all: true }), { size: 0.55 }));
  return out.join("");
}

function lowPulley() {
  const out = [];
  const bracket = { x: -8, y: LOW[1] - 7, w: 16, d: 14, r: 2 };
  out.push(S(k.slabOf(bracket, 0, LOW[2] - LOW_R - 1, P, 3, 0.4), { tone: "mid" }));
  out.push(D(k.corners(bracket, 2.5).map(([x, y]) => at([x, y, LOW[2] - LOW_R - 1])), { size: 0.45 }));
  for (const x of [-6, 4]) out.push(S(k.slabOf({ x, y: LOW[1] - 4, w: 2, d: 8, r: 0.6 }, LOW[2] - LOW_R - 1, LOW_R + 3, P, 2), { tone: "mid" }));
  const F = FX([-4, LOW[1], LOW[2]]);
  out.push(S(G.disc(0, 8, LOW_R, F, P, { bevel: 0.4 }), { tone: "hi", crease: "lo" }));
  out.push(D(G.dotsOf(F, 8, 1.6, 1, P, { all: true }), { size: 0.5 }));
  return out.join("");
}

// ---------- Lo que se mueve (también en el navegador) ----------
function stackSvg(rise, P, k, cfg) {
  const { STACK, PLATES, PLATE_T, STACK_Z, TOP_PULLEY, ROD_TOP } = cfg;
  const out = [];
  for (let i = 0; i < PLATES; i++) {
    const z = STACK_Z + rise + i * (PLATE_T + 0.8);
    out.push(k.solidSvg(k.slabOf(STACK, z, PLATE_T, P, 3, 0.4), { tone: i === PLATES - 1 ? "hi" : "mid", crease: "lo" }));
  }
  const top = STACK_Z + rise + PLATES * (PLATE_T + 0.8) - 0.8;
  // Cable de la pila a la polea alta
  const cx = STACK.x + STACK.w / 2;
  const cy = STACK.y + STACK.d / 2;
  out.push(k.solidSvg(k.cylinder(cx, cy, 2.2, top, 3, P, 16), { tone: "mid" }));
  out.push(k.wireSvg(k.iso([cx, cy, top + 1.5], P), k.iso([cx, cy, TOP_PULLEY.z - TOP_PULLEY.r], P), { tone: "hi", ends: "none" }));
  return { svg: out.join(""), top, below: ROD_TOP };
}

function handleSvg(t, P, k, G, cfg) {
  const { H0, HC, H1, LOW, LOW_R } = cfg;
  const u = 1 - t;
  const h = [0, u * u * H0[1] + 2 * u * t * HC[1] + t * t * H1[1], u * u * H0[2] + 2 * u * t * HC[2] + t * t * H1[2]];
  const exit = [0, LOW[1] + LOW_R * 0.6, LOW[2] + LOW_R * 0.8];
  const out = [];
  out.push(k.wireSvg(k.iso(exit, P), k.iso([0, h[1] - 3, h[2] - 3], P), { tone: "hi", ends: "none" }));
  // Manija en D: barra con dos placas y el mosquetón
  const F = G.frameOf([-9, h[1], h[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  out.push(k.solidSvg(G.sphereOf([0, h[1] - 3, h[2] - 3], 2.2, P), { tone: "mid" }));
  for (const s of [0, 16]) out.push(k.solidSvg(G.disc(s, s + 2, 4.2, F, P), { tone: "mid" }));
  out.push(k.solidSvg(G.disc(2, 16, 2.6, F, P), { tone: "hi", lit: true }));
  return out.join("");
}

const CFG = { STACK, PLATES, PLATE_T, STACK_Z, TOP_PULLEY, ROD_TOP, H0, HC, H1, LOW, LOW_R };

// Trayectoria punteada, con un punto en cada extremo
const pathPts = Array.from({ length: 25 }, (_, i) => at(along(i / 24)));
const pathSvg = k.wireSvg(pathPts[0], pathPts[24], { via: pathPts.slice(1, 24), tone: "lo", dotted: true, ends: "both", size: 1.4 });

const rest = stackSvg(0, P, k, CFG);
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "Una estación de poleas. La manija sale de la polea baja y sube en arco hacia adelante hasta la altura de la barbilla; el cable pasa por la polea alta y levanta la pila de placas, que sube la mitad de lo que sale el cable.",
  body: [
    base(),
    frame(),
    rod(RODS[0]),
    `<g data-part="stack">${rest.svg}</g>`,
    rod(RODS[1]),
    topPulley(),
    lowPulley(),
    pathSvg,
    `<g data-part="handle">${handleSvg(0, P, k, G, CFG)}</g>`,
  ],
});

const STEPS = [
  { t: 0, text: "Abajo: brazos junto a la cadera, el pecho estirado." },
  { t: 0.55, text: "A media subida: los codos un poco flexionados todo el recorrido." },
  { t: 1, text: "Arriba: manos a la altura de la barbilla, aprieta el pecho superior." },
];

const live = `
const k = { solidSvg, slabOf, cylinder, wireSvg, iso };
const P = ${JSON.stringify(P)};
const CFG = ${JSON.stringify(CFG)};
const STEPS = ${JSON.stringify(STEPS)};
const RATIO = ${RATIO};
const stackSvg = ${stackSvg.toString()};
const handleSvg = ${handleSvg.toString()};
const along = ${along.toString().replace(/H0/g, "CFG.H0").replace(/HC/g, "CFG.HC").replace(/H1/g, "CFG.H1")};
const dist = ${dist.toString()};
const REST = dist(CFG.H0, CFG.LOW);
const stage = document.querySelector(".iso-stage");
const stack = stage.querySelector('[data-part="stack"]');
const handle = stage.querySelector('[data-part="handle"]');
const readout = document.querySelector("[data-readout]");
const caption = document.querySelector("[data-step-text]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let t = 0, target = 0, touring = !still.matches, clock = 0, last = 0, frame = 0, visible = false, idle = 0, drawn = -1;
function draw() {
  const q = Math.round(t * 200) / 200;
  if (q !== drawn) {
    const rise = (dist(along(q), CFG.LOW) - REST) * RATIO;
    stack.innerHTML = stackSvg(rise, P, k, CFG).svg;
    handle.innerHTML = handleSvg(q, P, k, G, CFG);
    const pulled = Math.round(rise / RATIO);
    const text = "cable " + pulled + " cm, pila +" + Math.round(rise) + " cm";
    if (readout.textContent !== text) readout.textContent = text;
    const step = STEPS.reduce((b, s) => (Math.abs(s.t - q) < Math.abs(b.t - q) ? s : b), STEPS[0]);
    if (caption.textContent !== step.text) caption.textContent = step.text;
    stage.setAttribute("aria-valuenow", String(Math.round(q * 100)));
    stage.setAttribute("aria-valuetext", step.text + " " + text);
    drawn = q;
  }
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (touring) { clock += dt; const c = (clock % 5) / 5; target = c < 0.5 ? c * 2 : 2 - c * 2; }
  t = still.matches ? target : t + (target - t) * (1 - Math.exp(-dt / 0.22));
  if (Math.abs(target - t) < 0.002) t = target;
  draw();
  frame = visible && (touring || t !== target) ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
function steer(v) {
  touring = false; target = Math.min(1, Math.max(0, v));
  clearTimeout(idle);
  idle = setTimeout(() => { if (!still.matches) { touring = true; clock = target * 2.5; run(); } }, 5000);
  run();
}
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
stage.addEventListener("pointermove", (e) => {
  const box = stage.getBoundingClientRect();
  steer(1 - (e.clientY - box.top) / box.height);
});
stage.addEventListener("keydown", (e) => {
  let to = null;
  if (e.key === "ArrowUp" || e.key === "ArrowRight") to = target + 0.1;
  if (e.key === "ArrowDown" || e.key === "ArrowLeft") to = target - 0.1;
  if (e.key === "Home") to = 0;
  if (e.key === "End") to = 1;
  if (to === null) return;
  e.preventDefault();
  steer(to);
});
if (still.matches) { touring = false; }
draw();
`;

const body = k.plateHtml({
  fig: "Fig 2",
  title: "Cruces de abajo hacia arriba",
  hint: "Mueve arriba y abajo, o flechas",
  readout: "cable 0 cm, pila +0 cm",
  keys: [
    { mark: "lit", label: "Manija" },
    { mark: "dotted", label: "Recorrido de la manija" },
    { mark: "raised", label: "Pila: sube la mitad de lo que sale el cable" },
  ],
  caption: STEPS[0].text,
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Recorrido de los cruces en polea: flechas arriba y abajo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${svg}</div>`,
}).replace('<span class="iso-caption">', '<span class="iso-caption" data-step-text>');

write("poleas.html", k.pageHtml({ title: "Cruces de abajo hacia arriba", theme: "dark", body, script: kitScript() + latheScript() + live }));
