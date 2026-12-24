---
tags: [diseño]
actualizado: 2026-12-24
fuente: [src/index.css, src/lib/theme.ts, index.html, src/components/ui/, src/data/estilos.ts, src/styles/estilos.css, src/components/fx/, src/components/StyleFx.tsx, src/lib/fx.ts]
---
# Sistema visual actual

Dirección en `index.css` (2026-12-02): **oscuro de gimnasio, rojo de marca para acciones; fuerza en naranja para no confundirse con los errores.** Estos valores son los del estilo **Gimnasio**, el predeterminado; los demás en [[ADR-010 Estilos visuales]].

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
- **Big Shoulders Display** 600/800/900 (local, `@fontsource`): títulos de vista en mayúsculas, `clamp(52px, 13vw, 88px)`, letra del dock, marca "RUTINA".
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

## 2026-12-24
| Estilo | Fondo | Acento | Hipertrofia / Fuerza / Rec | Títulos |
|---|---|---|---|---|
| Gimnasio | `#0a0a0b` | `#ff2d2d` | `#a855f7` `#f2640f` `#0aa8c2` | Big Shoulders Display |
| Berserk | `#0b0909` | `#f0453f` | `#ea5a50` `#a587f6` `#14a9a0` | New Rocker |
| Uchiha | `#0b0e1a` | `#ff5257` | `#ea4b50` `#6f86f0` `#14a39b` | Knewave |
| Uzumaki | `#10182f` | `#ff8f2b` | `#f0701c` `#4a9bee` `#22b07a` | Bangers |
| Zoro | `#08130e` | `#46d387` | `#2faf6b` `#d08a12` `#8f86ee` | Protest Guerrilla |
| Piratas | `#0a1a26` | `#f6c343` | `#d08a12` `#4aa0f0` `#e8609a` | Pirata One |
| Marina (claro) | `#eef4fa` | `#155fa6` | `#1b66b5` `#a65300` `#c02a6e` | Cinzel |
| Titanes | `#141110` | `#f56e54` | `#ea5a50` `#18b2b0` `#a587f6` | Anton |
| Exploradores | `#10150f` | `#9ccc65` | `#1fa894` `#cc8a2a` `#5b9aea` | Grenze Gotisch |
| Alquimista | `#120c0c` | `#eebb45` | `#c48a14` `#3f9fe6` `#e0609a` | Almendra |

Los diez tríos pasan `validate_palette.js`. `theme.test.ts` comprueba el contraste AA de los estilos nuevos leyendo el CSS. Colores de discos, mancuernas y rangos no cambian con el estilo: tienen significado.

`--display-adjust` reduce las letras anchas (New Rocker, Knewave, Cinzel, Grenze Gotisch) para que quepan los títulos a 360 px. Cada estilo lleva su emblema (`src/components/emblemas/`) en el fondo, la barra superior, la [[Bienvenida]] y la miniatura.

## Efectos de los estilos (2026-12-24)
`playFx(momento, texto)` avisa y `StyleFx` dibuja. Orden de importancia: vista < serie y descanso < inicio y estilo < récord y final; uno menor no interrumpe a uno mayor.

| Momento | Duración | Dónde se lanza |
|---|---|---|
| `set` | 0.78 s | `ExerciseStep` (sale del ✓ tocado) |
| `record`, `finish` | 2.9 s | `SummaryView` |
| `start` | 1.6 s | `beginWorkout`, con el nombre del día |
| `rest` | 0.95 s | `Timers` y `RestTimer` |
| `view` | 0.34 s | `App` (`setView`) |
| `style` | 1.05 s | `StyleFx`, al cambiar de estilo |

- `src/components/fx/`: `frame` (tiempo y tipos), `draw` (cortes, rayos, chispas, grietas, títulos), `air` (WebGL), `sea` (barco y ola), `ready` (carga), `stage` (lienzo y calidad), `LiveBackdrop` y `sound`.
- **Símbolos:** el emblema protagonista se pinta con `crest` (contorno y halo propios) y **después** del humo y el fuego, nunca debajo. El aviso del fin del descanso usa `badge`, un disco que cabe entre el título y Pausar.
- **Capas del fondo:** dibujo quieto (`Backdrop`), fondo vivo y, arriba, el símbolo (`Mark`). Su lugar está en `src/components/estilos/marca.ts`; la animación usa `markAt` para centrar ahí el eclipse, la luna o el círculo.
- **Fondo vivo:** unas 30 imágenes por segundo; se detiene con la app oculta, al escribir y durante un momento; más tenue al entrenar. `veil` apaga su luz para que el texto encima se lea: se ajusta midiendo contraste, no a ojo.
- **Calidad:** si los cuadros llegan tarde, bajan solas la resolución y las partículas.
- **Destellos:** máximo 3 por segundo en cualquier zona de la pantalla.
- Sin WebGL quedan los trazos sin humo; con "reducir movimiento" no hay efectos.
