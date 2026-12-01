##0.10.0 — alcance final

- Nuevos: core/explodedView.js, kernel/explodedGeometry.js, viewer/explodedPreview.js, drawing/explodedDrawing.js, io/explodedReport.js y ui/explodedViewPanel.js.
- Integración: app/main, validation, kernelService, export público buildFrameMembers en partBuilder, reexport en assemblyDrawing, botón index y estilos locales.
- Pruebas: explodedView, explodedGeometry, explodedViewPanel y explodedPreview. Documentación y marcadores de versión.
- No se modifican viewer.js, planos legacy, modelos de fabricación, aire, partículas, movimiento, gestos ni servidor. La construcción frame utiliza el constructor de miembros compartido para conservar ingletes.

## 0.9.0 — alcance final

- Nuevos: core/furnitureAccessories.js y ui/furnitureAccessoriesPanel.js, APIs autocontenidas.
- Core: furniture, furnitureState, furnitureJoinery, manufacturingTakeoff y validation. UI: furniturePanel y estilos locales styles.css.
- Tests: furnitureAccessories y furnitureAccessoriesPanel; conservación de suite previa.
- Documentación y marcadores package/package-lock/index/README. App/laserPanel excluyen compras de medición para despiece y exportación láser. Sin modificaciones en kernel, IO, aire, movimiento, gestos ni servidor.

## 0.8.0 — alcance final

- Core: furnitureState/furnitureJoinery nuevos; furniture, validation, manufacturing y manufacturingTakeoff extendidos por API pública.
- UI/app: furniturePanel, manufacturingPanel y main; historial/guardado existente y protección frente a contexto obsoleto.
- IO: manufacturingReport para advertencias parciales. Kernel/aire/movimiento/tacto intactos.
- Tests: furnitureRegeneration y furniturePanel nuevos; documentación, README y marcadores package/index actualizados.

# Archivos de esta entrega

## Modificados

- `README.md`
- `docs/DESARROLLO.md`
- `docs/GUIA_USUARIO.md`
- `index.html`
- `package-lock.json`
- `package.json`
- `serve.mjs`
- `src/app/main.js`
- `src/core/commands.js`
- `src/core/expression.js`
- `src/core/meshCodec.js`
- `src/core/partModel.js`
- `src/core/projectModel.js`
- `src/drawing/svgWriter.js`
- `src/io/persistence.js`
- `src/kernel/assemblyBuilder.js`
- `src/kernel/exporters.js`
- `src/kernel/kernelClient.js`
- `src/kernel/kernelService.js`
- `src/kernel/kernelWorker.js`
- `src/kernel/partBuilder.js`
- `src/kernel/threeMf.js`
- `src/particles/particleRunner.js`
- `src/particles/recorder.js`
- `src/particles/sim.js`
- `src/ui/assemblyPanel.js`
- `src/ui/busyBar.js`
- `src/ui/dom.js`
- `src/ui/featureTree.js`
- `src/ui/particlePanel.js`
- `src/ui/propertiesDialog.js`
- `src/ui/propertiesPanel.js`
- `src/ui/sketchEditor.js`
- `src/ui/stlImportDialog.js`
- `src/viewer/viewer.js`
- `styles.css`

## Nuevos

- `docs/ARCHITECTURE.md`
- `docs/ARCHIVOS_MODIFICADOS.md`
- `docs/CHANGELOG.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/PROJECT_MAP.md`
- `docs/RESULTADOS.md`
- `docs/SECURITY.md`
- `docs/VERIFICACION.md`
- `scripts/benchmark.mjs`
- `scripts/test.mjs`
- `scripts/three-loader.mjs`
- `src/core/assemblyMates.js`
- `src/core/meshTransform.js`
- `src/core/sketchConstraints.js`
- `src/core/validation.js`
- `src/io/geometryClient.js`
- `src/io/geometryWorker.js`
- `src/ui/assemblyRelations.js`
- `src/ui/constraintPanel.js`
- `src/ui/workbench.js`
- `tests/advanced.test.mjs`
- `tests/hardening.test.mjs`
- `tests/server.test.mjs`
- `tests/viewerShared.test.mjs`

## Actualización 0.2.1

- `README.md`
- `docs/CHANGELOG.md`
- `docs/GUIA_USUARIO.md`
- `docs/RESULTADOS.md`
- `docs/SECURITY.md`
- `docs/VERIFICACION.md`
- `package-lock.json`
- `package.json`
- `src/app/main.js`
- `src/kernel/assemblyWeld.js`
- `src/kernel/kernelService.js`
- `src/particles/airSolver.js`
- `src/particles/sim.js`
- `src/ui/assemblyPanel.js`
- `src/ui/busyBar.js`
- `tests/weld.test.mjs`
- `docs/ARCHIVOS_MODIFICADOS.md`

## Actualización 0.2.2

Modificados: `package.json`, `package-lock.json`, `README.md`, `src/app/main.js`, `src/core/{capacity,commands,meshTopology,validation}.js`, `src/io/geometryWorker.js`, `src/kernel/{kernelService,meshSolid}.js`, `src/particles/{particleRunner,recorder,sim,worker}.js`, `src/ui/particlePanel.js`, `src/viewer/viewer.js`; documentación de mapa, arquitectura, diseño, seguridad, uso, cambios, verificación y resultados.

Nuevos: `src/core/{hopperFill,particleConfig}.js`, `src/particles/hopperLoad.js`, `tests/hopperFill.test.mjs`, `examples/{LEEME.md,Proyecto_original.proj3d,Tolva_llena.proj3d}`.

Nuevo: `scripts/check-hopper-air.mjs` (integración reproducible del ejemplo).


## Actualización 0.3.0

Nuevos: `src/core/{inspection,alignment}.js`, `src/kernel/inspection.js`, `src/ui/cadTools.js`, `src/particles/meshCollider.js`, `tests/inspection.test.mjs`, `scripts/benchmark-hopper.mjs`, `examples/Tolva_prueba_escala.proj3d`.

Modificados: `src/app/main.js`, `src/core/{hopperFill,meshTransform}.js`, `src/io/geometryWorker.js`, `src/kernel/{meshExtractor,kernelService}.js`, `src/particles/{hopperLoad,sim,worker,particleRunner,recorder}.js`, `src/ui/{workbench,particlePanel}.js`, `src/viewer/viewer.js`, `styles.css`, `tests/{hopperFill,viewerShared}.test.mjs`, `scripts/check-hopper-air.mjs`, `examples/{Tolva_llena.proj3d,LEEME.md}`, manifiestos y documentación.

Prueba de controles adicional: `tests/cadTools.test.mjs` y soporte `tests/domHarness.mjs` (sin layout).


## 0.5.0

Nuevos: `core/measurement.js`, `kernel/sphereGeometry.js`, `ui/laserPanel.js` (bajo `src/`); pruebas `fabrication`, `fabricationPanel` y `laserPanel`.

Modificados: composición `app/main.js`; `core/{commands,laserOutline,partModel,validation}.js`; `io/laserDxf.js`; `kernel/{gearGeometry,inspection,kernelService,laserOutline,partBuilder}.js`; `ui/{cadTools,featureTree,propertiesPanel,busyBar}.js`; estilos, HTML, manifiestos y documentación. Sin cambios en simulación de aire, sensores ni control de movimiento.

## Entrega 0.6.0

Nueva API `src/core/sketchEditing.js` y tres archivos de pruebas `tests/sketchEditing*.test.mjs`. Integraciones puntuales: comandos/modelo/validación/referencias, geometry2d/partBuilder, sketchEditor/sketchSnap/propertiesPanel, app/main, index/styles y metadatos de versión. Documentación de APIs, uso, validación, seguridad y límites actualizada. Sin modificaciones de vendor, infraestructura ni simulación física.

## Entrega 0.6.1

Cambios puntuales en `src/core/commands.js`, `src/core/validation.js`, `src/ui/propertiesPanel.js`, `src/app/main.js`, `styles.css`; versión/README/documentación. Pruebas nuevas: `tests/entityGroups.test.mjs` y `tests/entityGroupsPanel.test.mjs`. Kernel, formato principal versión 1, vendor y simulaciones sin cambios.

## Entrega 0.7.0

Nuevos: core/manufacturing, manufacturingTakeoff, furniture, projectLimits; io/manufacturingReport; ui/manufacturingPanel, furniturePanel; tres suites nuevas y análisis MUEBLES_Y_FABRICACION.md. Integraciones quirúrgicas: projectModel/validation, método kernelService, geometryWorker, app, busyBar, UI, HTML/estilos/versión/documentación. Gestos táctiles y simulación existentes preservados.
