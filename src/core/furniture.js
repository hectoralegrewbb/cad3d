import { createPart } from './partModel.js';
import { commands } from './commands.js';
import * as projects from './projectModel.js';
import { profileCatalog } from '../kernel/frameGeometry.js';

// Generadores de taller básicos: cada tablero es una definición reutilizable y editable.
export function furnitureProject(input) {
  const s={kind:'cabinet',width:1200,height:1800,depth:400,thickness:18,back:4,shelves:3,profile:'tubo-40x40x2',boardMaterial:'madera',metalMaterial:'sae1020',...input};
  if(typeof s.boardMaterial!=='string'||typeof s.metalMaterial!=='string'||s.boardMaterial.length>80||s.metalMaterial.length>80)throw new Error('Material de mueble inválido');
  if(!['cabinet','mixed'].includes(s.kind))throw new Error('Tipo de mueble inválido');
  for(const key of ['width','height','depth','thickness','back'])if(!Number.isFinite(s[key])||s[key]<1||s[key]>10000)throw new Error(`${key}: usá mm entre 1 y 10000`);
  if(!Number.isSafeInteger(s.shelves)||s.shelves<0||s.shelves>20)throw new Error('Estantes: entero entre 0 y 20');
  if(s.width<=2*s.thickness||s.height<=(s.shelves+2)*s.thickness||s.depth<=s.back+2*s.thickness)throw new Error('Las medidas no dejan espacio para los tableros');
  let result=null;
  const addPart=(name,part)=>{if(!result)result=projects.createProject(part);else result=projects.addPart(result,part);return result.activePartId;};
  const board=(name,l,w,t)=>{let p=createPart(name);p=commands.updateMeta(p,{material:s.boardMaterial});p=commands.addFeature(p,'sketch');p=commands.addEntity(p,'sketch1',{t:'rect',x:0,y:0,w:l,h:w,centered:false});return commands.addFeature(p,'extrude',{sketch:'sketch1',depth:t});};
  const place=(id,pos,rot=[0,0,0])=>{result=projects.addInstance(result,id,pos);result=projects.updateInstance(result,result.instances.at(-1).id,{rot});};
  if(s.kind==='cabinet'){
    const side=addPart('Laterales',board('Lateral',s.height,s.depth-s.back,s.thickness));place(side,[0,0,s.height],[0,90,0]);place(side,[s.width-s.thickness,0,s.height],[0,90,0]);
    const shelf=addPart('Horizontales',board('Base, tapa y estantes',s.width-2*s.thickness,s.depth-s.back,s.thickness));
    for(let i=0;i<s.shelves+2;i++)place(shelf,[s.thickness,0,i*(s.height-s.thickness)/(s.shelves+1)]);
    const back=addPart('Fondo',board('Fondo',s.width,s.height,s.back));place(back,[0,s.depth,0],[90,0,0]);
    result.name=`Mueble ${s.width}×${s.height}×${s.depth}`;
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
    let p=commands.updateMeta(createPart('Estructura metálica'),{material:s.metalMaterial});p=commands.addFeature(p,'frame',{profile:s.profile,members,mitre:false});const frame=addPart('Estructura',p);place(frame,[0,0,0]);
    const top=addPart('Tapa',board('Tapa de apoyo',s.width,s.depth,s.thickness));place(top,[0,0,s.height-s.thickness]);
    if(s.shelves){const shelf=addPart('Estantes',board('Estante entre postes',s.width-2*px,s.depth,s.thickness));for(const z of levels.slice(0,-1))place(shelf,[px,0,z+py/2]);}
    result.name=`Mueble mixto ${s.width}×${s.height}×${s.depth}`;
  }
  return projects.parseProject(JSON.stringify(result));
}
// Agrega un mueble sin sustituir el documento ni las piezas existentes.
export function appendFurniture(project, generated, shift=[0,0,0]) {
  if(project.parts.length+generated.parts.length>projects.MAX_PARTS)throw new Error(`El mueble supera el catálogo de ${projects.MAX_PARTS} piezas`);
  let next=project;const ids=new Map();
  for(const entry of generated.parts){next=projects.addPart(next,structuredClone(entry.part));ids.set(entry.id,next.activePartId);}
  for(const i of generated.instances){next=projects.addInstance(next,ids.get(i.partId),i.pos.map((v,k)=>v+shift[k]));next=projects.updateInstance(next,next.instances.at(-1).id,{rot:[...i.rot]});}
  return next;
}
