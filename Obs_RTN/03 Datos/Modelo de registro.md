---
tags: [datos]
actualizado: 2026-12-02
fuente: [src/lib/progression.ts, src/lib/store.ts, apps-script/Code.gs]
---
# Modelo de registro

```ts
interface Session {
  id: string;
  date: string;        // YYYY-MM-DD en hora local (lib/date.ts isoDate)
  exerciseId: string;
  unit: 'kg' | 'lb';
  fst7: boolean;
  sets: { w: number; reps: number; rir?: number }[];
  ts: number;          // marca de edición; decide si algo sigue pendiente
  variant?: number;    // 0 o ausente = principal → [[Variantes rotativas]]
}
```

- Una sesión = un ejercicio en una fecha. En la hoja "Registro" se expande a **una fila por serie** (columna `variante` al final desde Code.gs v3) → [[Sincronización Google Sheets]].
- Comidas: `Record<fecha, string[]>` con los nombres marcados.
- Fechas siempre locales con `isoDate`/`parseIso`, nunca `toISOString()` (evita el corrimiento UTC de noche).
- Respaldo JSON en [[Ajustes]]: `{ sessions, meals }`.
