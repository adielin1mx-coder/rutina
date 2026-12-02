---
tags: [diseño, investigacion]
actualizado: 2026-12-02
fuente: [package.json, ../Barber_Montana/frontend/package.json, ../Motinver/package.json, ../erp-system/frontend/package.json, ../Sapere_Aude/frontend/package.json]
---
# Librerías de otros proyectos

Revisión (2026-12-02) de las librerías de diseño web en los demás proyectos de `Documents/`, para decidir qué le sirve a Rutina. Solo es referencia: **no se instaló nada**.

| Proyecto | Base | UI / componentes | Animación | Gráficas / extra |
|---|---|---|---|---|
| **Rutina (este)** | React 18, Vite 6, TS, Tailwind 4 | shadcn base-nova + Base UI, Magic UI, Motion Primitives, sonner | Motion 14, anime.js 4 | Recharts 3 |
| Barber Montana | React 19, Vite 8, TS, Tailwind 4 | Radix (dialog, label, slot), CVA | anime.js 4 | Recharts 3, `vite-plugin-singlefile` |
| Motinver | React 19, Vite 6, TS, Tailwind 3 | shadcn clásico + Radix completo, vaul, cmdk, embla-carousel, react-day-picker, input-otp, react-resizable-panels | Motion 12, tailwindcss-animate | react-query, zustand, react-hook-form + zod, Lexical |
| ERP (Noetic) | React 19, Vite 7, JSX, Tailwind 4 | Sin shadcn; react-bits copiados a mano (GlassSurface, LineSidebar, PillButton, GradientBlinds) | GSAP (+ ScrollTrigger), ogl (WebGL) | Recharts 3, jsPDF, xlsx |
| Sapere Aude | React 18, Vite 5, JS | CSS propio con tokens | anime.js 4, ThreeUI + three (WebGL bajo demanda) | EmailJS |

## Qué le sirve a Rutina
| Candidato | De dónde | Para qué en Rutina | Veredicto |
|---|---|---|---|
| Patrón **react-bits copiado a mano** (sin dependencia) | ERP | Un efecto puntual (p. ej. superficie de vidrio del dock o un fondo de la [[Bienvenida]]) sin sumar paquetes | Sí, si se elige un efecto en [[Mejoras propuestas]] |
| `embla-carousel-react` | Motinver | Deslizar entre días en [[Semana]] | No hace falta: `motion` ya tiene `drag` |
| `cmdk` | Motinver | Buscar ejercicio para registrar fuera de su día | Opcional, baja prioridad |
| `react-day-picker` | Motinver | Elegir fecha al registrar un día pasado | Opcional; el [[Mapa de calor]] ya sirve de calendario |
| `vaul` | Motinver | Drawer | No: ya hay drawer de Base UI |
| GSAP / ogl / three / ThreeUI | ERP, Sapere Aude | Fondos WebGL, scroll | No: sería la tercera librería de animación y pesa mucho para una PWA de celular |
| `react-hook-form` + `zod` | Motinver | Formularios | No: los formularios de Rutina son pocos y simples |
| `vite-plugin-singlefile` | Barber | Un solo HTML | No: GitHub Pages ya sirve los archivos |

**Conclusión:** Rutina ya tiene el stack más completo para su caso (Motion + anime.js + Base UI + Recharts). Lo que más aportan los otros proyectos son **patrones**, no paquetes: tokens por usuario con contraste garantizado (ERP, `lib/apariencia.js`) y desactivar todo el movimiento con "reducir movimiento" (Sapere Aude, ya presente aquí).

Candidato nuevo que no viene de otro proyecto: `vite-plugin-pwa` (service worker para abrir sin conexión) → ver [[Mejoras propuestas]].
