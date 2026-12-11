---
tags: [logica, diseño]
actualizado: 2026-12-11
fuente: [src/lib/heatmap.ts, src/components/Heatmap.tsx, src/lib/heatmap.test.ts]
---
# Mapa de calor

## Cálculo (`lib/heatmap.ts`)
- `trainingCell`: % de los ejercicios **base** del día registrados (las recomendaciones no cuentan). `null` en futuro, antes de empezar, hoy sin registros o descanso sin registros.
- `weekOf(d, offset)` y `monthGrid(año, mes)` (filas lunes–domingo).

## Componente (`components/Heatmap.tsx`)
- Modo semana o mes (recordado en `localStorage`, p. ej. `rutina.heat.train`), flechas para navegar y promedio del periodo.
- Relleno: `color-mix` del color del día (`--c`) con `--surface-2` de 18% a 100% según el valor; resplandor al 100%.
- Descanso con borde punteado; 0% lleva textura diagonal (no depende solo del color); cada celda tiene `aria-label`; "Ver como lista" da la versión en texto.
- Tocar un día muestra su texto y permite editarlo.
- Con los ejercicios nuevos, los días de Torso y Jalón anteriores al 2026-12-02 pueden verse un poco menos completos (hay un ejercicio más en el total).

Usado en [[Progreso]] (entrenamientos) y [[Comidas]] (historial). Ideas de mejora en [[Mejoras propuestas]].

## 2026-12-11
- Cada día se compara con el programa que regía en esa fecha (`programOn`); los ejercicios nuevos no bajan los porcentajes pasados.
