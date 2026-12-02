---
tags: [logica]
actualizado: 2026-12-02
fuente: [src/lib/progression.ts, src/lib/progression.test.ts]
---
# Doble progresión

`advise(ex, history, block)` devuelve un veredicto para la próxima sesión (`history` sin FST-7, de la más reciente a la más antigua). Desde 2026-12-02 `ex` es la variante de la semana y `history` es solo de esa variante → [[Variantes rotativas]].

| Veredicto | Cuándo | Qué sugiere |
|---|---|---|
| `deload` | Semana de descarga | Mitad de series, RIR 3–4, ~90% del peso |
| `first` | Sin historial | Elegir peso para el rango con el RIR objetivo |
| `up` | Todas las series de trabajo en el tope del rango (y RIR ≥ objetivo) | +5% en `heavy` o compuestos sin mancuerna, +2.5% en el resto; mínimo un incremento; volver al mínimo del rango |
| `hold` (salto grande) | El siguiente salto sería > 10% | Llegar a tope + 2 reps antes de subir |
| `down` | Dos sesiones seguidas por debajo del mínimo sin haber subido peso | Bajar ~7.5% |
| `hold` | Lo demás | Mantener; +1 rep empezando por la serie más floja |

**Incrementos reales** (`increment`): lb → 5; kg → 2 por mancuerna, 2.5 lo demás. Se redondea al incremento.

Otros: `workingWeight` (máximo de la sesión), `e1rm` (Epley: w·(1+reps/30)), `weightTrend` (peso actual, cambio desde el inicio y vs. la sesión anterior, últimos 8 puntos).

Se usa en [[Hoy]], [[Registro de series]] y [[Progreso]]. Probado en `progression.test.ts` → [[Pruebas]].
