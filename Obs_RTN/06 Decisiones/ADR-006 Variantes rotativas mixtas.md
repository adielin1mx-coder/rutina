---
tags: [adr]
estado: aceptada
fecha: 2026-12-02
fuente: [src/lib/variants.ts]
---
# ADR-006 Variantes rotativas mixtas

## Contexto
El usuario pidió cambiar de variante cada semana para que el cuerpo no se acostumbre, siempre en el mismo orden. Rotar todo cada semana hace que cada variante se repita cada 3–4 semanas y la carga de los básicos progrese más lento y cueste medirla.

## Decisión
Rotación **mixta** (elegida por el usuario):
- Pesados fijos todo el bloque; cambian al empezar el siguiente.
- Accesorios y aislamientos rotan cada semana.
- Progresión por variante (cada una tiene su historial).

Razones: la variación moderada da igual o mejor hipertrofia y mejor adherencia; la variación constante en los básicos frena la progresión de carga y la técnica.

## Consecuencias
- (+) Variedad semanal sin perder la medición de fuerza.
- (+) Mapa de calor y adherencia intactos (se cuentan por lugar, no por variante).
- (−) Cada variante de accesorio tarda 3–4 semanas en repetirse; la primera vez de cada una es "Primera sesión".
- (−) La hoja necesita la columna `variante` → [[Actualizar Code.gs]] (v3).

Reemplaza en parte a [[ADR-004 Rutina base intacta]]. Ver [[Variantes rotativas]].
