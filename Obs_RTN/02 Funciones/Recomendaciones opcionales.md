---
tags: [funcion]
actualizado: 2026-12-02
fuente: [src/data/recomendaciones.ts, src/data/catalog.ts, src/lib/adherence.ts]
---
# Recomendaciones opcionales

Capa aparte de la rutina base (que no cambia → [[ADR-004 Rutina base intacta]]). Cada recomendación tiene día, motivo (`why`) y un ejercicio registrable.

| Día | Recomendación |
|---|---|
| Empuje | Rueda abdominal 2 × 8–12 |
| Jalón | Curl inverso con barra EZ 2 × 12–15 |
| Pierna hipertrofia | Elevaciones laterales en polea (extra) 3 × 12–15 · talones en prensa como alternativa |
| Pierna fuerza | Curl de muñeca con barra 2 × 12–15 · Pallof press |

- Se muestran al final del día en el color `--rec` (cian por defecto).
- Si se registran, cuentan como hechas; [[Progreso]] muestra el conteo semanal y de 6 semanas.
- Se ocultan desde [[Ajustes]] ("Mostrar recomendaciones").
- `CATALOG` = rutina + recomendaciones sin ids duplicados.
