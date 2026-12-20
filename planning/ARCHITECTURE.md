# HomeLab · Arquitectura y continuidad

El Lab se publica de forma independiente. La etapa 1 reutiliza la aplicación Next.js y los activos locales. El catálogo se obtiene de JSON local. Los adaptadores de Notion de las aplicaciones de contenido no intervienen en este flujo.

## Contratos

| Entrada | Transformación | Consumidores |
| --- | --- | --- |
| `infrastructure.json` y `connections.json` | `buildInfraTree`, `treeToReactFlow`, `spaceColumns` | Diagrama y editor |
| `status.json` | `getStatus` por ID con alternativa unknown | Nodo, leyenda e inspector |
| `views.json` | `applyView` incluye ancestros y los descendientes configurados | Mapa, búsqueda e inventarios filtrados |
| `lab-layouts` | `layoutStorage.ts` guarda posiciones por ID en el navegador | Hasta cinco diseños guardados |
| `lab-background-color`, `lab-background-pattern`, `cookiesAccepted` | Preferencias locales | Lienzo y aviso de almacenamiento |
| `/api/chat` y `/api/generate-topology` | Solicitudes POST a los servicios de IA configurados | Asistente y generador |
| `/api/save-infrastructure` y `/api/save-connections` | Dos operaciones POST con escritura local | Edición administrativa |

## Riesgos para la siguiente etapa

1. **Acceso administrativo.** El cliente usa una variable pública para la contraseña y conserva `isAdmin` en el navegador. Trasladar la autenticación al servidor y comprobar la autorización en cada operación de escritura. Planificar la rotación de la credencial al cambiar el mecanismo.
2. **Escritura parcial.** Una actualización puede guardar la topología y fallar al guardar las conexiones. Preparar ambos conjuntos, validar IDs y referencias y publicar una versión completa recuperable. Confirmar que el alojamiento permite persistir los cambios.
3. **Datos importados.** Vincular cada estado al origen de la topología. Si el usuario importa un diagrama con un ID conocido, mostrar unknown hasta disponer de un estado propio. Validar también ciclos, duplicados y referencias al importar.
4. **Coste de lectura.** Medir la carga del resaltador de código y el editor en la primera visita antes de dividir los módulos. Comparar el tiempo hasta poder abrir una ficha y el coste al entrar por primera vez en Docs.

El [roadmap](ROADMAP.md) separa estas propuestas de los cambios de interfaz ya realizados.
