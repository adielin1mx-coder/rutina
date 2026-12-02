# Bóveda Obsidian — Rutina (RTN)

Memoria del proyecto **Rutina**, la app personal de entrenamiento que vive en la carpeta padre (`../`). Punto de entrada: [[00 Inicio]].

## Idioma
Todo en **español**: notas, títulos, etiquetas y respuestas.

## Estructura de carpetas
| Carpeta | Uso |
|---|---|
| `01 Arquitectura/` | Cómo está construida la app (frontend, datos locales, sincronización). |
| `02 Funciones/` | Una nota por vista o función que ve el usuario. |
| `03 Datos/` | La rutina, el calendario y el modelo de registro. |
| `04 Lógica/` | Reglas de cálculo: progresión, bloques, adherencia, mapa de calor. |
| `05 Diseño/` | Sistema visual, librerías, skills/agentes y mejoras propuestas. |
| `06 Decisiones/` | ADRs (`ADR-00X Título`). |
| `07 Operación/` | Desarrollo, pruebas, despliegue y Apps Script. |
| `99 Plantillas/` | Plantillas del plugin Templates. No poner notas reales aquí. |
| `Bitácora/` | Notas de sesión `AAAA-MM-DD.md`. |

## Convenciones
- **Frontmatter** en todas las notas:
  ```yaml
  ---
  tags: [area]
  actualizado: AAAA-MM-DD
  fuente: [src/ruta/archivo.ts]   # archivos del repo que respaldan la nota
  ---
  ```
- **Enlaces**: siempre `[[wikilinks]]`; los nombres de nota son únicos en la bóveda.
- Al crear una nota relevante, enlazarla desde [[00 Inicio]].

## Reglas para Claude
- La fuente de verdad es el código (`../src/`, `../apps-script/Code.gs`). Si el código cambia, actualizar la nota que lo cita en `fuente:`.
- `data/rutina.ts` es la rutina del usuario: no cambiar ejercicios, series, rangos ni orden sin que lo pida (los cambios pedidos se registran en [[Rutina y calendario]]).
- [[Mejoras propuestas]] son propuestas: no se aplican al código sin aprobación explícita.
- No modificar `.obsidian/` salvo que se pida. No borrar notas sin confirmación.
- Usar las plantillas de `99 Plantillas/` como base para notas nuevas.
