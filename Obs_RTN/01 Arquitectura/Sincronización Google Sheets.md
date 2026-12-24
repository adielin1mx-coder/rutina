---
tags: [arquitectura, sync]
actualizado: 2026-12-24
fuente: [src/lib/store.ts, apps-script/Code.gs, src/layout/TopBar.tsx, src/lib/merge.ts]
---
# Sincronización Google Sheets

Backend: `apps-script/Code.gs` (`VERSION = 3`, 2026-12-02: columna `variante`) ligado a una Google Sheet del usuario.

## Protocolo
- `POST` con `Content-Type: text/plain` (evita el preflight CORS) → [[ADR-005 Apps Script con text-plain]].
- Cuerpo `{ token, action, ... }`. El TOKEN vive en *Propiedades de las secuencias de comandos*.
- `action: 'list'` → `{ sessions, meals, version }`.
- `action: 'upsert'` → borra filas de los ids enviados/borrados y las vuelve a escribir; `upsertMeals` por fecha. Responde `saved`, `mealsSaved`, `version`.
- `LockService` evita escrituras simultáneas.

## Hojas
- **Registro**: una fila por serie. Columnas `sessionId, fecha, ejercicioId, ejercicio, unidad, fst7, serie, peso, reps, rir, ts, variante` (no cambiar el orden). `ejercicio` lleva el nombre de la variante hecha.
- **Comidas**: una fila por día con las comidas marcadas (`dedupeMeals` limpia duplicados).

## Cliente (`lib/store.ts`)
- Cola única (`run`): subir y descargar nunca se cruzan, así un `list` viejo no pisa un `upsert` reciente.
- `pull()` combina: lo remoto, menos lo borrado localmente, más lo pendiente local (gana lo local).
- Comidas que la hoja no tiene se conservan y se vuelven a subir.
- Con un script anterior a la v3 la variante no se guarda en la hoja: al descargar se conserva la del dispositivo.
- Si `version < 3` (`SERVER_VERSION`) o falta `mealsSaved`, marca `serverOutdated` y [[Ajustes]] avisa → [[Actualizar Code.gs]].
- Se reintenta al volver la conexión (`online`). La primera descarga espera a que termine la [[Bienvenida]].

## 2026-12-24
- La mezcla de `pull()` es una función pura: `mergeSessions` en `lib/merge.ts`.
- **Protección**: si la hoja llega vacía, o faltan de golpe al menos 5 sesiones y más del 20% de lo ya subido, no se borra nada: se conserva, se vuelve a subir y se avisa. Los borrados normales entre dispositivos siguen igual.
- `Code.gs` no cambió.
