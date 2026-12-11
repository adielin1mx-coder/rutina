---
tags: [datos]
actualizado: 2026-12-11
fuente: [src/data/rutina.ts, src/data/schedule.ts, src/data/catalog.ts, src/data/recomendaciones.ts, src/data/frases.ts]
---
# Rutina y calendario

## `data/rutina.ts`
Rutina base transcrita del original (Upper/Lower + PPL). Cambios, todos pedidos por el usuario: el día asignado, dos ejercicios nuevos (2026-12-02) y la rotación de variaciones → [[ADR-004 Rutina base intacta]], [[ADR-006 Variantes rotativas mixtas]].

### Agregados 2026-12-02
| Día | Ejercicio | Dónde | Detalle |
|---|---|---|---|
| Torso (jueves) | Cruces en polea de abajo hacia arriba, 3 × 12–15 | Antes de las elevaciones de talones | Supino, fallo + parciales en la última; pecho superior |
| Jalón (martes) | Pec deck, 3 × 12–15 | Justo después de los pájaros en máquina (misma máquina) | Neutro, fallo + drop set en la última; sin press ese día el pecho llega fresco |

`VOLUME` de pecho: 14 → 20 series. Regla "Variaciones" reescrita y prioridad "Pecho superior" agregada.

- `DAYS`: `torso`, `pierna-fuerza`, `empuje`, `jalon`, `pierna-hipertrofia`. Cada día: `title`, `focus`, `minutes`, `heavy` (fuerza o volumen) y `exercises`.
- `Exercise`: `id`, `name`, `sets`, `reps [min,max]`, `grip`, `effort`, `rir` (null = al fallo), `priority?`, `note?`, `variations`, `kind` (`heavy | compound | isolation`) y `equip` (`barbell | smith | dumbbell | machine | cable | bodyweight`). `kind` y `equip` definen el % de subida y el incremento → [[Doble progresión]].
- También: `VOLUME`, `GRIPS`, `TECHNIQUES`, `RULES`, `PRIORITIES` (para [[Guía]]) y `ALL_EXERCISES`.

## `data/programas.ts` (2026-12-11)
Programas por prioridad encima de la rutina original (OG) → [[ADR-008 Programas por prioridad y OG]]. Ejercicios nuevos, siempre al final del día:

| Día | En todos menos OG | Solo con prioridad |
|---|---|---|
| Empuje | Rotación externa | Pecho: fondos inclinados |
| Jalón | Curl inverso | Espalda: pullover |
| Pierna hipertrofia | Abductores | Hombro: laterales en polea |
| Torso | – | – |
| Pierna fuerza | Tibial, Pallof | Brazos: curl martillo · Piernas: extensión unilateral |

`data/musculos.ts`: músculo principal de cada ejercicio. `lib/setPlan.ts`: RIR y técnica de **cada serie**, calculados del texto `effort` (única fuente).

## `data/schedule.ts`
`WEEK` indexado como JS (0 = domingo): letra, nombre, `slug` (para `?dia=`), día de rutina y etiqueta. `WEEK_ORDER` = L→D. `dayFor`, `nextSession`, `weekdayOf`.

## Otros
- `recomendaciones.ts` → [[Recomendaciones opcionales]].
- `catalog.ts`: `CATALOG` y `exerciseById` (rutina + recomendaciones).
- `frases.ts`: `fraseDelDia(fecha, tipo)` → [[Bienvenida]].

Origen: principios públicos de Jeff Nippard (no es copia de un programa pagado); FST-7 según Hany Rambod.
