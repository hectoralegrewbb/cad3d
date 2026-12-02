import assert from 'node:assert/strict';
import { commands } from '../src/core/commands.js';
import { matingGearFeature } from '../src/core/gearPair.js';
import { createPart } from '../src/core/partModel.js';
import { loadKernel } from '../src/kernel/occNode.js';
import { buildPart } from '../src/kernel/partBuilder.js';
import { createKernelService } from '../src/kernel/kernelService.js';
import { gearSpec } from '../src/kernel/gearGeometry.js';
import { buildDrawing } from '../src/drawing/buildDrawing.js';

const rep = await loadKernel();
const make = patch => commands.addFeature(createPart('Engranaje de prueba'), 'gear', patch);
const specOf = patch => gearSpec(make(patch).features[0], { beta: 60 });

assert.ok(Math.abs(specOf({ helix: 45 }).twist - 90 / Math.PI) < 1e-9);
assert.equal(specOf({ helix: '-beta' }).twist, -specOf({ helix: 60 }).twist);
assert.equal(specOf({ helix: 0 }).twist, 0);
assert.throws(() => specOf({ helix: -90 }), /sin incluir los extremos/);
assert.throws(() => specOf({ helix: 92 }), /sin incluir los extremos/);
assert.throws(() => specOf({ helix: 88, width: 10 }), /Reducí el ancho o el ángulo/);
assert.doesNotThrow(() => specOf({ helix: 88, width: 3 }));
assert.doesNotThrow(() => specOf({ helix: 40, width: 300 }), 'regresión en proyectos anteriores de cara ancha');

const measureBounds = shape => {
  const box = shape.boundingBox;
  try { return box.bounds; }
  finally { box.delete(); }
};
const base = make({ helix: 45, x: 50, y: -8, offset: 7, width: 10, bore: 8 });
const body = buildPart(rep, base);
try {
  assert.equal(body.results.gear1.status, 'ok', body.results.gear1.error);
  assert.equal(body.solids, 1);
  const [min, max] = measureBounds(body.shape);
  assert.ok(Math.abs((min[0] + max[0]) / 2 - 50) < 0.005, 'conserva centro X');
  assert.ok(Math.abs((min[1] + max[1]) / 2 + 8) < 0.005, 'conserva centro Y');
  assert.ok(Math.abs(min[2] - 7) < 0.005 && Math.abs(max[2] - 17) < 0.005, 'conserva plano y ancho');
  const mate = matingGearFeature(base.features[0], {}, { teeth: 30, thetaDeg: 0 });
  assert.equal(mate.helix, -45);

  // Fase de ambos extremos en la geometría real, medida en los vértices de cabeza de diente.
  const { vertices } = body.shape.mesh({ tolerance: 0.08, angularTolerance: 0.2 });
  const phaseAt = z => {
    let sine = 0, cosine = 0, points = 0;
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i] - 50, y = vertices[i + 1] + 8;
      if (Math.abs(vertices[i + 2] - z) > 1e-5 || Math.abs(Math.hypot(x, y) - 22) > 1e-4) continue;
      const phase = 20 * Math.atan2(y, x);
      sine += Math.sin(phase);
      cosine += Math.cos(phase);
      points += 1;
    }
    assert.ok(points >= 20);
    return Math.atan2(sine, cosine);
  };
  const delta = phaseAt(17) - phaseAt(7) - 20 * Math.PI / 180 * specOf({ helix: 45 }).twist;
  assert.ok(Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) < 0.02, 'la hélice gira el ángulo calculado entre caras');

  const drawing = buildDrawing(rep, body.shape, base);
  assert.ok(drawing.svg().includes('hélice 45°'));
  const kernel = createKernelService(rep);
  const file = await body.shape.blobSTEP().arrayBuffer();
  const imported = await kernel.handle('importStep', { buffer: file });
  const restored = rep.deserializeShape(imported.brep);
  try { assert.ok(Math.abs(rep.measureVolume(body.shape) - rep.measureVolume(restored)) < 0.1); }
  finally { restored.delete(); }
} finally {
  body.shape?.delete();
}

for (const helix of [30, -60, 75, 85]) {
  const built = buildPart(rep, make({ helix, x: 28, y: 6, plane: 'YZ', offset: 4, reverse: true }));
  try {
    assert.equal(built.results.gear1.status, 'ok', built.results.gear1.error);
    const [min, max] = measureBounds(built.shape);
    assert.ok(Math.abs(min[0] + 6) < 0.005 && Math.abs(max[0] - 4) < 0.005);
    assert.ok(Math.abs((min[1] + max[1]) / 2 - 28) < 0.005);
    assert.ok(Math.abs((min[2] + max[2]) / 2 - 6) < 0.005);
  } finally {
    built.shape?.delete();
  }
}
console.log('gearHelix OK');
