---
tags: [adr]
estado: aceptada
fecha: 2026-10-16
fuente: [src/App.tsx, src/layout/views.ts]
---
# ADR-002 Vistas por estado sin router

## Contexto
Seis vistas, navegación con un dock tipo app móvil, despliegue estático en una subruta.

## Decisión
Sin router: `view` en estado de React y `sessionStorage`. Parámetros `?vista=`, `?dia=`, `?registrar=`, `?bienvenida` para abrir estados concretos.

## Consecuencias
- (+) Sin dependencia y sin problemas de rutas en GitHub Pages.
- (+) Transiciones simples con `AnimatePresence`.
- (−) El botón "atrás" del navegador no cambia de vista.

Ver [[Frontend]].
