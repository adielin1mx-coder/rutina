---
tags: [adr]
estado: aceptada
fecha: 2026-10-16
fuente: [src/lib/store.ts, apps-script/Code.gs]
---
# ADR-005 Apps Script con text-plain

## Contexto
Los Web Apps de Apps Script no responden el preflight CORS (`OPTIONS`).

## Decisión
Todas las llamadas son `POST` con `Content-Type: text/plain;charset=utf-8` y JSON en el cuerpo; el token va dentro del cuerpo. Una cola única serializa subir y descargar.

## Consecuencias
- (+) Funciona desde GitHub Pages sin proxy.
- (−) No hay cabeceras de autenticación; el TOKEN es un secreto compartido simple.

Ver [[Sincronización Google Sheets]].
