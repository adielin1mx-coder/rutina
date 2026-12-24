---
tags: [adr]
estado: aceptada
fecha: 2026-12-11
actualizado: 2026-12-24
fuente: [src/lib/ranks.ts, src/data/estandares.ts, src/data/musculos.ts, src/features/body/, figures/cuerpo.mjs]
---
# ADR-009 Rangos por músculo

## Contexto
El usuario quiere ver su cuerpo de frente y de espalda con un rango por músculo según lo que carga, comparado con la gente.

## Decisión
- 1RM estimado (Epley, máximo 15 reps) de los últimos 90 días, en múltiplos del peso corporal, contra las tablas de [Strength Level](https://strengthlevel.com/strength-standards) (leídas el 2026-12-11).
- Cada músculo promedia sus dos mejores ejercicios. Solo cuenta el músculo principal (`MUSCLE_OF`); la espalda baja usa el rumano.
- Seis rangos: Hierro, Bronce, Plata, Oro, Platino y Diamante, con color **y** textura.
- Variantes sin tabla propia: factor a partir de una parecida, marcadas como "estimado" en la app.
- Sin tabla comparable (oblicuos, tibial, manguito): se dice, no se inventa.
- Sexo y peso corporal se preguntan en la app y se quedan en el dispositivo.
- El cuerpo sale de un atlas anatómico 3D (Z-Anatomy y BodyParts3D, CC BY-SA 4.0), no de un dibujo a mano: dos versiones a mano no convencieron. `npm run figuras:cuerpo` agrupa las mallas por músculo, les da complexión de alguien que entrena (tablas `TORSO`, `ARM`, `LEG` y `GROW`) y produce los contornos (`cuerpo.gen.ts`) y una imagen de luz y sombra por vista, con acabado de ilustración y la cara lisa: la primera versión se veía demasiado realista y poco entrenada. La app pinta el metal del rango y pone la luz encima; oro, platino y diamante llevan destello. `cuerpo.test.ts` cuida que estén todos los músculos y la proporción.
- El modelo 3D no llega al teléfono: solo las dos imágenes (unos 200 KB, disponibles sin conexión).

## Consecuencias
- (+) Se ve de un vistazo qué músculo va atrasado.
- (−) La licencia obliga a dar crédito (en Progreso, README y `figures/cuerpo/LICENCIA.md`) y a compartir igual esas figuras.
- (−) Máquinas y poleas varían entre gimnasios: es una referencia.
- (−) Los factores de las variantes son estimaciones nuestras; ajustarlos en `STANDARD_OF`.

Ver [[Progreso]].
