---
tags: [adr]
estado: aceptada
fecha: 2026-12-11
fuente: [src/lib/ranks.ts, src/data/estandares.ts, src/data/musculos.ts, src/features/body/]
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
- El cuerpo es un dibujo propio (`body-shapes.ts`), no una librería. Desde 2026-12-24 tiene proporciones de atleta natural: casi 8 cabezas de alto, hombros 0.30 y cadera 0.20 de la altura; `body-shapes.test.ts` las cuida. Cada músculo se pinta por capas: metal, textura, fibras, volumen y filo de luz. Oro, platino y diamante llevan un destello cada 5.5 s, que se apaga con movimiento reducido.

## Consecuencias
- (+) Se ve de un vistazo qué músculo va atrasado.
- (−) Máquinas y poleas varían entre gimnasios: es una referencia.
- (−) Los factores de las variantes son estimaciones nuestras; ajustarlos en `STANDARD_OF`.

Ver [[Progreso]].
