---
tags: [diseño]
actualizado: 2026-12-02
fuente: [src/index.css, src/lib/theme.ts, index.html, src/components/ui/]
---
# Sistema visual actual

Dirección en `index.css` (2026-12-02): **oscuro de gimnasio, rojo de marca para acciones; fuerza en naranja para no confundirse con los errores.** Solo tema oscuro (`<html class="dark">`, `color-scheme: dark`).

## Color
| Token | Valor | Uso |
|---|---|---|
| `--background` | `#0a0a0b` | Fondo |
| `--surface` / `--surface-2` | `#121214` / `#19191c` | Tarjetas, celdas vacías |
| `--foreground` | `#f4f1ef` | Texto |
| `--muted-foreground` | `#9a9499` | Texto secundario |
| `--neon` / `--primary` | `#ff2d2d` | Acento, logo, ring |
| `--hyp` | `#a855f7` (editable) | Días de hipertrofia (L–X) |
| `--str` | `#f2640f` (editable; antes `#ff2d2d`) | Días de fuerza (J–V) |
| `--rec` | `#0aa8c2` (editable; antes `#22d3ee`) | Recomendaciones |
| `--ok` / `--warn` / `--destructive` | `#3ddc84` / `#ffb020` / `#ff4d4d` | Estados |

La terna hipertrofia/fuerza/recomendación pasa las 5 pruebas de `validate_palette.js` (dataviz, oscuro sobre `#121214`). Quien tenía los colores por defecto anteriores migra solo (prefs `v: 2`); los elegidos a mano se respetan.

`typeVars(tipo)` inyecta `--c` y `--c-ink` para pintar cualquier componente con el color del día (`bg-(--c)`); `inkOn` elige texto negro o blanco por luminancia. Los colores del usuario se aplican antes del primer render (`applyPrefs` en `main.tsx`).

## Tipografía
- **Big Shoulders Display** 600/800/900 (Google Fonts): títulos de vista en mayúsculas, `clamp(52px, 13vw, 88px)`, letra del dock, marca "RUTINA".
- **Geist Variable** (fontsource): texto y números (`.tabular`).

## Forma y textura
Radio base `0.875rem` con escala (`--radius-sm` … `--radius-3xl`); dock en cápsula de 28 px. Utilidades propias: `.glow`, `.text-glow`, `.grain` (ruido SVG al 5%), `.pb-safe`, `.no-scrollbar`.

## Movimiento
- Motion: cambio de vista (fade + 12 px, 0.25 s), píldora del dock con `layoutId`, acordeones.
- anime.js: rebote de íconos del dock, pulso del botón Hoy al completar, anillo de progreso, tira semanal, [[Bienvenida]].
- [[Hoy]] ya no anima solo: la [[Bienvenida]] es el único momento orquestado; lo demás responde a acciones (anillo, ✓, píldora del dock). `NumberTicker` en cifras.
- Texto en tipo oración; mayúsculas solo en títulos de vista, nombres de día y la marca. Sin cadenas con punto medio.
- `prefers-reduced-motion` desactiva animaciones CSS y las de anime.js (`prefersReducedMotion`).

Comparación con los otros proyectos en [[Librerías de otros proyectos]]; crítica y propuestas en [[Mejoras propuestas]].
