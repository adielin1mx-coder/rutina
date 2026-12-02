---
tags: [logica]
actualizado: 2026-12-02
fuente: [src/lib/variants.ts, src/lib/variants.test.ts, src/hooks/useVariant.ts, src/lib/store.ts]
---
# Variantes rotativas

Cada lugar de la rutina tiene su ejercicio principal (variante 0) y sus `variations` (1, 2…). **El orden de la sesión nunca cambia**; cambia la variante → [[ADR-006 Variantes rotativas mixtas]].

| Tipo | Cuándo cambia | Ejemplos |
|---|---|---|
| Pesados (`kind: 'heavy'`) | Con cada bloque de 6 semanas | Press banca con barra, sentadilla, peso muerto rumano |
| Todo lo demás | Cada lunes (cada semana) | Accesorios, aislamientos, recomendaciones |

- `scheduledVariant(ex, block)`: pesados `(bloque − 1) mod n`, resto `(semana − 1) mod n`; sin registros siempre 0.
- `withVariant(ex, i)`: toma nombre y agarre de la variación; el equipo se deduce del nombre (`inferEquip`: mancuerna, polea/cuerda, máquina/prensa/Hammer, Smith, barra/landmine). Un pesado con mancuernas progresa como compuesto.
- Cada sesión guarda `variant`; `historyOf(sessions, id, fst7, variant)` filtra por variante, así [[Doble progresión]] compara contra la última vez que hiciste **esa** variante.
- `exerciseId` sigue siendo el lugar en la rutina: [[Mapa de calor]], [[Adherencia]] y el anillo del dock no cambian.
- FST-7 siempre usa la variante 0.
- En [[Registro de series]] se puede elegir otra variante con chips (si la máquina está ocupada); la de la semana dice "Esta semana".
- Sesiones viejas sin `variant` cuentan como variante 0.
