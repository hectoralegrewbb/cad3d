import assert from 'node:assert/strict';
import { evaluateActions } from '../src/core/actions.js';
import { commands } from '../src/core/commands.js';
import { addGearMate } from '../src/core/gearPair.js';
import { findLinks } from '../src/core/kinematics.js';
import { createPart } from '../src/core/partModel.js';
import { parsePart } from '../src/io/persistence.js';
import { buildDrawing } from '../src/drawing/buildDrawing.js';
import { loadKernel } from '../src/kernel/occNode.js';
import { buildPart } from '../src/kernel/partBuilder.js';
import { bevelPairAngles, gearFeatureSpecs, gearSpec } from '../src/kernel/gearGeometry.js';

const rep = await loadKernel();
const make = patch => commands.addFeature(createPart('Cónico'), 'gear', { gearForm: 'bevel', ...patch });
const near = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`);
const [deltaA, deltaB] = bevelPairAngles(18, 30, 70);
near(deltaA + deltaB, 70);
near(Math.sin(deltaA * Math.PI / 180) / Math.sin(deltaB * Math.PI / 180), 18 / 30);
assert.throws(() => bevelPairAngles(6, 30, 150), /dos conos/);
assert.throws(() => gearSpec(make({ coneAngle: 90 }).features[0], {}), /cono/);
assert.throws(() => gearSpec(make({ width: 50 }).features[0], {}), /ancho de cara/);

for (const coneAngle of [30, 45, 60]) {
  const part = parsePart(JSON.stringify(make({ coneAngle, hub: 18, hubWidth: 7, bore: 8 })));
  const b = buildPart(rep, part);
  assert.equal(b.results.gear1.status, 'ok', b.results.gear1.error);
  try {
    assert.equal(b.solids, 1);
    const box = b.shape.boundingBox;
    try {
      const [[, , minZ], [, , maxZ]] = box.bounds;
      near(minZ, -7, 1e-4);
      near(maxZ, gearSpec(part.features[0], {}).axialWidth, 1e-4);
    } finally { box.delete(); }
    if (coneAngle === 45) {
      const drawing = buildDrawing(rep, b.shape, part);
      assert.ok(drawing.svg().includes('cono primitivo 45°'));
      assert.ok((await b.shape.blobSTL()).size > 84);
      const restored = await rep.importSTEP(b.shape.blobSTEP());
      try { near(rep.measureVolume(restored), rep.measureVolume(b.shape), 0.01); }
      finally { restored.delete(); }
    }
  } finally { b.shape.delete(); }
}

const apex = gear => gear.center.map((value, k) => value + gear.apexDistance * gear.inward[k]);
function validatePair(source, teeth, shaftAngle) {
  const { state } = addGearMate(source, 'gear1', {}, { teeth, shaftAngle });
  const [first, second] = gearFeatureSpecs(state, {});
  apex(first).forEach((coordinate, i) => near(coordinate, apex(second)[i]));
  near(first.inward.reduce((sum, v, k) => sum + v * second.inward[k], 0), Math.cos(shaftAngle * Math.PI / 180));
  near(first.coneAngle + second.coneAngle, shaftAngle);
  assert.equal(findLinks([{ ...first, instance: 'a' }, { ...second, instance: 'b' }]).length, 0);
  const { bodies, contrib } = evaluateActions(state.actions, 0.25);
  assert.equal(bodies.length, 2);
  near(contrib[state.actions[1].id].omega / contrib[state.actions[0].id].omega, -first.z / second.z);
  return { state, first, second };
}
const unequal = validatePair(make({ z: 18, width: 6, plane: 'YZ', offset: 4, x: 8, y: 10, reverse: true, phase: 3,
  turn: { axis: 'x', angle: 30, px: 5, py: 1, pz: 2 }, move: [7, -3, 5] }), 30, 70);
const unequalModel = buildPart(rep, parsePart(JSON.stringify(unequal.state)));
try {
  assert.equal(unequalModel.results.gear2.status, 'ok', unequalModel.results.gear2.error);
  assert.equal(unequalModel.solids, 2);
} finally { unequalModel.shape?.delete(); }

const { state, first, second } = validatePair(make({ width: 8 }), 20, 90);
assert.deepEqual([first.coneAngle, second.coneAngle], [45, 45]);
const shapes = state.features.map(feature => {
  const b = buildPart(rep, { ...state, features: [feature] });
  assert.equal(b.results[feature.id].status, 'ok', b.results[feature.id].error);
  return b.shape;
});
const intersectAt = (angle, shift = 0) => {
  const a = shapes[0].clone().rotate(angle, first.center, first.inward);
  const b = shapes[1].clone().rotate(-angle + shift, second.center, second.inward);
  try {
    const overlap = a.intersect(b);
    try { return Math.abs(rep.measureVolume(overlap)); }
    finally { overlap.delete(); }
  } finally { a.delete(); b.delete(); }
};
try {
  for (const phase of [0, 6, 12]) assert.ok(intersectAt(phase) < 0.4, `interferencia con fase ${phase}°`);
  assert.ok(intersectAt(0, 9) > 2, 'el control desplazado medio diente se debe detectar como interferencia');
} finally { shapes.forEach(shape => shape.delete()); }
console.log('bevelGear OK');
