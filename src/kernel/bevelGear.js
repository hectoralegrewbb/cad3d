import { gearOutline } from './gearGeometry.js';
import { rotateVector } from './planes.js';

export function buildBevelGear(rep, spec, frame, center, phase, reverse) {
  const inward = reverse ? frame.normal.map(v => -v) : frame.normal;
  const xDir = rotateVector(frame.xDir, frame.normal, phase);
  const yDir = rotateVector(frame.yDir, frame.normal, phase);
  const { axialWidth, scale, hub, hubWidth, bore } = spec;
  const outline = gearOutline(spec, { flankSteps: 4 });
  const section = (ratio, height) => {
    const points = outline.map(([x, y]) => center.map((v, k) => v + ratio * (x * xDir[k] + y * yDir[k]) + height * inward[k]));
    const edges = points.map((point, i) => rep.makeLine(point, points[(i + 1) % points.length]));
    try { return rep.assembleWire(edges); }
    finally { edges.forEach(edge => edge.delete()); }
  };
  const large = section(1, 0);
  const small = section(scale, axialWidth);
  let gear;
  try { gear = rep.loft([large, small], { ruled: true }); }
  finally { large.delete(); small.delete(); }
  try {
    if (hub > 0 && hubWidth > 0) {
      const base = center.map((v, k) => v - hubWidth * inward[k]);
      const hubSolid = rep.makeCylinder(hub / 2, hubWidth + Math.min(0.1, axialWidth / 3), base, inward);
      try {
        const fused = gear.fuse(hubSolid);
        gear.delete();
        gear = fused;
      } finally { hubSolid.delete(); }
    }
    if (bore > 0) {
      const extension = hub > 0 ? hubWidth : 0;
      const start = center.map((v, k) => v - (extension + 1) * inward[k]);
      const tool = rep.makeCylinder(bore / 2, axialWidth + extension + 2, start, inward);
      try {
        const cut = gear.cut(tool);
        gear.delete();
        gear = cut;
      } finally { tool.delete(); }
    }
    return gear;
  } catch (error) {
    gear.delete();
    throw error;
  }
}
