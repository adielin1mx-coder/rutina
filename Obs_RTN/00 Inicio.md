---
tags: [moc]
actualizado: 2026-12-24
---
# Rutina — Memoria del proyecto

App web personal de entrenamiento: rutina **Upper/Lower + PPL de 5 días**, registro de pesos por serie y recomendaciones de **doble progresión**. Funciona sin conexión y sincroniza opcionalmente con una Google Sheet.

**En vivo:** https://adielin1mx-coder.github.io/rutina/

> [!info] Estado actual
> 2026-12-24 (sin commit ni deploy todavía): progresión corregida, historial protegido, calentamiento, análisis semanal y [[ADR-010 Estilos visuales|cinco estilos]]. Detalle en [[2026-12-24]].
>
> 2026-12-02 (sin commit ni deploy todavía): cruces en polea y pec deck agregados, [[Variantes rotativas]], mejoras de diseño 1–10, PWA sin conexión y [[Figuras anatomy]]. Pendiente: publicar `Code.gs` v3 ([[Actualizar Code.gs]]) y desplegar.

## Semana
| Día | Sesión | Tipo |
|---|---|---|
| Lunes | Empuje | Hipertrofia |
| Martes | Jalón | Hipertrofia |
| Miércoles | Pierna hipertrofia | Hipertrofia |
| Jueves | Torso fuerza | Fuerza |
| Viernes | Pierna fuerza | Fuerza |
| Sábado y domingo | Descanso | — |

## Mapa
### Arquitectura
- [[Visión general]] · [[Frontend]] · [[Almacenamiento local]] · [[Sincronización Google Sheets]]

### Funciones (vistas)
- [[Hoy]] · [[Semana]] · [[Progreso]] · [[Comidas]] · [[Guía]] · [[Ajustes]]
- [[Entrenamiento guiado]] · [[Registro de series]] · [[Recomendaciones opcionales]] · [[Bienvenida]]

### Datos y lógica
- [[Rutina y calendario]] · [[Modelo de registro]]
- [[Doble progresión]] · [[Variantes rotativas]] · [[Bloques y descargas]] · [[Adherencia]] · [[Mapa de calor]]

### Diseño
- [[Sistema visual actual]] · [[Librerías de otros proyectos]] · [[Skills y agentes]] · [[Mejoras propuestas]] · [[Figuras anatomy]]

### Decisiones
- [[ADR-001 Datos locales con Sheet opcional]] · [[ADR-002 Vistas por estado sin router]] · [[ADR-003 GitHub Pages en rutina]] · [[ADR-004 Rutina base intacta]] · [[ADR-005 Apps Script con text-plain]] · [[ADR-006 Variantes rotativas mixtas]] · [[ADR-007 Registro lineal obligatorio]]
- [[ADR-008 Programas por prioridad y OG]]
- [[ADR-009 Rangos por músculo]]
- [[ADR-010 Estilos visuales]]

### Operación
- [[Ejecutar en desarrollo]] · [[Pruebas]] · [[Despliegue]] · [[Actualizar Code.gs]]

### Trabajo diario
- Plantillas en `99 Plantillas/`. Notas de sesión en `Bitácora/` con [[Bitácora diaria]].

## Repositorio
| Carpeta | Qué es |
|---|---|
| `src/` | App React + TypeScript → [[Frontend]] |
| `src/data/` | Rutina, calendario, recomendaciones, frases → [[Rutina y calendario]] |
| `src/lib/` | Store, progresión, adherencia, mapa de calor, tema |
| `apps-script/Code.gs` | Backend en Google Apps Script → [[Sincronización Google Sheets]] |
| `public/` | Ícono, `manifest.webmanifest` y `figuras/` (generadas) |
| `figures/` | Scripts y kit de anatomy → [[Figuras anatomy]] |
| `Obs_RTN/` | Esta bóveda |
