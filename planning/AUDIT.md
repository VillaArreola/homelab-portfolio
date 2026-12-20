# HomeLab · Auditoría local

**20 de diciembre de 2026** · Repositorio `homelab-portfolio`, revisión inicial `40522ff` en `master`, sin cambios locales. Aplicación Next.js con React Flow, Tailwind y Lucide. La tarea principal es localizar un sistema del laboratorio personal, entender su función y volver al mapa sin perder el diseño.

La auditoría global del 17 de diciembre cubría cuatro aplicaciones. Este informe amplía el análisis al Lab usando los mismos criterios. Se revisaron el código y los datos locales. Las cifras de la simulación `VILLA-ECOSYSTEM/planning/LAB-propuesta.html` corresponden a `4c67218`. No se midió producción.

## Qué cambió desde la propuesta

En `40522ff`, `CanvasControls.tsx` ya permite centrar, encuadrar, recuperar el mapa y ajustar un filtro que quedó fuera de vista. El mínimo de zoom es 0,01. `spaceColumns` en `src/lib/treeToFlow.ts` tiene en cuenta las medidas y conserva las posiciones manuales. El selector ya tiene nombres accesibles y el chat parte cerrado. La cifra histórica de un nodo completo a 320 px no describe esta revisión.

## Hallazgos en la revisión inicial

| ID | Impacto en la tarea | Evidencia local | Cambio de etapa 1 |
| --- | --- | --- | --- |
| H1 | En móvil se pierden los enlaces a otros sitios y a las condiciones. El nombre del producto se oculta. | `Header.tsx` oculta la navegación hasta md y el nombre hasta sm. `/architecture` carece de cabecera. | Marca VA, salto al contenido y menú Sites compartidos. Acceso a KB y a las rutas locales. |
| H2 | La ficha se puede cerrar visualmente sin retirar sus controles del recorrido del teclado. El panel ampliado deja muy poco espacio al mapa. | `LabDiagram.tsx` mantiene la selección al pulsar el fondo. `NodePanel.tsx` usa anchos de 700 y 800 px y oculta el cierre en escritorio. | Diálogos en móvil, cierre explícito, Escape, foco y anchos según espacio disponible. |
| H3 | Un visitante puede interpretar datos guardados como un incidente actual. | La cabecera dice “System Online”. Los metadatos anuncian monitorización en directo. `InfraNode.tsx` infiere “Check Storage” por nombre y estado. | Mostrar el estado guardado, su recuento por filtro y el origen temporal de los datos. Retirar la causa inferida. |
| H4 | Con teclado no se puede abrir una fila del inventario. En móvil desaparecen columnas y el selector puede cubrir filas. | `HardwareTable.tsx` y `ServicesTable.tsx` utilizan clic en fila, columnas ocultas y un contenedor recortado. | Botones por nombre, cabeceras de fila y columna, desplazamiento dentro de la tabla y controles fuera de las filas. |
| H5 | Buscar en edición carece de lista y feedback cuando no hay resultados. Limpiar puede perder el foco. | `Toolbar.tsx` presenta el explorador solo en Explore y el botón Limpiar desaparece tras usarlo. | Resultados junto al campo en ambos modos, recuento anunciado y foco en la búsqueda. |
| H6 | El aviso cubre controles y el reinicio puede borrar diseños sin confirmación. El almacenamiento bloqueado interrumpe la carga de preferencias. | `CookieBanner.tsx`, `LabDiagram.tsx` y `layoutStorage.ts`. | Franja en el flujo, preferencias en memoria si falla el almacenamiento, aviso de error y confirmación de Reset All. |

## Contenido de referencia

Los archivos `src/data/infrastructure.json` y `status.json` contienen 16 nodos con 12 en estado up, 1 down y 3 off. El estado se busca por ID. Una topología importada con IDs coincidentes puede heredar indicadores del laboratorio. La [etapa 2](ROADMAP.md#etapa-2--arquitectura) contempla separar esos orígenes.

Las rutas públicas locales son `/`, `/architecture`, `/terms`, `/llms.txt` y `/sitemap.xml`. El inventario de rutas de API y el flujo de datos están en [Arquitectura](ARCHITECTURE.md).
