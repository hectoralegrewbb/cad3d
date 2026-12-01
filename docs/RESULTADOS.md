# Verificación vigente — 0.10.0 (2026-12-01)

Base main7c790b8c3343d193af6a09add126cc320672d4e2. Node24.22.3. **82/82 archivos de prueba aprobados en dos ejecuciones completas**; la segunda incluye el constructor frame con orden de transformación legacy conservado. Las comprobaciones finales adicionales del mueble completo, BOM paginada larga y lookup de grupos volvieron a pasar, junto con panel y objetos3D. Sintaxis/importaciones relativas en178 módulos; diff sin errores.

Nuevas pruebas: fila/grilla sin solapes en X/Y/Z; grupos que se mueven rígidamente; cantidades exactas con representantes/ocultamiento; transformaciones por instancia; estado fuente inmutable; guardado/reapertura de cámara/hoja/vistas; undo/redo y referencias obsoletas/duplicadas/inválidas.

Kernel nativo: dos cuerpos de una misma pieza, marco con ingletes,14 componentes de mueble mixto por miembros, malla completa, esfera sin aristas duras y pieza híbrida sólido+malla. El volumen de miembros con inglete coincide con el marco y la consulta conserva el área exportable del documento activo. Mueble completo de tableros con cajones, puertas, ruedas y escuadras: sin exclusiones, una entrada por instancia, cantidades conservadas, grilla sin solapes y documento original idéntico.

Exportación: SVG de aristas, PDF vectorial por impresión, listado y advertencias paginados; nombres largos y último marcador de advertencia presentes; escape de markup y neutralización de fórmulas CSV. UI DOM: guardar/exportar, grupos y ajustes vigentes, cierre durante preparación, errores recuperables, bloqueo de modelo/vista obsoletos y recalcular. Three.js sin GPU: geometría compartida, transformaciones correctas, datos de origen intactos y liberación de todos los recursos.

La suite previa de CAD, fabricación, muebles, aire, partículas, movimiento, gestos y planos pasa. No se verificó en GPU real/Android ni impresión física/PDF de navegador en esta ejecución; los tests de escena usan Three.js sin renderer y los de UI usan DOM simulado. QA real a320/768/1024+ pendiente en VERIFICACION.md. No se garantiza reconstrucción de componentes fusionados, ausencia de solapes en explosión heurística, secuencia de desmontaje ni cotas de fabricación.

---

# Verificación vigente — 0.9.0 (2026-12-01)

Base main 05031f291cf6c4e362961e26e37c5c5f43ecaa66. Node24.22.3: **78/78 archivos de prueba aprobados** en la suite completa. Después de los últimos cambios se repitieron los casos de complementos (incluyendo variantes, metadatos, patrones inválidos y guardado legacy), paneles de muebles/fabricación y exclusión láser; pasaron. Sintaxis/importaciones relativas en172 módulos; diff sin errores.

Geometría B-Rep: mueble de tableros y mixto1000×1500×500 con2 cajones,2 puertas,4 ruedas y8 escuadras sin errores ni interferencias. Altura total1500 y apoyo sobre0 dentro de tolerancia de caja0.02 mm. Casos adicionales: puerta única sin estantes, cajón sin manija/mecanizado, escuadras solas, mixto con patas y puerta, uniones atornilladas existentes. Volumen eliminado por cazoletas/tornillos/manijas,16 taladros de apoyo y2 de lateral de cajón coincide con cilindros analíticos.

Se verifican IDs por rol al cambiar ancho/cantidad, actualizaciones inmutables, undo/redo, guardado/reapertura con y sin accessories, desvincular sin perder compras y bloqueo por uso externo/cambio de referencia. Cantidades2 pares de rieles,4 manijas,4 bisagras,4 ruedas y8 escuadras en caso completo; pares enteros ante un riel adicional y cantidades reales al quitar ruedas. Las compras no se convierten en brutos.

UI DOM: seis grupos de parámetros, conservación al editar receta, error de ajuste sin aplicación parcial y recuperación; lote/selección láser excluyen compras y listan motivo sin consultar el kernel para ese componente. Suite previa de aire, movimiento, láser, bocetos, gestos y CAD pasó.

Estas pruebas no validan layout/GPU/dispositivos reales, catálogo de marca, montaje/resistencia ni taller. El informe es parcial si faltan fijaciones de caja/fondo/fachada de cajón o adaptación a metal. Las envolventes de apertura no son cinemática. Pasos manuales pendientes en VERIFICACION.md.

---

# Verificación vigente — 0.8.0 (2026-12-01)

Base main 87e5ae554fdfcbfd5c2159c80ac5f14e344f62d9. Node24.22.3: **76/76 archivos aprobados** en la suite completa. Después del endurecimiento final de receta obligatoria se repitió furnitureRegeneration y pasó. Sintaxis/importaciones relativas comprobadas en 170 módulos; diff sin errores.

Casos nuevos: IDs por rol al variar dimensiones/estantes; preservación del documento original y piezas ajenas; actualización de origen; undo/redo; persistencia JSON; bloqueo por geometría/material, movimiento/fijación, mates, acciones, piezas compartidas o ausentes; desvincular sin borrar. Topología mixta 0→2→0 estantes.

Kernel nativo: volumen eliminado por 8 pasos por lateral y 4 pilotos por definición horizontal coincide con cilindros analíticos. El conjunto probado no tiene errores ni interferencias. Se corrige el sentido de pilotos respecto a la convención hole existente, sin modificar kernel. Despiece: 16 tornillos para 2 estantes/2 por borde; 24 encuentros y 2.88 m declarados para mixto de 2 estantes y 120 mm por encuentro.

DOM simulado: selección/edición, bloqueo, desvincular/exportar, cantidad automática actualizada, precio del mismo SKU, rechazo de precio de otro SKU y CSV parcial con advertencias. Suite previa de aire, partículas, movimiento, láser, bocetos y gestos pasa. No equivale a validar layout/GPU/dispositivo real ni fabricación/resistencia; esas verificaciones siguen pendientes según VERIFICACION.md.

---

# Verificación vigente — 0.7.0 (2026-12-01)

Base main b99ed304a49ede5e1dd9a93c6777e915ac0cfc04, Node 24.22.3. **74/74 archivos de prueba aprobados** en la suite completa. Los casos finales adicionales de saneo de bloques, conservación del documento activo durante la medición y protección de informes se ejecutaron después y también aprobaron. Sintaxis/importaciones locales comprobadas en 168 módulos; diff limpio.

Muebles de tableros y mixtos 2400×2200×600 mm: recuadros exteriores correctos y cero interferencias B-Rep en los casos probados. Modelos previos conservados al agregar; cantidades por instancia; guardado/lectura de configuración; catálogo hasta 64 definiciones y rechazo de la 65. Una pieza grande que no entra en la placa de ejemplo se rechaza, sin dividirla automáticamente.

Cálculo: conservación de material en barras/placas/bloques, ancho de sierra, saneo, 15 lotes variados sin solapes, veto de giro por veta, desconocidos como null, bloque por pieza y cotización parcial. Pruebas UI de extracción/exclusiones, CSV/ZIP, datos guardados, resultado obsoleto y errores recuperables. Los croquis y el CSV neutralizan texto no confiable. Las pruebas existentes de tacto, aire, movimientos y CAD pasan.

La prueba estructural verifica interferencias geométricas, no resistencia, estabilidad ni cargas admisibles. Los formatos comerciales son entradas del usuario y ejemplos iniciales. La distribución es heurística de brutos rectangulares y no tiene óptimo garantizado ni nesting de contornos/CNC. Las pruebas UI usan DOM simulado; QA visual responsive/GPU, dispositivo y taller quedan pendientes. No se publica un benchmark de 64 piezas complejas ni se certifican propiedades del APM por denominación genérica.

---

# Verificación vigente — 0.6.1 (2026-11-19)

Base main `05be8e134d1326d2291397a89c38b610f8450b13`. Node 24.22.3. **70/70 archivos de prueba aprobados** en la suite completa. Casos finales específicos adicionales de undo/redo de renombrado/desagrupado también aprobados. Sintaxis/importaciones comprobadas en 160 módulos; diff sin errores.

Las pruebas nuevas cubren carpetas de fila/círculo/elipse, original incluido, guardado/reapertura, renombrado, desagrupado, limpieza al borrar/reemplazar y unión entre grupos, repetir un miembro, validación de referencias, contador e historial. El panel conserva el plegado tras rerender, separa estados por pieza, crea formularios de miembros sólo al abrir y renderiza nombres como texto. El sólido B-Rep conserva exactamente volumen y caja antes/después de desagrupar. La suite anterior de aire, partículas, movimiento, fabricación y edición de bocetos pasa.

Las pruebas del panel usan DOM simulado, sin layout ni GPU; revisión visual responsive y de teclado en navegador real pendiente. Pasos manuales en VERIFICACION.md. No se agrupan retroactivamente las entidades de proyectos anteriores ni se agrega asociatividad paramétrica entre copias.

---

# Verificación vigente — 0.6.0 (2026-11-19)

Base: main `002de4a86e798434dd882d73b575a57606ec8a7b`. Node 24.22.3. **68/68 archivos de prueba aprobados** en la suite completa. Casos adicionales finales de guardar/reabrir y cierre de arco también aprobados en pruebas específicas. Sintaxis/importaciones relativas comprobadas en 160 módulos; diff sin errores de espacios.

Tres archivos nuevos cubren recortar/partir/alargar/unir, tangencias y coincidencias, arcos limitados y su sentido al invertir, ausencia de relleno/cuerda fantasma, bloqueo de restricciones, rechazo de solapes/ramificaciones, guardado/lectura y undo/redo atómico. El kernel extruye una red de cuatro líneas con área exacta 200 mm², dos semicírculos como círculo y un semicírculo cerrado con recta; DXF conserva bulge y dimensiones 10×5 mm. Un perfil abierto se rechaza y el siguiente cálculo correcto funciona. La suite anterior de aire, movimiento, fabricación y biblioteca pasa.

Medición orientativa local: validar un polígono de 300 segmentos tomó 22 ms; no es garantía de rendimiento de otros dispositivos. Hay límites explícitos de cantidad y geometría, con error recuperable.

No se verificó visualmente GPU/layout real en esta entrega. El navegador de revisión utilizado para 0.5.0 tenía WebGL deshabilitado. Las pruebas UI de 0.6.0 simulan canvas/eventos y no sustituyen revisión responsive 320/768/1024+ ni CAM/cortadora. Los pasos manuales y limitaciones están en VERIFICACION.md y CHANGELOG.md.

---

# Verificación vigente — 0.5.0 (2026-11-19)

Base del repositorio: `991a3f97efd31c544bb7e675ea13dd82cd6d7b0d`. Node 24.22.3.

**65/65 archivos de prueba aprobados en la ejecución final completa.** Sintaxis e importaciones locales comprobadas en 159 módulos, sin errores; `git diff --check` limpio. La primera ejecución detectó un cambio de texto en el error legacy de engranaje puntiagudo: se conservó la validación nueva y se restauró el mensaje esperado; la ejecución final pasa.

Casos nuevos: volumen/corte/movimiento/guardado de esfera; espesor y hueco teóricos, juego por rueda; separación B-Rep conocida de 40 mm; perfil de chapa con agujero; rebaje detectado como no uniforme; exclusión de esfera sin cara plana; DXF R12/R2000 reimportados; elipse con discretización adaptativa; círculo dividido y orden interior/exterior; controles de medición, lote y revisión de sólidos complejos. El caso añadido de cara inclinada 20° conserva 80×40 mm y pasó con el código final.

La revisión visual del sitio anterior al despliegue encontró WebGL deshabilitado en el navegador de revisión (`GL_VENDOR/GL_RENDERER = Disabled`); no se pudo verificar render 3D ni layout real en ese entorno. No es evidencia de un fallo del sitio para navegadores con WebGL. Los tests DOM verifican eventos y estados, no GPU o responsive. La validación 320/768/1024+ y la prueba en CAM/cortadora siguen pendientes.

La extracción de una cara no desarrolla chapa. Volumen/área/espesor es un filtro de consistencia, no prueba suficiente de extrusión uniforme. Splines/elipses se aproximan adaptativamente con objetivo 0,02 mm; dentado conserva el muestreo de la geometría existente. Sin nesting ni kerf automático.

```text
PASS actions.test.mjs
PASS advanced.test.mjs
PASS airInlet.test.mjs
PASS airParticles.test.mjs
PASS airPreparation.test.mjs
PASS airSlice.test.mjs
PASS airSolver.test.mjs
PASS airflow.test.mjs
PASS batchMesh.test.mjs
PASS belt.test.mjs
PASS cadTools.test.mjs
PASS corners.test.mjs
PASS dimText.test.mjs
PASS drag.test.mjs
PASS drawing.test.mjs
PASS dwgImport.test.mjs
PASS dxfImport.test.mjs
PASS fabrication.test.mjs
PASS fabricationPanel.test.mjs
PASS frame.test.mjs
PASS frameGeometry.test.mjs
PASS gear.test.mjs
PASS gearPair.test.mjs
PASS granular.test.mjs
PASS hardening.test.mjs
PASS holes.test.mjs
PASS hopperFill.test.mjs
PASS inspection.test.mjs
PASS kernel.test.mjs
PASS kernelService.test.mjs
PASS kinematics.test.mjs
PASS laserPanel.test.mjs
PASS library.test.mjs
PASS libraryScenes.test.mjs
PASS massProps.test.mjs
PASS meshOnly.test.mjs
PASS meshSimplify.test.mjs
PASS motion.test.mjs
PASS motionControl.test.mjs
PASS motors.test.mjs
PASS move.test.mjs
PASS moveSnap.test.mjs
PASS particles.test.mjs
PASS pcg.test.mjs
PASS pressureSensor.test.mjs
PASS products.test.mjs
PASS recorder.test.mjs
PASS reference.test.mjs
PASS rigid.test.mjs
PASS rotor.test.mjs
PASS rotorDynamics.test.mjs
PASS scene.test.mjs
PASS screw.test.mjs
PASS server.test.mjs
PASS shapeOps.test.mjs
PASS sketch.test.mjs
PASS sketchDistance.test.mjs
PASS sprocket.test.mjs
PASS stlImport.test.mjs
PASS thread.test.mjs
PASS transmission.test.mjs
PASS turn.test.mjs
PASS viewerShared.test.mjs
PASS views.test.mjs
PASS weld.test.mjs
RESULTADO: 65/65 archivos aprobados
```

---

Histórico de entregas anteriores:

# Resultados vigentes — 0.3.0

Fecha: 2026-11-06. Node 24.22.1.

- Suite general: **57/57 archivos aprobados**. Se agregó después `cadTools.test.mjs`, aprobado, para eventos de vista previa, aplicar/cancelar, centro de sección e invalidación. Total de archivos de prueba actuales verificados: **58**. Las últimas ampliaciones de hopperFill, inspection y viewerShared se verificaron por separado; sin fallos.
- Sintaxis e importaciones locales verificadas en 138 módulos fuente, sin errores.
- Carga física: 0/25/50/100 %, retención cerrada, descarga por gravedad sin emisión, masa, rechazo de presupuesto insuficiente, primer cruce por sección finita sin duplicados y chapa de 0,2 mm contra SDF de 4 mm: aprobados.
- CAD: sección de caja de 10×20 mm da 200 mm² y perímetro 60 mm; tubo descuenta el hueco; DXF exportado se reimporta. Radio, longitud y área B-Rep, cara de instancia rotada/trasladada, alineación con giro adicional, historial y serialización: aprobados.
- Visor: ocultar/restaurar y previsualizar/cancelar conservan las matrices base; prueba sin GPU.
- Integración de `Tolva_prueba_escala.proj3d`: solver calculado activo sin fallback, toda la carga participa, aire/descarga habilitados después del intervalo previo, coordenadas finitas y masa conservada durante los primeros 0,32 s simulados. No es prueba de vaciado completo.

## Costo del conjunto recibido

Benchmark de los primeros 3 pasos con refinamiento de triángulos: **487.580 partículas**, ~550 MiB RSS, 2,6–3,0 s reales por paso de 1/60 s simulado. Ningún centro fuera de la envolvente lateral en esos primeros pasos; 0 salidas y masa contable conservada. Son mediciones de este entorno, no garantía de FPS ni estabilidad del vaciado completo. La compactación aumenta el costo.

También se ejecutaron 125 pasos con la versión previa del contacto SDF dentro de este desarrollo: conservó la masa, pero no se usa ese resultado como validación de la versión final de contactos. El benchmark reproducible vigente usa los 3 primeros pasos, para evitar presentar una validación más extensa de la que se completó con el motor final.

## Pendiente / alcance

El navegador de revisión no pudo acceder al servidor local (conexión rechazada). No se completó QA visual real, responsive o IndexedDB interactivo; los eventos de UI se verifican con un DOM mínimo sin layout. Ver VERIFICACION.md para pasos manuales.

La dinámica PBD y el aire son aproximados. No se certificaron puentes, presión de toda la carga, caudal industrial, descarga completa del conjunto real ni estanqueidad de sus uniones. El porcentaje efectivo y la masa inicial proceden de las partículas realmente colocadas.

```text
PASS actions.test.mjs
PASS advanced.test.mjs
PASS airParticles.test.mjs
PASS airSlice.test.mjs
PASS airSolver.test.mjs
PASS airflow.test.mjs
PASS batchMesh.test.mjs
PASS belt.test.mjs
PASS corners.test.mjs
PASS dimText.test.mjs
PASS drag.test.mjs
PASS drawing.test.mjs
PASS dwgImport.test.mjs
PASS dxfImport.test.mjs
PASS frame.test.mjs
PASS frameGeometry.test.mjs
PASS gear.test.mjs
PASS gearPair.test.mjs
PASS granular.test.mjs
PASS hardening.test.mjs
PASS holes.test.mjs
PASS hopperFill.test.mjs
PASS inspection.test.mjs
PASS kernel.test.mjs
PASS kernelService.test.mjs
PASS kinematics.test.mjs
PASS library.test.mjs
PASS libraryScenes.test.mjs
PASS massProps.test.mjs
PASS meshOnly.test.mjs
PASS meshSimplify.test.mjs
PASS motion.test.mjs
PASS motors.test.mjs
PASS move.test.mjs
PASS moveSnap.test.mjs
PASS particles.test.mjs
PASS pcg.test.mjs
PASS products.test.mjs
PASS recorder.test.mjs
PASS reference.test.mjs
PASS rigid.test.mjs
PASS rotor.test.mjs
PASS rotorDynamics.test.mjs
PASS scene.test.mjs
PASS screw.test.mjs
PASS server.test.mjs
PASS shapeOps.test.mjs
PASS sketch.test.mjs
PASS sketchDistance.test.mjs
PASS sprocket.test.mjs
PASS stlImport.test.mjs
PASS thread.test.mjs
PASS transmission.test.mjs
PASS turn.test.mjs
PASS viewerShared.test.mjs
PASS views.test.mjs
PASS weld.test.mjs
RESULTADO: 57/57 archivos aprobados
PASS cadTools.test.mjs (adicional después de la suite)
```

---

Resultados históricos anteriores; el reservorio 0.2.2 fue sustituido.

# Resultados — 0.2.2

Fecha: 2026-11-03. Node 24.22.1.

- Suite completa: **56/56 archivos aprobados**. Después de las últimas validaciones se repitieron hopperFill, hardening y recorder: aprobados.
- Sintaxis e importaciones locales: 133 módulos fuente, sin errores.
- Cono del proyecto recibido: B-Rep válido con volumen entre 550000 y 575000 mm³; se conserva la validación estricta.
- Cargas 25/50/100 %, carga vacía, reinicio con radio nuevo, parámetros inválidos, resistencia porosa y balance de masa: aprobados. El original permanece intacto.
- Integración del conjunto completo (`scripts/check-hopper-air.mjs`): sin errores de construcción, solver calculado activo sin fallback, deposición del reservorio y coordenadas finitas durante 0,5 s simulados. Cavidad estimada 96,33 L, masa inicial 153,17 kg con arena a fracción sólida 0,6. El balance contable cierra con tolerancia 1e-7 kg. Estos valores no constituyen una medición de capacidad o caudal.
- Chromium está instalado, pero no pudo iniciarse por restricción de sockets del entorno. QA visual, responsive y persistencia interactiva en navegador quedan pendientes según VERIFICACION.md.

El modo nuevo no simula las tensiones mecánicas de todo el lecho ni predice puentes o descarga espontánea. No se verificó el vaciado completo, la estanqueidad del conjunto original ni un caudal experimental.

```text
PASS actions.test.mjs
PASS advanced.test.mjs
PASS airParticles.test.mjs
PASS airSlice.test.mjs
PASS airSolver.test.mjs
PASS airflow.test.mjs
PASS batchMesh.test.mjs
PASS belt.test.mjs
PASS corners.test.mjs
PASS dimText.test.mjs
PASS drag.test.mjs
PASS drawing.test.mjs
PASS dwgImport.test.mjs
PASS dxfImport.test.mjs
PASS frame.test.mjs
PASS frameGeometry.test.mjs
PASS gear.test.mjs
PASS gearPair.test.mjs
PASS granular.test.mjs
PASS hardening.test.mjs
PASS holes.test.mjs
PASS hopperFill.test.mjs
PASS kernel.test.mjs
PASS kernelService.test.mjs
PASS kinematics.test.mjs
PASS library.test.mjs
PASS libraryScenes.test.mjs
PASS massProps.test.mjs
PASS meshOnly.test.mjs
PASS meshSimplify.test.mjs
PASS motion.test.mjs
PASS motors.test.mjs
PASS move.test.mjs
PASS moveSnap.test.mjs
PASS particles.test.mjs
PASS pcg.test.mjs
PASS products.test.mjs
PASS recorder.test.mjs
PASS reference.test.mjs
PASS rigid.test.mjs
PASS rotor.test.mjs
PASS rotorDynamics.test.mjs
PASS scene.test.mjs
PASS screw.test.mjs
PASS server.test.mjs
PASS shapeOps.test.mjs
PASS sketch.test.mjs
PASS sketchDistance.test.mjs
PASS sprocket.test.mjs
PASS stlImport.test.mjs
PASS thread.test.mjs
PASS transmission.test.mjs
PASS turn.test.mjs
PASS viewerShared.test.mjs
PASS views.test.mjs
PASS weld.test.mjs
RESULTADO: 56/56 archivos aprobados
```

---

# Resultados de verificación — 0.2.1

Fecha: 2026-11-03. Runtime: v24.22.1.

**55/55 archivos aprobados.** Sintaxis e importaciones locales verificadas en 130 módulos; sin fallos.

La prueba nueva confirma que tres tubos se convierten en un único sólido, conserva el volumen del material y el hueco interior, y que las membranas de aire cierran la pared de ambas juntas. También cubre rechazo de separaciones y saltos largos/diagonales de los marcadores a través de las paredes.

La escena de la captura no fue reproducida: no se recibió su .proj3d. Los resultados verifican los casos de regresión y no certifican la estanqueidad de esa escena concreta. Sigue pendiente QA visual real de la interfaz.

```text
PASS actions.test.mjs
PASS advanced.test.mjs
PASS airParticles.test.mjs
PASS airSlice.test.mjs
PASS airSolver.test.mjs
PASS airflow.test.mjs
PASS batchMesh.test.mjs
PASS belt.test.mjs
PASS corners.test.mjs
PASS dimText.test.mjs
PASS drag.test.mjs
PASS drawing.test.mjs
PASS dwgImport.test.mjs
PASS dxfImport.test.mjs
PASS frame.test.mjs
PASS frameGeometry.test.mjs
PASS gear.test.mjs
PASS gearPair.test.mjs
PASS granular.test.mjs
PASS hardening.test.mjs
PASS holes.test.mjs
PASS kernel.test.mjs
PASS kernelService.test.mjs
PASS kinematics.test.mjs
PASS library.test.mjs
PASS libraryScenes.test.mjs
PASS massProps.test.mjs
PASS meshOnly.test.mjs
PASS meshSimplify.test.mjs
PASS motion.test.mjs
PASS motors.test.mjs
PASS move.test.mjs
PASS moveSnap.test.mjs
PASS particles.test.mjs
PASS pcg.test.mjs
PASS products.test.mjs
PASS recorder.test.mjs
PASS reference.test.mjs
PASS rigid.test.mjs
PASS rotor.test.mjs
PASS rotorDynamics.test.mjs
PASS scene.test.mjs
PASS screw.test.mjs
PASS server.test.mjs
PASS shapeOps.test.mjs
PASS sketch.test.mjs
PASS sketchDistance.test.mjs
PASS sprocket.test.mjs
PASS stlImport.test.mjs
PASS thread.test.mjs
PASS transmission.test.mjs
PASS turn.test.mjs
PASS viewerShared.test.mjs
PASS views.test.mjs
PASS weld.test.mjs
RESULTADO: 55/55 archivos aprobados
```

---

# Resultados anteriores — 0.2.0

Fecha: 2026-11-02. Runtime de pruebas: Node 24.22.1.

## Suite

54/54 archivos aprobados. Se mantuvieron las pruebas existentes y se agregaron cuatro archivos de regresión.

```text
PASS actions.test.mjs
PASS advanced.test.mjs
PASS airParticles.test.mjs
PASS airSlice.test.mjs
PASS airSolver.test.mjs
PASS airflow.test.mjs
PASS batchMesh.test.mjs
PASS belt.test.mjs
PASS corners.test.mjs
PASS dimText.test.mjs
PASS drag.test.mjs
PASS drawing.test.mjs
PASS dwgImport.test.mjs
PASS dxfImport.test.mjs
PASS frame.test.mjs
PASS frameGeometry.test.mjs
PASS gear.test.mjs
PASS gearPair.test.mjs
PASS granular.test.mjs
PASS hardening.test.mjs
PASS holes.test.mjs
PASS kernel.test.mjs
PASS kernelService.test.mjs
PASS kinematics.test.mjs
PASS library.test.mjs
PASS libraryScenes.test.mjs
PASS massProps.test.mjs
PASS meshOnly.test.mjs
PASS meshSimplify.test.mjs
PASS motion.test.mjs
PASS motors.test.mjs
PASS move.test.mjs
PASS moveSnap.test.mjs
PASS particles.test.mjs
PASS pcg.test.mjs
PASS products.test.mjs
PASS recorder.test.mjs
PASS reference.test.mjs
PASS rigid.test.mjs
PASS rotor.test.mjs
PASS rotorDynamics.test.mjs
PASS scene.test.mjs
PASS screw.test.mjs
PASS server.test.mjs
PASS shapeOps.test.mjs
PASS sketch.test.mjs
PASS sketchDistance.test.mjs
PASS sprocket.test.mjs
PASS stlImport.test.mjs
PASS thread.test.mjs
PASS transmission.test.mjs
PASS turn.test.mjs
PASS viewerShared.test.mjs
PASS views.test.mjs
RESULTADO: 54/54 archivos aprobados
```

## Compatibilidad

120 plantillas de catálogo y plantillas iniciales construidas y validadas con el lector de proyectos nuevo. IDs HTML de main.js comprobados contra index.html; sin referencias ausentes. Importaciones locales comprobadas; sin destinos ausentes. Análisis de sintaxis de los 129 módulos JavaScript: sin fallos.

## Benchmark de conjunto

Escenario: brida repetida sin solapamientos, motor local, geometría exacta, mallas compartidas. La primera medición incluye construir la pieza; las siguientes reutilizan caché. Son mediciones de este escenario, no una garantía de rendimiento en Android ni una comparación de FPS.

| Instancias | Tiempo ms | Mallas compartidas | Memoria WASM MiB |
|---:|---:|---:|---:|
| 1 | 445 | 1 | 100 |
| 10 | 30 | 1 | 100 |
| 40 | 98 | 1 | 100 |

## Límites de verificación

No se completó QA visual en Chromium o Android: no había navegador instalado y la descarga no produjo un ejecutable utilizable. Ver VERIFICACION.md para los casos manuales. Las pruebas viewerShared validan geometría y matrices con Three.js, sin GPU real. IndexedDB requiere la verificación manual de cuota, recuperación y comportamiento entre pestañas.
