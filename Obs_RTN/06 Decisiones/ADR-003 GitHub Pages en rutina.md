---
tags: [adr]
estado: aceptada
fecha: 2026-10-16
fuente: [vite.config.ts, package.json]
---
# ADR-003 GitHub Pages en rutina

## Contexto
Hosting gratuito para una SPA estática.

## Decisión
`base: '/rutina/'` en Vite y `npm run deploy` (build + `gh-pages -d dist`) a la rama `gh-pages`.

## Consecuencias
- (+) Gratis y con HTTPS (necesario para la PWA y `navigator.vibrate`).
- (−) Rutas y recursos deben ser relativos a `/rutina/`.

Ver [[Despliegue]].
