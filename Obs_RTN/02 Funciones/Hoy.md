---
tags: [funcion]
actualizado: 2026-12-11
fuente: [src/features/today/TodayView.tsx, src/layout/BottomDock.tsx]
---
# Hoy

Vista inicial y **vista previa** del día: arriba el botón **INICIAR ENTRENAMIENTO** → [[Entrenamiento guiado]]. Las tarjetas ya no registran; lo hecho hoy tiene "Editar". Detecta el día de la semana (`useToday`, se actualiza a medianoche y al volver a la pestaña) y muestra la sesión que toca.

- **Encabezado del día** con el color del tipo (hipertrofia/fuerza), estático → [[Sistema visual actual]].
- **Banner del bloque** (`BlockBanner`): "El registro empieza esta semana", "Arranque" (semanas 1–2), "Descarga" o "Bloque N · semana X de 6" → [[Bloques y descargas]].
- Tira semanal L–D (`WeekStrip`) que abre [[Semana]] en el día tocado.
- **La sesión**: el siguiente ejercicio sin registrar lleva "Sigue este"; los hechos se compactan. Cada tarjeta muestra la variante de la semana ([[Variantes rotativas]]). Tarjetas `ExerciseCard` con agarre, esfuerzo, variaciones, peso actual y consejo de [[Doble progresión]]; botón Registrar → [[Registro de series]].
- **Recomendadas**: [[Recomendaciones opcionales]] del día, en color `--rec`.
- Acceso a [[Comidas]] con las comidas marcadas hoy.
- En descanso muestra la próxima sesión (`nextSession`).

El botón central del dock muestra la letra del día y un anillo con el % de ejercicios registrados hoy; al llegar a 100% cambia a ✓.

## 2026-12-11
- El botón grande de iniciar se quitó: ahora es el botón central del dock. Una etiqueta muestra la prioridad activa y lleva a Semana.
