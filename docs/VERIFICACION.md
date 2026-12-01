## Casos manuales0.10.0

- A320/768/1024+ abrir Despiece, girar/ampliar3D, cambiar controles, desplazarse por lista, teclado/foco/Escape y exportación. Comprobar cierre/reapertura sin pérdida de recursos. QA real pendiente.
- Conjunto con tres instancias giradas de una pieza: fila/grilla separados por cajas; un representante conserva cantidad3. Ocultar no baja el total. Ver montaje original muestra las tres poses originales.
- Mueble completo: seleccionar receta, agrupar cajón/correderas/manija, mover bloque, desagrupar, cambiar dirección/signo y ΔXYZ. Comprados conservan clasificación y cantidades; Materiales y cortes permanece igual.
- Perfil en L con inglete: separar miembros conserva corte y posición; volver a pieza completa. Perfil con mecanizado posterior avisa y conserva cuerpos finales. Pieza con dos sólidos permite cuerpos separados; sólido fusionado permanece único.
- Catálogo sin instancias: una por definición. STL/superficie suave: presentación de malla completa con triangulación si no tiene aristas visibles; no se reconstruye jerarquía.
- Guardar dos vistas con cámaras/hojas diferentes, .proj3d/reabrir, deshacer/rehacer y eliminar. Editar una dimensión o posición invalida la vista; recalcular limpia referencias antiguas. Cambiar documento mientras prepara bloquea el resultado/exportación.
- Exportar BOM larga y advertencias largas a SVG/PDF: todas las hojas incluidas, sin pérdida por paginación. Nombres con comillas/markup/fórmulas deben renderizarse como texto. Archivo CSV con cantidades completas.
- Bloquear popup: error recuperable con exportación SVG disponible. Segundo contexto WebGL no disponible o perdido: SVG debe seguir utilizable. Conjuntos grandes: mensaje de límite, reducción de alcance/un representante.
- Verificar que geometría, mates, cámara del visor principal, cotas, masas, lista de corte y simulación no cambian por abrir/guardar/cerrar una vista. Estas comprobaciones reales no se sustituyen por DOM simulado.

## Casos manuales 0.9.0

- Abrir Muebles a320/768/1024+; desplegar las seis familias, recorrer con teclado, comprobar foco, scroll, referencias largas, estados de error y cierre. QA visual/dispositivo pendiente.
- Tableros1000×1500×500,2 estantes:2 cajones en hueco1,2 puertas en hueco2, ruedas100 mm, escuadras activas. Verificar laterales, fondo/testeros/fachadas de cajón, manijas, rieles,4 bisagras,4 ruedas y8 escuadras.
- Verificar altura total1500 mm, taladros/cazoletas, fachada en contacto con caja y ausencia de agujeros de rueda en tapa/estantes. Herrajes y manijas pueden sobresalir del perímetro del cuerpo.
- Repetir en mixto; revisar advertencia de montaje a metal y ausencia de mecanizados automáticos al tubo. Seleccionar0 estantes requiere hueco1.
- Cambiar a1 cajón y ancho1100; verificar IDs de funciones conservadas, guardar/reabrir, deshacer/rehacer. Volver a0 complementos conserva el mueble base.
- Forzar cajón demasiado alto, cazoleta más profunda que tablero, misma bahía puerta/cajón o apoyo más alto que cuerpo: mensaje recuperable y ningún cambio parcial. Corregir y reintentar.
- Fabricación: correderas2 pares, manijas4, bisagras4, ruedas4, escuadras8 en caso anterior. Insumos comprados no generan placas. Duplicar un riel externo bloquea la receta y compra pares enteros. Quitar todas las ruedas reduce su compra a0 con otras instancias presentes.
- Exportar manifiesto, CSV y ZIP; revisar cantidades, campos/referencias y advertencias parciales. Cambiar dimensiones/referencia del herraje requiere precio de la nueva especificación.
- Verificar en taller cazoletas/patrones, tornillos, unión de caja/fondo/fachada, adaptadores metálicos y capacidad de carga. No hay certificación ni simulación cinemática.

## Casos manuales 0.8.0

- A 320, 768 y 1024+ px: abrir Muebles, seleccionar receta, editar campos/uniones, recorrer con teclado, cerrar con Escape; comprobar scroll, foco y errores recuperables. QA visual pendiente.
- Crear tableros 1000×1500×400, espesor18, estantes2, tornillos Ø4×30, paso4.5, piloto3×15 y 2 por borde. Verificar 16 tornillos, agujeros pasantes/pilotos y exportación local JSON.
- Actualizar ancho1400 y estantes4; comprobar IDs de tapa/fondo/laterales, deshacer/rehacer, guardar y reabrir .proj3d. Cambiar origen XYZ desplaza el conjunto.
- Editar lateral individualmente, fijar/mover instancia, agregar relación/acción o duplicarla fuera del mueble: verificar bloqueo y recuperación por Desvincular sin perder geometría.
- Mixto con 2 estantes, 120 mm de cordón por unión: 24 encuentros y 2.88 m declarados. Verificar barras y miembros del JSON.
- Guardar precio de tornillos, cambiar cantidad de estantes y recalcular: cantidad nueva, mismo precio. Cambiar diámetro/longitud: precio pendiente. Verificar advertencias parciales CSV/JSON.
- Validar taladros, fijación de fondo/tablero-metal y resistencia en taller antes de producción. No hay validación GPU/dispositivo/taller automatizada.

# Casos vigentes 0.3.0

Automáticos: `npm test`; `node scripts/check-hopper-air.mjs` para conjunto a escala con carga y aire; `node scripts/benchmark-hopper.mjs` para primeros pasos de tamaño real (puede tardar y consumir >500 MiB).

Manuales pendientes en navegador:
1. Revisar el panel CAD y partículas a 320/768/1024+ px, foco, scroll y recuperación de errores.
2. Elegir caras/aristas de sólidos y de mallas: consultas exactas sólo en B-Rep; verificar que piezas ocultas no capturen selección.
3. Alinear dos instancias con giro y separación, cancelar, aplicar, deshacer/rehacer, guardar/reabrir. Cambiar el proyecto durante la consulta invalida la vista previa.
4. Seccionar un tubo: hueco visible y área descontada; abrir DXF en otro CAD y comprobar unidades. Caras extremas y contornos abiertos deben informar error.
5. Carga completa: esperar asentamiento en tiempo simulado, abrir y comparar aire apagado/activo. Aro de sección rojo/verde, masa por sección separada de retirada del dominio. Cerrar no teletransporta partículas descargadas.
6. Detener durante colisiones, siembra y paso lento debe recuperar la interfaz. Guardar/recargar conserva parámetros, no el estado instantáneo.

Las notas anteriores siguientes se conservan como histórico.

# Verificación de entrega

## Automatizada

Ejecutar `npm test`. Incluye las pruebas existentes y regresiones de:

- error de worker antes/después de ready y cancelación;
- archivo inválido, versión desconocida, referencias, dependencias y SVG;
- restricciones incompatibles, relaciones cíclicas y datos originales inmutables;
- volumen de rosca individual/conjunto;
- loft, vaciado, barrido y STEP ida/vuelta;
- mallas solo malla instanciadas/exportadas y rechazo de STEP incompatible;
- geometría GPU compartida, transformaciones, colisión del mundo y restauración de pose;
- servidor gzip, ETag, rutas inválidas y permanencia del proceso.

El runner escribe un resumen de archivos aprobados/fallidos y retorna código no cero si alguno falla. No sustituye una comprobación visual de UI.

## Manual, navegador real

1. Arrancar `npm start` y abrir localhost:5174. Esperar construcción inicial y estado de guardado.
2. En 320, 768 y 1024 px verificar visor visible, barra desplazable, paneles Proyecto/Propiedades, cierre de paneles y controles sin overflow lateral del documento.
3. Abrir biblioteca, ayuda, importación y revisiones: Tab/Shift+Tab deben mantenerse en el diálogo; al cerrar, el foco vuelve al control de origen.
4. Modificar una pieza; deshacer/rehacer. Agregar, duplicar, mover y quitar instancias y repetir. El boceto debe reabrirse tras deshacer si aún existe.
5. Importar archivo inválido: conservar proyecto actual. Intentar archivo mayor a 100 MiB: error con acción de reducirlo.
6. Bloquear IndexedDB o agotar cuota: estado Error al guardar y botón Reintentar. Recuperar motor no debe continuar si el guardado falla.
7. Crear al menos dos revisiones separadas 30 s; restaurar una; eliminar revisiones y comprobar que el documento actual sigue abierto.
8. Exportar una rosca real desde Pieza y Conjunto; comparar en CAD externo. Modificar una dimensión y exportar inmediatamente: debe salir la dimensión nueva.
9. Agregar tres instancias de una pieza; comprobar posiciones, orientación, mover/volver, motor y partículas sin perder colocación.
10. Probar cámara ortográfica, zoom, vistas y corte X/Y/Z. Desactivar corte. Medir dos puntos y separación mínima entre dos sólidos del conjunto.
11. Importar STL grande como solo malla; instanciar y exportar STL/3MF. STEP/planos y bloqueo preciso de choque deben mostrar su limitación.
12. Crear restricciones sobre círculos y guías. Introducir una contradicción y corregirla: error visible sin exportar geometría parcial.
13. Crear relaciones por origen/ejes; fijar una referencia. Crear ciclo o intentar mover instancia fija por relación: rechazar y conservar el estado previo.
14. Importar STEP de proveedor. Crear loft con dos contornos, vaciado de caja y barrido de círculo por trayectoria perpendicular inicial.
15. Simular, pausar, reanudar, cambiar parámetros y descargar informe JSON. Comparar dos referencias. Cambiar geometría durante una corrida: debe detenerse e invalidar lectura actual.
16. Activar movimiento reducido del sistema y navegar sólo con teclado. En Android comprobar gestos de cámara y selección con dedo.

## Uniones de conductos (0.2.1)

- Unir tres tramos huecos consecutivos, reiniciar aire calculado y comparar sensores antes/después de cada junta. Verificar que la boca de salida siga abierta.
- Deshacer la unión: las instancias originales y sus posiciones deben recuperarse; las piezas originales nunca se borran del catálogo.
- Separar un tramo y repetir: la app debe avisar sin reemplazar ninguna instancia. Alinear con Separación mínima/Mover y volver a unir.
- Seleccionar una malla, un ID inexistente o un segmento animado: error explícito sin modificación del conjunto.
- Repetir con calidad de aire alta para distinguir discretización de una separación física. No inferir estanqueidad sólo de los marcadores.

## 0.2.2 — Casos adicionales

Automático: `node tests/hopperFill.test.mjs`; cono del proyecto real válido/conservación de volumen, carga 25/50/100 %, masa y reinicio con tamaño nuevo. `npm test` cubre regresiones existentes.

Manual pendiente en navegador real:
1. Abrir el ejemplo según `examples/LEEME.md`; verificar representación interior sin material en patas/exterior.
2. Observar el progreso de asentamiento y activación posterior de aire/transferencia. Detener durante la preparación debe recuperar controles.
3. Cambiar porcentaje/radio, reiniciar y comprobar nueva carga; guardar/recargar y comprobar parámetros. Un radio mayor no debe aplicarse hasta reiniciar.
4. Comparar aire apagado/encendido y entradas por caudal/presión con parámetros medidos; sensores para salida real, no confundir retirada del dominio con cruce por boca.
5. Error recuperable para tolva móvil, líquido, selección ausente o geometría con operaciones fallidas.
6. Panel, tabulación y scroll a 320/768/1024+ px; sin validación visual automatizada en esta entrega.


Integración reproducible del conjunto recibido: `node scripts/check-hopper-air.mjs`. Comprueba construcción sin errores, resolución inicial del aire, deposición porosa, coordenadas finitas y masa durante 0,5 s simulados. No verifica caudal experimental ni vaciado completo.


## Casos 0.5.0

Automáticos: `fabrication.test.mjs` (esfera, perfiles, medidas, DXF y rebajes), `fabricationPanel.test.mjs` (render de controles), `laserPanel.test.mjs` (descarga/lote y revisión), más suite existente.

Navegador: crear esfera, cambiar diámetro/centro, mover, deshacer y guardar/reabrir; crear engranaje, editar juego/cabeza/pie y diámetro de medición; elegir cara de chapa y revisar SVG; descargar DXF/lote y comprobar CSV/exclusiones. Confirmar errores para esfera/STL sin B-Rep, rebaje, perfil degenerado y referencia antigua. Revisión 320/768/1024+ según disponibilidad de entorno.

Despliegue: conservar `.nojekyll` y fuente GitHub Pages existente; comprobar ejecución `pages build and deployment`, marcador `elcad-version=0.5.0` y recursos de módulos/WASM en la URL publicada. No cambiar permisos ni audiencia.

## Casos 0.6.0

Automáticos: `sketchEditing.test.mjs`, `sketchEditingUI.test.mjs`, `sketchEditingKernel.test.mjs`. Cubren intersecciones exactas, tangencias, recorte/división de círculos, orientación de arcos al unir, línea extendida, solapes/ramificaciones, recuperación después de perfil abierto, área B-Rep de 200 mm² y semicírculo, DXF con bulge, persistencia, restricciones y undo/redo. Las pruebas UI ejecutan métodos/eventos con canvas simulado; no verifican layout/GPU.

Manuales pendientes en navegador con WebGL, a 320/768/1024+ px: abrir proyecto anterior; dibujar rectángulo cruzado por círculo; recortar ambos; cerrar/unir; extruir y descargar DXF; Ctrl+Z/Ctrl+Y; guardar/reabrir; comprobar barra desplazable, mensajes y focus. Validar el DXF en CAM antes de fabricar.

## Casos 0.6.1

Automáticos: `entityGroups.test.mjs` cubre fila/círculo/elipse, original incluido, persistencia, nombre inválido, desagrupado, limpieza al borrar/recortar/unir, repetir un miembro, validación de referencias y undo/redo. Comprueba volumen/caja B-Rep idénticos antes/después de desagrupar. `entityGroupsPanel.test.mjs` comprueba carpetas lazy, estado de plegado tras rerender, separación por pieza, renombrado como texto y desagrupado.

Pendiente manual a 320/768/1024+ px: crear una repetición de 24 elementos, desplegar con teclado, editar miembro, plegar, refrescar por una edición, renombrar, borrar un miembro, guardar/reabrir, desagrupar y Ctrl+Z. Confirmar foco visible y contador. El DOM simulado no valida layout/GPU real.

## Verificación 0.7.0

`manufacturing.test.mjs`: conservación, guillotina sin solapes, sierra/saneo, orientación fija/giro, bloques y desconocidos. `furnitureManufacturing.test.mjs`: muebles de 2400×2200×600 mm, B-Rep sin interferencias en los casos probados, cantidades globales, bloques/cortes, guardado, 64 definiciones y agregado sin borrar el proyecto. `manufacturingPanel.test.mjs`: eventos CSV/ZIP/configuración, exclusiones, cálculo obsoleto, extracción fallida y generador.

Pendiente manual: prueba de aceptación en MUEBLES_Y_FABRICACION.md; responsive 320/768/1024+, croquis y cortes en taller, proveedores/materiales reales y estructuras con cargas. DOM y kernel Node no sustituyen GPU ni validación industrial.
