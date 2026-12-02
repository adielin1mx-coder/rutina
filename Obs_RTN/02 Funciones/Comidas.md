---
tags: [funcion]
actualizado: 2026-12-02
fuente: [src/features/meals/MealsView.tsx, src/lib/adherence.ts]
---
# Comidas

Checklist diario de comidas (sin indicar qué comer). Por defecto: Desayuno, Comida, Pre-entreno, Post-entreno, Cena, Colación; se pueden renombrar, agregar o quitar ("Mis comidas", guardado en `rutina.prefs`).

- Anillo de avance de hoy, **racha** de días completos, promedio semanal y total.
- Mapa de calor "Historial" de comidas → [[Mapa de calor]]; tocar un día permite editarlo.
- Cada fecha marcada queda pendiente y se sube a la hoja "Comidas" → [[Sincronización Google Sheets]].

Cálculo en `mealStats` → [[Adherencia]].
