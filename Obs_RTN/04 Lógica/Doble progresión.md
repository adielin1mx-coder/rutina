---
tags: [logica]
actualizado: 2026-12-24
fuente: [src/lib/progression.ts, src/lib/progression.test.ts]
---
# Doble progresión

`advise(ex, history, block)` devuelve un veredicto para la próxima sesión (`history` sin FST-7, de la más reciente a la más antigua). Desde 2026-12-02 `ex` es la variante de la semana y `history` es solo de esa variante → [[Variantes rotativas]].

| Veredicto | Cuándo | Qué sugiere |
|---|---|---|
| `deload` | Semana de descarga | Mitad de series, RIR 3–4, ~90% del peso |
| `first` | Sin historial | Elegir peso para el rango con el RIR objetivo |
| `up` | Todas las series de trabajo en el tope del rango (y RIR ≥ objetivo) | +5% en `heavy` o compuestos sin mancuerna, +2.5% en el resto; mínimo un incremento; volver al mínimo del rango |
| `hold` (salto grande) | El siguiente salto sería > 10% y aún no llegas a tope + 2 | Llegar a tope + 2 reps en todas las series; al lograrlo, `up` |
| `down` | Dos sesiones seguidas por debajo del mínimo sin haber subido peso | Bajar ~7.5% |
| `hold` | Lo demás | Mantener; +1 rep empezando por la serie más floja |

**Incrementos reales** (`increment`): barra y Smith → un par de los discos más chicos (5 kg / 10 lb); el resto → 2.5 kg / 5 lb. Se redondea al incremento.

**Barra olímpica**: se anotan solo los discos; para los porcentajes (+5%, salto >10%, descarga, bajar) se suma la barra (20 kg / 45 lb) por dentro. El e1RM, la gráfica, el volumen y los récords también la suman. Los registros anteriores al 2026-12-09 se corrigieron una vez (`lib/migrations.ts`: se resta la barra a las sesiones con `ts` anterior a la compilación y se marcan pendientes para subirse a la hoja).

Otros: `workingWeight` (máximo de la sesión), `e1rm` (Epley: w·(1+reps/30)), `weightTrend` (peso actual, cambio desde el inicio y vs. la sesión anterior, últimos 8 puntos).

Se usa en [[Hoy]], [[Registro de series]] y [[Progreso]]. Probado en `progression.test.ts` → [[Pruebas]].

## 2026-12-24
- **Salto grande corregido**: antes nunca salía de `hold`, así que las mancuernas ligeras no subían.
- **Descargas fuera de la base**: `workingHistory` ignora las sesiones hechas en semana de descarga; tras descargar vuelves a tu peso de trabajo. `weightTrend` usa el mismo filtro.
- **Unidades**: `convertWeight` y `toUnit` comparan sesiones en kg y lb sin mezclarlas.
