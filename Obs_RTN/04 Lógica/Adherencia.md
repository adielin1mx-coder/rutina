---
tags: [logica]
actualizado: 2026-12-02
fuente: [src/lib/adherence.ts, src/lib/adherence.test.ts]
---
# Adherencia

## Recomendaciones
`recMark` por semana: `done`, `miss` o `na`.
- Hecha si se registró en su día; si la recomendación es exclusiva (no está en la rutina base), basta cualquier día de esa semana.
- Hoy y los días futuros no cuentan como fallados (`na`), tampoco antes del primer registro.
- `recStats`: esta semana, histórico y las últimas 6 semanas por recomendación con su %.

## Comidas
`mealStats`: hechas hoy, meta (nº de comidas), últimos 7 días, **racha** (si hoy no está completo cuenta hasta ayer), promedio de la semana en curso y total.

Usado en [[Progreso]], [[Semana]] y [[Comidas]].
