---
tags: [operacion]
actualizado: 2026-12-24
fuente: [vitest.config.ts, src/lib/progression.test.ts, src/lib/adherence.test.ts, src/lib/heatmap.test.ts, src/lib/merge.test.ts, src/lib/backup.test.ts, src/lib/theme.test.ts, src/lib/warmup.test.ts, src/lib/weekly.test.ts]
---
# Pruebas

```bash
npm test         # vitest run
```

18 archivos, 192 pruebas (2026-12-24, todas pasan). Entre ellas:
- `progression.test.ts` → [[Doble progresión]], [[Bloques y descargas]]
- `adherence.test.ts` → [[Adherencia]]
- `heatmap.test.ts` → [[Mapa de calor]]
- `variants.test.ts` → [[Variantes rotativas]] (y que existan los dos ejercicios nuevos)
- `plates.test.ts` → calculadora de discos ([[Registro de series]])

- `merge.test.ts` → [[Sincronización Google Sheets]]; `backup.test.ts` y `theme.test.ts` → [[Ajustes]]
- `warmup.test.ts` y `workout.test.ts` → [[Entrenamiento guiado]]; `weekly.test.ts` y `cuerpo.test.ts` → [[Progreso]]

Figuras: `npm run figuras` y los scripts de la skill anatomy → [[Figuras anatomy]].

No hay pruebas de componentes; la UI se revisa a mano con los parámetros de [[Ejecutar en desarrollo]].
`npm run build` corre `tsc -b` antes de Vite: también sirve de chequeo de tipos.

## Efectos de los estilos (2026-12-24)
Al cambiar una escena, revisar: tira de cuadros a 390 y 1280 px, contraste del texto sobre el fondo vivo (4.5 o más), destellos (máximo 3 por segundo), que se salte con un toque, sin WebGL y con "reducir movimiento". `theme.test.ts` cubre los ajustes. Falta siempre la prueba en un teléfono real: fluidez y batería.
