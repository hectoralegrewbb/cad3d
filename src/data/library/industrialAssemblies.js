import { defaultAction } from '../../core/actions.js';
import { defaultFeeder, defaultSensor } from '../../core/scene.js';
import { hopperItems } from './hoppers.js';
import { PartBuilder, rect } from './helpers.js';

const height = 320;
const width = 180;
const category = 'Líneas y estaciones';
const askSpeed = [{ name: 'speed', label: 'Velocidad de cintas (mm/s)', value: 240 }];
const speedOf = value => {
  if (value === undefined) return 240;
  if (!Number.isFinite(value) || value < 50 || value > 600) throw new Error('Ingresá una velocidad entre 50 y 600 mm/s');
  return value;
};

const member = (id, part, pos) => ({ id, part, pos });
const part = (name, shapes) => {
  const builder = new PartBuilder(name);
  for (const [x, y, z, length, depth, thickness] of shapes) {
    builder.add('XY', z, [rect(length, depth, x, y)], thickness);
  }
  return builder.build();
};
const io = (id, name, kind, member, pos, yaw) => ({ id, name, kind, member, pos, yaw });
const action = (id, name, targets, patch) => defaultAction('slide', { id, name, targets, ...patch });

function conveyor(name, x, length, speed, { y = 0, guides = true } = {}) {
  const pos = [x, y, 0];
  const members = [
    member('belt', part(`Banda · ${name}`, [[length / 2, 0, height - 8, length, width, 8]]), pos),
    member('frame', part(`Bastidor · ${name}`, [
      [length / 2, 0, height - 23, length, width, 15],
      [30, -70, 0, 30, 30, height - 23], [30, 70, 0, 30, 30, height - 23],
      [length - 30, -70, 0, 30, 30, height - 23], [length - 30, 70, 0, 30, 30, height - 23],
      ...(guides ? [-1, 1].map(side => [length / 2, side * (width / 2 + 4), height - 8, length, 8, 33]) : []),
    ]), pos),
  ];
  return { name, members, ports: [
    io('in', 'Entrada de cinta', 'in', 'belt', [0, 0, height], 180),
    io('out', 'Salida de cinta', 'out', 'belt', [length, 0, height], 0),
  ], actions: [action('belt', `Arrastre · ${name}`, ['belt'], { mode: 'belt', axis: 'x', speed })] };
}

function packer(x, speed) {
  const station = conveyor('Envasadora', x, 350, speed);
  station.members.push(
    member('frame-head', part('Pórtico de envasado', [
      [175, -113, height, 90, 30, 140], [175, 113, height, 90, 30, 140],
      [175, 0, height + 135, 90, 256, 30],
    ]), [x, 0, 0]),
    member('head', part('Cabezal de envasado', [[175, 0, height + 97, 68, 100, 38]]), [x, 0, 0]),
  );
  station.sensors = [defaultSensor({ id: 'pack', name: 'Fotocelda de envasado', center: [x + 175, 0, height + 32], size: [110, 110, 90], counts: 'productos' })];
  station.actions.push(action('pack-cycle', 'Bajar y subir cabezal', ['head'], {
    mode: 'valve', axis: 'z', to: -28, openTime: 0.25, holdOpen: 0.08, closeTime: 0.25,
    start: { type: 'zone', sensor: 'pack', n: 1, rearm: true, delay: 0.12 },
  }));
  return station;
}

function pusher(x, speed) {
  const length = 350;
  const station = conveyor('Empujador', x, length, speed, { guides: false });
  station.members.push(
    member('blade', part('Pala del empujador', [[220, -width / 2 - 10, height + 2, 105, 16, 42]]), [x, 0, 0]),
    member('rack', part('Tope y soporte del empujador', [
      [length + 5, 0, height, 10, width, 55],
      [220, -width / 2 - 35, height - 23, 105, 40, 23],
    ]), [x, 0, 0]),
  );
  station.ports = [station.ports[0], io('out', 'Salida lateral', 'out', 'belt', [270, width / 2, height], 90)];
  station.sensors = [defaultSensor({ id: 'photo', name: 'Fotocelda del empujador', center: [x + 305, 0, height + 25], size: [70, 70, 70], counts: 'productos' })];
  station.actions.push(action('push', 'Empujar y retornar', ['blade'], {
    mode: 'valve', axis: 'y', to: 202, openTime: 0.5, holdOpen: 0.04, closeTime: 0.55,
    start: { type: 'zone', sensor: 'photo', n: 1, rearm: true, delay: 0.16 },
  }));
  return station;
}

function hopperStation(x) {
  const part = hopperItems.find(item => item.id === 'tolva-conica').build({ dTop: 180, dBottom: 55, height: 160, wall: 3 });
  return { name: 'Tolva cónica', members: [member('hopper', part, [x, 0, height + 46])],
    ports: [io('out', 'Salida sobre cinta', 'out', 'hopper', [0, 0, -46], 0)] };
}

export const industrialAssemblyItems = [
  { id: 'linea-envasado', category, label: 'Línea de envasado con empujador y cintas', ask: askSpeed,
    description: 'La fotocelda acciona el cabezal sobre la caja y otro sensor activa el empujador hacia la cinta de salida.',
    build({ speed } = {}) {
      const v = speedOf(speed);
      const input = conveyor('Entrada de producto', 0, 450, v);
      input.feeders = [defaultFeeder({ id: 'box', name: 'Caja de entrada', size: [82, 64, 50], pos: [80, 0, height + 40], every: 3, max: 10, mass: 0.7, start: 0.4 })];
      const output = conveyor('Salida de producto', 0, 500, v);
      output.members.forEach(entry => { entry.pos = [1070, width / 2, 0]; entry.rot = [0, 0, 90]; });
      output.actions[0].axis = 'y';
      return { stations: [input, packer(450, v), pusher(800, v), output], simulation: { rate: 0, noGrains: true } };
    } },
  { id: 'tolva-con-cinta', category, label: 'Tolva con descarga a cinta transportadora', ask: askSpeed,
    description: 'El emisor de granulado cae dentro de la tolva y la cinta recibe la descarga por gravedad.',
    build({ speed } = {}) {
      return { stations: [hopperStation(180), conveyor('Cinta bajo tolva', 180, 530, speedOf(speed))],
        simulation: { preset: 'granulado', rate: 32, cap: 400, noGrains: false },
        emitter: { station: 0, center: [180, 0, height + 176], size: [28, 28, 8] } };
    } },
  { id: 'estacion-cinta', category, label: 'Cinta con entrada y salida', ask: askSpeed,
    description: 'Cinta, bastidor y arrastre de superficie para agregar otro tramo.',
    build({ speed } = {}) { return { stations: [conveyor('Cinta transportadora', 0, 450, speedOf(speed))] }; } },
  { id: 'estacion-envasado', category, label: 'Envasadora con pórtico y fotocelda', ask: askSpeed,
    description: 'Estación con cinta, cabezal móvil y fotocelda para disparar su ciclo.',
    build({ speed } = {}) { return { stations: [packer(0, speedOf(speed))] }; } },
  { id: 'estacion-empujador', category, label: 'Empujador con fotocelda y descarga lateral', ask: askSpeed,
    description: 'Estación neumática con retorno automático y salida a 90°.',
    build({ speed } = {}) { return { stations: [pusher(0, speedOf(speed))] }; } },
];
