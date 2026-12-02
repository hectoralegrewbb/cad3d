import assert from 'node:assert/strict';
import { axisOf, bodyKey, validateActions } from '../src/core/actions.js';
import { portPlacement } from '../src/core/assemblyGroups.js';
import {
  alignAssemblyPorts, appendAssemblyTemplate, createProject, duplicateAssemblyGroup, moveAssemblyGroup,
  parseProject, removeAssemblyGroup, removeInstance,
} from '../src/core/projectModel.js';
import { simFeeders, simSensors } from '../src/core/scene.js';
import { industrialAssemblyItems } from '../src/data/library/industrialAssemblies.js';
import { buildAssembly, pruneAssemblyCache } from '../src/kernel/assemblyBuilder.js';
import { createKernelService } from '../src/kernel/kernelService.js';
import { loadKernel } from '../src/kernel/occNode.js';
import { buildSdf } from '../src/particles/sdf.js';
import { materialPresets, ParticleSim } from '../src/particles/sim.js';
import { run } from './libraryScene.mjs';

const rep = await loadKernel();
const template = (id, options) => industrialAssemblyItems.find(item => item.id === id).build(options);
const example = id => appendAssemblyTemplate(createProject(), template(id), [0, 0, 0]);
const warnings = doc => validateActions(doc.actions, { targetIds: doc.instances.map(i => i.id), sensorIds: doc.sensors.map(s => s.id) });
const reopened = doc => parseProject(JSON.stringify(doc));
const expectPoint = (actual, expected) => assert.ok(actual.every((coord, k) => Math.abs(coord - expected[k]) < 1e-8), `${actual} vs ${expected}`);

const line = reopened(example('linea-envasado'));
assert.equal(line.instances.length, 12);
assert.equal(line.assemblyGroups.length, 4);
assert.deepEqual(warnings(line), []);
assert.throws(() => reopened({ ...line, assemblyGroups: [...line.assemblyGroups, line.assemblyGroups[0]] }), /ID o nombre/);
assert.throws(() => template('estacion-cinta', { speed: -1 }), /velocidad/);
assert.throws(() => reopened({ ...line, assemblyGroups: line.assemblyGroups.map(g => ({ ...g, ports: g.ports.map(p => ({ ...p, member: 'unknown' })) })) }), /conexión/);

const pusher = line.assemblyGroups[2];
const output = line.assemblyGroups[3];
const duplicate = reopened(duplicateAssemblyGroup(line, pusher.id, [0, 600, 0]));
const copy = duplicate.assemblyGroups.at(-1);
assert.equal(duplicate.parts.length, line.parts.length);
assert.equal(copy.members.length, pusher.members.length);
assert.notEqual(copy.scene.sensors[0], pusher.scene.sensors[0]);
const copiedAction = duplicate.actions.find(a => a.id === copy.scene.actions[1]);
assert.equal(copiedAction.start.sensor, copy.scene.sensors[0]);
assert.ok(copiedAction.targets.every(id => copy.members.includes(id)));
const manual = { ...line, assemblyGroups: line.assemblyGroups.map(group => group.id === pusher.id
  ? { ...group, scene: { ...group.scene, sensors: [] } } : group) };
const manualCopy = reopened(duplicateAssemblyGroup(manual, pusher.id, [0, 600, 0]));
const manualGroup = manualCopy.assemblyGroups.at(-1);
const manualAction = manualCopy.actions.find(a => a.id === manualGroup.scene.actions[1]);
assert.equal(manualAction.start.sensor, manualGroup.scene.sensors[0]);
assert.notEqual(manualAction.start.sensor, pusher.scene.sensors[0]);

const relocated = moveAssemblyGroup(duplicate, copy.id, [0, 0, 30], 90);
const rotatedAction = relocated.actions.find(a => a.id === copiedAction.id);
expectPoint(axisOf(rotatedAction.axis), [-1, 0, 0]);
assert.ok(Math.abs(relocated.sensors.find(s => s.id === copy.scene.sensors[0]).center[2] - duplicate.sensors.at(-1).center[2] - 30) < 1e-8);
const aligned = reopened(alignAssemblyPorts(duplicate, copy.id, 'in', output.id, 'out'));
const a = portPlacement(aligned, copy, copy.ports[0]);
const b = portPlacement(aligned, output, output.ports[1]);
expectPoint(a.pos, b.pos);
assert.ok(Math.abs(Math.abs(a.yaw - b.yaw) - 180) < 1e-8);

const withoutBlade = reopened(removeInstance(line, pusher.members[2]));
assert.equal(withoutBlade.actions.length, line.actions.length - 1);
assert.equal(withoutBlade.assemblyGroups[2].members.length, 3);
const withoutPusher = reopened(removeAssemblyGroup(duplicate, pusher.id));
assert.equal(withoutPusher.sensors.length, duplicate.sensors.length - 1);
assert.deepEqual(warnings(withoutPusher), []);

const hopper = reopened(example('tolva-con-cinta'));
const moved = reopened(moveAssemblyGroup(hopper, hopper.assemblyGroups[0].id, [4, 5, 6], 0));
expectPoint(moved.simulation.emitter.center, hopper.simulation.emitter.center.map((v, k) => v + [4, 5, 6][k]));
assert.equal(reopened(removeAssemblyGroup(hopper, hopper.assemblyGroups[0].id)).simulation.rate, 0);

function simulate(project, options, check) {
  const built = buildAssembly(rep, project);
  try {
    assert.equal(built.instances.length, project.instances.length);
    assert.deepEqual(built.interferences, []);
    const mat = materialPresets[options.preset];
    const radius = mat.radius;
    const moving = new Set(project.actions.filter(a => a.targets.length).map(a => bodyKey(a.targets)));
    const bodies = built.instances.map(instance => ({
      key: moving.has(instance.id) ? instance.id : undefined, movable: moving.has(instance.id), radiusMax: 700,
      sdf: buildSdf(instance.mesh.vertices, instance.mesh.triangles, {
        cell: Math.max(0.6, radius * 0.7), band: Math.max(4, radius * 2.5, project.feeders.length ? 10 : 0),
      }),
    }));
    const sim = new ParticleSim(bodies, { ...mat, floorZ: -25, seed: 1, ...options });
    sim.setScene({ actions: project.actions, sensors: simSensors(project), feeders: simFeeders(project) });
    check(sim);
  } finally {
    built.instances.forEach(instance => instance.shape?.delete());
    built.compound?.delete();
    pruneAssemblyCache();
  }
}
simulate(line, { preset: 'arena', rate: 0, cap: 400 }, sim => {
  const seen = new Set();
  const triggers = new Set();
  const sensor = pusher.scene.sensors[0];
  const head = line.assemblyGroups[1].members.at(-1);
  let packaging = false;
  let headStroke = false;
  run(sim, 14, 3, state => {
    if (state.bodies.find(b => b.key === head)?.offset[2] < -20) headStroke = true;
    if (state.sensorCounts[line.assemblyGroups[1].scene.sensors[0]] > 0) packaging = true;
    if (state.zoneLast.has(`${sensor}:1`)) triggers.add(state.zoneLast.get(`${sensor}:1`));
    state.rigid.bodies.filter(body => body.x[1] > 180 && body.x[2] >= 320).forEach(body => seen.add(body.id));
  });
  console.log('línea', { packaging, cycles: triggers.size, boxes: seen.size, exited: sim.productsExited, final: sim.rigid.bodies.map(b => b.x) });
  assert.ok(headStroke, 'el cabezal ejecuta su carrera');
  assert.ok(packaging, 'la caja pasa por la fotocelda de la envasadora');
  assert.ok(triggers.size >= 2, 'el empujador se rearma para varias cajas');
  assert.ok(seen.size >= 2, 'varias cajas pasan de la cinta de entrada a la cinta de salida');
});
simulate(hopper, hopper.simulation, sim => {
  let transferred = 0;
  run(sim, 4, 12, state => {
    const points = state.snapshot();
    for (let i = 0; i < points.length; i += 3) {
      if (points[i] > 235 && Math.abs(points[i + 1]) < 90 && points[i + 2] > 320 && points[i + 2] < 350) transferred++;
    }
  });
  console.log('tolva', { transferred });
  assert.ok(transferred > 0, 'el granulado cae en la cinta y se aleja de la descarga');
});

const kernel = createKernelService(rep);
assert.equal(kernel.handle('buildAssembly', { project: line, checkInterference: false }).interferencesChecked, false);
assert.equal(kernel.handle('buildAssembly', { project: line }).interferencesChecked, true);
kernel.handle('disposeAssembly');
console.log('industrialAssemblies OK');
