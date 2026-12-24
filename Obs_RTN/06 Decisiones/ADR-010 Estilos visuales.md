---
tags: [adr]
estado: aceptada
fecha: 2026-12-24
actualizado: 2026-12-24
fuente: [src/data/estilos.ts, src/styles/estilos.css, src/lib/theme.ts, src/components/StyleArt.tsx, src/components/StyleFx.tsx, src/components/estilos/, src/components/emblemas/]
---
# ADR-010 Estilos visuales

## Contexto
El usuario quiere una estética de anime que se elija y se guarde en Ajustes como estilos, sin perder el aspecto actual.

## Decisión
- Diez estilos: **Gimnasio** (el actual, predeterminado), **Berserk**, **Uchiha**, **Uzumaki**, **Zoro**, **Piratas**, **Marina** (el único claro), **Titanes**, **Exploradores** y **Alquimista**. Sustituyen el mismo día a cuatro genéricos (Manga, Shonen, Mecha, Sakura) porque el usuario quería series concretas.
- Homenaje de fan: emblemas reconocibles dibujados para la app. Sin personajes, imágenes oficiales ni logotipos o tipografías de los títulos.
- Un archivo por emblema (`src/components/emblemas/`), para retirarlo fácil si un titular lo pide.
- Quien usaba un estilo retirado pasa a Gimnasio; sus estilos propios conservan nombre y colores (`RETIRED` en `estilos.ts`).
- Fondo y efecto de cada estilo se descargan solo al usarse.
- Un estilo es un bloque de variables en `[data-style]`; los componentes no preguntan qué estilo hay.
- Cada estilo recuerda sus colores. "Mis estilos" guarda base, colores y nombre (hasta 6).
- Las fuentes son locales y se cargan solo las del estilo activo.

## Consecuencias
- (+) Agregar un estilo es una entrada en el catálogo y un bloque de CSS, un emblema y una escena.
- (+) Todos funcionan sin conexión.
- (−) Todo color nuevo debe ser una variable: uno fijo se ve mal en Marina, que es claro.
- (−) El sitio es público y los símbolos pertenecen a sus autores: podrían pedir retirarlos.
- (−) Las figuras de ejecución y el cuerpo de rangos conservan su aspecto oscuro en todos.

Ver [[Sistema visual actual]], [[Ajustes]].
