import { portPlacement } from '../core/assemblyGroups.js';
import { button, el, field, selectInput } from './dom.js';

const vectorFields = (label, initial = [0, 0, 0]) => {
  const inputs = initial.map((value, k) => el('input', { type: 'number', 'aria-label': `${label} ${'XYZ'[k]} (mm)`,
    step: 'any', min: -1e9, max: 1e9, value }));
  return {
    node: el('div', { class: 'xyz-row assembly-group-vector' }, el('span', { text: label }), ...inputs),
    read: () => inputs.map(input => input.valueAsNumber),
  };
};

const yawInput = value => el('input', { type: 'number', min: -360, max: 360, step: 'any', value });
const nameInput = (placeholder, value) => el('input', { type: 'text', maxlength: 80, placeholder, value });
const sceneLabels = { sensors: 'Sensor', feeders: 'Alimentador', nozzles: 'Boquilla' };
const fmt = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });

export class AssemblyGroupsPanel {
  constructor(handlers) {
    this.h = handlers;
    this.open = new Set();
    this.root = el('section', { class: 'industrial-assembly' });
  }

  render(project) {
    const groups = project.assemblyGroups ?? [];
    const names = project.parts.map(entry => entry.part.meta.name);
    const scene = Object.keys(sceneLabels).map(kind => project[kind]);
    const unchanged = this.groups === project.assemblyGroups && this.instances === project.instances
      && this.names?.length === names.length && names.every((name, i) => name === this.names[i])
      && scene.every((list, i) => list === this.scene[i]);
    if (unchanged && this.root.childNodes.length) return this.root;
    this.groups = project.assemblyGroups;
    this.instances = project.instances;
    this.names = names;
    this.scene = scene;
    const occupied = new Set(groups.flatMap(group => group.members));
    const definitions = new Map(project.parts.map(entry => [entry.id, entry.part.meta.name]));
    const labelOf = instance => `${definitions.get(instance.partId)} · ${instance.id}`;
    const members = new Map(project.instances.map(instance => [instance.id, labelOf(instance)]));
    const unassigned = project.instances.filter(instance => !occupied.has(instance.id));
    const create = el('details', { class: 'assembly-group', open: this.open.has('create') });
    create.addEventListener('toggle', () => this.remember('create', create.open));
    const name = nameInput('Ej. Mesa de salida', '');
    const choices = unassigned.map(instance => {
      const checkbox = el('input', { type: 'checkbox', value: instance.id });
      return { checkbox, node: el('label', { class: 'check' }, checkbox, labelOf(instance)) };
    });
    const add = button('Crear subconjunto', () => this.h.create(name.value, choices.filter(item => item.checkbox.checked).map(item => item.checkbox.value)), { active: true });
    const ready = () => { add.disabled = !name.value.trim() || !choices.some(item => item.checkbox.checked); };
    name.addEventListener('input', ready);
    choices.forEach(item => item.checkbox.addEventListener('change', ready));
    ready();
    create.append(el('summary', { text: 'Agrupar instancias' }),
      el('p', { class: 'hint-block', text: choices.length ? 'Marcá las instancias que querés mover como estación.' : 'Agregá una instancia desde la lista de piezas o insertá una estación desde Biblioteca.' }),
      field('Nombre del subconjunto', name), el('div', { class: 'assembly-group-members' }, choices.map(item => item.node)), add);
    this.root.replaceChildren(el('h4', { text: 'Subconjuntos y conexiones' }),
      button('Agregar desde Biblioteca', this.h.library), create,
      ...groups.map(group => this.station(project, group, groups, members)));
    return this.root;
  }

  remember(id, opened) {
    if (opened) this.open.add(id);
    else this.open.delete(id);
  }

  station(project, group, groups, members) {
    const card = el('details', { class: 'assembly-group', open: this.open.has(group.id) });
    card.addEventListener('toggle', () => this.remember(group.id, card.open));
    const label = nameInput('Nombre', group.name);
    const shift = vectorFields('Desplazamiento');
    const turn = yawInput(0);
    const portName = nameInput('Ej. Boca de entrada', '');
    const type = selectInput([['in', 'Entrada'], ['out', 'Salida']], 'in', value => { portYaw.value = value === 'in' ? 180 : 0; });
    const part = selectInput(group.members.map(id => [id, members.get(id)]), group.members[0], () => {});
    const position = vectorFields('Punto local');
    const portYaw = yawInput(180);
    const addPort = button('Agregar punto', () => this.h.addPort(group.id, {
      name: portName.value.trim(), kind: type.value, member: part.value, pos: position.read(), yaw: portYaw.valueAsNumber,
    }));
    addPort.disabled = group.ports.length >= 40 || !portName.value.trim();
    portName.addEventListener('input', () => { addPort.disabled = group.ports.length >= 40 || !portName.value.trim(); });

    const inputs = group.ports.filter(port => port.kind === 'in').map(port => [port.id, port.name]);
    const outputs = groups.filter(other => other.id !== group.id).flatMap(other => other.ports.filter(port => port.kind === 'out')
      .map(port => [`${other.id}|${port.id}`, `${other.name} · ${port.name}`]));
    const inputSelect = selectInput(inputs, inputs[0]?.[0], () => {});
    const outputSelect = selectInput(outputs, outputs[0]?.[0], () => {});
    const align = button('Alinear con salida', () => {
      const [targetId, outputId] = outputSelect.value.split('|');
      this.h.align(group.id, inputSelect.value, targetId, outputId);
    });
    align.disabled = !inputs.length || !outputs.length;

    card.append(el('summary', { text: `${group.name} · ${group.members.length} inst.` }),
      el('div', { class: 'assembly-group-fields' },
        field('Nombre del subconjunto', label), button('Guardar nombre', () => this.h.rename(group.id, label.value.trim())),
        shift.node, field('Giro en planta ΔZ (°)', turn), button('Mover subconjunto', () => this.h.move(group.id, shift.read(), turn.valueAsNumber)),
        el('div', { class: 'row-wrap' },
          button('Duplicar al costado', () => this.h.duplicate(group.id)),
          button('Desagrupar', () => this.h.ungroup(group.id)),
          button('Eliminar estación', () => this.h.remove(group.id), { danger: true })),
        el('ul', { class: 'assembly-group-members' }, group.members.map(id => el('li', { text: members.get(id) }))),
        el('h5', { text: 'Puntos de conexión' }),
        ...group.ports.map(port => {
          const world = portPlacement(project, group, port);
          const xyz = world.pos.map(value => fmt.format(value)).join(' / ');
          return el('div', { class: 'row-wrap' },
            el('span', { text: `${port.kind === 'in' ? 'Entrada' : 'Salida'} · ${port.name} · ${xyz} mm · ${fmt.format(world.yaw)}°` }),
            button('Quitar punto', () => this.h.removePort(group.id, port.id), { title: `Quitar ${port.name}` }));
        }),
        field('Nombre del punto', portName), field('Tipo de punto', type), field('Referencia local', part),
        position.node, field('Orientación local en planta (°)', portYaw), addPort,
        el('details', {}, el('summary', { text: 'Conectar a otra estación' }),
          inputs.length && outputs.length
            ? [field('Entrada de esta estación', inputSelect), field('Salida de referencia', outputSelect)]
            : el('p', { class: 'hint-block', text: 'Agregá una entrada aquí y una salida en otra estación para alinear.' }),
          align),
        this.sceneLinks(project, group, groups),
      ));
    return card;
  }

  sceneLinks(project, group, groups) {
    const linked = [];
    const options = [];
    for (const [kind, label] of Object.entries(sceneLabels)) {
      const used = new Set(groups.flatMap(item => item.scene[kind]));
      const owned = new Set(group.scene[kind]);
      for (const item of project[kind] ?? []) {
        const name = `${label} · ${item.name || item.id}`;
        if (owned.has(item.id)) linked.push(el('div', { class: 'row-wrap' },
          el('span', { text: name }), button('Desvincular', () => this.h.linkScene(group.id, kind, item.id, false), { title: `Desvincular ${name}` })));
        if (!used.has(item.id)) options.push([`${kind}|${item.id}`, name]);
      }
    }
    const available = selectInput(options, options[0]?.[0], () => {});
    const link = button('Vincular al subconjunto', () => {
      const [kind, id] = available.value.split('|');
      this.h.linkScene(group.id, kind, id, true);
    });
    return el('details', {}, el('summary', { text: 'Elementos de simulación' }),
      linked, options.length ? [field('Elemento disponible', available), link]
        : el('p', { class: 'hint-block', text: 'Podés crear sensores, alimentadores o boquillas desde Acciones para vincularlos acá.' }));
  }
}
