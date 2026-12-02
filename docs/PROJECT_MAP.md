## APIs adicionales 0.12.0

| Archivo | API pública | Consumidores |
|---|---|---|
| `src/core/assemblyGroups.js` | Validación de grupos, posición mundial de puntos, movimiento, remapeo y limpieza de escena | Modelo y validación de proyecto, panel |
| `src/core/projectModel.js` | Agregar plantillas, duplicar, mover y eliminar subconjuntos, y alinear puntos | App, pruebas |
| `src/data/library/industrialAssemblies.js` | `industrialAssemblyItems` | Biblioteca, pruebas |
| `src/ui/assemblyGroupsPanel.js` | `AssemblyGroupsPanel` | Panel de conjunto |

## APIs adicionales0.10.0

| Archivo | Exporta | Consume / consumidores |
|---|---|---|
| core/explodedView.js | normalizeExplodedSettings, layoutExploded, explodedSourceSignature, save/deleteExplodedView, rebaseExplodedSettings, validateExplodedViews, explodedWorldPoint | Datos planos; UI/app, validación, dibujo y kernel |
| kernel/explodedGeometry.js | explodedGeometry | buildPart/buildFrameMembers, parseProject, APIs de mallas; kernelService.explodedSource |
| kernel/partBuilder.js | buildFrameMembers adicional | frameSpec; generador frame existente y consulta de despiece |
| viewer/explodedPreview.js | createExplodedPreview, build/disposePresentationObjects | Three.js/OrbitControls; app mediante hooks, pruebas sin GPU |
| drawing/explodedDrawing.js | buildExplodedDrawing (reexportado por assemblyDrawing) | Datos del origen y layout; UI |
| io/explodedReport.js | explodedCsv, explodedSvgPages, explodedPrintHtml | APIs públicas de dibujo; UI/app |
| ui/explodedViewPanel.js | openExplodedViewPanel | APIs anteriores por imports/hooks; app |

La escena nueva es independiente del Viewer del montaje, evitando modificar su cámara, selección, geometría, poses y simulación. El coordinador guarda sólo metadatos por scheduleJournal/scheduleSave, sin reconstruir el conjunto por guardar una vista.

## APIs adicionales 0.9.0

| Archivo | API pública | Consume / consumidores |
|---|---|---|
| core/furnitureAccessories.js | normalizeFurnitureAccessories, furnitureBodySpec, furnitureAccessoryPlan | Catálogo público profileCatalog, sin B-Rep. Consumido por estado, generador, manifiesto y UI |
| core/furnitureAccessories.js | validateFurniturePurchase, purchasedFurnitureItems | Datos planos de proyecto; validation, takeoff y manifiesto |
| ui/furnitureAccessoriesPanel.js | furnitureAccessoriesFields(values) | API pública del plan y controles DOM; furniturePanel |

furniture.js traduce el plan en comandos públicos sketch/extrude/hole existentes. ManufacturingTakeoff separa componentes comprados y conserva su conteo aunque se desvincule la receta. No importa funciones internas de UI ni construye geometría. App pasa la clasificación de compra al panel láser; la API previa admite piezas sin ese campo. Las firmas y llamadas previas permanecen válidas.

## APIs adicionales 0.8.0

| Archivo | API pública | Consumidores |
|---|---|---|
| core/furnitureState.js | normalizeFurnitureSpec, furnitureStatus, validateFurnitureState, firmas | furniture, joinery, validation, UI/app |
| core/furniture.js | regenerateFurniture, relocateFurniture, detachFurniture; conserva generador/agregado | app, pruebas |
| core/furnitureJoinery.js | furnitureConnections, furnitureManifest | furniture, manufacturingTakeoff, app |

Estado puro sin kernel/UI. Joinery usa únicamente la API pública de estado; geometría usa comandos públicos existentes. UI recibe hooks; app coordina sustitución atómica e historial. Manufacturing consume el manifiesto público, sin importar lógica interna del generador.

# Mapa de módulos — ElCad 3D 0.2

| Módulo | Responsabilidad | API pública principal | Consumidores |
|---|---|---|---|
| core | Modelos, comandos, historial, expresiones y geometría pura | DocumentStore, commands, parseProject, solveSketchConstraints, solveAssemblyMates, transformMesh | app, kernel, ui |
| kernel | Construcción y validación B-Rep, mallado, conjuntos, importación y exportación | createKernelClient.request / createKernelService.handle | app; pruebas |
| drawing | Proyección, cotas y composición de planos | buildDrawing, buildAssemblyDrawing, toDrawingData/fromDrawingData | kernel, app, ui |
| particles | Colisiones, dinámica, aire y registro temporal | ParticleRunner, ParticleSim, RunRecorder | app, ui, worker |
| io | Frontera de archivos y persistencia | parsePart, saveLocal/loadLocal, listRevisions/clearRevisions, geometryJob | app, ui |
| viewer | Escena Three.js, picking, poses, cámara y cortes visuales | Viewer | app; herramientas UI por inyección |
| ui | Controles y paneles | Clases de panel; createWorkbench(viewer, hooks) | app |
| app | Composición de módulos y coordinación de estados | Entrada main.js | index.html |
| data | Plantillas y catálogo | templates, libraryItems | app, ui, pruebas |

Los objetos OpenCascade permanecen en el worker. Sus respuestas contienen datos clonables; las mallas cacheadas se copian antes de transferir buffers. El visor comparte BufferGeometry entre instancias de una pieza y aplica matrices de colocación; las colisiones reciben coordenadas del mundo.

Las restricciones de boceto son dirigidas: A es referencia y B se ajusta. Las relaciones de conjunto operan sobre orígenes/ejes de instancias. No se promete un solver general de grados de libertad ni relaciones persistentes de caras.

## Carga de tolva 0.2.2

- `core/hopperFill.js`: API `hopperCavity`, `validateInitialFill`; detección geométrica y configuración pura. `core/capacity.js` reexporta la detección; `io/geometryWorker.js` la ejecuta mediante `geometryJob('hopper', mesh)`.
- `core/particleConfig.js`: API `particleConfig`; frontera compartida de validación y defaults, consumida por validación, comandos, app y UI.
- `particles/hopperLoad.js`: API `HopperLoad`; contabilidad y deposición porosa, consumida por `ParticleSim`. No importa lógica de UI/kernel.
- `ParticleRunner.start` admite `fill` opcional. Frames y ready transportan datos de carga; `Viewer.setHopperFill/updateHopperFill` representan la nube sin alterar colisiones. El panel comunica y persiste mediante hooks.



## API vigente 0.3.0 (sustituye el reservorio 0.2.2)

| Archivo | API pública | Consumidores |
|---|---|---|
| `core/inspection.js` | meshAudit, meshSection, sectionContours, sectionDxf | IO worker, kernel, UI |
| `core/alignment.js` | alignedPlacement | app |
| `core/motion/*` | buildMotionPlan, getMotionPlan, perfiles, comandos, leva, trayectoria | core/actions, ui/motionPanel, biblioteca |
| `ui/motionPanel.js` | axisBody, pathBody | ui/scenePanel |
| `kernel/inspection.js` | describeEntity, exactSection | kernelService |
| `ui/cadTools.js` | createCadTools | workbench |
| `particles/meshCollider.js` | MeshCollider | ParticleSim |
| `particles/hopperLoad.js` | HopperLoad: seed, track, info | ParticleSim |

Los métodos de reservorio visual se sustituyeron dentro del alcance aprobado. Se mantienen nombres y firmas de los puntos de entrada existentes de app/worker/visor; las capacidades nuevas se agregan mediante hooks y mensajes.


## APIs 0.5.0

| Módulo/archivo | Exporta | Consume |
|---|---|---|
| kernel/sphereGeometry.js | defaultSphereFeature, sphereSpec | expression |
| kernel/gearGeometry.js | gearToothMeasure (adicional) | gearSpec existente |
| kernel/kernelService.js | laserFaces, laserDocument, measureEntities (pedidos adicionales) | geometría, construcción y DistanceTool |
| kernel/laserOutline.js | planarFaces; planarFaceLoops compatible | formas B-Rep |
| core/laserOutline.js | validateLaserEntities y orden de contornos | geometría plana clonable |
| core/measurement.js | pointAngle, directionAngle | vectores puros |
| ui/laserPanel.js | openLaserPanel | hooks de app, geometría plana y escritor DXF |

El ZIP reutiliza `zipStore` público desde la composición de app. `laserDocument` construye una pieza temporal completa y la libera sin reemplazar el documento activo. Las caras de un documento exportado se seleccionan por índice mientras la firma del proyecto permanece igual.

## Edición 2D 0.6.0

| Archivo | API pública | Consumidores |
|---|---|---|
| core/sketchEditing.js | entitySegments, segmentGeometry, segmentPoint, nearestOnSegment, segmentIntersections, pickSketchSegment | editor e imanes |
| core/sketchEditing.js | editSketchSegment, extendSketchSegment, joinSketchEntities | editor |
| core/sketchEditing.js | closedSketchProfiles, validateSketchPolyline, SKETCH_TOLERANCE | kernel, comandos |
| core/commands.js | replaceSketchEntities (adicional) | composición app |
| ui/sketchEditor.js | APIs anteriores; hooks adicionales onReplaceEntities/onEditStatus | app |

Las funciones de geometría reciben datos numéricos resueltos y devuelven datos nuevos; no importan UI/kernel ni acceden a almacenamiento. El editor adapta las esquinas usando la API pública `cornerOutline`.

## Repeticiones agrupadas 0.6.1

`core/commands.js` agrega las APIs públicas `addEntityPattern`, `renameEntityGroup`, `ungroupEntities`; conserva firmas existentes. `removeEntity`/`replaceSketchEntities` limpian membresías. `core/validation.js` valida grupos y reconstituye el contador `group`. `PropertiesPanel` consume metadatos por hooks de app y expone `resetEntityUi`; sólo monta formularios de una carpeta al abrirla. Los grupos no son operaciones B-Rep ni instancias de conjunto.

## Muebles/fabricación 0.7.0

| Archivo | API pública | Consumidores |
|---|---|---|
| core/manufacturing.js | validateManufacturing, planManufacturing | validación, worker geométrico, panel |
| core/manufacturingTakeoff.js | manufacturingTakeoff | composición app; lecturas clonables y APIs públicas de expresiones/perfiles |
| core/furniture.js | furnitureProject, appendFurniture | app y pruebas; consume commands/projectModel públicos |
| core/projectLimits.js | MAX_PROJECT_PARTS | projectModel y validación |
| kernel/kernelService.js | manufacturingPart (consulta adicional) | app; no reemplaza el documento activo |
| io/manufacturingReport.js | manufacturingCsv, cuttingSvg | panel |
| ui/manufacturingPanel.js | openManufacturingPanel | app por hooks |
| ui/furniturePanel.js | openFurniturePanel | app por hooks |

El worker geométrico admite `manufacturing` por la API `geometryJob` existente. No hay importaciones de UI hacia el cálculo ni objetos OpenCascade fuera de su worker.
