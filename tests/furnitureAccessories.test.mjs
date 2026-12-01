import assert from 'node:assert/strict';
import {furnitureProject,regenerateFurniture,appendFurniture,detachFurniture} from '../src/core/furniture.js';
import {furnitureAccessoryPlan,purchasedFurnitureItems,normalizeFurnitureAccessories} from '../src/core/furnitureAccessories.js';
import {furnitureStatus} from '../src/core/furnitureState.js';
import {furnitureManifest} from '../src/core/furnitureJoinery.js';
import {manufacturingTakeoff} from '../src/core/manufacturingTakeoff.js';
import {parseProject,createProject,addInstance,removeInstance,updatePart} from '../src/core/projectModel.js';
import {DocumentStore} from '../src/core/documentStore.js';
import {loadKernel} from '../src/kernel/occNode.js';
import {createKernelService} from '../src/kernel/kernelService.js';
const spec={width:1000,height:1500,depth:500,shelves:2,accessories:{drawers:{count:2},doors:{count:2},supports:{mode:'wheels'},brackets:{enabled:true}}};
const service=createKernelService(await loadKernel()),near=(a,b)=>assert.ok(Math.abs(a-b)<.02,`${a} != ${b}`);
for(const kind of ['cabinet','mixed']){
 const project=furnitureProject({...spec,kind}),recipe=project.furnitureAssemblies[0],plan=furnitureAccessoryPlan(recipe.spec),byRole=role=>project.parts.find(p=>p.id===recipe.parts.find(b=>b.role===role)?.partId),readings=Object.fromEntries(project.parts.map(p=>[p.id,service.handle('manufacturingPart',{part:p.part})]));
 const assembly=service.handle('buildAssembly',{project,withItems:false});assert.deepEqual(assembly.errors,[]);assert.deepEqual(assembly.interferences,[]);near(Math.max(...assembly.instances.map(i=>i.bounds[1][2])),1500);near(Math.min(...assembly.instances.map(i=>i.bounds[0][2])),0);
 const manifest=furnitureManifest(project,recipe);assert.ok(manifest.accessories.placements.every(p=>p.instanceId));assert.equal(manifest.accessories.motion.length,4);assert.ok(manifest.accessories.operations.every(o=>o.partId));assert.ok(manifest.machining.every(o=>o.partId&&o.instanceIds.length&&o.feature.type==='hole'));assert.equal(plan.lift,100);assert.deepEqual(parseProject(JSON.stringify(project)),project);
 const bought=purchasedFurnitureItems(project),qty=label=>bought.find(i=>i.name.startsWith(label))?.quantity;assert.equal(qty('Correderas'),2);assert.equal(qty('Manija'),4);assert.equal(qty('Bisagra'),4);assert.equal(qty('Rueda'),4);assert.equal(qty('Escuadra'),8);
 const takeoff=manufacturingTakeoff(project,readings);assert.equal(takeoff.excluded.length,0);assert.equal(takeoff.config.extras.find(i=>i.name.startsWith('Correderas')).quantity,2);assert.ok(takeoff.config.items.every(i=>!project.parts.find(p=>p.id===i.partId).part.meta.purchased));
 if(kind==='cabinet'){
  assert.ok(byRole('BaseApoyos').part.features.some(f=>f.type==='hole'));assert.ok(!byRole('Horizontales').part.features.some(f=>f.type==='hole'),'support/bracket holes never propagate into top');
  const door=byRole('PuertaIzquierda'),shape=plan.definitions.find(d=>d.role==='PuertaIzquierda').shape,a=recipe.spec.accessories;
  const remove=a.doors.hinges*Math.PI*(a.doors.cup/2)**2*a.doors.cupDepth+a.doors.hinges*2*Math.PI*(a.mounting.hole/2)**2*a.doors.cupDepth+2*Math.PI*(a.handles.hole/2)**2*18;
  near(shape.w*shape.d*shape.h-readings[door.id].volume,remove);
  const base=byRole('BaseApoyos'),baseVolume=(1000-36)*(500-4)*18;near(baseVolume-readings[base.id].volume,16*Math.PI*(a.mounting.hole/2)**2*18);
  const side=byRole('CajonLaterales');near(100*300*12-readings[side.id].volume,2*Math.PI*(a.mounting.hole/2)**2*12);
  assert.ok(takeoff.warnings.some(w=>w.includes('cajón')));
 }else assert.ok(takeoff.warnings.some(w=>w.includes('metal')));
 const stable=Object.fromEntries(recipe.instances.map(b=>[b.role,b.id])),changed=regenerateFurniture(project,recipe.id,{...recipe.spec,width:1100,accessories:{...recipe.spec.accessories,drawers:{...recipe.spec.accessories.drawers,count:1}}});
 for(const role of [...(kind==='cabinet'?['left','right']:['frame']),'top','door-left','drawer-1-face','handle-drawer-1'])assert.equal(changed.furnitureAssemblies[0].instances.find(b=>b.role===role).id,stable[role]);
 assert.equal(furnitureStatus(changed,changed.furnitureAssemblies[0]).editable,true);const store=new DocumentStore(project);store.apply(()=>changed);store.undo();assert.deepEqual(store.state,project);store.redo();assert.deepEqual(store.state,changed);
 const empty=regenerateFurniture(changed,recipe.id,{...recipe.spec,accessories:{}});assert.ok(!empty.parts.some(p=>p.part.meta.purchased));assert.equal(empty.instances.length,kind==='cabinet'?7:4);
 const rail=byRole('Corredera'),odd=purchasedFurnitureItems(addInstance(project,rail.id));assert.equal(odd.find(i=>i.name.startsWith('Correderas')).quantity,3,'buy whole pairs for an odd rail count');
 const detached=detachFurniture(project,recipe.id);assert.deepEqual(purchasedFurnitureItems(detached),bought,'detaching retains purchased hardware identity');
 const foreign=addInstance(project,byRole('CajonLaterales').id);assert.throws(()=>regenerateFurniture(foreign,recipe.id,recipe.spec),/fuera/);
 const wheel=byRole('Rueda'),edited=updatePart(project,wheel.id,{...wheel.part,meta:{...wheel.part.meta,purchased:{...wheel.part.meta.purchased,reference:'otro'}}});assert.throws(()=>regenerateFurniture(edited,recipe.id,recipe.spec),/editada/);
 let missing=project;for(const i of project.instances.filter(i=>i.partId===wheel.id))missing=removeInstance(missing,i.id);assert.ok(!purchasedFurnitureItems(missing).some(i=>i.name.startsWith('Rueda')));
}
const joined=appendFurniture(createProject(),furnitureProject(spec),[3000,200,0]);assert.equal(joined.furnitureAssemblies[0].placement[0],3000);assert.ok(joined.instances.every(i=>i.pos[0]>2900));
assert.doesNotThrow(()=>furnitureProject({thickness:1,back:1}),'legacy thin panels with no hardware remain valid');
const plain=furnitureProject({width:800,height:1200,depth:400,shelves:0});const legacy=structuredClone(plain);delete legacy.furnitureAssemblies[0].spec.accessories;assert.equal(furnitureStatus(parseProject(JSON.stringify(legacy)),legacy.furnitureAssemblies[0]).editable,true);assert.doesNotThrow(()=>regenerateFurniture(legacy,legacy.furnitureAssemblies[0].id,legacy.furnitureAssemblies[0].spec));const leg=regenerateFurniture(plain,plain.furnitureAssemblies[0].id,{...plain.furnitureAssemblies[0].spec,accessories:{supports:{mode:'legs',height:80}}});assert.equal(purchasedFurnitureItems(leg).find(e=>e.name.startsWith('Pata')).quantity,4);assert.deepEqual(service.handle('buildAssembly',{project:leg,withItems:false}).errors,[]);
for(const accessories of [{drawers:{count:13}},{drawers:{count:2,bay:21}},{drawers:{count:2,sideHeight:1000}},{drawers:{count:1,depth:2000}},{drawers:{count:1,railLength:350}},{drawers:{count:1},doors:{count:1,bay:1}},{doors:{count:1,cupDepth:19}},{doors:{count:1,hingeInset:1}},{doors:{count:1,hinges:4,hingeInset:200}},{doors:{count:1,platePitch:2000}},{supports:{mode:'wheels',height:40}},{supports:{mode:'legs',pitch:1}},{supports:{mode:'legs',height:1490}},{mounting:{enabled:'yes'}},{handles:{pitch:null}},{drawers:null}])assert.throws(()=>furnitureProject({...spec,accessories}),undefined,JSON.stringify(accessories));
assert.throws(()=>normalizeFurnitureAccessories({mounting:{hole:2,diameter:3}}),/diámetro/);
const invalid=structuredClone(leg);invalid.parts.find(p=>p.part.meta.purchased).part.meta.purchased.perInstance=NaN;assert.throws(()=>parseProject(JSON.stringify(invalid)),/comprado/);
for(const variant of [
 {shelves:0,accessories:{doors:{count:1,bay:1}}},
 {accessories:{drawers:{count:1},handles:{enabled:false},mounting:{enabled:false}}},
 {accessories:{brackets:{enabled:true}}},
 {kind:'mixed',shelves:0,accessories:{doors:{count:1,bay:1},supports:{mode:'legs'}}},
]){const model=furnitureProject({...spec,...variant}),check=service.handle('buildAssembly',{project:model,withItems:false});assert.deepEqual(check.errors,[],JSON.stringify(variant));assert.deepEqual(check.interferences,[],JSON.stringify(variant));}
const screwed=furnitureProject({...spec,joinery:{mode:'screws'}});assert.deepEqual(service.handle('buildAssembly',{project:screwed,withItems:false}).errors,[]);
service.handle('disposeAssembly');console.log('furnitureAccessories: native assemblies, analytic drill volumes, isolated machining, bought hardware counts, immutable updates/history, stable IDs, legacy defaults and invalid fit/metadata OK');
