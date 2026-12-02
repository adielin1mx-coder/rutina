// Utilidades comunes para las figuras de anatomy (kit MIT en ./kit, ver ./kit/LICENSE).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const OUT = join(HERE, "..", "public", "figuras");

/** El kit sin `export`, para usar sus funciones en el navegador. */
export function kitScript() {
  return readFileSync(join(HERE, "kit", "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
}

/**
 * lathe.mjs encerrado en su propio ámbito como `G` (comparte nombres privados con el kit).
 * Usa cameraOf, iso y pathOf del kit, que ya están en el ámbito global del script.
 */
export function latheScript() {
  const src = readFileSync(join(HERE, "kit", "lathe.mjs"), "utf8");
  const names = [...src.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
  const body = src.replace(/^import .*$/gm, "").replace(/^export /gm, "");
  return `const G = (() => {\n${body}\nreturn { ${names.join(", ")} };\n})();\n`;
}

/** Estilos para que la tarjeta llene el iframe dentro de la app. */
export const EMBED_CSS = `
body{background:transparent!important}
.iso-page{width:100%!important;margin:0!important}
`;

export function write(name, html) {
  mkdirSync(OUT, { recursive: true });
  const file = join(OUT, name);
  // Avisa su altura a la app para que el iframe no tenga barra de desplazamiento.
  const resize = `<script>new ResizeObserver(()=>parent.postMessage({figura:${JSON.stringify(name)},alto:document.documentElement.scrollHeight},"*")).observe(document.body)</script>`;
  // Solo el último </body>: el kit incrustado también contiene esa cadena dentro de su código.
  let out = html.replace('<html lang="en">', '<html lang="es">').replace("</head>", `<style>${EMBED_CSS}</style></head>`);
  const end = out.lastIndexOf("</body>");
  out = out.slice(0, end) + resize + out.slice(end);
  writeFileSync(file, out);
  console.log("escrito", file);
}
