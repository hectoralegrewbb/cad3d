// Caché LRU de vistas proyectadas. La proyección con líneas ocultas (HLR) domina el costo del plano y solo depende de la
// geometría y de unos pocos campos de la vista: mover cotas o vistas, cambiar escala, hoja o cajetín no la invalidan.

export class ViewCache {
  constructor(max = 24) {
    this.max = max;
    this.map = new Map();
    this.owner = null;
  }

  // La caché pertenece a una forma concreta: si cambia la forma, se descarta todo.
  bind(owner) {
    if (this.owner === owner) return;
    this.owner = owner;
    this.map.clear();
  }

  get(key) {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value); // más reciente
    return value;
  }

  set(key, value) {
    this.map.set(key, value);
    while (this.map.size > this.max) this.map.delete(this.map.keys().next().value);
  }

  clear() {
    this.owner = null;
    this.map.clear();
  }
}

// Campos de la vista que cambian la geometría proyectada (el resto —escala, ocultas, ejes— solo afecta el armado de la hoja).
export const viewGeometryKey = (config) => JSON.stringify([config.id ?? config.kind, config.kind, config.rotation ?? 0, config.plane ?? null, config.offset ?? null, config.direction ?? null]);
