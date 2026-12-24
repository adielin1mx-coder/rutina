---
tags: [funcion]
actualizado: 2026-12-24
fuente: [src/features/log/ProgressView.tsx, src/features/log/HistoryChart.tsx, src/components/Heatmap.tsx, src/features/log/WeekReport.tsx, src/lib/weekly.ts, src/lib/volume.ts]
---
# Progreso

Vista cargada bajo demanda (Recharts).

- Banner del bloque y contador (`NumberTicker`) de ejercicios listos para subir (mismo número que el badge del dock, `useReadyCount`).
- **Mapa de calor "Entrenamientos"** semanal/mensual: % de la rutina del día registrado → [[Mapa de calor]].
- Lista por día con la variante de la semana, su peso actual, consejo y, al expandir, `HistoryChart` de esa variante: peso de trabajo (sólida) y e1RM Epley (punteada), con leyenda, eje Y y el valor actual al final.
- **Recomendaciones**: hechas esta semana, histórico y las últimas 6 semanas por recomendación (✓ / ✗ / no aplica) → [[Adherencia]].

## 2026-12-11
- Dos pestañas: **Músculos** (cuerpo con rangos → [[ADR-009 Rangos por músculo]]) y **Registro** (lo de antes; `?tab=registro`).

## 2026-12-24
- Pestaña nueva **Semana** (`?tab=semana`; `lib/weekly.ts`, `lib/volume.ts`), con flechas para ver semanas pasadas. Son reglas locales, sin IA ni envío de datos:
  - días y series hechas, récords y series por músculo contra la meta del programa (en descarga la meta baja);
  - **estancados**: 3 sesiones comparables de la misma variante sin mejorar el 1RM estimado; si son varios, un solo consejo sobre recuperación;
  - **saltados** 2 o más veces en 4 semanas, con el motivo;
  - hasta 3 ajustes concretos. Si faltan datos, lo dice.
