// Fig. 3 — Ejecución. Un maniquí articulado hace cada movimiento con su implemento, con el músculo que trabaja en rojo.
// Una sola página para todos: ejecucion.html#<movimiento>/<implemento>
// Uso: node figures/ejecucion.mjs  → public/figuras/ejecucion.html (falla si una postura no alcanza)
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { createManiqui } from "./maniqui.mjs";
import { MOVIMIENTOS } from "./movimientos.mjs";
import { kitScript, latheScript, write } from "./shared.mjs";

const WIDTH = 560;
const HEIGHT = 470;

// Revisión: ninguna mano ni pie puede quedar lejos de su lugar, y nada baja del piso.
const M = createManiqui(k, G);
for (const [id, mov] of Object.entries(MOVIMIENTOS))
  for (const impl of mov.impl) {
    const m = M.resolve(mov, impl);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const s = M.skeleton(M.poseAt(m, t));
      const low = Math.min(...s.sides.flatMap((q) => [q.ankle[2], q.knee[2], q.toe[2], q.hand[2]]));
      if (s.over > 1.5 || low < 1.5) {
        console.error(`${id}/${impl} t=${t}: faltan ${s.over.toFixed(1)} cm, punto más bajo ${low.toFixed(1)}`);
        process.exitCode = 1;
      }
    }
  }

const live = `
const k = { iso, fitProjection, slabOf, solidSvg, lineSvg, wireSvg, planOutline, insetPlan, boxCorners, haloOf };
const createManiqui = ${createManiqui.toString()};
const MOVIMIENTOS = ${JSON.stringify(MOVIMIENTOS)};
const M = createManiqui(k, G);
const $ = (s) => document.querySelector(s);
const stage = $(".iso-stage"), base = $("[data-base]"), figure = $("[data-live]"), readout = $("[data-readout]"), caption = $("[data-step-text]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let mov, P, impl, t = 0, target = 0, touring = !still.matches, clock = 0, last = 0, frame = 0, visible = false, idle = 0, drawn = -1;
function load() {
  const [id, want] = decodeURIComponent(location.hash.slice(1)).split("/");
  const raw = Object.hasOwn(MOVIMIENTOS, id) ? MOVIMIENTOS[id] : MOVIMIENTOS["press-plano"];
  impl = raw.impl.includes(want) ? want : raw.impl[0];
  mov = M.resolve(raw, impl);
  const st = M.stage(mov, impl, ${WIDTH}, ${HEIGHT});
  P = st.P;
  base.innerHTML = st.base;
  document.title = mov.nombre;
  $('[data-corner="title"]').textContent = mov.nombre;
  $("[data-musculo]").textContent = mov.musculo;
  $("[data-claves]").replaceChildren(...mov.claves.map((c) => Object.assign(document.createElement("li"), { textContent: c })));
  stage.setAttribute("aria-label", mov.nombre + ": recorrido del movimiento, flechas para moverlo");
  drawn = -1; t = target = clock = 0;
  draw();
}
function draw() {
  const q = Math.round(t * 90) / 90;
  if (q === drawn) return;
  drawn = q;
  figure.innerHTML = M.scene(mov, impl, q, P);
  const step = mov.pasos[q < 0.5 ? 0 : 1];
  if (caption.textContent !== step) caption.textContent = step;
  const text = q < 0.06 ? "inicio" : q > 0.94 ? "final" : Math.round(q * 100) + "%";
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(Math.round(q * 100)));
  stage.setAttribute("aria-valuetext", step);
}
// Ciclo: sube en 1.1 s, pausa, baja en 2.2 s y pausa, como se pide al entrenar.
const smoothstep = (x) => x * x * (3 - 2 * x);
const cycle = (s) => { const c = s % 4.3; return c < 1.1 ? smoothstep(c / 1.1) : c < 1.7 ? 1 : c < 3.9 ? 1 - smoothstep((c - 1.7) / 2.2) : 0; };
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
  last = now;
  if (touring) { clock += dt; t = target = cycle(clock); }
  else t = still.matches ? target : t + (target - t) * (1 - Math.exp(-dt / 0.1));
  if (Math.abs(target - t) < 0.004) t = target;
  draw();
  frame = visible && (touring || t !== target) ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
function steer(v) {
  touring = false; target = Math.min(1, Math.max(0, v));
  clearTimeout(idle);
  idle = setTimeout(() => { if (!still.matches) { touring = true; clock = t > 0.5 ? 1.7 : 0; run(); } }, 3000);
  run();
}
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
const at = (e) => { const b = stage.getBoundingClientRect(); steer(((e.clientX - b.left) / b.width - 0.1) / 0.8); };
stage.addEventListener("pointerdown", at);
stage.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.buttons) at(e); });
stage.addEventListener("keydown", (e) => {
  const to = { ArrowUp: target + 0.1, ArrowRight: target + 0.1, ArrowDown: target - 0.1, ArrowLeft: target - 0.1, Home: 0, End: 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  steer(to);
});
addEventListener("hashchange", () => { load(); run(); });
load();
// Para revisar posturas sin animación (figures/revision.mjs).
window.__pose = (q) => { touring = false; clearTimeout(idle); t = target = q; drawn = -1; draw(); };
`;

const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label: "Maniquí haciendo el ejercicio", body: ["<g data-base></g>", "<g data-live></g>"] });
const body = k
  .plateHtml({
    fig: "Fig 3",
    title: "Ejecución",
    hint: "Desliza a los lados",
    readout: "inicio",
    keys: [{ mark: "red", label: "Trabaja: @" }],
    caption: "@",
    body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Recorrido del movimiento" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${svg}</div>`,
  })
  .replace('<span class="iso-caption">@', '<span class="iso-caption" data-step-text>')
  .replace("Trabaja: @", "Trabaja: <b data-musculo></b>");

const css = `
.iso-stage{touch-action:pan-y;cursor:ew-resize;outline-offset:6px}
.iso-plate{padding:44px 10px 46px}
.iso-plate .iso-plate-corner[data-corner="hint"]{bottom:0}
.iso-page .iso-figure{margin:0}
.iso-legend{font-size:14px;color:#b9b4b6}
.iso-caption{display:block;min-height:3em;color:#f4f1ef;font-size:15px}
.iso-key b{color:#ff8080;font-weight:600}
.claves{margin:10px 0 2px;padding-left:18px;color:#b9b4b6;font:14px/1.55 system-ui,sans-serif}
.mq-skin{fill:#34343a;stroke:#97979f;stroke-width:.8;stroke-linejoin:round}
.mq-skin-hi{fill:#4a4a52;opacity:.75}
.mq-lit{fill:#d42626;stroke:#ff9a94;stroke-width:.8;stroke-linejoin:round}
.mq-lit-hi{fill:#ff5a50;opacity:.85}
`;
write(
  "ejecucion.html",
  k.pageHtml({ title: "Ejecución", theme: "dark", body: body + '<ul class="claves" data-claves></ul>', script: kitScript() + latheScript() + live }).replace("</head>", `<style>${css}</style></head>`),
);
