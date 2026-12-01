import {furnitureAccessoryPlan, furnitureBodySpec} from './furnitureAccessories.js';
import { furnitureConnections } from './furnitureJoinery.js';
import { normalizeFurnitureSpec, partFurnitureSignature, instanceFurnitureSignature, furnitureStatus } from './furnitureState.js';
import { createPart } from './partModel.js';
import { commands } from './commands.js';
import * as projects from './projectModel.js';
import { profileCatalog } from '../kernel/frameGeometry.js';

// Generadores de taller básicos: cada tablero es una definición reutilizable y editable.
export function furnitureProject(input) {
  const spec=normalizeFurnitureSpec(input),s=furnitureBodySpec(spec);
  if(s.width<=2*s.thickness||s.height<=(s.shelves+2)*s.thickness||s.depth<=s.back+2*s.thickness)throw new Error('Las medidas no dejan espacio para los tableros');
  const accessory=furnitureAccessoryPlan(spec);
  let result=null;const partRoles=new Map(),instanceRoles=new Map();
  const addPart=(name,part)=>{if(!result)result=projects.createProject(part);else result=projects.addPart(result,part);partRoles.set(result.activePartId,name);return result.activePartId;};
  const board=(name,l,w,t)=>{let p=createPart(name);p=commands.updateMeta(p,{material:s.boardMaterial});p=commands.addFeature(p,'sketch');p=commands.addEntity(p,'sketch1',{t:'rect',x:0,y:0,w:l,h:w,centered:false});return commands.addFeature(p,'extrude',{sketch:'sketch1',depth:t});};
  const place=(id,pos,rot=[0,0,0],role='')=>{result=projects.addInstance(result,id,[pos[0],pos[1],pos[2]+accessory.lift]);result=projects.updateInstance(result,result.instances.at(-1).id,{rot});instanceRoles.set(result.instances.at(-1).id,role);};
  if(s.kind==='cabinet'){
    const side=addPart('Laterales',board('Lateral',s.height,s.depth-s.back,s.thickness));place(side,[0,0,s.height],[0,90,0],'left');const right=accessory.splitSides?addPart('LateralDerecho',board('Lateral derecho',s.height,s.depth-s.back,s.thickness)):side;place(right,[s.width-s.thickness,0,s.height],[0,90,0],'right');
    const shelf=addPart('Horizontales',board('Base, tapa y estantes',s.width-2*s.thickness,s.depth-s.back,s.thickness));
    const shelfWithBrackets=spec.accessories.brackets.enabled&&s.shelves?addPart('EstanteEscuadras',board('Estante con escuadras',s.width-2*s.thickness,s.depth-s.back,s.thickness)):shelf;
    const bottom=accessory.splitBottom?addPart('BaseApoyos',board('Base con apoyos',s.width-2*s.thickness,s.depth-s.back,s.thickness)):shelf;
    for(let i=0;i<s.shelves+2;i++)place(i===0?bottom:i===s.shelves+1?shelf:shelfWithBrackets,[s.thickness,0,i*(s.height-s.thickness)/(s.shelves+1)],[0,0,0],i===0?'bottom':i===s.shelves+1?'top':`shelf-${i}`);
    const back=addPart('Fondo',board('Fondo',s.width,s.height,s.back));place(back,[0,s.depth,0],[90,0,0],'back');
    result.name=`Mueble ${spec.width}×${spec.height}×${spec.depth}`;
  }else{
    const profile=profileCatalog[s.profile];if(!profile||profile.kind!=='tube'||profile.w!==profile.h)throw new Error('Elegí un tubo cuadrado del catálogo');
    const px=profile.w,py=profile.h;
    if(s.width<=4*px||s.depth<=4*py||s.height<=(s.shelves+1)*(s.thickness+py))throw new Error('El tubo o los tableros no caben en el mueble mixto');
    const members=[];
    const member=(a,b,label)=>members.push({a,b,label});
    // Postes y largueros a tope: sin ingletes automáticos ni booleanas de unión entre barras.
    for(const x of [px/2,s.width-px/2])for(const y of [py/2,s.depth-py/2])member([x,y,0],[x,y,s.height-s.thickness],'Poste');
    const levels=Array.from({length:s.shelves+1},(_,i)=>s.shelves?py/2+i*(s.height-s.thickness-py)/s.shelves:s.height-s.thickness-py/2);
    for(const z of levels){for(const y of [py/2,s.depth-py/2])member([px,y,z],[s.width-px,y,z],'Larguero');for(const x of [px/2,s.width-px/2])member([x,py,z],[x,s.depth-py,z],'Travesaño');}
    let p=commands.updateMeta(createPart('Estructura metálica'),{material:s.metalMaterial});p=commands.addFeature(p,'frame',{profile:s.profile,members,mitre:false});const frame=addPart('Estructura',p);place(frame,[0,0,0],[0,0,0],'frame');
    const top=addPart('Tapa',board('Tapa de apoyo',s.width,s.depth,s.thickness));place(top,[0,0,s.height-s.thickness],[0,0,0],'top');
    if(s.shelves){const shelf=addPart('Estantes',board('Estante entre postes',s.width-2*px,s.depth,s.thickness));levels.slice(0,-1).forEach((z,i)=>place(shelf,[px,0,z+py/2],[0,0,0],`shelf-${i+1}`));}
    result.name=`Mueble mixto ${spec.width}×${spec.height}×${spec.depth}`;
  }
  if(s.kind==='cabinet'&&s.joinery.mode==='screws') {
    const connection=furnitureConnections(spec);if(accessory.splitSides)connection.drills.LateralDerecho=connection.drills.Laterales;if(accessory.splitBottom)connection.drills.BaseApoyos=connection.drills.Horizontales;if(spec.accessories.brackets.enabled&&s.shelves)connection.drills.EstanteEscuadras=connection.drills.Horizontales;
    for(const [role,holes]of Object.entries(connection.drills)){
      const partId=[...partRoles].find(([,r])=>r===role)?.[0];if(!partId)continue;
      let part=result.parts.find(e=>e.id===partId).part;
      for(const hole of holes)part=commands.addFeature(part,'hole',hole);
      result=projects.updatePart(result,partId,part);
    }
  }
  for(const definition of accessory.definitions){
    const shape=definition.shape;let part=createPart(definition.name);
    part=commands.updateMeta(part,{material:definition.purchase?'':s.boardMaterial,...(definition.purchase?{purchased:definition.purchase}:{})});
    const prism=(entity,depth,plane='XY',offset=0)=>{part=commands.addFeature(part,'sketch',{plane,offset});const id=part.features.at(-1).id;part=commands.addEntity(part,id,entity);part=commands.addFeature(part,'extrude',{sketch:id,depth});};
    const rect=(x,y,w,h,depth,offset=0)=>prism({t:'rect',x,y,w,h,centered:false},depth,'XY',offset);
    if(shape.kind==='box')rect(0,0,shape.w,shape.d,shape.h);
    else if(shape.kind==='cup')prism({t:'circle',x:0,y:0,d:shape.diameter},shape.depth);
    else if(shape.kind==='handle'){
      const b=shape.bar,w=shape.pitch+b,h=shape.projection;
      prism({t:'poly',closed:true,pts:[[0,0],[w,0],[w,h],[w-b,h],[w-b,b],[b,b],[b,h],[0,h]].map(([x,y])=>({x,y}))},b);
    }else if(shape.kind==='bracket'){
      rect(0,0,shape.thickness,shape.size,shape.size);rect(0,0,shape.size,shape.size,shape.thickness,shape.size-shape.thickness);
    }else{
      const half=shape.plate/2;rect(-half,-half,shape.plate,shape.plate,4,-4);
      if(shape.kind==='legs')prism({t:'circle',x:0,y:0,d:shape.width},shape.height-2,'XY',-shape.height);
      else{
        const radius=shape.width/2,axle=-shape.height+radius;
        prism({t:'circle',x:0,y:axle,d:radius*2},shape.width*.4,'XZ',shape.width*.2);
        rect(-shape.width*.12,-shape.width*.15,shape.width*.24,shape.width*.3,-2-axle,axle);
      }
    }
    addPart(definition.role,part);
  }
  for(const [role,holes]of Object.entries(accessory.drills)){
    const partId=[...partRoles].find(([,r])=>r===role)?.[0];if(!partId)throw new Error('No existe el tablero de montaje: '+role);
    let part=result.parts.find(e=>e.id===partId).part;for(const hole of holes)part=commands.addFeature(part,'hole',hole);result=projects.updatePart(result,partId,part);
  }
  for(const instance of accessory.placements){const partId=[...partRoles].find(([,r])=>r===instance.role)?.[0];place(partId,instance.pos,instance.rot,instance.id);}
  result=projects.parseProject(JSON.stringify(result));
  result.furnitureAssemblies=[{version:1,id:'furniture1',name:result.name,spec,placement:[0,0,0],parts:result.parts.map(e=>({role:partRoles.get(e.id),partId:e.id,signature:partFurnitureSignature(e.part)})),instances:result.instances.map(i=>({role:instanceRoles.get(i.id),id:i.id,partId:i.partId,signature:instanceFurnitureSignature(i)}))}];
  result.counters.furniture=1;
  return projects.parseProject(JSON.stringify(result));
}
// Agrega un mueble sin sustituir el documento ni las piezas existentes.
export function appendFurniture(project, generated, shift=[0,0,0]) {
  if(project.parts.length+generated.parts.length>projects.MAX_PARTS)throw new Error(`El mueble supera el catálogo de ${projects.MAX_PARTS} piezas`);
  const source=generated.furnitureAssemblies?.[0];if(!source)throw new Error('El generador no contiene receta de mueble');
  let next=project;const ids=new Map(),instances=new Map();
  for(const entry of generated.parts){next=projects.addPart(next,structuredClone(entry.part));ids.set(entry.id,next.activePartId);}
  for(const i of generated.instances){next=projects.addInstance(next,ids.get(i.partId),i.pos.map((v,k)=>v+shift[k]));next=projects.updateInstance(next,next.instances.at(-1).id,{rot:[...i.rot]});instances.set(i.id,next.instances.at(-1));}
  const n=(project.counters?.furniture??0)+1,id=`furniture${n}`;
  const recipe={...source,id,placement:[...shift],parts:source.parts.map(b=>({...b,partId:ids.get(b.partId)})),instances:source.instances.map(b=>{const i=instances.get(b.id);return {...b,id:i.id,partId:i.partId,signature:instanceFurnitureSignature(i)};})};
  return projects.parseProject(JSON.stringify({...next,counters:{...next.counters,furniture:n},furnitureAssemblies:[...(project.furnitureAssemblies??[]),recipe]}));
}

export function regenerateFurniture(project, recipeId, input) {
  const recipe=project.furnitureAssemblies?.find(r=>r.id===recipeId);if(!recipe)throw new Error('El mueble ya no existe');
  const state=furnitureStatus(project,recipe);if(!state.editable)throw new Error('No se reemplazó ninguna pieza: '+state.reasons.join('; '));
  const spec=normalizeFurnitureSpec(input);if(spec.kind!==recipe.spec.kind)throw new Error('Para cambiar el tipo creá otro mueble');
  const generated=furnitureProject(spec),template=generated.furnitureAssemblies[0],partByRole=new Map(recipe.parts.map(b=>[b.role,b])),instanceByRole=new Map(recipe.instances.map(b=>[b.role,b]));
  let next=project;const mapping=new Map(),parts=[];
  for(const b of template.parts){const created=generated.parts.find(p=>p.id===b.partId).part,old=partByRole.get(b.role);let partId;
    if(old){partId=old.partId;const previous=project.parts.find(p=>p.id===partId).part;const replacement=structuredClone(created);replacement.meta={...replacement.meta,name:previous.meta.name,...(previous.meta.color?{color:previous.meta.color}:{})};if(previous.drawing)replacement.drawing=structuredClone(previous.drawing);replacement.features=replacement.features.map(f=>({...f,name:previous.features.find(p=>p.id===f.id)?.name??f.name}));next=projects.updatePart(next,partId,replacement);}
    else{next=projects.addPart(next,created);partId=next.activePartId;}
    mapping.set(b.partId,partId);parts.push({role:b.role,partId,signature:partFurnitureSignature(next.parts.find(p=>p.id===partId).part)});
  }
  const instances=[],used=new Set();
  for(const b of template.instances){const fresh=generated.instances.find(i=>i.id===b.id),old=instanceByRole.get(b.role),data={partId:mapping.get(fresh.partId),pos:fresh.pos.map((v,k)=>v+recipe.placement[k]),rot:[...fresh.rot]};let instance;
    if(old){next=projects.updateInstance(next,old.id,data);instance=next.instances.find(i=>i.id===old.id);}
    else{next=projects.addInstance(next,data.partId,data.pos);next=projects.updateInstance(next,next.instances.at(-1).id,{rot:data.rot});instance=next.instances.at(-1);}
    used.add(instance.id);instances.push({role:b.role,id:instance.id,partId:instance.partId,signature:instanceFurnitureSignature(instance)});
  }
  next={...next,instances:next.instances.filter(i=>!recipe.instances.some(b=>b.id===i.id)||used.has(i.id))};
  const remaining=new Set(parts.map(b=>b.partId));
  for(const b of recipe.parts)if(!remaining.has(b.partId))next=projects.removePart(next,b.partId);
  const updated={...recipe,spec,parts,instances};
  next={...next,activePartId:next.parts.some(p=>p.id===project.activePartId)?project.activePartId:parts[0].partId,furnitureAssemblies:next.furnitureAssemblies.map(r=>r.id===recipeId?updated:r)};
  return projects.parseProject(JSON.stringify(next));
}

export function detachFurniture(project,recipeId) {
  return {...project,furnitureAssemblies:(project.furnitureAssemblies??[]).filter(r=>r.id!==recipeId)};
}

export function relocateFurniture(project, recipeId, placement) {
  const recipe=project.furnitureAssemblies?.find(r=>r.id===recipeId);if(!recipe)throw new Error('El mueble ya no existe');
  if(!Array.isArray(placement)||placement.length!==3||placement.some(v=>!Number.isFinite(v)||Math.abs(v)>1e9))throw new Error('Origen de mueble inválido');
  const state=furnitureStatus(project,recipe);if(!state.editable)throw new Error(state.reasons.join('; '));
  const delta=placement.map((v,k)=>v-recipe.placement[k]);let next=project;
  for(const b of recipe.instances){const current=next.instances.find(i=>i.id===b.id);next=projects.updateInstance(next,b.id,{pos:current.pos.map((v,k)=>v+delta[k])});}
  const updated={...recipe,placement:[...placement],instances:recipe.instances.map(b=>({...b,signature:instanceFurnitureSignature(next.instances.find(i=>i.id===b.id))}))};
  return projects.parseProject(JSON.stringify({...next,furnitureAssemblies:next.furnitureAssemblies.map(r=>r.id===recipeId?updated:r)}));
}
