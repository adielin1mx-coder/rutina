---
tags: [adr]
estado: reemplazada en parte
fecha: 2026-10-16
fuente: [src/data/rutina.ts, src/data/recomendaciones.ts]
---
# ADR-004 Rutina base intacta

> [!note] 2026-12-02
> El usuario agregó dos ejercicios y pidió rotar variaciones: la rutina ya no es una transcripción literal. Sigue vigente que los extras opcionales van en su capa aparte. Ver [[ADR-006 Variantes rotativas mixtas]].

## Contexto
La rutina viene de un documento original. Agregar ideas propias no debe mezclarse con ella.

## Decisión
`data/rutina.ts` es una transcripción literal (solo cambió el día asignado). Los extras van en una capa aparte, `data/recomendaciones.ts`, con su color y su conteo, y se pueden ocultar.

## Consecuencias
- (+) Se puede medir la rutina original sin ruido.
- (+) El [[Mapa de calor]] cuenta solo la rutina base.
- (−) Un ejercicio repetido (talones) aparece en dos capas y hay que evitar contarlo doble.

Ver [[Recomendaciones opcionales]], [[Rutina y calendario]].
