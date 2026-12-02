---
tags: [funcion]
actualizado: 2026-12-02
fuente: [src/features/log/SetLogger.tsx, src/features/log/RestTimer.tsx, src/features/log/CurrentWeight.tsx, src/features/log/AdviceBadge.tsx]
---
# Registro de series

Drawer (`SetLogger`, Base UI) que se abre desde cualquier tarjeta o con `?registrar=<id>`.

- **Chips de variante**: la de la semana marcada "Esta semana"; se puede elegir otra → [[Variantes rotativas]].
- Por serie: **peso, reps y RIR** (opcional), en **kg o lb** (la unidad se recuerda por ejercicio). Peso y reps con botones **− / +**: el peso cambia en el incremento real del equipo (2.5 kg barra, 2 kg mancuerna, 5 lb).
- **Calculadora de discos** (barra y Smith): dibuja la barra con los discos por lado en colores olímpicos. El peso anotado es el total; con barra se restan 20 kg / 45 lb.
- Precarga el peso recomendado por [[Doble progresión]] (`AdviceBox`) y muestra el peso actual con tendencia (`CurrentWeight`).
- Interruptor **FST-7** solo cuando el bloque lo permite (`fst7Allowed`) → [[Bloques y descargas]]. Las series FST-7 no cuentan para la progresión.
- **Temporizador de descanso** con presets: FST-7 30/45 s, aislamiento 90/120 s, compuesto 120/180 s. Vibra al terminar.
- Historial del ejercicio con opción de borrar sesiones.
- Guarda con `saveSession` → [[Almacenamiento local]] y [[Modelo de registro]].
