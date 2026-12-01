import assert from 'node:assert/strict';
import {furnitureProject,appendFurniture} from '../src/core/furniture.js';
import {manufacturingTakeoff} from '../src/core/manufacturingTakeoff.js';
import {planManufacturing} from '../src/core/manufacturing.js';
import {createPart} from '../src/core/partModel.js';
import * as projects from '../src/core/projectModel.js';
import {loadKernel} from '../src/kernel/occNode.js';
import {createKernelService} from '../src/kernel/kernelService.js';
import {materials} from '../src/drawing/features3d.js';
const rep=await loadKernel(),service=createKernelService(rep);
for(const kind of ['cabinet','mixed']){
 const p=furnitureProject({kind,width:2400,height:2200,depth:600,shelves:3});assert.ok(p.parts.length<=4);projects.parseProject(JSON.stringify(p));
 const assembly=service.handle('buildAssembly',{project:p,withItems:false});assert.equal(assembly.errors.length,0,JSON.stringify(assembly.errors));assert.equal(assembly.interferences.length,0,JSON.stringify(assembly.interferences));
 const lo=[0,1,2].map(k=>Math.min(...assembly.instances.map(i=>i.bounds[0][k]))),hi=[0,1,2].map(k=>Math.max(...assembly.instances.map(i=>i.bounds[1][k])));assert.ok(hi.every((v,k)=>Math.abs(v-[2400,600,2200][k])<1e-4));assert.ok(lo.every(v=>Math.abs(v)<1e-4));
 const readings=Object.fromEntries(p.parts.map(e=>[e.id,service.handle('manufacturingPart',{part:e.part})]));
 const takeoff=manufacturingTakeoff(p,readings,materials);assert.equal(takeoff.excluded.length,0);if(kind==='cabinet')assert.throws(()=>planManufacturing(takeoff.config),/no entra/,'a large CAD panel must not be silently split to fit stock');
 for(const stock of takeoff.config.stocks)if(stock.kind==='sheet'){stock.length=4000;stock.width=3000;}
 const report=planManufacturing(takeoff.config);assert.ok(report.groups.length>=2);assert.ok(report.groups.every(g=>g.netVolume>0&&g.purchasedVolume>=g.blankVolume-1));
 const boardParts=p.parts.filter(e=>!e.part.features.some(f=>f.type==='frame'));for(const e of boardParts){const row=takeoff.config.items.find(i=>i.partId===e.id);assert.equal(row.quantity,p.instances.filter(i=>i.partId===e.id).length);}
 const withUnused=projects.addPart(p,createPart('No colocado'));assert.equal(manufacturingTakeoff(withUnused,readings,materials).excluded.length,0,'ignore unused catalog when counting assembly');
 const saved={...p,manufacturing:takeoff.config};assert.deepEqual(projects.parseProject(JSON.stringify(saved)).manufacturing,takeoff.config);
 if(kind==='mixed'){const frameRows=takeoff.config.items.filter(i=>i.id.includes(':'));assert.ok(frameRows.length>4);assert.ok(frameRows.every(i=>i.notes.includes('Ángulos')));}
}
assert.throws(()=>furnitureProject({width:20}),/espacio/);assert.throws(()=>furnitureProject({shelves:2.5}),/Estantes/);
const mixedTable=furnitureProject({kind:'mixed',width:1400,height:750,depth:800,shelves:0});assert.equal(mixedTable.parts.length,2);
const original=projects.createProject(createPart('Original')),before=JSON.stringify(original),joined=appendFurniture(original,mixedTable,[5000,0,0]);assert.equal(JSON.stringify(original),before);assert.equal(joined.parts[0].part.meta.name,'Original');assert.ok(joined.instances.every(i=>i.pos[0]>=5000));
let big=projects.createProject();for(let i=1;i<64;i++)big=projects.addPart(big,createPart('P'+i));assert.equal(projects.parseProject(JSON.stringify(big)).parts.length,64);assert.throws(()=>projects.addPart(big,createPart()),/64/);assert.throws(()=>appendFurniture(big,mixedTable),/64/);
service.handle('disposeAssembly');console.log('furnitureManufacturing: exact 2.4m bounds, no interferences, global quantities, conservative stock plans, persistence, catalog limit and preserved project OK');
const aPart=furnitureProject({width:800,height:1200,depth:300}).parts[0].part,bPart=furnitureProject({width:1500,height:2100,depth:600}).parts[0].part;service.handle('build',{part:aPart});const beforeOutline=service.handle('laserOutline');service.handle('manufacturingPart',{part:bPart});assert.equal(service.handle('laserOutline').area,beforeOutline.area,'takeoff query preserves the active kernel document');
