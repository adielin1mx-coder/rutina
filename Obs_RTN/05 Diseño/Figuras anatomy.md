---
tags: [diseño]
actualizado: 2026-12-02
fuente: [figures/agarres.mjs, figures/poleas.mjs, figures/shared.mjs, figures/kit/, src/components/Figure.tsx]
---
# Figuras anatomy

Dos figuras isométricas interactivas hechas con el kit de la skill **anatomy** (MIT, copiado en `figures/kit/` con su LICENSE). Anatomy dibuja máquinas y objetos, no cuerpos humanos.

| Figura | Objeto | Qué muestra | Lectura |
|---|---|---|---|
| Fig 1 Agarres | Dial vertical en una columna, con una manija al frente | Girar el dial = girar el antebrazo. El punto iluminado es donde apoya la palma: arriba (prono 0°), 45° (semineutro), de lado (neutro 90°), abajo (supino 180°) | "Neutro, 90°" |
| Fig 2 Cruces de abajo hacia arriba | Estación de poleas con pila de placas | La manija sale de la polea baja y sube en arco a la barbilla; el cable levanta la pila con relación 2:1 | "cable 68 cm, pila +34 cm" |

## Cómo se construyen
```bash
npm run figuras   # node figures/agarres.mjs && node figures/poleas.mjs
```
Escriben páginas autónomas en `public/figuras/*.html` (kit incrustado). La [[Guía]] las carga con `components/Figure.tsx`: iframe `loading="lazy"` que ajusta su alto con `postMessage`. Se cachean para uso sin conexión.

## Verificación (scripts de la skill, en `../YOLO/.agents/skills/anatomy/scripts/`)
- `capture.mjs` a 390 y 600 px, en cada posición: consola limpia, sin scroll lateral.
- `lines.mjs`: **0 líneas sueltas** en ambas figuras.
- Con "reducir movimiento" quedan quietas; sin interacción hacen un recorrido y se detienen fuera de pantalla.

## Ideas para más figuras
Pec deck con brazos que cierran en arco; barra con la calculadora de discos en 3D; prensa con el recorrido del trineo.
