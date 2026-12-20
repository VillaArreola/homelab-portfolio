# HomeLab · Diseño de la etapa 1

La firma común es el monograma VA que ya incluye el Lab en `public/android-chrome-192x192.png`. Su SHA-256 coincide con el de `VSD/marca/VA-192.png`. Se presenta a 36 × 36 junto a Villa Lab. El diagrama, sus conexiones y el inspector identifican el producto.

## Decisiones de interfaz

- La cabecera y el menú Sites siguen el mismo orden. CTF usa Flag en violeta, Cheat Sheets usa SquareDashedBottomCode en azul y Knowledge Base usa BookOpen en ámbar. El enlace villaarreola.com cierra el grupo con Globe en verde esmeralda. La ruta `/architecture` sigue disponible por URL directa. Esta variante queda como candidata para los demás sitios.
- Reservar el cian `#67E8F9` para foco y navegación activa. Usar Geist para los nombres y Geist Mono para direcciones y cifras. El área de trabajo mantiene el fondo oscuro y el mapa admite preferencias de fondo.
- Mantener el selector Diagram, Hardware y Services en una fila propia. El botón de conversación muestra «Ask AI about the lab» cuando hay espacio y «Ask AI» en anchos reducidos. Los filtros, el estado guardado y la jerarquía de nodos viven en el explorador. El encuadre reserva espacio inferior para el zoom y el minimapa.
- En pantallas estrechas, abrir herramientas y fichas como diálogos. Acoplar las herramientas desde 64 rem y el inspector desde 48 rem. Mantener visibles Overview, Docs y Config, con selección anunciada. En las tablas, conservar los datos en un área desplazable con nombre.
- Hacer que Center conserve el zoom. Fit View encuadra los nodos del filtro. Las acciones de cámara nunca escriben posiciones. Reset All pertenece a edición y detalla su efecto antes de borrar.
- Tratar up, down, off y unknown como valores guardados. El color se acompaña de texto en la ficha y de recuentos en Explore. Los estados carecen de fecha y de comprobación en directo.

Véanse la [auditoría](AUDIT.md) y los [criterios de aceptación](ROADMAP.md).
