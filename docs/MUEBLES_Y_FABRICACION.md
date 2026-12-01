## Entrega 0.9.0 — complementos

Cajones paramétricos por hueco con cuerpo/fachada/fondo/laterales; puertas de una/dos hojas, cazoletas y patrones declarados; manijas, correderas, patas/ruedas y escuadras. Geometría de referencia de componentes comprados, conteo separado de material a cortar y fijaciones declaradas. Manifiesto con mecanizados locales y envolventes conservadoras. El montaje al metal y las uniones de caja/fondo/fachada del cajón se mantienen explícitamente pendientes con advertencias parciales; se cargan como insumos manuales. Sin cinemática, certificación resistente ni catálogo de fabricante.

## Entrega 0.8.0 — continuación aplicada

Muebles nuevos con receta asociativa editable, roles estables, ubicación y regeneración protegida. Tableros con tornillos declarados y taladros reales; mixtos con encuentros metálicos y suma de cordón declarada. Exportación de manifiesto y actualización de insumos en herramienta global. Muebles previos siguen independientes. Herrajes completos, resistencia, nesting real, inventario de retazos y CAM permanecen fuera de esta entrega.

# Muebles y fabricación global — análisis y propuesta

Fecha: 2026-12-01. Base revisada: main `b99ed304a49ede5e1dd9a93c6777e915ac0cfc04` (gestos táctiles, posterior a 0.6.1). Alcance confirmado: tableros y estructuras metálicas desde el inicio; herramienta global para metal, plásticos, polietileno APM y madera.

## Viabilidad

Es viable diseñar muebles de varios metros usando el motor B-Rep actual en milímetros. No hace falta cambiar de motor ni convertir la escena a metros. El tamaño físico no es el principal costo: importan cantidad de cuerpos/aristas, booleanas, referencias y piezas distintas. Una estantería de 2400 mm con tableros repetidos puede ser más liviana que una pieza pequeña con roscas helicoidales detalladas.

Ya existen extrusión, revolución, loft, barrido, esferas, perfiles de estructuras, instancias, medición, STEP/STL/3MF, planos, BOM y exportación de caras para láser. Las entregas recientes agregaron recortar/partir/alargar/unir bocetos, grupos plegables de repeticiones y un primer paso de gestos táctiles. La interfaz móvil completa sigue pendiente en main; no se sustituye ese trabajo con esta entrega.

## Límites encontrados

| Área | Antes de esta entrega | Consecuencia |
|---|---|---|
| Catálogo | 8 definiciones de pieza | Insuficiente para muebles con varias medidas, fondos y herrajes |
| Cantidades | BOM de instancias disponible | Conviene reutilizar una definición para piezas iguales |
| Cortes de perfiles | Sólo estructuras de la pieza activa | No era un presupuesto de todo el proyecto |
| Peso de esa lista legacy | Densidad de acero fija en frameGeometry.cutList | No usarla como peso de aluminio, plástico o madera |
| Materiales | Catálogo de densidades referenciales | Densidad no define rigidez, resistencia, dilatación ni aptitud de unión |
| Planificación de compra | Sin formatos comerciales ni distribución | Volumen del sólido no indica cuántas placas/barras comprar |
| Uniones | Ensamble geométrico/origen-ejes; sin catálogo específico de carpintería | Herrajes, tolerancias, mecanizados y soldaduras requieren definición |
| Render | Buffers compartidos; objetos individuales por instancia | Miles de piezas pueden costar draw calls aunque reutilicen geometría |
| Estructuras/cargas | Sin cálculo estructural de muebles | No se certifican cargas, flecha de estantes, vuelco ni soldaduras |
| Láser | Cara plana real, sin unfolding/nesting de formas | Un contorno 2D no resuelve plegado de chapa ni mecanizado 3D |

Los límites numéricos del archivo (hasta 5000 operaciones por pieza, 100000 entidades por boceto, 10000 instancias y 100 MiB de archivo) son barreras de validación, no capacidades de rendimiento garantizadas. El nuevo catálogo de 64 definiciones también es un límite de datos. No se probó un mueble con 64 piezas complejas a una tasa de cuadros determinada.

## Primera entrega implementada

### Muebles por medidas

Botón **Muebles**: mueble abierto de tableros o estantería/mesa de tubo cuadrado y tableros. Se definen ancho, alto, profundidad, espesores y estantes. Agrega definiciones e instancias a lo existente; las piezas anteriores se conservan. Si hay un conjunto colocado, usa sus recuadros reales para ubicar el mueble a un costado. La operación se integra al historial del proyecto.

Las piezas tienen operaciones CAD editables. Los tableros iguales comparten definición. La estructura metálica usa barras a tope sin ingletes automáticos; los apoyos interiores se colocan entre los postes. Es una base de diseño: no incluye herrajes, perforaciones automáticas, soldaduras ni validación de estabilidad. Editar una medida de una pieza después no redimensiona todo el mueble de forma asociativa.

El generador acepta medidas de 1 a 10000 mm y hasta 20 estantes; valida que haya espacio útil y limita los perfiles mixtos a tubos cuadrados del catálogo. Esto no significa que toda combinación sea estructuralmente apta o que entre en una sola pieza comercial.

### Herramienta global Materiales y cortes

- Si hay instancias, cuenta sólo las colocadas; el catálogo sin colocar no se compra. Si no hay instancias, toma una unidad de cada definición.
- Mide cada definición usada en B-Rep local, no la caja girada de la instancia. Excluye sólidos fallidos o sólo malla y registra nombre, cantidad y motivo. La configuración y la exportación verifican que el proyecto no haya cambiado.
- Estructuras compuestas sólo de operaciones frame: extrae cada barra con sus cantidades globales. Usa un bruto conservador para ingletes basado en la diagonal de la sección y muestra ángulos/eje. La revisión de punta larga sigue siendo necesaria. El volumen B-Rep neto de la estructura se distribuye proporcionalmente entre barras sólo para el presupuesto; no representa medición individual después de cada unión.
- Otras piezas: usa el rectángulo/bloque envolvente local, redondeado a 0,0001 mm. Es conservador para contornos curvos, cuerpos girados dentro de la definición o piezas de varios cuerpos. No descompone un sólido multi-cuerpo en tableros automáticamente.
- Placas: distribución rectangular por guillotina, con giro permitido por pieza, veta fija, ancho de corte y saneo. No comparte material entre espesores o grupos de compra distintos.
- Barras: distribución de largos en barras comerciales, con ancho de corte y saneo en extremos. Una pieza que no entra se rechaza; no se empalma ni se modifica su diseño automáticamente.
- Bloques: compra un bruto por pieza y verifica que entre con el saneo indicado. No hace packing 3D ni afirma la forma del sobrante.
- Separa bruto para piezas, volumen neto si se conoce, corte/saneo, remanente reutilizable, descarte pequeño, remanente de bloques sin localizar y remoción entre bruto/neto. La remoción puede incluir recortes recuperables no identificados; no se afirma que toda ella sea viruta real.
- El criterio de retazo reutilizable es configurable: en placas exige ambos lados mayores o iguales al mínimo; en barras exige largo mínimo. No genera un inventario de retazos ni promete que un retazo pueda fabricar una pieza futura.
- Admite material/pieza manual, incluido APM, con densidad y precios opcionales. La denominación APM requiere especificar grado/formato del proveedor; no se le asigna una densidad por suposición. Cambiar un material en este panel no cambia el material asignado al sólido CAD.
- Suma cantos declarados y permite insumos adicionales con unidad/cantidad/precio: tornillos, bisagras, canto, adhesivo, soldadura, mecanizado, horas o flete. No infiere automáticamente sus consumos.
- Precio por unidad comercial y moneda común declarados. Si falta algún precio, el costo total queda desconocido y el total conocido se presenta como parcial. Densidad desconocida no se convierte en cero kg.
- Exporta CSV y ZIP con informe/configuración JSON y croquis SVG por placa/barra. Incluye todas las exclusiones. Los croquis distribuyen brutos, no son contornos finales DXF ni trayectorias CNC. El DXF de la pieza terminada continúa en la herramienta láser existente.

Los formatos comerciales iniciales son ejemplos editables, no recomendaciones de compra. Hay hasta 200 formatos y 2000 piezas/cortes expandidos por cálculo. La distribución es heurística, determinista y cancelable en worker; no garantiza el óptimo global. Se limita la vista previa a las primeras 12 unidades de cada grupo; el ZIP incluye todas.

## Datos y seguridad

`project.manufacturing` guarda configuración opcional versión 1 en .proj3d y autoguardado local existente. La leen validación y panel; el kernel sólo recibe copias de piezas para medir. Permanece con el proyecto hasta eliminarlo o reemplazar esa configuración. Los brutos manuales se eliminan desde el panel; las asignaciones automáticas se reextraen al abrir. Guardar configuración participa en undo/redo. El informe no se persiste automáticamente: se descarga a pedido.

Se conservan formatos de compra, densidades, precios, orientación, cantos e insumos; medidas/cantidades procedentes del modelo se vuelven a extraer al abrir para no reutilizar una medición vieja. Sobremedidas editadas en la sesión se incluyen en las descargas, pero se reextraen al reabrir; una operación de mecanizado asociativa con sobremedidas persistentes queda para la siguiente fase.

No se agrega auth, backend ni destino de red. El cálculo de distribución usa el worker geométrico existente con cancelación y límite de tiempo. El panel no modifica la geometría al presupuestar. Los nombres usan textContent/SVG escapado y el CSV neutraliza fórmulas en campos textuales.

## Siguientes fases recomendadas

1. **Fabricación asociativa:** operaciones de bruto/sobremedidas vinculadas al modelo; regeneración del mueble completo; definición explícita de cada panel/proceso; actualización de cantidades y avisos de configuración invalidada.
2. **Uniones y mecanizados:** uniones a tope, ranuras/rebajes, espigas, tornillos y herrajes con parámetros del proveedor; taladros desde reglas configuradas y comprobación de distancias a borde. Para metal, placas, apoyos, uniones atornilladas y detalles de soldadura declarados.
3. **Compra y aprovechamiento:** inventario de retazos disponibles, alternativas de formatos, selección de corte/veta por cara, validación de secuencia de guillotina y nesting 2D de contornos reales para láser/router.
4. **Documentación de taller:** etiquetas por pieza/instancia, numeración coherente en conjunto y lista de corte, planos de mecanizado por cara, tolerancias, planos de montaje y revisión por lote.
5. **Escala y verificación:** benchmarks representativos desktop/móvil, presupuesto de triángulos, carga por módulos y dibujo por instancias; comprobaciones estructurales con datos de material y condiciones reales, antes de cualquier carga admisible.

## Prueba de aceptación

Crear un mueble de tableros y uno mixto, comprobar medidas exteriores y ausencia de interferencias; duplicar instancias y contrastar cantidades. Abrir Materiales y cortes, introducir formatos reales, conservar veta y observar el efecto del ancho de sierra. Probar una pieza que exceda la placa: debe exigir revisar formato/diseño. Definir APM manual sin densidad/precio: deben mostrarse desconocidos. Agregar herrajes; calcular y descargar CSV/ZIP. Modificar una pieza después: la exportación anterior debe bloquearse. Guardar/reabrir el proyecto y deshacer un agregado de mueble. Validar los croquis y dimensiones en el taller antes del lote.
