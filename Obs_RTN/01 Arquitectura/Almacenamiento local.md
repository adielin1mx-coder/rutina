---
tags: [arquitectura, datos]
actualizado: 2026-12-24
fuente: [src/lib/store.ts, src/lib/theme.ts, src/lib/storage.ts]
---
# Almacenamiento local

Store propio sin librerías: estado en módulo + `useSyncExternalStore` (`useStore(selector)`).

## Claves de `localStorage`
| Clave | Contenido |
|---|---|
| `rutina.sessions.v1` | Sesiones por id → [[Modelo de registro]] |
| `rutina.pending.v1` / `rutina.deleted.v1` | Ids por subir / por borrar en la hoja |
| `rutina.sync.v1` | `{ url, token }` de Apps Script (solo en este navegador) |
| `rutina.units.v1` | Unidad (kg/lb) elegida por ejercicio |
| `rutina.fst7.v1` | FST-7 activado por ejercicio |
| `rutina.meals.v1` / `rutina.meals-pending.v1` | Comidas marcadas por fecha y fechas por subir |
| `rutina.prefs` | Prefs v3: estilo, colores por estilo, mis estilos, nombre, mostrar recomendaciones, lista de comidas (`lib/theme.ts`) |

`sessionStorage`: `rutina.view` (última vista) y la marca de [[Bienvenida]] vista.

## Mutaciones
`saveSession`, `deleteSession`, `toggleMeal`, `importBackup`, `setUnit`, `setFst7`, `setSyncConfig`. Cada una marca pendiente y llama `flush()` → [[Sincronización Google Sheets]].

Si el almacenamiento está bloqueado o lleno, todo sigue en memoria y aparece un aviso fijo (`lib/storage.ts`, `components/Notices.tsx`).
