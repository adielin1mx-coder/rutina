---
tags: [diseño, propuesta]
estado: aplicadas 1–10 (2026-12-02)
actualizado: 2026-12-02
fuente: [src/index.css, src/features/today/TodayView.tsx, src/features/log/SetLogger.tsx, src/features/log/HistoryChart.tsx, src/components/Heatmap.tsx, src/layout/BottomDock.tsx]
---
# Mejoras propuestas

> [!success] Aplicadas 1–10 el 2026-12-02
> El usuario pidió aplicarlas y optimizar. La 11 (tema claro) queda pendiente. Abajo, "Más ideas" para la siguiente ronda.

## Brief (para medir cada propuesta)
- **Quién**: una persona, en el gimnasio, con el celular en una mano y entre series.
- **Trabajo principal**: saber qué toca hoy y anotar peso y reps en segundos.
- **Vocabulario del tema**: discos de colores, barra, gis, pizarrón del gym, piso de hule. De ahí deben salir las decisiones visuales, no de plantillas.

## Diagnóstico (frontend-design)
1. **La paleta es el default "casi negro + un acento neón"** (`#0a0a0b` + `#ff2d2d`). Es una de las combinaciones más genéricas hoy. Además el rojo hace tres trabajos a la vez: marca, días de **fuerza** (`--str`) y **error** (`--destructive #ff4d4d`). Un error de sync se ve igual que un día de pierna.
2. **Demasiado movimiento que nadie pidió**. Al abrir [[Hoy]] corren a la vez la [[Bienvenida]], `Spotlight`, `BorderBeam` en bucle, `TextEffect`, `TextShimmer` y el rebote del dock. La guía pide **un solo momento orquestado** y que el resto del movimiento responda a acciones del usuario.
3. **Mayúsculas por todos lados**: títulos, etiquetas `tracking-wide uppercase` ("URL del Web App", "Historial"), etiquetas `HIP`/`FZA`, y cadenas con punto medio ("Bloque 1 · semana 3 de 6"). Son marcas típicas de plantilla.
4. **Todas las tarjetas pesan igual**. El ejercicio que sigue, los ya registrados y los pendientes se ven casi iguales; la jerarquía debería decir "este es el siguiente".

## Propuestas, por prioridad
| # | Propuesta | Por qué | Archivos | Herramienta |
|---|---|---|---|---|
| 1 | **Calculadora de discos visual** en el registro: dibujar la barra con los discos de cada lado para el peso sugerido (códigos de color de discos olímpicos). | Es lo memorable, sale del propio gimnasio y además es útil: no hay que hacer la cuenta. Un solo elemento "atrevido"; el resto queda sobrio. | `features/log/SetLogger.tsx`, nuevo `components/Plates.tsx`, `lib/progression.ts` (reutiliza `increment`) | frontend-design; SVG propio, sin dependencias |
| 2 | **Botones − / + con el incremento real** junto al peso y reps, y campos más grandes. | Se usa con una mano y sudada; teclear decimales es lento. | `SetLogger.tsx` | frontend-design (ergonomía) |
| 3 | **Separar el rojo**: error con otro tono e ícono; la marca deja de ser igual a `--str`. | Hoy un error y un día de fuerza no se distinguen. | `src/index.css`, `layout/TopBar.tsx` | dataviz (colores de estado reservados) |
| 4 | **Reducir el movimiento automático** de [[Hoy]]: quedarse con la Bienvenida como único momento; quitar `BorderBeam` en bucle y `TextShimmer`; conservar el anillo, el ✓ y la píldora del dock (responden a acciones). | Menos ruido y menos batería; se ve menos "de plantilla". | `features/today/TodayView.tsx` | frontend-design |
| 5 | **Jerarquía "siguiente ejercicio"**: el próximo sin registrar se destaca; los hechos se compactan. | Responde a "¿qué hago ahora?" sin leer. | `features/day/ExerciseCard.tsx`, `TodayView.tsx` | frontend-design |
| 6 | **Texto en tipo oración** para etiquetas y metadatos; las mayúsculas de Big Shoulders solo en el título de la vista y el nombre del día. | Quita marcas de plantilla y mejora la lectura. | vistas en `src/features/*` | frontend-design |
| 7 | **Gráfica de historial legible**: leyenda o etiqueta directa para "Peso de trabajo" y "e1RM", valor actual al final de la línea y un eje Y mínimo (hoy está oculto y no hay escala). | dataviz: con 2 series siempre hay leyenda; sin escala no se lee el cambio. | `features/log/HistoryChart.tsx` | dataviz |
| 8 | **Mapa de calor accesible**: `aria-label` por celda ("Lunes 3, Empuje, 4 de 6"), distinguir "0%" de "no aplica" con algo más que color y ofrecer una vista en lista. | Hoy la información está solo en el color. | `components/Heatmap.tsx` | dataviz |
| 9 | **Ajustar el cian de recomendaciones** (`#22d3ee`): el validador de dataviz lo marca fuera de la banda de luminosidad (0.797) en oscuro. Probar un cian un paso más oscuro. | Paleta validada, no a ojo. | `src/index.css`, `lib/theme.ts` (`DEFAULT_PREFS`, `PRESETS`) | dataviz `validate_palette.js` |
| 10 | **Abrir sin conexión**: service worker con `vite-plugin-pwa`. | En el gimnasio la señal falla; hoy los datos son offline pero la app no carga sin red. | `vite.config.ts`, `package.json` | — |
| 11 | (Opcional) **Tema claro** para gimnasios muy iluminados, como tema propio y no como inversión automática. | Legibilidad bajo luz fuerte. | `src/index.css`, `lib/theme.ts` | frontend-design, dataviz (modo claro validado) |

## Paquetes
Instalado el 2026-12-02:

```bash
npm i -D vite-plugin-pwa   # propuesta 10
```

Las propuestas 1–9 y 11 no requieren paquetes nuevos: usan Motion, anime.js, Base UI y Recharts, que ya están. Ver por qué se descartaron los demás en [[Librerías de otros proyectos]].

## Cómo verificar cuando se aplique algo
- `npm test` y `npm run build`.
- Skill **run**: `npm run dev` y revisar `http://localhost:5173/rutina/?dia=jueves`, `?vista=progreso`, `?registrar=press-banca` en ancho de celular.
- Para gráficas: correr `validate_palette.js` de dataviz con la paleta final en modo oscuro (y claro si se hace la 11).

## Más ideas (siguiente ronda)
| Idea | Por qué | Herramienta |
|---|---|---|
| Colores de día tomados de los discos (azul 20, rojo 25…) | Vocabulario propio del gimnasio en lugar de colores genéricos | frontend-design |
| Temporizador que arranca solo al guardar una serie | Una acción menos entre series | — |
| Récord personal (e1RM) como el único momento animado del registro | Celebra lo que importa; reemplaza animaciones decorativas | frontend-design |
| Calentamiento con discos: 50/70/85% del peso de trabajo con la misma barra dibujada | La regla "Calentamiento" ya existe; hoy hay que calcularla | `lib/plates.ts` |
| Mapa de volumen por músculo (series hechas vs. meta de `VOLUME`) | Ver si el pecho llega a sus 20 series | dataviz |
| Modo entrenamiento: un ejercicio a la vez, deslizar al siguiente | Pantalla mínima con una mano | Motion `drag` |
| Resumen de sesión al terminar (tonelaje, récords, duración) para compartir | Cierre del día | dataviz |
| Deslizar entre días en Semana | Navegación natural en celular | Motion `drag` |
| Tema claro propio para gimnasios muy iluminados | Legibilidad bajo luz fuerte | frontend-design, dataviz |
| Más figuras anatomy (pec deck, prensa) | Técnica visual de los ejercicios nuevos | anatomy → [[Figuras anatomy]] |
