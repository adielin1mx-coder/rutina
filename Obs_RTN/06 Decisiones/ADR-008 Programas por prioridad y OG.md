---
tags: [adr]
estado: aceptada
fecha: 2026-12-11
fuente: [src/data/programas.ts, src/lib/program.ts, src/data/programas.test.ts]
---
# ADR-008 Programas por prioridad y OG

## Contexto
El usuario quiere dar prioridad a un músculo (ahora, pecho) y cubrir los que faltaban, sin mover los ejercicios que ya tiene. Pidió guardar su rutina actual como **OG**.

## Decisión
- `DAYS` (`data/rutina.ts`) no se toca: es **OG**.
- `pecho`, `espalda`, `hombro`, `brazos` y `piernas` son capas encima: suben o bajan series y agregan ejercicios **al final del día**. Nunca mueven, quitan ni bajan un pesado.
- Ningún día pasa de OG + 3 series: lo que sube un músculo baja en aislamientos de otros.
- Se guarda desde qué fecha rige cada programa; antes del 2026-12-11 todo es OG, así el [[Mapa de calor]] pasado no cambia.
- El entrenamiento guarda su programa al iniciar: cambiar de prioridad no altera una sesión a medias.

## Consecuencias
- (+) Un ejercicio comparte historial entre programas (mismo id).
- (+) El volumen de la [[Guía]] se calcula del programa activo.
- (−) La prioridad se guarda por dispositivo; no se sincroniza con la hoja.
- En Piernas no se suben prensa ni femoral sentado (estaba en el plan): el viernes se pasaba del límite.

Ver [[Rutina y calendario]], [[ADR-004 Rutina base intacta]].
