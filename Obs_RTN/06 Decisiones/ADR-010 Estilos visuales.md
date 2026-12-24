---
tags: [adr]
estado: aceptada
fecha: 2026-12-24
actualizado: 2026-12-24
fuente: [src/data/estilos.ts, src/styles/estilos.css, src/lib/theme.ts, src/components/StyleArt.tsx, src/components/StyleFx.tsx]
---
# ADR-010 Estilos visuales

## Contexto
El usuario quiere una estética de anime que se elija y se guarde en Ajustes como estilos, sin perder el aspecto actual.

## Decisión
- Cinco estilos: **Gimnasio** (el actual, predeterminado), **Manga**, **Shonen**, **Mecha** y **Sakura**.
- Arte original: color, letra, tramas, fondos SVG y efectos. Sin personajes, logos ni nombres de series.
- Un estilo es un bloque de variables en `[data-style]`; los componentes no preguntan qué estilo hay.
- Cada estilo recuerda sus colores. "Mis estilos" guarda base, colores y nombre (hasta 6).
- Las fuentes son locales y se cargan solo las del estilo activo.

## Consecuencias
- (+) Agregar un estilo es una entrada en el catálogo y un bloque de CSS.
- (+) Todos funcionan sin conexión.
- (−) Todo color nuevo debe ser una variable: uno fijo se ve mal en Manga, que es claro.
- (−) Las figuras de ejecución y el cuerpo de rangos conservan su aspecto oscuro en todos.

Ver [[Sistema visual actual]], [[Ajustes]].
