import { appendGroupScene, cleanAssemblyGroups, createAssemblyGroup, groupScene } from './assemblyGroups.js';
import { MAX_PROJECT_PARTS } from './projectLimits.js';
import { parseJson, validatePart, validateProject } from './validation.js';
import { createPart } from './partModel.js';

// Proyecto = varias piezas (hasta 64 definiciones; las instancias reutilizan la geometría) + instancias colocadas en el ensamble.
export const MAX_PARTS = MAX_PROJECT_PARTS;
export const partColors = ['#9fb4cc', '#d6a35c', '#7fb88a', '#c47f9b', '#8f8fd1', '#c9c36a', '#d98a6a', '#6fb7c4'];

export const createProject = (part = createPart('Pieza 1')) => ({
  format: 'elcad3d-project',
  version: 1,
  name: 'Proyecto',
  parts: [{ id: 'p1', part }],
  instances: [],
  activePartId: 'p1',
  counters: { part: 1, instance: 0 },
});

const nextId = (project, kind, prefix) => {
  const n = (project.counters?.[kind] ?? 0) + 1;
  return [`${prefix}${n}`, { ...project.counters, [kind]: n }];
};

export function addPart(project, part) {
  if (project.parts.length >= MAX_PARTS) throw new Error(`Máximo ${MAX_PARTS} piezas por proyecto`);
  const [id, counters] = nextId(project, 'part', 'p');
  return { ...project, parts: [...project.parts, { id, part }], counters, activePartId: id };
}

export const duplicatePart = (project, id) => {
  const source = project.parts.find((item) => item.id === id);
  if (!source) return project;
  const copy = JSON.parse(JSON.stringify(source.part));
  copy.meta = { ...copy.meta, name: `${copy.meta.name} (copia)` };
  return addPart(project, copy);
};

export function removePart(project, id) {
  if (project.parts.length <= 1) throw new Error('El proyecto necesita al menos una pieza');
  const parts = project.parts.filter((item) => item.id !== id);
  return cleanAssemblyGroups({ ...project, parts, instances: project.instances.filter((inst) => inst.partId !== id), mates: (project.mates??[]).filter(m=>!project.instances.some(i=>i.partId===id&&(i.id===m.a||i.id===m.b))), activePartId: project.activePartId === id ? parts[0].id : project.activePartId }, project);
}

export const updatePart = (project, id, part) => ({ ...project, parts: project.parts.map((item) => (item.id === id ? { ...item, part } : item)) });
export const setActivePart = (project, id) => (project.parts.some((item) => item.id === id) ? { ...project, activePartId: id } : project);

export function addInstance(project, partId, position = [0, 0, 0]) {
  const [id, counters] = nextId(project, 'instance', 'i');
  return { ...project, counters, instances: [...project.instances, { id, partId, pos: position, rot: [0, 0, 0] }] };
}
export const updateInstance = (project, id, patch) => {
  const instance=project.instances.find(i=>i.id===id);
  if(!instance||(instance.fixed&&(patch.pos||patch.rot)))return project;
  return {...project,instances:project.instances.map(i=>i.id===id?{...i,...patch}:i)};
};
export const removeInstance = (project, id) => cleanAssemblyGroups({
  ...project, instances: project.instances.filter(inst => inst.id !== id), mates: (project.mates ?? []).filter(m => m.a !== id && m.b !== id),
}, project);

export function removeAssemblyGroup(project, id) {
  const group = project.assemblyGroups?.find(group => group.id === id);
  if (!group) throw new Error('El subconjunto ya no existe');
  const members = new Set(group.members);
  return cleanAssemblyGroups({ ...project, instances: project.instances.filter(i => !members.has(i.id)),
    mates: (project.mates ?? []).filter(m => !members.has(m.a) && !members.has(m.b)) }, project);
}

function appendGroup(project, group, source, offset, { isolated = false } = {}) {
  if (project.instances.length + group.members.length > 10000) throw new Error('Máximo 10000 instancias por proyecto');
  const map = new Map();
  let next = project;
  for (const member of group.members) {
    next = addInstance(next, member.partId, member.pos.map((v, k) => v + offset[k]));
    const id = next.instances.at(-1).id;
    next = updateInstance(next, id, { rot: member.rot, ...(member.fixed ? { fixed: true } : {}) });
    map.set(member.id, id);
  }
  const ports = group.ports.map(port => ({ ...port, member: map.get(port.member) }));
  next = createAssemblyGroup(next, group.name, [...map.values()], ports);
  return appendGroupScene(next, next.assemblyGroups.at(-1).id, source, map, offset, { isolated });
}

export function duplicateAssemblyGroup(project, id, offset) {
  const group = project.assemblyGroups?.find(group => group.id === id);
  if (!group) throw new Error('El subconjunto ya no existe');
  if (project.mates?.some(mate => group.members.includes(mate.a) || group.members.includes(mate.b))) {
    throw new Error('Quitá las relaciones de posición de sus miembros para duplicar el subconjunto');
  }
  const members = group.members.map(id => project.instances.find(instance => instance.id === id));
  return appendGroup(project, { ...group, name: `${group.name.slice(0, 72)} (copia)`, members }, groupScene(project, group), offset);
}

export function appendAssemblyTemplate(project, template, offset) {
  let next = project;
  const added = [];
  for (const station of template.stations) {
    const members = station.members.map(member => {
      next = addPart(next, member.part);
      return { id: member.id, partId: next.activePartId, pos: member.pos, rot: member.rot ?? [0, 0, 0] };
    });
    next = appendGroup(next, { ...station, members }, station, offset, { isolated: true });
    added.push(next.assemblyGroups.at(-1).id);
  }
  if (template.simulation) next = { ...next, simulation: { ...template.simulation, ...next.simulation } };
  if (template.emitter && !next.simulation?.emitter?.groupId) {
    const { station, center, size } = template.emitter;
    next = { ...next, simulation: { ...next.simulation, ...template.simulation,
      emitter: { center: center.map((v, k) => v + offset[k]), size, groupId: added[station] },
    } };
  }
  return setActivePart(next, project.activePartId);
}

export { alignAssemblyPorts, changeAssemblyGroup, cleanAssemblyGroups, createAssemblyGroup, moveAssemblyGroup } from './assemblyGroups.js';

export function parseProject(text) {
  const data = parseJson(text);
  if (data?.format === 'elcad3d-project') return validateProject(data);
  // Un .part3d suelto se abre como proyecto de una pieza.
  if (data && Array.isArray(data.features) && Array.isArray(data.params) && data.meta) return createProject(validatePart(data));
  throw new Error('Archivo de proyecto inválido');
}
