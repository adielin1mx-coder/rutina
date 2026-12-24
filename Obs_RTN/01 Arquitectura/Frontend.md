---
tags: [arquitectura, frontend]
actualizado: 2026-12-24
fuente: [package.json, components.json, src/App.tsx, src/layout/BottomDock.tsx, src/layout/TopBar.tsx, src/layout/views.ts, src/components/ErrorBoundary.tsx]
---
# Frontend

**Vite 6 + React 18 + TypeScript.** Alias `@` → `src/`. `base: '/rutina/'`.

## UI
- **Tailwind CSS v4** (`@tailwindcss/vite`) con tokens en `src/index.css` → [[Sistema visual actual]].
- **shadcn** estilo `base-nova` sobre **Base UI** (`@base-ui/react`): `drawer`, `switch`. `sonner` para avisos, `chart` (wrapper de **Recharts**).
- De **Magic UI** queda `number-ticker`; `border-beam`, `spotlight`, `text-effect`, `text-shimmer` y `animated-background` se quitaron el 2026-12-02 (menos movimiento automático).
- Propios: `components/Plates.tsx` (calculadora de discos), `components/Figure.tsx` ([[Figuras anatomy]]), `hooks/useVariant.ts` ([[Variantes rotativas]]).
- Animación: **Motion** (transiciones de vista, `layoutId` del dock) y **anime.js 4** (íconos, anillo de progreso, [[Bienvenida]]). Ambos respetan "reducir movimiento" (`hooks/useAnime.ts`).
- Iconos `lucide-react`. Tipografías: Geist Variable (texto) y la de títulos de cada estilo, todas locales con `@fontsource`.

## Navegación
Sin router: `App.tsx` guarda `view` en estado (y en `sessionStorage`). `layout/views.ts` define las vistas:

| Vista | Dónde |
|---|---|
| hoy | Botón central del dock → [[Hoy]] |
| semana, progreso | Dock izquierda → [[Semana]], [[Progreso]] |
| comidas, guia | Dock derecha → [[Comidas]], [[Guía]] |
| ajustes | Engrane de la barra superior → [[Ajustes]] |

- `BottomDock`: cápsula de vidrio, se esconde al bajar (`useHideOnScroll`), botón "Hoy" con la letra del día y anillo de avance; badge en Progreso con ejercicios listos para subir.
- `TopBar`: logo, estado de sincronización (Solo local / Sincronizado / Pendiente / Error) y engrane.
- `SetLogger` es un drawer global abierto desde cualquier tarjeta por `LoggerContext` → [[Registro de series]].
- Carga solo lo que se ve: `lazy()` para Semana, Progreso (Recharts), Comidas, Guía, Ajustes, el registrador (se precarga en un momento libre) y cada selector de peso. Mientras cargan se ve un esqueleto (`components/Skeleton.tsx`). Las tarjetas fuera de pantalla usan `content-visibility: auto`; las figuras muestran un esqueleto hasta que carga el iframe. `MotionConfig reducedMotion="user"` respeta "reducir movimiento".
- `manualChunks` separa react, motion, anime y ui: el chunk inicial pasó de ~640 KB a ~124 KB. La regla de `react` debe coincidir solo con `node_modules/react/`: un patrón más amplio atrapó `@base-ui/react` y dejó la página en blanco en producción (corregido en `5776580`). Probar siempre con `vite preview`, no solo `dev`.

## PWA
`public/manifest.webmanifest` (standalone, fondo `#0a0a0b`) e íconos SVG y PNG (180, 192, 512). Service worker con `vite-plugin-pwa` (`autoUpdate`): la app y las figuras abren sin conexión, con sus fuentes; la Apps Script (POST) nunca se cachea.

## 2026-12-24
- `components/ErrorBoundary.tsx`: un fallo muestra "Recargar" en lugar de una pantalla en blanco, y se recupera si una actualización dejó archivos viejos.
- `.github/workflows/ci.yml` corre pruebas y build en cada push; no despliega.
