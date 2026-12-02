import assert from 'node:assert/strict';
import { loadKernel } from '../src/kernel/occNode.js';
import { createKernelService } from '../src/kernel/kernelService.js';
import { buildAssembly, pruneAssemblyCache } from '../src/kernel/assemblyBuilder.js';
import { createPart } from '../src/core/partModel.js';
import { commands } from '../src/core/commands.js';
import { addInstance, addPart, createProject, parseProject } from '../src/core/projectModel.js';

const rep = await loadKernel();
const service = createKernelService(rep);
const boxes = [rep.makeBox([0, 0, 0], [10, 20, 30]), rep.makeBox([40, -10, 0], [60, 10, 15])];
const source = rep.makeCompound(boxes);
const buffer = await source.blobSTEP().arrayBuffer();
source.delete();
const request = (mode, capacity) => service.handle('importStep', { buffer, mode, capacity });

assert.deepEqual(await request('inspect'), {
  bounds: [[0, -10, 0], [60, 20, 30]], solidCount: 2, exceeded: false, openGeometry: false,
});
await assert.rejects(() => request('solids', 1), /cupos/);
await assert.rejects(() => service.handle('importStep', { buffer: new ArrayBuffer(0) }), /compatible/);

for (const mode of ['equipment', 'solids']) {
  let project = createProject();
  const result = await request(mode);
  for (const { brep, pos } of result.parts) {
    project = addPart(project, commands.addFeature(createPart('Equipo STEP'), 'step', { brep }));
    project = addInstance(project, project.activePartId, pos);
  }
  const built = buildAssembly(rep, parseProject(JSON.stringify(project)));
  try {
    assert.equal(built.instances.length, mode === 'equipment' ? 1 : 2);
    assert.equal(rep.measureVolume(built.compound), 12000);
    assert.deepEqual(built.instances.map(i => i.bounds), mode === 'equipment'
      ? [[[0, -10, 0], [60, 20, 30]]]
      : [[[0, 0, 0], [10, 20, 30]], [[40, -10, 0], [60, 10, 15]]]);
  } finally {
    built.instances.forEach(i => i.shape.delete());
    built.compound.delete();
    pruneAssemblyCache();
  }
}
console.log('stepAssemblyImport OK');
