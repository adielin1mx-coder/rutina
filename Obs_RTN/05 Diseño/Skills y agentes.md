---
tags: [diseño, herramientas]
actualizado: 2026-12-02
fuente: [~/.claude/settings.json, ../YOLO/.agents/skills/anatomy/SKILL.md, ../Sapere_Aude/system_prompts_leaks/]
---
# Skills y agentes

Herramientas de Claude Code usadas en los proyectos y cuáles aplican a Rutina.

## Para usar en Rutina
| Herramienta | Tipo | Uso aquí |
|---|---|---|
| **frontend-design** | Plugin (activo en `~/.claude/settings.json`) | Dirección visual, tipografía, crítica de lo genérico. Base de [[Mejoras propuestas]]. |
| **dataviz** | Skill | Gráficas de [[Progreso]] y [[Mapa de calor]]: forma, color validado, leyenda, tooltip. |
| **run** | Skill | Levantar `npm run dev` y revisar las vistas con `?dia=`, `?vista=`, `?registrar=`. |
| **claude-in-chrome** / navegador integrado | Skill | Capturas en ancho de celular para revisar el diseño. |
| **Explore** / **Plan** | Agentes | Búsquedas amplias en el código y planes antes de cambios grandes. |
| **code-review** / **simplify** | Skills | Revisar un cambio antes de desplegar. |

## Descartadas
- **anatomy**: primero descartada; el mismo 2026-12-02 el usuario pidió usarla para ilustrar agarres y ejercicios. Se usa acotada a 2 figuras → [[Figuras anatomy]].
- **claude-design** (`Sapere_Aude/system_prompts_leaks/…`): es una copia de terceros de prompts; se usa solo como lectura, no se instala.
