---
tags: [operacion, sync]
actualizado: 2026-12-02
fuente: [apps-script/Code.gs, README.md]
---
# Actualizar Code.gs

## Primera instalación
1. Crear una Google Sheet en Drive.
2. **Extensiones › Apps Script**, pegar `apps-script/Code.gs`.
3. **Configuración del proyecto** (engrane) › **Propiedades de las secuencias de comandos** › **Agregar propiedad**: `TOKEN` = frase secreta › Guardar.
4. **Implementar › Nueva implementación › Aplicación web**: Ejecutar como *Yo*, acceso *Cualquier persona*.
5. Copiar la URL `/exec` y conectarla en [[Ajustes]] con el TOKEN (una vez por dispositivo).

## Al cambiar el script
Pegar el código nuevo, guardar e ir a **Implementar › Gestionar implementaciones › (lápiz) Editar › Versión: Nueva versión › Implementar**. Sin versión nueva, la URL `/exec` sigue corriendo el código viejo; la app lo detecta (`serverOutdated`) y avisa en [[Ajustes]].

**Pendiente (2026-12-02): publicar la v3** (columna `variante`). Hasta entonces Ajustes avisa y la variante se guarda solo en el dispositivo.

Si se cambia el protocolo, subir `VERSION` en `Code.gs` y `SERVER_VERSION` en `lib/store.ts`. Ver [[Sincronización Google Sheets]].
