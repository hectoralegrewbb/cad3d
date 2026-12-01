import {normalizeFurnitureAccessories, furnitureAccessoryPlan} from './furnitureAccessories.js';
// Estado declarativo del mueble. No construye B-Rep ni depende de UI/proyecto.
const id = v => typeof v === 'string' && /^[\w:.-]{1,128}$/.test(v);
export const partFurnitureSignature = part => JSON.stringify({material:part.meta.material??'',purchased:part.meta.purchased,units:part.meta.units??'mm',params:part.params,features:part.features.map(({name,...f})=>f)});
export const instanceFurnitureSignature = i => JSON.stringify({partId:i.partId,pos:i.pos,rot:i.rot});
export function normalizeFurnitureSpec(input={}) {
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Medidas de mueble inválidas');
  if(input.joinery!==undefined&&(!input.joinery||typeof input.joinery!=='object'||Array.isArray(input.joinery)))throw new Error('Configuración de uniones inválida');
  const source={kind:'cabinet',width:1200,height:1800,depth:400,thickness:18,back:4,shelves:3,profile:'tubo-40x40x2',boardMaterial:'madera',metalMaterial:'sae1020',...input};
  const spec=Object.fromEntries(['kind','width','height','depth','thickness','back','shelves','profile','boardMaterial','metalMaterial'].map(k=>[k,source[k]]));
  if(!['cabinet','mixed'].includes(spec.kind))throw new Error('Tipo de mueble inválido');
  for(const k of ['width','height','depth','thickness','back'])if(typeof spec[k]!=='number'||!Number.isFinite(spec[k])||spec[k]<1||spec[k]>10000)throw new Error(`${k}: usá mm entre 1 y 10000`);
  if(!Number.isSafeInteger(spec.shelves)||spec.shelves<0||spec.shelves>20)throw new Error('Estantes: entero entre 0 y 20');
  for(const k of ['profile','boardMaterial','metalMaterial'])if(typeof spec[k]!=='string'||spec[k].length>80)throw new Error('Material/perfil de mueble inválido');
  const j={mode:'none',perEdge:2,inset:40,diameter:4,length:30,clearance:4.5,pilot:3,pilotDepth:15,weldPerJoint:0,...source.joinery};
  if(!['none',spec.kind==='cabinet'?'screws':'weld'].includes(j.mode))throw new Error('Unión no compatible con este mueble');
  if(!Number.isSafeInteger(j.perEdge)||j.perEdge<2||j.perEdge>4)throw new Error('Fijaciones por borde: entero de 2 a 4');
  for(const k of ['inset','diameter','length','clearance','pilot','pilotDepth','weldPerJoint'])if(typeof j[k]!=='number'||!Number.isFinite(j[k])||j[k]<0||j[k]>10000)throw new Error('Parámetros de unión inválidos');
  if(j.mode==='screws'){
    const d=spec.depth-spec.back,l=spec.width-2*spec.thickness;
    if(j.inset<j.clearance||2*j.inset>=d||j.clearance<j.diameter||j.pilot<=0||j.pilot>j.diameter||j.pilot>=spec.thickness||j.clearance>=spec.thickness||j.pilotDepth>=l/2||j.length<=spec.thickness||j.length-spec.thickness>j.pilotDepth)throw new Error('La unión no cabe: revisá espesor, separación de bordes, diámetros y penetración del tornillo');
    if((d-2*j.inset)/(j.perEdge-1)<=j.clearance*2)throw new Error('Las fijaciones quedan demasiado próximas');
  }
  spec.joinery=Object.fromEntries(['mode','perEdge','inset','diameter','length','clearance','pilot','pilotDepth','weldPerJoint'].map(k=>[k,j[k]]));spec.accessories=normalizeFurnitureAccessories(source.accessories);if(spec.accessories.drawers.count||spec.accessories.doors.count||spec.accessories.supports.mode!=='none'||spec.accessories.brackets.enabled)furnitureAccessoryPlan(spec);return spec;
}
export function furnitureStatus(project, recipe) {
  const reasons=[],partIds=new Set(recipe.parts.map(p=>p.partId)),instanceIds=new Set(recipe.instances.map(i=>i.id));
  for(const binding of recipe.parts){const part=project.parts.find(p=>p.id===binding.partId)?.part;if(!part)reasons.push('Falta una pieza del mueble');else if(partFurnitureSignature(part)!==binding.signature)reasons.push(`Pieza editada individualmente: ${part.meta.name}`);}
  for(const binding of recipe.instances){const i=project.instances.find(i=>i.id===binding.id);if(!i)reasons.push('Falta una instancia del mueble');else {if(instanceFurnitureSignature(i)!==binding.signature)reasons.push(`Posición/rotación editada: ${binding.role}`);if(i.fixed)reasons.push(`Instancia fijada: ${binding.role}`);}}
  if(project.instances.some(i=>partIds.has(i.partId)&&!instanceIds.has(i.id)))reasons.push('Hay piezas reutilizadas fuera de este mueble');
  if((project.mates??[]).some(m=>instanceIds.has(m.a)||instanceIds.has(m.b)))reasons.push('El mueble tiene relaciones de conjunto');
  if(project.actions!==undefined&&!Array.isArray(project.actions))reasons.push('Escena de acciones inválida');
  if((Array.isArray(project.actions)?project.actions:[]).some(a=>a.targets?.some(t=>instanceIds.has(t))))reasons.push('El mueble tiene acciones de movimiento');
  return {editable:!reasons.length,reasons:[...new Set(reasons)]};
}
export function validateFurnitureState(project) {
  if(project.furnitureAssemblies===undefined)return;
  if(!Array.isArray(project.furnitureAssemblies)||project.furnitureAssemblies.length>64)throw new Error('Lista de muebles inválida');
  const ids=new Set(),ownedParts=new Set(),ownedInstances=new Set();
  for(const r of project.furnitureAssemblies){
    if(!r||!r.spec||typeof r.spec!=='object'||Array.isArray(r.spec)||r.version!==1||!id(r.id)||ids.has(r.id)||typeof r.name!=='string'||!r.name.trim()||r.name.length>160||!Array.isArray(r.parts)||r.parts.length>64||!r.parts.length||!Array.isArray(r.instances)||r.instances.length>256||!r.instances.length||!Array.isArray(r.placement)||r.placement.length!==3||r.placement.some(v=>!Number.isFinite(v)||Math.abs(v)>1e9))throw new Error('Receta de mueble inválida');
    ids.add(r.id);normalizeFurnitureSpec(r.spec);
    const roles=new Set();for(const b of r.parts){if(!id(b.role)||!id(b.partId)||roles.has(b.role)||ownedParts.has(b.partId)||typeof b.signature!=='string'||b.signature.length>2e6)throw new Error('Referencia de pieza de mueble inválida');roles.add(b.role);ownedParts.add(b.partId);}
    const instanceRoles=new Set();for(const b of r.instances){if(!id(b.role)||!id(b.id)||instanceRoles.has(b.role)||ownedInstances.has(b.id)||!r.parts.some(p=>p.partId===b.partId)||typeof b.signature!=='string'||b.signature.length>2000)throw new Error('Referencia de instancia de mueble inválida');instanceRoles.add(b.role);ownedInstances.add(b.id);}
    // Referencias ausentes/firmas diferentes se permiten para abrir y recuperar documentos editados;
    // furnitureStatus bloquea regeneración sin borrar las piezas conservadas.
  }
}
