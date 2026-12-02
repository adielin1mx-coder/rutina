---
tags: [adr]
estado: aceptada
fecha: 2026-10-16
fuente: [src/lib/store.ts]
---
# ADR-001 Datos locales con Sheet opcional

## Contexto
App personal, sin servidor ni cuentas. Debe funcionar en el gimnasio aunque no haya señal.

## Decisión
`localStorage` es la fuente local; una Google Sheet del propio usuario, vía Apps Script, es el respaldo remoto opcional. Todo cambio queda pendiente hasta subirse.

## Consecuencias
- (+) Cero costo, sin login, datos en el Drive del usuario y visibles en una hoja.
- (+) Funciona sin conexión.
- (−) La URL y el TOKEN se conectan una vez por dispositivo.
- (−) Conflictos resueltos de forma simple: lo pendiente local gana.

Ver [[Almacenamiento local]], [[Sincronización Google Sheets]].
