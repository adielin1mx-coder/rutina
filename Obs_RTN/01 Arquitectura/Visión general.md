---
tags: [arquitectura]
actualizado: 2026-12-02
fuente: [src/App.tsx, src/lib/store.ts, apps-script/Code.gs, vite.config.ts]
---
# Visión general

SPA estática (Vite + React) servida desde GitHub Pages. No hay servidor propio.

```
Navegador ──► localStorage (fuente local, offline)
    │
    └── POST text/plain ──► Apps Script /exec ──► Google Sheet ("Registro", "Comidas")
```

- **Local primero**: todo se guarda en `localStorage` y la app funciona sin conexión → [[Almacenamiento local]].
- **Remoto opcional**: si en [[Ajustes]] se conecta la URL `/exec` y el TOKEN, los cambios se suben en cola → [[Sincronización Google Sheets]].
- **Lógica pura en `src/lib/`** (probada con Vitest): [[Doble progresión]], [[Adherencia]], [[Mapa de calor]].
- **Datos estáticos en `src/data/`**: [[Rutina y calendario]].

Decisiones: [[ADR-001 Datos locales con Sheet opcional]], [[ADR-002 Vistas por estado sin router]], [[ADR-003 GitHub Pages en rutina]].
