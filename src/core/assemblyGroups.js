import { axisOf } from './actions.js';
import { rotationAbout } from './motion.js';
import { isPressureSensor } from './pressureSensor.js';
import { sceneFields, sceneOf, sceneOps } from './scene.js';

const sceneKinds = ['actions', 'sensors', 'feeders', 'nozzles'];
const isId = id => typeof id === 'string' && /^[\w:.-]{1,128}$/.test(id);
const label = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 80;
const vector = value => Array.isArray(value) && value.length === 3 && value.every(n => Number.isFinite(n) && Math.abs(n) <= 1e9);
const wrap = angle => ((angle % 360 + 540) % 360) - 180;
const radians = degrees => degrees * Math.PI / 180;

export function validateAssemblyGroups(project) {
  const groups = project.assemblyGroups;
  if (groups === undefined) return;
  const fail = detail => { throw new Error(`Subconjuntos: ${detail}`); };
  if (!Array.isArray(groups) || groups.length > project.instances.length) fail('lista de subconjuntos inválida');
  const instances = new Set(project.instances.map(i => i.id));
  const seenIds = new Set();
  const usedMembers = new Set();
  const usedScene = new Set();
  const scene = sceneOf(project);
  const sceneIds = Object.fromEntries(sceneKinds.map(kind => {
    if (!Array.isArray(scene[kind])) fail('escena inválida');
    return [kind, new Set(scene[kind].map(item => item?.id))];
  }));
  for (const group of groups) {
    if (!group || !isId(group.id) || seenIds.has(group.id) || !label(group.name)) fail('ID o nombre de subconjunto inválido');
    seenIds.add(group.id);
    if (!Array.isArray(group.members) || !group.members.length || group.members.length > instances.size) fail('miembros inválidos');
    const members = new Set(group.members);
    for (const id of group.members) {
      if (!instances.has(id) || usedMembers.has(id)) fail('instancia repetida o inexistente');
      usedMembers.add(id);
    }
    if (!Array.isArray(group.ports) || group.ports.length > 40) fail('lista de conexiones inválida');
    const ports = new Set();
    for (const port of group.ports) {
      if (!port || !isId(port.id) || ports.has(port.id) || !label(port.name) || !members.has(port.member)
        || !['in', 'out'].includes(port.kind) || !vector(port.pos) || !Number.isFinite(port.yaw) || Math.abs(port.yaw) > 360) fail('punto de conexión inválido');
      ports.add(port.id);
    }
    if (!group.scene) fail('referencias de escena inválidas');
    for (const kind of sceneKinds) {
      if (!Array.isArray(group.scene[kind]) || group.scene[kind].length > sceneIds[kind].size) fail('referencias de escena inválidas');
      for (const id of group.scene[kind]) {
        const key = `${kind}:${id}`;
        if (!isId(id) || !sceneIds[kind].has(id) || usedScene.has(key)) fail('referencia de escena repetida o inexistente');
        usedScene.add(key);
      }
    }
  }
  if (project.simulation?.emitter?.groupId !== undefined && !seenIds.has(project.simulation.emitter.groupId)) fail('el emisor apunta a un subconjunto inexistente');
}

export function createAssemblyGroup(project, name, members, ports = []) {
  const groups = project.assemblyGroups ?? [];
  const groupNumber = Math.max(0, ...groups.map(g => Number(g.id.match(/^group(\d+)$/)?.[1]) || 0)) + 1;
  const group = { id: `group${groupNumber}`, name: name.trim(), members, ports, scene: Object.fromEntries(sceneKinds.map(kind => [kind, []])) };
  const next = { ...project, assemblyGroups: [...groups, group] };
  validateAssemblyGroups(next);
  return next;
}

export function changeAssemblyGroup(project, id, reducer) {
  if (!project.assemblyGroups?.some(group => group.id === id)) throw new Error('El subconjunto ya no existe');
  const next = { ...project, assemblyGroups: project.assemblyGroups.flatMap(group => {
    if (group.id !== id) return [group];
    const updated = reducer(group);
    return updated ? [updated] : [];
  }) };
  const adjusted = detachMissingEmitter(next, false);
  validateAssemblyGroups(adjusted);
  return adjusted;
}

// Transforma una escena junto con la geometría. Las zonas del simulador siguen alineadas a los ejes.
function placeScene(scene, ids, { pivot, offset, yaw }) {
  const rotate = rotationAbout('z', [0, 0, 0], radians(yaw));
  const rotatePoint = rotationAbout('z', pivot, radians(yaw));
  const point = pos => rotatePoint(pos).map((v, k) => v + offset[k]);
  const worldSize = size => {
    // La orientación de la zona es mundial. Intercambiar XY en giros ortogonales conserva el volumen.
    const quarter = Math.round(yaw / 90);
    return Math.abs(yaw - quarter * 90) < 1e-8 && Math.abs(quarter % 2) === 1 ? [size[1], size[0], size[2]] : size;
  };
  const functions = {
    actions: action => action.kind === 'air' ? action : {
      ...action, axis: yaw ? rotate(axisOf(action.axis)) : action.axis, pivot: point(action.pivot ?? [0, 0, 0]),
    },
    sensors: sensor => isPressureSensor(sensor)
      ? { ...sensor, center: point(sensor.center), ref: sensor.ref ? point(sensor.ref) : sensor.ref }
      : { ...sensor, center: point(sensor.center), size: worldSize(sensor.size) },
    feeders: feeder => ({ ...feeder, pos: point(feeder.pos), yaw: wrap((feeder.yaw ?? 0) + yaw) }),
    nozzles: nozzle => ({ ...nozzle, pos: point(nozzle.pos), dir: rotate(nozzle.dir) }),
  };
  return Object.fromEntries(sceneKinds.map(kind => {
    const seen = new Set(ids[kind]);
    return [kind, scene[kind].map(item => seen.has(item.id) ? functions[kind](item) : item)];
  }));
}

function groupOf(project, id) {
  const group = project.assemblyGroups?.find(g => g.id === id);
  if (!group) throw new Error('El subconjunto ya no existe');
  return group;
}

function moveGroup(project, group, placement) {
  const { pivot, offset, yaw } = placement;
  if (!vector(offset) || !Number.isFinite(yaw) || Math.abs(yaw) > 360) throw new Error('Desplazamiento o giro inválido');
  const members = new Set(group.members);
  if (project.instances.some(instance => instance.fixed && members.has(instance.id))) throw new Error('Desfijá las instancias del subconjunto antes de moverlo');
  if (project.mates?.some(mate => members.has(mate.a) || members.has(mate.b))) throw new Error('Quitá las relaciones de posición de sus miembros para moverlos juntos');
  const scene = sceneOf(project);
  const relevant = scene.actions.filter(action => action.targets?.some(id => members.has(id)));
  if (relevant.some(action => action.targets.some(id => !members.has(id)))) throw new Error('Una acción mueve miembros internos y externos. Separá sus destinos para mover el subconjunto');
  const owned = groupScene(project, group);
  const ids = Object.fromEntries(sceneKinds.map(kind => [kind, owned[kind].map(item => item.id)]));
  const rotate = rotationAbout('z', pivot, radians(yaw));
  const instances = project.instances.map(instance => !members.has(instance.id) ? instance : {
    ...instance, pos: rotate(instance.pos).map((v, k) => v + offset[k]),
    rot: yaw ? [instance.rot[0], instance.rot[1], wrap(instance.rot[2] + yaw)] : instance.rot,
  });
  if (instances.some(i => !vector(i.pos))) throw new Error('El montaje quedaría fuera del rango de posiciones');
  let simulation = project.simulation;
  if (simulation?.emitter?.groupId === group.id) {
    const emitter = simulation.emitter;
    const center = rotate(emitter.center).map((v, k) => v + offset[k]);
    simulation = { ...simulation, emitter: { ...emitter, center } };
  }
  return { ...project, instances, ...sceneFields(placeScene(scene, ids, placement)), simulation };
}

export function moveAssemblyGroup(project, id, offset, yaw) {
  const group = groupOf(project, id);
  const pivot = project.instances.find(i => i.id === group.members[0]).pos;
  return moveGroup(project, group, { pivot, offset, yaw });
}

export function portPlacement(project, group, port) {
  const member = project.instances.find(i => i.id === port.member);
  const pose = member.rot.reduce((pos, angle, k) => rotationAbout(['x', 'y', 'z'][k], [0, 0, 0], radians(angle))(pos), port.pos);
  return { pos: pose.map((v, k) => v + member.pos[k]), yaw: wrap(member.rot[2] + port.yaw),
    horizontal: member.rot.slice(0, 2).every(v => Math.abs(wrap(v)) < 1e-8) };
}

export function alignAssemblyPorts(project, movingId, inputId, targetId, outputId) {
  const moving = groupOf(project, movingId);
  const target = groupOf(project, targetId);
  const input = moving.ports.find(port => port.id === inputId && port.kind === 'in');
  const output = target.ports.find(port => port.id === outputId && port.kind === 'out');
  if (!input || !output || target === moving) throw new Error('Elegí una entrada y una salida de otro subconjunto');
  const from = portPlacement(project, moving, input);
  const to = portPlacement(project, target, output);
  if (!from.horizontal || !to.horizontal) throw new Error('La conexión en planta requiere referencias sin inclinación en X o Y');
  const offset = to.pos.map((v, i) => v - from.pos[i]);
  return moveGroup(project, moving, { pivot: from.pos, offset, yaw: wrap(to.yaw + 180 - from.yaw) });
}

export function appendGroupScene(project, groupId, source, targetMap, offset, { isolated = false } = {}) {
  const group = groupOf(project, groupId);
  const sourceScene = sceneOf(source);
  const selected = Object.fromEntries(sceneKinds.map(kind => [kind, sourceScene[kind].map(item => item.id)]));
  const moved = placeScene(sourceScene, selected, { pivot: [0, 0, 0], offset, yaw: 0 });
  let scene = sceneOf(project);
  const lookup = Object.fromEntries(sceneKinds.map(kind => [kind, new Map()]));
  const add = (method, kind, item) => {
    const { id, ...patch } = item;
    const added = kind === 'actions' ? sceneOps[method](scene, patch.kind, patch) : sceneOps[method](scene, patch);
    scene = added.scene;
    lookup[kind].set(id, added.id);
  };
  moved.sensors.forEach(item => add('addSensor', 'sensors', item));
  moved.nozzles.forEach(item => add('addNozzle', 'nozzles', item));
  moved.feeders.forEach(item => add('addFeeder', 'feeders', item));
  moved.actions.forEach(item => add('addAction', 'actions', item));
  const remap = (kind, id) => lookup[kind].get(id) ?? (isolated ? undefined : id);
  const actionSources = new Map(moved.actions.map(action => [lookup.actions.get(action.id), action]));
  scene = { ...scene, actions: scene.actions.map(action => {
    const item = actionSources.get(action.id);
    if (!item) return action;
    const start = { ...action.start };
    if (start.sensor) start.sensor = remap('sensors', start.sensor);
    if (start.action) start.action = remap('actions', start.action);
    const link = action.link?.master ? { ...action.link, master: remap('actions', action.link.master) } : action.link;
    const motion = action.kind === 'axis' && action.motion ? {
      ...action.motion,
      carriedBy: (action.motion.carriedBy ?? []).map(id => remap('actions', id)).filter(Boolean),
      source: action.motion.source?.path ? { ...action.motion.source, path: remap('actions', action.motion.source.path) } : action.motion.source,
      program: (action.motion.program ?? []).map(command => command.master ? { ...command, master: remap('actions', command.master) } : command),
    } : action.motion;
    return { ...action, targets: (item.targets ?? []).map(id => targetMap.get(id)).filter(Boolean), start, link, motion,
      nozzle: action.nozzle ? remap('nozzles', action.nozzle) : action.nozzle };
  }) };
  const refs = Object.fromEntries(sceneKinds.map(kind => [kind, [...group.scene[kind], ...lookup[kind].values()]]));
  return changeAssemblyGroup({ ...project, ...sceneFields(scene) }, groupId, group => ({ ...group, scene: refs }));
}

export function groupScene(project, group) {
  const scene = sceneOf(project);
  const members = new Set(group.members);
  const ownedActions = new Set(group.scene.actions);
  const ownedNozzles = new Set(group.scene.nozzles);
  const actions = scene.actions.filter(action => ownedActions.has(action.id)
    || (action.targets?.length && action.targets.every(id => members.has(id)))
    || (action.kind === 'air' && ownedNozzles.has(action.nozzle)));
  const included = new Set(actions.map(action => action.id));
  const inferredSensors = new Set(actions.map(action => action.start?.sensor).filter(Boolean));
  scene.actions.filter(action => !included.has(action.id)).forEach(action => inferredSensors.delete(action.start?.sensor));
  for (const other of project.assemblyGroups ?? []) {
    if (other.id !== group.id) other.scene.sensors.forEach(id => inferredSensors.delete(id));
  }
  const ownedSensors = new Set(group.scene.sensors);
  const ownedFeeders = new Set(group.scene.feeders);
  return {
    actions, sensors: scene.sensors.filter(item => ownedSensors.has(item.id) || inferredSensors.has(item.id)),
    feeders: scene.feeders.filter(item => ownedFeeders.has(item.id)), nozzles: scene.nozzles.filter(item => ownedNozzles.has(item.id)),
  };
}

// Mantiene referencias al borrar miembros o editar la escena global desde sus paneles.
export function cleanAssemblyGroups(project, previous = project) {
  if (!project.assemblyGroups?.length) return project;
  const remaining = new Set(project.instances.map(i => i.id));
  const owned = group => groupScene(previous, group);
  let scene = sceneOf(project);
  for (const group of project.assemblyGroups) {
    if (group.members.every(id => remaining.has(id))) continue;
    const source = owned(group);
    for (const action of source.actions) {
      if (!group.members.some(id => remaining.has(id)) || action.targets?.some(id => !remaining.has(id))) {
        scene = sceneOps.removeAction(scene, action.id);
        scene = { ...scene, actions: scene.actions.map(a => a.link?.master === action.id ? { ...a, mode: 'sweep', link: { ...a.link, master: null } } : a) };
      }
    }
    if (group.members.some(id => remaining.has(id))) continue;
    source.sensors.forEach(item => { scene = sceneOps.removeSensor(scene, item.id); });
    source.feeders.forEach(item => { scene = sceneOps.removeFeeder(scene, item.id); });
    source.nozzles.forEach(item => { scene = sceneOps.removeNozzle(scene, item.id); });
  }
  const live = Object.fromEntries(sceneKinds.map(kind => [kind, new Set(scene[kind].map(item => item.id))]));
  let changed = false;
  const groups = project.assemblyGroups.flatMap(group => {
    const members = group.members.filter(id => remaining.has(id));
    const refs = Object.fromEntries(sceneKinds.map(kind => [kind, group.scene[kind].filter(id => live[kind].has(id))]));
    if (members.length === group.members.length && sceneKinds.every(kind => refs[kind].length === group.scene[kind].length)) return [group];
    changed = true;
    return members.length ? [{ ...group, members, ports: group.ports.filter(port => remaining.has(port.member)), scene: refs }] : [];
  });
  return changed ? detachMissingEmitter({ ...project, ...sceneFields(scene), assemblyGroups: groups }) : project;
}

function detachMissingEmitter(project, stop = true) {
  const groupId = project.simulation?.emitter?.groupId;
  if (!groupId || project.assemblyGroups.some(group => group.id === groupId)) return project;
  const { groupId: removedId, ...emitter } = project.simulation.emitter;
  return { ...project, simulation: { ...project.simulation, ...(stop ? { rate: 0 } : {}), emitter } };
}
