---
tags: [funcion]
actualizado: 2026-12-24
fuente: [src/features/workout/WorkoutView.tsx, src/features/workout/StartWorkout.tsx, src/lib/workout.ts, src/lib/workout.test.ts, src/features/log/set-editor.tsx, src/features/workout/ExerciseStep.tsx, src/features/workout/WarmupCard.tsx, src/features/workout/SummaryView.tsx, src/lib/warmup.ts, src/hooks/useWakeLock.ts, src/lib/beep.ts]
---
# Entrenamiento guiado

Registrar ya no se hace desde las tarjetas: [[Hoy]] es **vista previa** y el botón **INICIAR ENTRENAMIENTO** abre la sesión a pantalla completa → [[ADR-007 Registro lineal obligatorio]].

## Flujo
1. **Iniciar** (o **Continuar** / **Ver resumen** si ya hay uno de hoy). Empieza en el primer ejercicio que falte hoy.
2. Un ejercicio a la vez, en orden. Arriba, la tira de avance: hechos, saltados, el actual y los que faltan, y cuál sigue.
3. Cada serie lleva peso, reps y **RIR obligatorio**; el botón ✓ solo se activa completa. En ejercicios al fallo la última serie trae RIR 0 (editable).
   - Al marcar una serie arranca solo el **descanso grande** abajo (FST-7 30 s, aislamiento 90 s, compuesto 120 s), con +15 s y saltar; vibra y pita al terminar. El fin se guarda como hora: sigue bien con la pantalla apagada.
   - Arriba, **cronómetro del entrenamiento** y **tiempo en el ejercicio**; las pausas no cuentan.
4. **Siguiente ejercicio** se activa cuando todas las series objetivo están ✓; guarda la sesión con su variante.
5. **No puedo hacerlo**: primero ofrece cambiar de variante; si no, saltar con motivo (Máquina ocupada, Molestia o dolor, Sin tiempo, Otro). Los saltos se guardan en `rutina.skips.v1` (solo en el dispositivo).
6. Al terminar la rutina: [[Recomendaciones opcionales]] para hacer o "Terminar".
7. **Resumen**: minutos, ejercicios, series, volumen (peso × reps), récords de e1RM contra la misma variante y saltados.

## Detalles
- **Pausar** cierra la pantalla; todo lo escrito queda en `rutina.workout.v1` y se retoma. Uno sin actividad por más de 6 h se descarta solo.
- Con uno pausado se puede iniciar otro: pregunta "Volver a…" o "Empezar…" (el pausado se cierra; lo registrado se queda). Debajo del botón se ve "Jalón pausado: 3 de 8 · Continuar".
- Desde [[Semana]] se puede "Hacer este entrenamiento hoy" con otro día (se registra con la fecha de hoy).
- Lo hecho hoy se corrige con "Editar" en la tarjeta (abre [[Registro de series]]).
- [[Progreso]] ya no tiene "Registrar".
- La pantalla se descarga solo al iniciar un entrenamiento. `?entrenar` empieza el de hoy (para pruebas).

## 2026-12-11
- Se inicia con el **botón central** del dock: desde otra vista lleva a Hoy y en Hoy inicia, continúa o abre el resumen (`hooks/useStartWorkout.tsx`). En descanso abre la próxima sesión. Semana conserva su botón para hacer otro día.
- Cada serie muestra su meta de RIR y, en la última, la técnica (drop set, parciales o myo-reps) con su instrucción. En arranque y descarga ya no se precarga RIR 0.
- "Cómo se hace" abre la figura del movimiento → [[Figuras anatomy]].

## 2026-12-24
- **Calentamiento** (`lib/warmup.ts`, `WarmupCard`): en el primer ejercicio del día, series al 50, 70 y 85% con los discos por lado. No se guardan ni cuentan como trabajo.
- **Medianoche**: la sesión sigue viva 6 h después de la última actividad; la fecha y el bloque salen del día en que empezó.
- **Pantalla encendida** mientras está abierto (`hooks/useWakeLock.ts`), si el navegador lo permite. El sonido del descanso se activa al marcar la serie; con el teléfono bloqueado no se garantiza.
- **Cambiar kg/lb** convierte los pesos ya escritos al incremento real.
- Cada estilo tiene su escena al iniciar, marcar serie, terminar el descanso, lograr récord y terminar (`StyleFx`). Las de pantalla completa se saltan con un toque; no se muestran con "reducir movimiento" → [[Sistema visual actual]].
- La pantalla se dividió en `ExerciseStep`, `SkipSheet`, `RecsChooser` y `SummaryView`.
