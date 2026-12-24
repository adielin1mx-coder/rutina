---
tags: [logica]
actualizado: 2026-12-24
fuente: [src/lib/progression.ts, src/hooks/useBlock.ts]
---
# Bloques y descargas

`blockInfo(primerRegistro, hoy)` cuenta semanas desde el lunes del primer registro.

- **Bloque** = 6 semanas (`BLOCK_WEEKS`): 5 de trabajo + 1 de **descarga** (semana 6).
- **Arranque**: semanas 1–2 absolutas, RIR 1–2 y sin técnicas.
- Sin registros: `started: false` y [[Hoy]] muestra "El registro empieza esta semana".

## FST-7
`FST7_PLAN` alterna por bloque impar/par; siempre aislamientos para los rezagados (hombro frontal y posterior):
- Impar: elevación frontal en polea + pec deck invertido.
- Par: elevación frontal en polea + pájaros/face pull.

7 series de 10–12 reps con 30–45 s. `fst7Allowed` solo fuera de arranque y descarga y para los ejercicios del bloque → [[Registro de series]].

## 2026-12-24
- `blockInfo` devuelve `first` (el primer registro) para reconocer después las sesiones hechas en descarga → [[Doble progresión]].
