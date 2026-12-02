import { button, el } from './dom.js';

export function chooseStepImport(filename, { bounds, solidCount, exceeded, openGeometry }, capacity) {
  const [min, max] = bounds;
  const format = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 });
  const dimensions = min.map((value, axis) => format.format(max[axis] - value)).join(' × ');
  const canSplit = solidCount >= 2 && !openGeometry && !exceeded && solidCount <= capacity;
  const reason = openGeometry ? 'El archivo también contiene geometría abierta. Elegí Equipo completo para conservarla.'
    : exceeded || solidCount > capacity ? `Cupos de pieza disponibles: ${capacity}. Elegí Equipo completo para usar un solo cupo.`
      : 'La separación requiere al menos dos sólidos.';
  return new Promise(resolve => {
    const choose = mode => dialog.close(mode);
    const equipment = button('Equipo completo', () => choose('equipment'), { active: true });
    const solids = button('Separar sólidos', () => choose('solids'));
    equipment.disabled = capacity < 1;
    solids.disabled = !canSplit;
    const dialog = el('dialog', { class: 'modal step-import-dialog', 'aria-label': 'Importar STEP al conjunto' },
      el('h3', { text: filename }),
      el('p', { text: `Dimensiones X × Y × Z: ${dimensions} mm` }),
      el('p', { text: exceeded ? 'El archivo supera el máximo de sólidos separables.' : `Sólidos detectados: ${solidCount}.` }),
      el('p', { class: 'hint-block', text: canSplit ? 'Cada sólido se podrá montar y mover por separado. Se conservan sus posiciones iniciales.' : reason }),
      el('div', { class: 'row-wrap' }, equipment, solids, button('Cancelar', () => choose(''))));
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue);
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
  });
}
