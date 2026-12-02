---
tags: [funcion]
actualizado: 2026-12-02
fuente: [src/features/welcome/WelcomeSplash.tsx, src/data/frases.ts]
---
# Bienvenida

Pantalla animada con anime.js (`createTimeline`, `stagger`): saludo con el nombre de [[Ajustes]], el día con su color de tipo y la **frase del día** (`fraseDelDia`): 4 propias de cada día de la semana, 8 por tipo (hipertrofia, fuerza), 4 de descanso y 10 de humor; la misma durante toda la fecha.

- Una vez por sesión del navegador. `?bienvenida` la fuerza; `?vista` y `?registrar` la omiten.
- La salida usa solo opacity/transform y quita el blur de las letras ya animadas para no trabar frames.
- La primera sincronización espera a que termine → [[Sincronización Google Sheets]].
