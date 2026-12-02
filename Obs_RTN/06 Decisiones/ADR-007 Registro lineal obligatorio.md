---
tags: [adr]
estado: aceptada
fecha: 2026-12-08
fuente: [src/features/workout/WorkoutView.tsx, src/lib/workout.ts]
---
# ADR-007 Registro lineal obligatorio

## Contexto
Se podía registrar cualquier ejercicio en cualquier orden y sin RIR. El usuario quiere que la sesión se haga completa, en orden y con todos los datos.

## Decisión
- Registrar solo dentro de [[Entrenamiento guiado]], un ejercicio a la vez.
- No se avanza sin peso, reps y RIR de cada serie objetivo.
- Si no se puede hacer: cambiar de variante o saltar con motivo (decisión del usuario).
- RIR 0 precargado en la última serie de ejercicios al fallo.

## Consecuencias
- (+) Datos completos para [[Doble progresión]] (el RIR ya no falta).
- (+) Menos decisiones en el gimnasio: la app dice qué sigue.
- (−) Registrar un ejercicio suelto fuera de orden ya no se puede; para corregir está "Editar" en lo hecho hoy.
