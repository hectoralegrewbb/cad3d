## Datos de los subconjuntos y archivos STEP

Los archivos STEP se leen y convierten en el navegador, sin envío a servidores. Se guarda el B-Rep y el nombre del archivo en la operación existente. Los subconjuntos guardan IDs de instancias, puntos locales y referencias a acciones, sensores, boquillas y alimentadores del proyecto. El emisor continuo puede guardar la referencia a un subconjunto. El lector valida IDs, vectores, límites y referencias antes de adoptar el documento. Los nombres se renderizan como texto.

El archivo de proyecto y el autoguardado local conservan los datos hasta que el usuario los quite o borre el proyecto. Las revisiones locales rotan hasta un máximo de diez y se pueden borrar desde la interfaz. Eliminar un subconjunto quita sus instancias y su escena asignada. Las definiciones de pieza se pueden quitar del catálogo con el control existente. Desagrupar conserva los elementos y elimina el vínculo del emisor. Las copias exportadas se eliminan desde el sistema de archivos.

## Despiece0.10.0: datos y fronteras

Sin cambios en autenticación, fetch, servidor, IndexedDB ni servicios externos. El nuevo estado utiliza el guardado existente.

| Dato | Ubicación | Lectores | Vida / eliminación |
|---|---|---|---|
| explodedViews: nombre, fingerprint, alcance, grupos, orden, ocultamiento, ajustes, cámara y hoja | Proyecto JSON/.proj3d, autoguardado y revisiones existentes | Validador, panel y coordinador | Hasta Eliminar vista/reemplazar documento; revisiones hasta rotación/borrado |
| Geometrías y posiciones de presentación | Memoria del worker/respuesta y escena aislada | Panel, visor de presentación y exportador | Se reemplazan al preparar otro alcance; cerrar elimina escena, observer, listeners y URLs; no se guardan en la receta |
| Láminas SVG/PDF y CSV | Descarga explícita o ventana de impresión | Usuario | Hasta borrar archivo/cerrar impresión |

Se limitan cantidad de vistas, referencias, miembros, grupos, tamaños y coordenadas; se rechazan modos desconocidos, números no finitos, duplicados y pertenencia a dos grupos. El origen se valida antes de construir. Datos obsoletos bloquean guardar/exportar; el resultado tardío de una preparación cerrada se descarta (no interrumpe una booleana nativa ya iniciada). Referencias antiguas pueden abrirse para recuperar/eliminar vistas sin bloquear el proyecto.

Texto mediante textContent o escapado SVG; CSV neutraliza fórmulas. La impresión contiene únicamente SVG escapado generado por el programa y estilos de hoja constantes. No se registran contenidos de proyectos ni credenciales. Los fingerprints no son controles criptográficos de seguridad ni identidad.

## Datos y validaciones 0.9.0

Sin cambios de auth, fetch, servidor, backend ni telemetría. La persistencia existente guarda estos datos; no se agregan bases ni servicios.

| Dato | Ubicación | Lectores | Retención / eliminación |
|---|---|---|---|
| accessories: medidas, cantidades, patrones, referencias y opciones | furnitureAssemblies[].spec en .proj3d/autoguardado/revisiones existentes | Estado, generador, UI, manifiesto | Hasta actualizar/quitar complemento, desvincular receta o borrar documento; revisiones hasta rotación/borrado |
| purchased: identificación de compra, unidad por instancia y fijaciones | parts[].part.meta, también .part3d y duplicados/exportaciones | Validador de parte y fabricación global | Conservado al desvincular; se elimina al borrar la definición/documento |
| Insumos automáticos y precios | manufacturing.extras al guardar configuración | Validador y panel existentes | Cantidades reextraídas al abrir; configuración hasta reemplazo/borrado |
| Operaciones y envolventes de apertura | Memoria del plan y manifiesto descargado | UI y usuario | Memoria hasta cierre; archivo hasta borrado manual |

Se rechazan tipos/rangos no finitos, cantidades excesivas, cazoletas fuera del espesor, patrones que no caben, huecos inexistentes, superposición de puertas/cajones y alturas incompatibles con apoyos. El lector valida también componentes comprados de archivos sueltos. Referencias se renderizan como texto; CSV/SVG mantienen escapes existentes. El plan no registra proyectos/referencias en logs. No certifica piezas ni valida identidad del proveedor.

## Datos y fronteras 0.8.0

Sin cambios en auth, servidor, fetch ni servicios externos. Se reutiliza persistencia existente.

| Dato nuevo | Dónde se guarda | Quién lo lee | Vida / eliminación |
|---|---|---|---|
| furnitureAssemblies: receta, colocación, roles y firmas de geometría | Proyecto JSON/.proj3d, autoguardado y revisiones existentes | Validador, generador, UI/app y manifiesto | Hasta desvincular, eliminar/reemplazar documento; revisiones hasta rotación/borrado existente |
| Insumos con auto/id | manufacturing.extras existente al guardar configuración | Validador y panel de fabricación | Recalculados al abrir; configuración hasta reemplazo/borrado; precio por SKU |
| Manifiesto de uniones/taladros | Memoria y JSON descargado a pedido | Usuario y herramientas de taller | Memoria hasta cerrar; descarga hasta borrado del usuario |

Se validan límites, tipos, dimensiones, IDs, roles, propiedad exclusiva y tamaños de firmas. Recetas con piezas ausentes/editadas pueden abrirse para recuperar el archivo: se bloquea su regeneración y se advierte en fabricación. Inputs de UI se normalizan de nuevo en core. Texto mediante textContent y exportación CSV con neutralización existente. No se registran datos del proyecto en logs.

# Seguridad y ciclo de vida de datos

## Estado de preparación del aire — 2026-11-16

`ParticleSim.initialAirSolve` guarda motivo, iteraciones y cambio residual de la preparación en memoria del worker. `airInfo().initialSolve` envía una copia al panel; se reemplaza al reconstruir/preparar el aire y se libera al destruir el simulador. No se agrega al formato del proyecto ni a IndexedDB. Las lecturas, filtros y disparos de presión se eliminan al reiniciar. No se cambia autenticación, almacenamiento ni acceso a red.

La aplicación sigue siendo local. No se agregó autenticación, nube ni envío de proyectos a servicios externos.

## Fronteras

Los proyectos se validan antes de sustituir el documento abierto: formato, versión, piezas, IDs, instancias, transformaciones y referencias. El límite de entrada es 100 MiB. Los contadores se reconstruyen a partir de IDs para no duplicarlos al continuar una edición legacy. Las 120 plantillas existentes se verifican con el lector nuevo.

La decodificación de mallas comprueba longitud de buffers, coordenadas finitas e índices. Los atributos SVG escapan comillas, además de los caracteres de texto. El evaluador no usa eval y sólo consulta parámetros propios. El CSV protege celdas de texto que puedan interpretarse como fórmulas.

El servidor estático restringe la raíz, métodos GET/HEAD, rutas mal codificadas y acceso a node_modules. Los errores de URL no terminan el proceso. Distribución usa ETag y gzip; desarrollo conserva no-store.

## Datos nuevos

| Dato | Ubicación | Lectores | Retención / eliminación |
|---|---|---|---|
| Revisiones | IndexedDB `elcad3d/docs`, clave `current:revisions` | Panel de recuperación | Máximo 10, cada 30 s; rotación, botón Eliminar revisiones o borrado del navegador |
| Restricciones | `features[].constraints` en pieza/proyecto | Core, kernel y editor | Hasta quitarlas, eliminar entidad dependiente o borrar documento |
| Relaciones / fijo | `project.mates`, `instances[].fixed` | Core, kernel y panel de conjunto | Hasta quitar relación/instancia/pieza o borrar documento |
| STEP importado | `features[].brep` y nombre de archivo | Kernel, panel contextual | Hasta eliminar operación o documento |
| Configuración, semilla y cambios de corrida | Memoria de RunRecorder; informe JSON sólo al descargarlo | Panel de simulación | Hasta reinicio, cierre o eliminación de referencias; hasta 3 referencias, hasta 100 cambios registrados |
| Historial global | Memoria DocumentStore | Interfaz | Hasta 100 snapshots o reemplazo de proyecto; se pierde al cerrar |

Las revisiones locales pueden fallar por cuota/privacidad del navegador. El estado de guardado muestra el fallo. La descarga de proyecto sigue siendo una copia independiente bajo control del usuario. No se registran tokens, credenciales ni contenido de archivos en logs de aplicación.

## Uniones 0.2.1

La unión guarda un B-Rep en una operación `step` existente, dentro del proyecto local y sus archivos/revisiones. Lo lee el kernel y se elimina al borrar la pieza o el documento. Los originales permanecen en el catálogo. La selección de segmentos y el estado ocupado son de sesión y no se guardan. El ID de fuentes retornado por el worker no se agrega al modelo.

## Datos de simulación 0.2.2

| Dato | Ubicación | Lectores | Vida y eliminación |
|---|---|---|---|
| Parámetros de aire/granos y carga inicial | `simulation` del proyecto (Conjunto) o de la pieza; archivo descargado, IndexedDB y revisiones existentes | Validador, panel y coordinador de arranque | Hasta reemplazar/eliminar el documento; las revisiones anteriores conservan su copia hasta su rotación o borrado |
| Máscara de cavidad, rank y nube | Memoria de worker geométrico, simulador y GPU | Reservorio y visor | Se libera al detener/reiniciar; no se serializa en proyecto |
| Masas y nivel de carga | Frames, RunRecorder; CSV/informe si se descargan | Panel, gráfico, exportación | Corrida/referencias en memoria; archivos exportados bajo control del usuario |

No se modifica auth ni fetch. Se usa el autoguardado existente, sin nuevo backend. Se validan rangos, vectores, modos y grilla al cruzar las fronteras de proyecto/worker. El servidor estático conserva sus controles existentes. Cambiar la configuración no guarda posiciones ni permite continuar una corrida tras recargar.



## Ciclo de vida 0.3.0

- Presupuesto, ejecución y disco de salida se guardan en `simulation.initialFill`, en archivos/autoguardado/revisiones existentes. Los leen validación, panel y worker. Duran hasta reemplazar/eliminar el documento; revisiones previas hasta su rotación o borrado.
- Posición/rotación aplicadas por alineación usan `instances[].pos/rot`, con historial y guardado existentes. No se almacena una referencia de cara persistente.
- BVH, partículas, bandera de primer cruce, contornos, inspección, firmas de vista previa y visibilidad viven sólo en memoria. Detener/reiniciar termina el worker de carga completa; cancelar/cambiar contexto descarta la vista previa. Los resultados exportados son archivos independientes bajo control del usuario.
- Rangos de presupuesto, medidas, vectores, caras y modos se verifican en sus fronteras. Se limita inspección/colisión a 300.000 triángulos por cuerpo y posiciones candidatas de carga a 12 millones. No se añade auth, backend, fetch ni telemetría.


## Datos 0.5.0

- `features[].diameter/x/y/z/mode` de esfera y `backlash/addendum/dedendum` de engranaje se guardan con la pieza, proyecto, autoguardado y revisiones existentes. Los leen validador, kernel y panel. Viven hasta borrar/cambiar la operación/documento; las revisiones hasta su rotación o borrado.
- Medidas teóricas elegidas, referencias, cara de corte, material y espesor de listado viven sólo en el panel de sesión. Al cerrar se descartan. DXF/ZIP/CSV descargados son copias bajo control del usuario.
- No se cambian auth, fetch, IndexedDB ni retención. No se transmite el proyecto para fabricar: los archivos se generan localmente. El despliegue conserva GitHub Pages público existente.
- Texto de nombres/material se renderiza con textContent; la vista SVG usa atributos numéricos. Se validan parámetros, medidas, referencias B-Rep, formatos, orden de contornos y vectores. CSV con escape de comillas y prefijo protector para fórmulas. Cambiar el proyecto bloquea descargar una preparación antigua.

## Datos de boceto 0.6.0

El único dato persistente adicional es `closed` booleano opcional en polilíneas. Vive con la entidad en el archivo .part3d/.proj3d y en el guardado local ya existente. Lo leen validación, editor, referencias y kernel; se elimina al borrar la entidad/proyecto o el guardado local. Coordenadas y bulge usan los campos existentes. Historial y previsualización son de sesión. Sin auth, fetch, endpoints ni almacenamiento nuevos.

Se validan extremos finitos, radios, tramos nulos, rangos, solapes y referencias antes del reemplazo. Edición interactiva: máximo 2000 entidades/10000 vértices; encadenado: 2000 cadenas; validación de un perfil nuevo: 2000 segmentos. Las restricciones impiden reemplazar una entidad referenciada. Los mensajes se renderizan con textContent.

## Metadatos de grupos 0.6.1

`entityGroups` vive en el boceto del archivo .part3d/.proj3d y en la persistencia local existente. Lo leen validación, comandos y panel; no lo usa el cálculo físico. Se elimina con Desagrupar, al borrar el último miembro o al borrar el boceto/proyecto. `counters.group` evita reutilizar IDs y se reconstruye al cargar. No cambia auth, fetch ni infraestructura de guardado.

Se validan nombres de 1 a 80 caracteres, tipos de repetición, IDs únicos, pertenencias existentes/exclusivas y límites (2000 grupos por boceto). Los nombres usan textContent. El plegado sólo vive en memoria del panel y se limpia al abrir otro proyecto.

## Fabricación 0.7.0

Datos nuevos: `project.manufacturing` contiene versión, moneda, formatos, piezas/brutos e insumos. Se guarda con .proj3d/autoguardado existente y se lee por validación/panel; se elimina con el proyecto o reemplazando su configuración. Los manuales pueden quitarse en UI. El historial es de sesión y permite revertir el cambio. Informes/croquis son descargas explícitas, sin envío remoto; no se agrega auth, fetch ni backend.

IDs y referencias de formato únicos, cantidades enteras (hasta 2000 expandidas), 200 formatos, dimensiones hasta 100000 mm, densidad/precio finitos y coherencia de espesores/volumen/minimos geométricos validados antes del worker y del guardado. Un precio/densidad desconocidos se conservan como null. El CSV protege valores textuales y SVG escapa etiquetas. URLs temporales de croquis se revocan al cargar, recalcular o cerrar. Consultas fallidas se registran como exclusiones, no como cero material.
