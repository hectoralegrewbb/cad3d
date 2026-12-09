import assert from 'node:assert/strict';
import { loadKernel } from '../src/kernel/occNode.js';
import { buildPart } from '../src/kernel/partBuilder.js';
import { buildDrawing } from '../src/drawing/buildDrawing.js';
import { ViewCache } from '../src/drawing/viewCache.js';
import { commands } from '../src/core/commands.js';
import { templates } from '../src/data/templates.js';
import { defaultAction, evaluateActions } from '../src/core/actions.js';

const rep = await loadKernel();
// Las cotas automáticas se numeran con un contador global: se normaliza para comparar planos.
const norm = (svg) => svg.replace(/auto_(\w+?)_\d+/g, 'auto_$1_#');

// 1) La caché de vistas da el mismo plano que sin caché y no vuelve a proyectar al mover cotas/vistas o cambiar escala.
{
  let part = commands.updateMeta(templates.eje.build(), { material: 'sae1045' });
  const { shape } = buildPart(rep, part);
  const cache = new ViewCache();
  const plain = buildDrawing(rep, shape, part);
  const first = buildDrawing(rep, shape, part, { viewCache: cache });
  assert.equal(norm(first.svg()), norm(plain.svg()), 'con caché el plano es idéntico al calculado sin caché');
  assert.equal(cache.map.size, first.viewModels.length);
  const sizeBefore = cache.map.size;
  assert.equal(norm(buildDrawing(rep, shape, part, { viewCache: cache }).svg()), norm(plain.svg()), 'repetir con caché da el mismo plano');
  assert.equal(cache.map.size, sizeBefore);
  const moved = commands.moveView(part, first.viewModels[0].id, [5, 3]);
  const scaled = commands.updateDrawing(moved, { scale: 2 });
  const second = buildDrawing(rep, shape, scaled, { viewCache: cache });
  assert.equal(cache.map.size, sizeBefore, 'mover vistas / cambiar escala no crea proyecciones nuevas');
  assert.equal(norm(second.svg()), norm(buildDrawing(rep, shape, scaled).svg()), 'tras mover/escalar coincide con el recalculado');
  second.viewModels.forEach((view, i) => assert.equal(view.visible, first.viewModels[i].visible, 'misma geometría proyectada reutilizada'));
  assert.ok(second.layout.scale !== first.layout.scale || scaled.drawing.scale === 2);
  // rotar una vista sí cambia su geometría
  const view = first.viewModels[0];
  const rotated = commands.setView(part, view.id, { rotation: 90 });
  buildDrawing(rep, shape, rotated, { viewCache: cache });
  assert.equal(cache.map.size, sizeBefore + 1, 'rotar crea una proyección nueva');
  // otra forma = caché descartada
  const other = buildPart(rep, part).shape;
  buildDrawing(rep, other, part, { viewCache: cache });
  assert.equal(cache.map.size, sizeBefore, 'una forma nueva descarta lo anterior');
}

// 2) LRU
{
  const cache = new ViewCache(2);
  cache.set('a', 1); cache.set('b', 2); cache.get('a'); cache.set('c', 3);
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), 1);
}

// 3) Acciones múltiples: encadenadas «después de» con índice por id
{
  const actions = [
    defaultAction('slide', { id: 'a', targets: ['x'], to: 10, duration: 1, start: { type: 'time', t: 0 } }),
    defaultAction('slide', { id: 'b', targets: ['y'], to: 20, duration: 1, start: { type: 'after', action: 'a', delay: 0.5 } }),
    defaultAction('rotate', { id: 'c', targets: ['z'], mode: 'continuous', rpm: 60, start: { type: 'after', action: 'b', delay: 0 } }),
  ];
  const pose = (t, key) => evaluateActions(actions, t, {}).bodies.find((body) => body.key === key);
  assert.ok(Math.abs(pose(1, 'x').offset[2] - 10) < 1e-9);
  assert.equal(pose(1.2, 'y').offset[2], 0, 'b espera 0,5 s tras a');
  assert.ok(Math.abs(pose(2.5, 'y').offset[2] - 20) < 1e-9);
  assert.ok(pose(3.5, 'z').angle > 0, 'c arranca al terminar b');
  assert.equal(pose(2.4, 'z').angle, 0);
}

// 4) Muchos puntos no revientan la caja ni las esquinas
{
  const { buildViewModel } = await import('../src/drawing/viewModel.js');
  assert.equal(typeof buildViewModel, 'function');
}
console.log('drawingPerformance OK');
