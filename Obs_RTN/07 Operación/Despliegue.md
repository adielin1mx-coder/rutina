---
tags: [operacion]
actualizado: 2026-12-02
fuente: [package.json, vite.config.ts]
---
# Despliegue

```bash
npm run deploy   # tsc -b && vite build, luego gh-pages -d dist
```

Publica `dist/` en la rama `gh-pages` → https://adielin1mx-coder.github.io/rutina/ ([[ADR-003 GitHub Pages en rutina]]).

Antes: `npm test`. Si cambió `apps-script/Code.gs`, también [[Actualizar Code.gs]].
