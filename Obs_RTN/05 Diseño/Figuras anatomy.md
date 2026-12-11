---
tags: [diseño]
actualizado: 2026-12-11
fuente: [figures/agarres.mjs, figures/poleas.mjs, figures/shared.mjs, figures/kit/, src/components/Figure.tsx]
---
# Figuras anatomy

Tres figuras isométricas interactivas hechas con el kit de la skill **anatomy** (MIT, copiado en `figures/kit/` con su LICENSE). Anatomy dibuja máquinas y objetos; el cuerpo de la Fig 3 es un maniquí propio dibujado sobre su proyección.

| Figura | Objeto | Qué muestra | Lectura |
|---|---|---|---|
| Fig 1 Agarres | Dial vertical en una columna, con una manija al frente | Girar el dial = girar el antebrazo. El punto iluminado es donde apoya la palma: arriba (prono 0°), 45° (semineutro), de lado (neutro 90°), abajo (supino 180°) | "Neutro, 90°" |
| Fig 2 Cruces de abajo hacia arriba | Estación de poleas con pila de placas | La manija sale de la polea baja y sube en arco a la barbilla; el cable levanta la pila con relación 2:1 | "cable 68 cm, pila +34 cm" |
| Fig 3 Ejecución | Maniquí articulado con su implemento | Cada movimiento de inicio a final, con el músculo que trabaja en rojo | Porcentaje del recorrido |

### Fig 3, Ejecución (2026-12-11)
- Una sola página para todo: `ejecucion.html#<movimiento>/<implemento>`.
- `figures/maniqui.mjs`: motor (cinemática de dos huesos, músculos, implementos, bancos). `figures/movimientos.mjs`: posturas, pasos y claves.
- `src/data/movimientos.ts` (`figuraDe`) dice cuál le toca a cada ejercicio y variante. Algunas variantes no tienen figura (p. ej. plancha Copenhague, curl nórdico): no se muestra una que confunda.
- `npm run figuras` falla si una mano o un pie no alcanza su lugar. `node figures/revision.mjs salida.html` genera la hoja de contacto para revisar a ojo.

## Cómo se construyen
```bash
npm run figuras   # node figures/agarres.mjs && node figures/poleas.mjs && node figures/ejecucion.mjs
```
Escriben páginas autónomas en `public/figuras/*.html` (kit incrustado). La [[Guía]] las carga con `components/Figure.tsx`: iframe `loading="lazy"` que ajusta su alto con `postMessage`. Se cachean para uso sin conexión.

## Verificación (scripts de la skill, en `../YOLO/.agents/skills/anatomy/scripts/`)
- `capture.mjs` a 390 y 600 px, en cada posición: consola limpia, sin scroll lateral.
- `lines.mjs`: **0 líneas sueltas** en ambas figuras.
- Con "reducir movimiento" quedan quietas; sin interacción hacen un recorrido y se detienen fuera de pantalla.

## Ideas para más figuras
Pec deck con brazos que cierran en arco; barra con la calculadora de discos en 3D; prensa con el recorrido del trineo.
