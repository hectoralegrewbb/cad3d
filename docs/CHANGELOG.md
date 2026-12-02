## 0.13.0 — Engranajes cónicos rectos

Se incorpora la opción Cónico recto, con cono primitivo editable, dentado 3D, agujero, cubo y par conjugado para ejes que se intersectan. El plano indica el ángulo del cono y las acciones vinculadas simulan el giro del par. El modelo usa una aproximación de conicidad y holgura para diseño y prototipado.

## 0.12.1 — Engranajes de hélice pronunciada

Se admiten ángulos de hélice de ±45° y superiores en valor absoluto. Para el rango nuevo, el giro a lo ancho de la cara admite hasta una vuelta. El barrido se centra en el eje del engranaje aunque el centro se desplace sobre el plano de trabajo.

## 0.12.0 — Subconjuntos, conexiones y líneas industriales

Conjunto agrupa instancias, las mueve y gira juntas, duplica estaciones con su escena y alinea entradas con salidas. La Biblioteca incorpora la línea de envasado, la tolva con cinta y estaciones de cinta, cabezal y empujador. La verificación de interferencias puede ejecutarse bajo demanda y muestra su hora y vigencia en el panel.

## 0.11.0 — Importación STEP al conjunto

El selector muestra dimensiones en mm y permite agregar un equipo completo o sus sólidos en instancias independientes. Se conserva la ubicación CAD, se comprueba que el proyecto resultante pueda reabrirse y la incorporación se deshace en un paso. Pendiente: preservar metadatos y jerarquía OEM con un lector que exponga esos datos.

## 0.10.0 — 2026-12-01 — Despiece global independiente

Alcance autorizado: fila, grilla y explosión de conjuntos, muebles, selección y catálogo; numeración, grupos y exportación. Base main7c790b8c3343d193af6a09add126cc320672d4e2. Nuevas APIs autocontenidas de core/kernel/drawing/IO/UI y escena de presentación; se preservan las firmas existentes.

- Consulta aislada de geometría: piezas completas, cuerpos B-Rep independientes, miembros de operaciones frame sin operaciones adicionales y mallas completas. Las compras conservan su unidad de componente. Catálogo explícito una unidad por definición, sin mezclar cantidades del conjunto.
- Extracción pública buildFrameMembers conserva los planos de inglete del marco original; buildFrame reutiliza el mismo constructor. Los casos legacy se verifican en la regresión completa.
- Fila/grilla con cajas conservadoras y separación configurable; explosión automática ajustable por eje/sentido/desplazamiento. Grupos de una vista con movimiento en bloque o individual, orden y ocultamiento. Un representante no altera cantidades.
- Previsualización Three.js propia con geometría compartida, cámara, selección y globos. No modifica Viewer, poses, mates, fabricación ni simulación. Cierre libera controles, observer, buffers y contexto. SVG disponible si el segundo contexto WebGL falla o supera su presupuesto.
- Hasta20 vistas guardadas con cámara/hoja/ajustes, historial y autoguardado existentes. Fingerprint de origen detecta cambios; recalcular descarta grupos/ajustes antiguos para no reasignar índices de cuerpos.
- Láminas vectoriales de presentación con BOM y advertencias paginadas; SVG en ZIP por hojas, imprimir/PDF y CSV protegido. Se indican exclusiones y límites de aristas.
- Límites:1000 componentes por vista,256 miembros por operación separada,2 millones de vértices/triángulos de fuente,2 millones de triángulos visibles en3D y presupuestos de aristas. No son promesa de rendimiento. Roscas/helicoides pueden simplificarse para presentación.
- Pendiente: QA real GPU/móvil a320/768/1024+, PDF en dispositivos, secuencias cinemáticas de desmontaje, eliminación de ocultas en lámina, colocación automática de globos sin solapes y jerarquías anidadas generales. Un sólido fusionado sin componentes originales no se revierte automáticamente; STEP/STL sin jerarquía no reconstruye su BOM original. Explosión y grupos pueden necesitar ajuste manual. Las láminas no son planos de fabricación ni CAM.

## 0.9.0 — 2026-12-01 — Cajones y complementos de muebles

Alcance aprobado: complementos paramétricos en muebles de tableros y mixtos; integración con recetas y fabricación. Base main 05031f291cf6c4e362961e26e37c5c5f43ecaa66. Se conservan firmas existentes; kernel, aire, movimiento, persistencia y servidor sin modificaciones.

- Cajones por hueco: laterales, testeros, fondo y fachada reales; espesor, altura, profundidad, holguras, riel y patrón configurable. Puertas de una/dos hojas en otro hueco con cazoleta ciega y fijaciones declaradas. Manijas en U y taladros pasantes.
- Rieles, bisagras, manijas, cuatro patas/ruedas y cuatro escuadras por estante como componentes comprados con geometría de referencia. No se usan sus cajas para generar cortes de placa. Cantidades por instancia, pares enteros de correderas, referencias y tornillos declarados por dimensiones; precios existentes por identificador de compra.
- Alto total incluye apoyos; cuerpo y mecanizados se recalculan. Los apoyos o manijas pueden sobresalir del ancho/profundidad del cuerpo.
- Base, estantes y lateral derecho independientes cuando sus patrones difieren: los agujeros de apoyos no aparecen en tapa ni estantes. IDs por rol, actualización atómica e historial existentes; edición manual/uso externo bloquean regeneración.
- Lote láser excluye herrajes comprados y lista el motivo; no exporta sus envolventes como piezas fabricadas.
- Manifiesto JSON amplía operaciones locales, instancias de herrajes, compras y envolventes conservadoras de apertura. No anima ni simula cinemática de herrajes.
- UI en seis grupos plegables, estados/errores recuperables, campos fluidos y controles táctiles existentes. Datos opcionales para archivos anteriores; validación en core y lector de proyecto/parte.
- Pendiente: QA visual real a 320/768/1024+, Android/GPU/taller; herrajes específicos de marca, adaptación/perforación en metal, fijación de fondo/fachada y ensamble del cajón, uniones resistentes, comprobación de carga y cinemática de apertura. Los faltantes de cajones/metal se listan como advertencias y cotización parcial. No se amplía nesting/CAM ni se refactoriza deuda legacy.

## 0.8.0 — 2026-12-01 — Muebles asociativos y uniones declaradas

Base main 87e5ae554fdfcbfd5c2159c80ac5f14e344f62d9. Etapa autorizada: actualizar muebles como conjunto y preparar uniones. Cambios coordinados core/UI/IO/app, sin modificar kernel, gestos, partículas ni movimiento.

- Receta opcional versionada por mueble nuevo; regeneración de medidas, estantes y posición con IDs estables por rol. Agregado y actualización atómicos, guardado e historial existentes.
- Bloqueo ante geometría/material editados, instancias movidas/fijadas, relaciones, acciones o reutilización externa. Desvincular conserva piezas e instancias; no se adivinan recetas de muebles anteriores.
- Tableros: tornillo declarado, paso lateral y piloto de canto reales mediante la API existente de agujeros. Conteo automático y exportación JSON de encuentros/taladros locales.
- Mixtos: encuentros de barras a tope identificados por miembro y longitud de cordón declarada por encuentro. Sin geometría ni resistencia de soldadura.
- Fabricación global actualiza cantidades automáticas, conserva precio sólo para el mismo tornillo y marca advertencias como resultado parcial en UI/CSV/JSON.
- Pendiente: QA visual a 320/768/1024+, dispositivo/taller, resistencia/cargas, fijación de fondo y madera a metal, herrajes completos, CNC, nesting de contornos y migración asistida de muebles anteriores. Las cotas manuales conservadas deben revisarse al cambiar geometría. No se refactoriza deuda legacy fuera de alcance.

## 0.7.0 — 2026-12-01 — Muebles y fabricación global

Base revisada main b99ed304a49ede5e1dd9a93c6777e915ac0cfc04. Alcance confirmado: muebles de tableros y mixtos metal/madera; herramienta de materiales global para metal, plástico, APM y madera. Cambios coordinados en core, API kernel, worker IO y UI/app. Se preservan gestos táctiles, simulación y firmas existentes.

- Catálogo elevado de 8 a 64 definiciones con límite compartido por comandos/validación. No es promesa de rendimiento.
- Generadores por medidas de mueble abierto de tableros y estructura mixta, con instancias de piezas repetidas; agregado al conjunto sin sustituir piezas existentes.
- Materiales y cortes: extracción B-Rep local, cantidades del conjunto, exclusiones explícitas, placas/barras/bloques, saneo, corte, orientación/veta, retazos, densidad/precios desconocidos, cantos e insumos manuales.
- Distribución heurística en worker cancelable, sin óptimo garantizado; CSV/JSON/croquis SVG en ZIP, configuración versionada en proyecto e historial. No genera CNC ni despieza automáticamente sólidos compuestos.
- Pendiente: FEA/cargas, herrajes/taladros automáticos, nesting de contornos reales, inventario de retazos, sobremedidas/regeneración asociativas y QA visual/taller. La lista de corte legacy de perfiles mantiene densidad fija de acero; el módulo global nuevo utiliza densidad declarada. No se refactoriza esa API fuera de alcance.

## Sin publicar — 2026-11-19 — Gestos táctiles (primer paso de la versión móvil)

Alcance: `src/ui/touchGestures.js` (nuevo), `sketchEditor.js`, `planoView.js`, `viewer.js`. No se modifica kernel, modelo de datos ni escritorio (mouse y lápiz no pasan por los gestos).

- Boceto y plano: tocar = clic; un dedo arrastrando mueve la vista (o la figura/cota/vista ya seleccionada); dos dedos hacen zoom y desplazamiento; doble toque cierra la polilínea. Un segundo dedo cancela cualquier arrastre de edición en curso: mover o ampliar la vista no modifica geometría.
- Visor 3D: soltar los dedos tras un gesto de dos dedos ya no cuenta como clic de selección.
- `tests/touchGestures.test.mjs`. Pendiente: QA en dispositivo real, barra inferior Proyecto · Crear · Editar · Más, entrada numérica sin teclado físico, modo Automático/Móvil/Escritorio y tolerancias de selección para dedo.

## 0.6.1 — 2026-11-19 — Carpetas plegables para repeticiones

Alcance aprobado: UI de propiedades, comandos/validación de metadatos y composición app. Base main `05be8e134d1326d2291397a89c38b610f8450b13`. No se modifica el kernel, aire ni movimiento.

- Repetir en fila/círculo/elipse crea una carpeta con el original y las copias. Las entidades conservan su edición individual, geometría e IDs propios.
- Carpetas plegadas inicialmente, contador de miembros, nombre editable y Desagrupar sin borrar geometría. Formularios de miembros creados al desplegar; estado de plegado preservado al refrescar el panel y separado por pieza/boceto.
- Reemplazar o borrar miembros mantiene las referencias del grupo y elimina carpetas vacías. Si todos los tramos reemplazados pertenecen al mismo grupo, sus reemplazos permanecen allí; una unión entre grupos queda independiente.
- Repetir un miembro ya agrupado lo pasa al grupo nuevo con sus copias; el resto del grupo anterior permanece. Copiar una entidad individual no hereda pertenencia.
- Metadatos opcionales validados y guardados con el boceto; undo/redo completo de creación, renombrado y desagrupado. Archivos anteriores sin grupos conservados, sin inferir agrupaciones por semejanza.
- Pendiente: agrupación manual de repeticiones creadas antes de 0.6.1 y edición paramétrica asociativa de una matriz. La carpeta es organizativa y no recalcula automáticamente las copias al editar el original. Revisión visual responsive/GPU pendiente.

## 0.6.0 — 2026-11-19 — Edición por segmentos en bocetos

Alcance aprobado: core (API geométrica pura y reemplazo atómico), kernel (ensamblado/validación de perfiles), ui y composición app. Base main `002de4a86e798434dd882d73b575a57606ec8a7b`. Sin cambios en partículas, aire o movimiento.

- Líneas abiertas y arcos de tres puntos representados como `poly` con `closed:false`; la ausencia de `closed` conserva el comportamiento cerrado anterior.
- Recortar por intersecciones analíticas, partir sin eliminar material, alargar extremos rectos hacia un límite finito, unir polilíneas, cerrar por recta y descomponer figuras en tramos.
- Resaltado del intervalo a eliminar, instrucciones/errores persistentes, cancelación con Esc y un solo paso de deshacer por operación.
- Arcos conservados mediante bulge en edición, unión, extrusión y DXF del sólido. Imanes sobre el arco real, sin atraer su mitad ausente ni dibujar cuerdas de cierre ficticias.
- Extremos coincidentes se encadenan para extrusión sin rellenar huecos; redes abiertas/ramificadas, autointersecciones y solapes se rechazan con mensaje. Edición de figuras con restricciones se bloquea sin eliminarlas.
- Límites de geometría y cantidad evitan operaciones sin cota. No se promete un solver general de regiones.
- Pendiente: recorte de elipses/splines, alargado de arcos, límites auxiliares infinitos, tolerancia de unión configurable con previsualización del ajuste, selección de regiones entre cruces, desfase y booleanas 2D. La importación DXF conserva su tratamiento anterior de cadenas abiertas. Deuda existente: búsqueda cuadrática de imanes en bocetos muy grandes; no se refactoriza fuera de este alcance.

## 0.5.0 — 2026-11-19 — Fabricación, engranajes y esferas

Alcance aprobado: `core`, `kernel`, `io`, `ui`, `viewer` mediante sus APIs existentes y composición en `app`. Se conserva la estructura y el formato 1 del proyecto. Base: main `991a3f97efd31c544bb7e675ea13dd82cd6d7b0d`; no se modifican los módulos de aire/movimiento.

- Esfera paramétrica (diámetro, centro XYZ, agregar/cortar), integrada a árbol, movimiento, historial, validación y exportación de sólidos.
- Engranaje: juego circular como reducción de espesor por rueda, cabeza y pie en múltiplos del módulo; defaults legacy preservados. Mediciones teóricas de paso, diente/hueco (arco y cuerda), presión local y distancia entre dientes a un diámetro; círculos de referencia visibles.
- Medición general: tres puntos, ángulo entre aristas rectas, separación mínima B-Rep entre aristas o caras. Se distingue el muestreo por selección sobre malla del resultado analítico.
- Preparación láser por pieza/cara con vista previa SVG, DXF R12/R2000 y lote ZIP con CSV de cantidades/material/espesor declarado. Perfiles no uniformes se excluyen del lote automático y se listan con motivo; exportación individual sólo tras revisión explícita. No se inventan desarrollos de superficies curvas ni se compensa kerf.
- Correcciones necesarias del exportador: marco ortonormal para caras inclinadas (sin deformar medidas), extremos analíticos de arcos en la caja 2D, reconocimiento de circunferencias partidas y orden de contornos interiores/exteriores. Validación de segmentos degenerados/duplicados y coordenadas.
- Pendiente: desarrollo de chapa, nesting, compensación CAM, flancos analíticos de engranaje (el sólido conserva la discretización existente), recuperación del arranque cuando WebGL no está disponible y validación de fabricación con el proveedor. La compatibilidad DXF se comprueba por reimportación y casos conocidos; no equivale a probar cada controlador de máquina.

## 2026-11-16 — Entrada de aire, preparación y reinicio de presión

Alcance aprobado: correcciones puntuales en `particles` y su estado en `ui`; se conservan formatos y firmas existentes.

- Las entradas por caudal y presión seleccionan la sección del plano conectada al centro de la toma, usando las membranas/caras del solver a ambos lados. El margen de una celda cubre caras parciales sin imponer velocidad o presión al aire exterior separado por la pared. El caudal se normaliza después del recorte.
- Si el centro de la boca cae sobre un sólido cerrado (eje de un tornillo sin fin, núcleo de un conducto anular), la entrada toma la corona de aire que lo rodea: las caras de adentro del sólido no cuentan como entrada y la selección parte del anillo de caras abiertas más cercano, dentro del radio nominal.
- La preparación conserva su motivo: pendiente, convergencia, estancamiento o límite de iteraciones. El panel advierte que las lecturas son provisionales si no hubo convergencia y propone revisar entrada, geometría y resolución antes de reiniciar. Se mantiene la continuación de la corrida existente.
- Reiniciar borra el primer disparo de los presostatos, sus flancos, filtros y lecturas. El primer frame del reinicio no presenta presiones de la corrida anterior.
- Pruebas: entradas en X/Y/Z y ambos sentidos, conservación del caudal, plenum sin presión exterior, motivos de finalización y limpieza del presostato. Se mantienen las pruebas físicas de aire, transporte y sensores.
- Pendiente: `readBox` integra toda la caja, incluido el aire exterior que ésta abarque; una caja mayor que el tubo no garantiza caudal exclusivo del conducto. Las tomas puntuales nuevas evitan esa mezcla en la lectura de presión.
- Límite: una entrada colocada fuera de la tubería sigue representando un soplado exterior. Esta corrección no recoloca automáticamente las fuentes ni modifica los proyectos del usuario. La resolución y la contrapresión de la instalación siguen requiriendo verificación.

## 0.4.0 — 2026-11-12 — Control de movimiento y corrección de cuelgue con roscas

- Corrección: la app se colgaba al extruir o colocar una rosca con «Filete real». El filete helicoidal (barrido + booleana) se recalculaba en el worker del kernel en cada edición y no se podía cancelar. Ahora cada edición se reconstruye con un filete cosmético (instantáneo) y, tras 900 ms sin tocar nada, se calcula el filete real; si llega una edición mientras ese cálculo lleva más de 1,2 s, se reinicia el kernel. Exportar STL/3MF/STEP/DXF fuerza el filete real. (No se logró reproducir un cuelgue infinito fuera del navegador: la corrección ataca la causa identificada.)
- Nuevo `core/motion/` (simulación de ejes): perfiles trapezoidal, triangular y curva en S (jerk limitado); Jog, Homing (final de carrera + marca, solo flanco, tope por par, directo), MoveAbsolute, MoveRelative, MoveVelocity, MoveTorque (inercia, fricción, tope elástico), MoveSuperimposed, Stop y Wait; GearIn (velocidad o posición), GearOut, Phasing, CamIn (subida/reposo/bajada, sincronizada con la línea, tabla), Registro con marca (TouchProbe) y Bobinador/Desbobinador; trayectorias interpoladas 2D/3D con líneas, arcos, hélices, espirales y blending (velocidad limitada por curvatura).
- Acciones nuevas «Eje de movimiento» y «Trayectoria interpolada» (panel ⚡ Acciones): programa de comandos editable, gráfico de posición/velocidad/aceleración/fuerza y avisos. Un eje lineal puede ser transportado por otros (`carriedBy`: el Z de un pórtico viaja con el X) y seguir una componente de una trayectoria.
- Plantillas en la biblioteca («Control de movimiento»): Cizalla volante, Cuchilla rotativa (leva electrónica), Registro con marca, Bobinador, Mesa indexadora y Pick & Place.
- Pruebas: `motionControl.test.mjs` (perfiles, ejes, transporte, rotativo, GearIn, trayectoria y plantillas) y bloque de rosca en `thread.test.mjs`.

## 0.3.1 — 2026-11-08 — Cadenas ASA/ANSI y DXF para láser

- Ruedas de cadena: serie A rotulada «ASA n / ANSI n» (ASA 40 = ANSI 40, paso 1/2"). Geometría ANSI B29.1: asiento Ø = 1,005·Ø rodillo + 0,076 mm y ancho de diente (0,93 | 0,95)·b1 − 0,15 mm; la serie B (ISO 606) no cambia. Las claves internas (`A40`…) se conservan.
- Los piñones nuevos llevan los asientos como arcos exactos (bulge) en el boceto; los guardados siguen con sus segmentos.
- Plano del piñón: Ø exterior, Ø primitivo y Ø pie (vista de frente, con círculos primitivo y de pie), Ø exterior y ancho del dentado de canto, y notas con designación ASA y medidas (paso, dientes, Ø rodillo, ancho interior, Ø asiento, ancho de diente).
- DXF para láser (botones «DXF láser» y «DXF láser R12», y en Propiedades de la rueda): 1:1 en mm, capa CORTE, desde la cara plana más grande del B-Rep real (contorno, agujeros, chaflanes y radios de boceto, cortes). Lo interior va primero y la esquina inferior izquierda queda en (0, 0). R2000: polilínea cerrada con arcos; R12: líneas, arcos y círculos. No compensa kerf.
- Corrección: los chaflanes y radios por vértice de una polilínea se aplicaban dos veces (error «no cabe» o recursión infinita).
- Pruebas: `sprocket.test.mjs` cubre ASA 40, el plano y el DXF para láser (piñón con agujeros y chapa chaflanada).

## 0.3.0 — 2026-11-06 — Cambios aprobados

- Sustitución del reservorio por carga completa de partículas dinámicas PBD. Red FCC, presupuesto explícito (hasta 600.000), cálculo lento y rechazo de cargas parciales. No se agranda el radio para cubrir volumen.
- Controles independientes de descarga virtual y aire; no hay emisión adicional. Medición de primer cruce por disco de salida y masa por segundo simulado. Cancelar carga completa termina el worker.
- Contactos refinados contra triángulos cerca de paredes finas; agotamiento de pares o estado no finito detiene la corrida en vez de ocultarlo.
- CAD: ocultar/aislar/restaurar, inspector de malla y operaciones fallidas, sección B-Rep o de malla, DXF de contornos, longitud/radio/diámetro/área/ángulos y colocación por caras/ejes con vista previa y aplicación deshacible.
- IDs de caras preservados en mallas compartidas para consultar referencias B-Rep. Transformaciones existentes sin cambiar el formato de proyecto.
- Pendiente: QA visual y responsive real, calibración industrial, estabilidad/convergencia de cargas grandes, aceleración de los contactos y validación experimental de descarga. Sin refactorizaciones adicionales.

## 0.2.2 — Carga inicial de tolva (aprobada)

- Carga inicial 0–100 %, selección de tolva fija, asentamiento local y reservorio volumétrico con DEM local. Radio de salida independiente de la nube visual; resistencia porosa del reservorio en aire calculado.
- Reiniciar reconstruye con los valores actuales. Configuración granular/aire persistida en proyecto y autoguardado; la corrida sigue siendo transitoria.
- Reparación alternativa de aristas STL no manifold sólo si produce B-Rep válido y conserva volumen dentro de 2 %. No se omite la validación de sólidos.
- Ejemplos del proyecto recibido, original intacto y copia configurada; cono sin colocar suprimido explícitamente, caudal ideal documentado.
- Pendiente: calibración experimental, DEM de toda la carga para puentes/descarga espontánea y QA visual real. El margen numérico de precisión del aire que muestra la interfaz legacy carece de validación para esta tolva; no usarlo como garantía.


# Bitácora de cambios aprobados

## 0.2.1 — 2026-11-03

- Conjunto: selección de segmentos y **Unir en una pieza** mediante unión booleana B-Rep. Verifica conectividad, validez y un único sólido; conserva las piezas originales en el catálogo y sustituye sólo sus instancias seleccionadas. Compatible con deshacer.
- La unión conserva las posiciones del mundo y los huecos geométricos existentes; no rellena separaciones ni abre extremos tapados. No aplica a cuerpos sólo malla ni a segmentos con acciones individuales activas.
- La nueva pieza utiliza la operación B-Rep serializada existente (`step`); no agrega un formato de archivo. Requiere un cupo libre entre las ocho piezas del proyecto. Si hay materiales diferentes, la unión queda sin material para asignarlo explícitamente.
- Aire calculado: comprobación de todas las caras de grilla atravesadas por cada paso de los marcadores. Impide saltos visuales a través de membranas y retira marcadores que salen del dominio. El modo rápido reutiliza su comprobación existente de paredes.
- La corrección de marcadores no altera presión/caudal ni representa por sí sola una certificación de estanqueidad.
- Prueba nueva `weld.test.mjs`: tubos en orden no contiguo, volumen de material, hueco interior, paredes de ambas juntas en la grilla, rechazo de separaciones, IDs inválidos, segmentos duplicados y saltos de marcadores.

## 0.2.0 — 2026-11-02

Alcance aprobado: confiabilidad, rendimiento, responsive, herramientas CAD y validación de simulación; coordinación explícita de múltiples módulos.

### Confiabilidad

- Geometría exacta de conjuntos y exportaciones. Proxy separado para planos; masa/BOM tomadas del conjunto exacto.
- Error de worker y messageerror cierran solicitudes pendientes. Recuperación explícita del motor.
- Guardado atómico con estado visible y diez revisiones locales rotativas.
- Validación de proyecto/pieza, contadores legacy, mallas y escape de atributos SVG.
- Eliminación transitiva de dependientes y protección al reordenar.
- Historial de proyecto para cambios estructurales e instancias.
- Exportación espera la geometría actual y rechaza operaciones con error.

### Rendimiento y UI

- Malla base cacheada y BufferGeometry compartida por pieza repetida; matrices y colisiones del mundo verificadas.
- Sweep-and-prune para candidatos a interferencia.
- Worker de análisis STL y capacidad interior, con cancelación y timeout.
- Render consolidado, liberación de grilla/emisor y política de calidad visual.
- Layout 320/768/1024+, paneles táctiles, foco, accesibilidad de diálogos y movimiento reducido.
- Servidor de distribución con gzip, ETag y manejo de rutas inválidas.

### Herramientas

- Cámara ortográfica, orientaciones, corte visual y medición de dos puntos/normales.
- Separación mínima B-Rep entre instancias.
- BOM y listas de corte CSV.
- Instancias solo malla y exportación STL/3MF; limitaciones B-Rep visibles.
- Restricciones dirigidas de boceto: coincidencia, distancia, orientación, tangencia externa de círculos, igualdad y diámetro conductor.
- Relaciones por origen/ejes y fijación de instancias.
- Importación STEP, loft, vaciado y barrido.

### Simulación

- Referencia limpia de taponamiento capturada antes de la emisión.
- Piso de presión de referencia: máximo entre 50 Pa y presión dinámica local, para evitar cocientes dominados por ruido cerca de cero.
- Clave de SDF incluye índices de triángulos.
- Semilla editable, convergencia visible e informe JSON con configuración, geometría y cambios durante la corrida.
- Solicitudes de preparación canceladas se rechazan, en lugar de quedar pendientes.

### Pendiente / límites conocidos

- Pendiente: verificación visual interactiva en Chromium y Android. Chromium no estaba instalado y su descarga no fue utilizable en este entorno.
- Pendiente: checkpoint incremental de operaciones B-Rep; requiere estudiar propiedad de formas y memoria antes de introducirlo.
- Pendiente: InstancedMesh general para reducir draw calls; esta versión comparte buffers geométricos, manteniendo objetos individuales para selección, animación y color.
- Pendiente: solver general de restricciones y relaciones topológicas de caras. Se entregan relaciones dirigidas con alcance explícito.
- Pendiente: retención por proyecto independiente y coordinación de edición entre pestañas. Se mantiene el autoguardado `current` compatible.
- El corte visual no genera tapas ni modifica la geometría.
- Las mallas abiertas no proporcionan propiedades volumétricas certificadas. La simulación continúa siendo aproximada; una semilla común no garantiza resultados idénticos en distintas máquinas, porque la planificación del aire depende de su costo.
