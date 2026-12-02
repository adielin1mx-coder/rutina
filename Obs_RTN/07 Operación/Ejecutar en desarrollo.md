---
tags: [operacion]
actualizado: 2026-12-02
fuente: [package.json, README.md, src/hooks/useToday.ts, src/App.tsx]
---
# Ejecutar en desarrollo

```bash
npm install
npm run dev      # http://localhost:5173/rutina/
```

## Parámetros de URL
| Parámetro | Efecto |
|---|---|
| `?dia=lunes` | Simula otro día (slug sin acentos: `miercoles`, `sabado`) |
| `?vista=progreso` | Abre una vista (`hoy`, `semana`, `progreso`, `comidas`, `guia`, `ajustes`) |
| `?registrar=press-banca` | Abre el registrador de ese ejercicio |
| `?bienvenida` | Fuerza la [[Bienvenida]] |

Ver también [[Pruebas]] y [[Despliegue]].
