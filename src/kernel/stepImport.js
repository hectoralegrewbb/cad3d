import { MAX_PROJECT_PARTS } from '../core/projectLimits.js';

export const STEP_BYTE_LIMIT = 100 * 1024 * 1024;

function boundsOf(shape) {
  if (shape.wrapped.IsNull()) throw new Error('STEP sin geometría');
  const box = shape.boundingBox;
  try {
    if (box.wrapped.IsVoid()) throw new Error('STEP sin geometría visible');
    const bounds = box.bounds;
    if (!bounds.flat().every(Number.isFinite)) throw new Error('Dimensiones STEP inválidas');
    return bounds;
  } finally {
    box.delete();
  }
}

function* topology(rep, shape, type, avoid) {
  const oc = rep.getOC();
  const explorer = new oc.TopExp_Explorer(shape.wrapped, oc.TopAbs_ShapeEnum[type], oc.TopAbs_ShapeEnum[avoid]);
  try {
    while (explorer.More()) {
      const item = explorer.Current();
      try { yield item; }
      finally { item.delete(); }
      explorer.Next();
    }
  } finally {
    explorer.delete();
  }
}

function inspect(rep, shape) {
  let solidCount = 0;
  for (const _ of topology(rep, shape, 'TopAbs_SOLID', 'TopAbs_SHAPE')) {
    solidCount += 1;
    if (solidCount > MAX_PROJECT_PARTS) break;
  }
  // Si hay superficies ajenas a los sólidos, la opción de separar no debe descartarlas.
  const openGeometry = ['TopAbs_FACE', 'TopAbs_EDGE', 'TopAbs_VERTEX'].some((type, index) => {
    const avoid = ['TopAbs_SOLID', 'TopAbs_FACE', 'TopAbs_EDGE'][index];
    const iterator = topology(rep, shape, type, avoid);
    try { return !iterator.next().done; }
    finally { iterator.return(); }
  });
  return { bounds: boundsOf(shape), solidCount, exceeded: solidCount > MAX_PROJECT_PARTS, openGeometry };
}

export async function readStep(rep, buffer, mode = 'legacy', capacity = MAX_PROJECT_PARTS) {
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength > STEP_BYTE_LIMIT) throw new Error('STEP inválido o mayor que 100 MiB');
  const header = new TextDecoder().decode(new Uint8Array(buffer, 0, Math.min(1024, buffer.byteLength)));
  if (!/ISO-10303-21/.test(header)) throw new Error('El archivo no es un STEP de texto compatible');
  if (!['legacy', 'inspect', 'equipment', 'solids'].includes(mode)) throw new Error('Modo de importación STEP inválido');
  const shape = await rep.importSTEP(new Blob([buffer]));
  try {
    if (mode === 'legacy' || mode === 'equipment') {
      boundsOf(shape);
      const brep = shape.serialize();
      if (brep.length > STEP_BYTE_LIMIT) throw new Error('La geometría STEP supera el límite de guardado');
      return mode === 'legacy' ? { brep } : { parts: [{ brep, pos: [0, 0, 0] }] };
    }
    const description = inspect(rep, shape);
    if (mode === 'inspect') return description;
    if (description.openGeometry || description.solidCount < 2) throw new Error('Usá la opción Equipo completo para conservar toda la geometría');
    if (!Number.isSafeInteger(capacity) || description.solidCount > Math.min(capacity, MAX_PROJECT_PARTS)) {
      throw new Error('Los sólidos superan los cupos disponibles. Importá el STEP como equipo completo');
    }
    const parts = [];
    let size = 0;
    for (const item of topology(rep, shape, 'TopAbs_SOLID', 'TopAbs_SHAPE')) {
      const solid = rep.cast(item);
      try {
        const [min, max] = boundsOf(solid);
        const pos = min.map((value, axis) => (value + max[axis]) / 2);
        const centered = solid.clone().translate(pos.map(value => -value));
        try {
          const brep = centered.serialize();
          size += brep.length;
          if (size > STEP_BYTE_LIMIT) throw new Error('La geometría STEP supera el límite de guardado');
          parts.push({ brep, pos });
        } finally {
          centered.delete();
        }
      } finally {
        solid.delete();
      }
    }
    return { parts };
  } finally {
    shape.delete();
  }
}
