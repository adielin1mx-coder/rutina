---
tags: [funcion]
actualizado: 2026-12-24
fuente: [src/features/settings/SettingsView.tsx, src/lib/theme.ts, src/features/settings/StyleSection.tsx, src/features/settings/SheetSection.tsx, src/features/settings/BackupSection.tsx, src/lib/backup.ts, src/data/estilos.ts, src/lib/fx.ts]
---
# Ajustes

Se abre con el engrane o el estado de sync de la barra superior.

- **Google Sheet**: instrucciones, URL del Web App y TOKEN, Conectar/Desconectar, sincronizar ahora, último error. Avisa si el script está desactualizado → [[Actualizar Code.gs]].
- **Respaldo**: exportar e importar un JSON (formato 2) con sesiones, comidas, ajustes, mis estilos, programa, unidades, FST-7 y saltados. **Nunca incluye la URL ni el token.** Acepta los formatos anteriores; si traen pesos con barra previos al 2026-12-09, pregunta si incluían la barra. Entre dos versiones de una sesión gana la más reciente.
- **Apariencia**: nombre, color de hipertrofia (L–X), fuerza (J–V) y recomendaciones; 8 presets o color libre. El texto sobre el color se elige con `inkOn` → [[Sistema visual actual]].
- **Mostrar recomendaciones** → [[Recomendaciones opcionales]].

## 2026-12-24
- **Estilo**: galería con miniaturas de Gimnasio, Berserk, Uchiha, Uzumaki, Zoro, Piratas, Marina, Titanes, Exploradores y Alquimista; cambia al momento y cada uno recuerda sus colores. **Guardar como mi estilo** guarda base, colores y nombre (hasta 6; se renombran y borran) → [[ADR-010 Estilos visuales]].
- **Efectos** del estilo: Completos (con fondo vivo), Solo momentos o Apagados; **Sonido de efectos**, apagado de fábrica; y **Ver efecto** para probarlo sin entrenar. Se guardan en el respaldo (`fx`, `fxSound`). Gimnasio no lleva efectos.
- La vista se dividió en `StyleSection`, `SheetSection` y `BackupSection`.
