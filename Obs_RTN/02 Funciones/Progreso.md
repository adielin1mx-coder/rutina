---
tags: [funcion]
actualizado: 2026-12-11
fuente: [src/features/log/ProgressView.tsx, src/features/log/HistoryChart.tsx, src/components/Heatmap.tsx]
---
# Progreso

Vista cargada bajo demanda (Recharts).

- Banner del bloque y contador (`NumberTicker`) de ejercicios listos para subir (mismo número que el badge del dock, `useReadyCount`).
- **Mapa de calor "Entrenamientos"** semanal/mensual: % de la rutina del día registrado → [[Mapa de calor]].
- Lista por día con la variante de la semana, su peso actual, consejo y, al expandir, `HistoryChart` de esa variante: peso de trabajo (sólida) y e1RM Epley (punteada), con leyenda, eje Y y el valor actual al final.
- **Recomendaciones**: hechas esta semana, histórico y las últimas 6 semanas por recomendación (✓ / ✗ / no aplica) → [[Adherencia]].

## 2026-12-11
- Dos pestañas: **Músculos** (cuerpo con rangos → [[ADR-009 Rangos por músculo]]) y **Registro** (lo de antes; `?tab=registro`).
