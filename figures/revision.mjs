// Hoja de contacto para revisar a ojo las posturas: cada movimiento e implemento al inicio y al final.
// Uso: node figures/revision.mjs <salida.html> [desde] [cuántos]   (no se publica)
import { readFileSync, writeFileSync } from "node:fs";
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { createManiqui } from "./maniqui.mjs";
import { MOVIMIENTOS } from "./movimientos.mjs";

const [out, from = "0", count = "999"] = process.argv.slice(2);
const M = createManiqui(k, G);
const css = readFileSync(new URL("./ejecucion.mjs", import.meta.url), "utf8").match(/\.mq-skin\{[\s\S]*?(?=`;)/)[0];
const all = Object.entries(MOVIMIENTOS).flatMap(([id, mov]) => mov.impl.map((impl) => [id, impl]));
const cells = all.slice(Number(from), Number(from) + Number(count)).map(([id, impl]) => {
  const mov = M.resolve(MOVIMIENTOS[id], impl);
  const { P, base } = M.stage(mov, impl, 280, 250);
  const view = (t) => k.figureSvg({ width: 280, height: 250, label: id, body: base + M.scene(mov, impl, t, P) });
  return `<div><p>${id} / ${impl}</p><div>${view(0)}${view(1)}</div></div>`;
});
writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>${k.ISO_CSS}${css}body{margin:0;background:#131313;color:#ddd;font:12px system-ui;display:grid;grid-template-columns:repeat(3,1fr);gap:4px}p{margin:4px}div>div{display:flex}svg{width:50%!important}</style><body class="iso">${cells.join("")}</body>`);
console.log(cells.length, "de", all.length);
