# Villa Lab · Hoja de ruta

**20 de diciembre de 2026** · Implementación local en `feat/homelab-etapa-1`, sobre `40522ff`. El punto de partida es el plan del ecosistema y la propuesta específica del Lab. La [auditoría](AUDIT.md) distingue el comportamiento previo de los cambios de esta rama.

## Etapa 1 · Experiencia visual y funcional

| Prioridad | Trabajo implementado | Criterio de aceptación pendiente en navegador |
| --- | --- | --- |
| H1 · Destinos | [Cabecera y firma VA](DESIGN-SYSTEM.md), Sites y navegación local | Desde las tres páginas, alcanzar los cuatro sitios, perfiles, correo y términos. Escape devuelve el foco a Sites. Revisar el destino final de cada enlace. |
| H2 · Orientación | Panel móvil, inspector acoplado, navegación de teclado y encuadre ajustado al nuevo espacio | Abrir Ubuntu Server con Enter, pasar por Overview, Docs y Config, cerrar con Escape y recuperar el foco. Tras arrastrar el mapa, Center conserva el porcentaje y Fit View permite ver el filtro entero. |
| H3 · Estado | Leyenda calculada y estados guardados en las fichas | Full Lab muestra 16 nodos. Cloud Services muestra 5. Proxmox VE indica down sin atribuirle una causa. |
| H4 · Inventarios | Controles independientes del contenido, columnas accesibles y apertura por nombre | Abrir una ficha en cada tabla, volver a la fila y recorrer las columnas sin desplazar el documento. Al abrir una URL de servicio solo se activa el enlace. |
| H5 · Búsqueda | Resultados por nombre o ID en Explore y Edit mode | Buscar Ubuntu, elegir el nodo, probar una consulta vacía de resultados y limpiar con Escape. Repetir con un filtro activo. |
| H6 · Recuperación | Aviso en el flujo, confirmación de reinicio, errores de almacenamiento e inventario sin JavaScript | Usar un perfil de prueba, guardar un diseño, mover la cámara y recargar. Cancelar Reset All conserva el diseño. Revisar el acceso con almacenamiento bloqueado y la lectura sin JavaScript. |

## Evidencia y cierre

- La compilación local con `npm run build` terminó con TypeScript y 11 de 11 entradas estáticas generadas. Se conservaron las rutas de página, el sitemap y las cuatro API.
- El cambio mantiene los JSON de datos, los contratos de API, los archivos de dependencias y las claves de almacenamiento. La revisión de código no sustituye la comprobación de interacción.
- Quedan pendientes las tareas de la tabla, las capturas y las mediciones comparables de carga. Usar 320 × 480, 390 × 844, 768 × 1024 y 1440 × 900, orientación horizontal y zoom del 200 %. Revisar teclado, movimiento reducido, foco y desbordamiento en Chromium y Firefox. Registrar por separado las pruebas en dispositivos físicos.
- Para comparar, usar la misma topología, navegador, almacenamiento y tamaño en la base y la rama. Anotar los nodos completos tras encuadrar, el tiempo hasta abrir una ficha y los errores por recorrido. Las mediciones de la propuesta de diciembre sobre `4c67218` solo sirven de antecedente.

## Etapa 2 · Arquitectura

Priorizar autorización en servidor y guardado conjunto de topología y conexiones. Seguir con el origen de los estados importados y medir la carga de los módulos de edición. Los riesgos, contratos y propuestas están en [Arquitectura](ARCHITECTURE.md).

## Reversión

Recuperar la versión anterior de la interfaz del Lab junto con sus estilos. La etapa 1 no requiere migración de datos. Conservar los JSON, las preferencias y los diseños del navegador. Reset All borra diseños y no sirve para revertir una versión.
