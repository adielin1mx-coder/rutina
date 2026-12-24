---
tags: [funcion]
actualizado: 2026-12-24
fuente: [src/features/log/SetLogger.tsx, src/features/log/RestTimer.tsx, src/features/log/CurrentWeight.tsx, src/features/log/AdviceBadge.tsx]
---
# Registro de series

Drawer (`SetLogger`, Base UI) para **corregir** lo registrado hoy (botón "Editar") o con `?registrar=<id>`. Registrar nuevo se hace en [[Entrenamiento guiado]]. La tabla de series y el selector de peso son compartidos (`features/log/set-editor.tsx`).

- **Chips de variante**: la de la semana marcada "Esta semana"; se puede elegir otra → [[Variantes rotativas]].
- Por serie: **peso, reps y RIR** (opcional), en **kg o lb** (la unidad se recuerda por ejercicio). Peso y reps con botones **− / +**: el peso cambia en el incremento real del equipo (2.5 kg barra, 2 kg mancuerna, 5 lb).
- **Selector visual de peso** según el equipo (`lib/equipment.ts`, `features/log/weights/`), en kg o lb:
  - **Discos** (barra, Smith, prensa/Hammer/hack): **el peso anotado es el total de discos de los dos lados, sin la barra** (desde 2026-12-09). Botones de 25/20/15/10/5/2.5 kg o 45/35/25/10/5 lb; cada toque mete un par que entra deslizándose a la manga. El − / + sube de 5 en 5 kg (10 en 10 lb). Con barra olímpica se muestra "Con barra: X" (discos + 20 kg / 45 lb).
  - **Pila** (poleas y máquinas de placas): 20 placas de 5 kg o 10 lb; tocar una placa desliza el seguro y levanta las de arriba. Pesa extra de 2.5 kg / 5 lb.
  - **Mancuerna**: crece, rebota y cambia de color según el peso (metal, verde, amarillo, azul, rojo, morado, como los discos); el rack muestra el color de cada una. De 2.5 en 2.5 kg hasta 50 o de 5 en 5 lb hasta 120.
  - Se abre **debajo de la serie que estás editando** (fila resaltada). Tocar el peso de otra serie lo mueve ahí; el número de la serie lo abre o cierra. En el entrenamiento, al marcar ✓ pasa solo a la siguiente serie.
  - Edita la serie activa y las siguientes que tenían el mismo peso.
  - Cada selector se descarga solo cuando el ejercicio lo usa.
- Precarga el peso recomendado por [[Doble progresión]] (`AdviceBox`) y muestra el peso actual con tendencia (`CurrentWeight`).
- Interruptor **FST-7** solo cuando el bloque lo permite (`fst7Allowed`) → [[Bloques y descargas]]. Las series FST-7 no cuentan para la progresión.
- **Temporizador de descanso** con presets: FST-7 30/45 s, aislamiento 90/120 s, compuesto 120/180 s. Vibra al terminar.
- Historial del ejercicio con opción de borrar sesiones.
- Guarda con `saveSession` → [[Almacenamiento local]] y [[Modelo de registro]].

## 2026-12-11
- La mancuerna cae al piso al cambiar de peso, siempre dentro del recuadro: la ligera rebota, la pesada cae en seco, sacude el piso y levanta polvo (`dropMotion` en `lib/equipment.ts`).
- "Con barra V" y "Con barra ancha" son agarres de polea: ya no suman 20 kg ni muestran discos.

## 2026-12-24
- Al editar una sesión se abre en la unidad en que se guardó; cambiar kg/lb convierte los pesos.
