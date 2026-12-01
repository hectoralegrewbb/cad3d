import {furnitureBodySpec,furnitureAccessoryPlan,purchasedFurnitureItems} from './furnitureAccessories.js';
import {normalizeFurnitureSpec,furnitureStatus} from './furnitureState.js';

// Declaración de uniones y taladros, en coordenadas locales del tablero (mm).
export function furnitureConnections(input) {
  const original=normalizeFurnitureSpec(input),s=furnitureBodySpec(original),j=s.joinery,joints=[],drills={Laterales:[],Horizontales:[]};
  if(s.kind==='cabinet') {
    const depth=s.depth-s.back,positions=Array.from({length:j.perEdge},(_,i)=>j.inset+i*(depth-2*j.inset)/(j.perEdge-1));
    for(let level=0;level<s.shelves+2;level++) {
      const role=level===0?'bottom':level===s.shelves+1?'top':`shelf-${level}`;
      for(const side of ['left','right'])joints.push({id:`${role}-${side}`,a:role,b:side,type:j.mode,quantity:j.mode==='screws'?j.perEdge:0});
      if(j.mode==='screws')for(const y of positions)drills.Laterales.push({plane:'XY',x:s.height-(level*(s.height-s.thickness)/(s.shelves+1)+s.thickness/2),y,d:j.clearance,offset:0,through:true});
    }
    if(j.mode==='screws')for(const y of positions)for(const end of [0,1])drills.Horizontales.push({plane:'YZ',x:y,y:s.thickness/2,d:j.pilot,offset:end?(s.width-2*s.thickness):0,depth:j.pilotDepth,through:false,reverse:!end});
  } else {
    for(let level=0;level<s.shelves+1;level++)for(let rail=0;rail<4;rail++)for(const end of [0,1])joints.push({id:`level-${level+1}-rail-${rail+1}-${end}`,a:`rail-${level+1}-${rail+1}`,b:`post-${[[1,3],[2,4],[1,2],[3,4]][rail][end]}`,memberA:5+level*4+rail,memberB:[[1,3],[2,4],[1,2],[3,4]][rail][end],type:j.mode,weldLength:j.mode==='weld'?j.weldPerJoint:0});
  }
  return {joints,drills,spec:original};
}
export function furnitureManifest(project, recipe) {
  const state=furnitureStatus(project,recipe),connections=furnitureConnections(recipe.spec),spec=connections.spec,j=spec.joinery;
  const joints=connections.joints.map(joint=>({...joint,instanceA:recipe.instances.find(i=>i.role===(spec.kind==='mixed'?'frame':joint.a))?.id??null,instanceB:recipe.instances.find(i=>i.role===(spec.kind==='mixed'?'frame':joint.b))?.id??null}));
  const extras=[],warnings=[];
  if(!state.editable)warnings.push(`${recipe.name}: uniones a revisar; ${state.reasons.join('; ')}`);
  else if(j.mode==='screws')extras.push({id:`${recipe.id}:screws:${j.diameter}:${j.length}`,auto:true,name:`${recipe.name.slice(0,80)}: tornillos Ø${j.diameter}×${j.length} mm (declarados)`,quantity:joints.reduce((s,n)=>s+n.quantity,0),unit:'u',unitPrice:null});
  else if(j.mode==='weld') {
    if(j.weldPerJoint>0)extras.push({id:`${recipe.id}:weld`,auto:true,name:`${recipe.name.slice(0,80)}: cordón de soldadura declarado`,quantity:joints.length*j.weldPerJoint/1000,unit:'m',unitPrice:null});
    else warnings.push(`${recipe.name}: hay ${joints.length} uniones de metal sin longitud de cordón declarada`);
  }
  const accessory=furnitureAccessoryPlan(spec),owned=new Set(recipe.instances.map(i=>i.id));
  const purchased=purchasedFurnitureItems({...project,instances:project.instances.filter(i=>owned.has(i.id)),parts:project.parts.filter(p=>recipe.parts.some(b=>b.partId===p.id))},{catalogWhenEmpty:false});
  warnings.push(...accessory.warnings.map(w=>recipe.name+': '+w));
  const machining=recipe.parts.flatMap(b=>{const part=project.parts.find(p=>p.id===b.partId)?.part;return (part?.features??[]).filter(f=>f.type==='hole'&&!f.suppressed).map(feature=>({partId:b.partId,partRole:b.role,instanceIds:recipe.instances.filter(i=>i.partId===b.partId).map(i=>i.id),feature:structuredClone(feature)}));});
  return {version:1,machining,accessories:{operations:accessory.operations.map(o=>({...o,partId:recipe.parts.find(b=>b.role===o.partRole)?.partId??null})),motion:accessory.motion,purchased,placements:accessory.placements.map(p=>({...p,instanceId:recipe.instances.find(i=>i.role===p.id)?.id??null})),coordinateSystem:'mm locales del tablero; montaje relativo al cuerpo, antes de elevación por apoyos',warnings:accessory.warnings},furnitureId:recipe.id,name:recipe.name,spec,editable:state.editable,warnings,joints,drills:connections.drills,extras,notes:spec.kind==='mixed'?'Uniones metálicas a tope. No incluye fijación de tableros a metal, consumible ni resistencia de soldadura.':'Taladros locales de paso en laterales y pilotos de canto en horizontales. Fondo/herrajes adicionales por definir. No certifica la unión.'};
}
