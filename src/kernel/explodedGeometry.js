import {buildPart,buildFrameMembers} from './partBuilder.js';
import {extractMesh} from './meshExtractor.js';
import {parseProject} from '../core/projectModel.js';
import {evaluateParams} from '../core/expression.js';
import {transformMesh,mergeMeshData} from '../core/meshTransform.js';
import {normalizeExplodedSettings,explodedSourceSignature,EXPLODED_LIMIT} from '../core/explodedView.js';

// Consulta aislada. No cambia current/assembly ni utiliza el caché de ensamblado.
export function explodedGeometry(rep,project,input={}) {
  const signature=explodedSourceSignature(project);project=parseProject(JSON.stringify(project));const settings=normalizeExplodedSettings(input),all=settings.scope==='assembly'?project.instances:project.parts.map(p=>({id:`catalog:${p.id}`,partId:p.id,pos:[0,0,0],rot:[0,0,0]})),selected=new Set(settings.selection);
  if(selected.size&&settings.selection.some(id=>!all.some(i=>i.id===id)))throw new Error('La selección del despiece cambió: elegí de nuevo su alcance');
  const instances=selected.size?all.filter(i=>selected.has(i.id)):all;if(!instances.length)throw new Error('No hay componentes en este alcance. Elegí Catálogo o agregá piezas al conjunto.');
  if(instances.length>EXPLODED_LIMIT)throw new Error(`Seleccioná hasta ${EXPLODED_LIMIT} componentes por despiece`);
  const items=[],geometries=Object.create(null),warnings=['Geometría de presentación: las roscas/helicoides pueden simplificarse; no usar como modelo de fabricación.'],excluded=[],components=new Map();let vertices=0,triangles=0,edgePoints=0;
  if(settings.scope==='catalog')warnings.push('Catálogo: una unidad por definición en su origen local; no representa cantidades ni montaje del conjunto.');
  const keepMesh=(key,data)=>{
    if(!data?.vertices?.length||!data?.triangles?.length)throw new Error('Componente sin superficie');
    vertices+=data.vertices.length/3;triangles+=data.triangles.length/3;
    if(vertices>2000000||triangles>2000000)throw new Error('El despiece supera el límite de malla: reducí la selección');
    if(!data.edges?.some(e=>!e.smooth)){
      const segments=[],seen=new Set(),stride=Math.max(1,Math.ceil(data.triangles.length/3/1500));
      for(let i=0;i<data.triangles.length;i+=3*stride)for(const [a,b]of [[0,1],[1,2],[2,0]]){const ia=data.triangles[i+a],ib=data.triangles[i+b],key=ia<ib?`${ia}:${ib}`:`${ib}:${ia}`;if(seen.has(key))continue;seen.add(key);segments.push({smooth:false,points:Float32Array.from([...data.vertices.slice(ia*3,ia*3+3),...data.vertices.slice(ib*3,ib*3+3)])});}
      data={...data,edges:segments};warnings.push('Mallas y superficies sin aristas visibles usan triangulación muestreada de presentación; no se infieren componentes internos.');
    }
    const kept=[];for(const edge of data.edges){const count=edge.points.length/3;if(edgePoints+count>200000){warnings.push('Aristas de presentación limitadas a 200.000 puntos; el sólido/malla de origen se conserva.');continue;}edgePoints+=count;kept.push({points:Float32Array.from(edge.points),smooth:Boolean(edge.smooth)});}
    geometries[key]={...data,vertices:Float32Array.from(data.vertices),normals:Float32Array.from(data.normals??[]),triangles:Uint32Array.from(data.triangles),edges:kept};
  };
  for(const inst of instances){
    const entry=project.parts.find(p=>p.id===inst.partId);let defs=components.get(entry.id);
    if(!defs){defs=[];components.set(entry.id,defs);const shapes=[];let built=null;
      try {
        const part=entry.part,active=part.features.filter(f=>!f.suppressed),frames=active.filter(f=>f.type==='frame'),params=evaluateParams(part.params);if(Object.keys(params.errors).length)throw new Error('Parámetros inválidos');
        if(settings.expansion==='members'&&!part.meta.purchased&&frames.length&&active.every(f=>f.type==='frame')){
          for(const feature of frames){if((feature.members?.length??0)>256||defs.length+(feature.members?.length??0)>EXPLODED_LIMIT)throw new Error('Demasiados miembros: máximo 256 por operación; usá piezas completas o reducí el alcance');const members=buildFrameMembers(rep,feature,params.values);shapes.push(...members.map(m=>m.shape));for(const m of members){const key=`${entry.id}:c${defs.length}`;keepMesh(key,extractMesh(m.shape));defs.push({key,name:`${part.meta.name} / ${m.label||'Barra '+(m.index+1)}`,featureId:feature.id,member:m.index});}}
        }else{
          if(settings.expansion==='members'&&frames.length&&!part.meta.purchased)warnings.push(`${part.meta.name}: tiene operaciones adicionales; se conservan sus cuerpos finales, sin inventar cortes por miembro.`);
          built=buildPart(rep,part,{forDrawing:true});if(Object.values(built.results).some(r=>r.status==='error'))throw new Error('Hay operaciones con error; no se usa geometría parcial');
          if(settings.expansion==='parts'||part.meta.purchased){
            const all=[...(built.shape?[extractMesh(built.shape)]:[]),...(built.meshOnly??[])];if(all.length){const key=`${entry.id}:c0`;keepMesh(key,all.length===1?all[0]:mergeMeshData(all));defs.push({key,name:part.meta.name,meshOnly:Boolean(built.meshOnly?.length)});}
          }else{
          if(built.shape){let bodies=[built.shape];if(settings.expansion!=='parts'&&!part.meta.purchased){const solids=[];for(const w of rep.iterTopo(built.shape.wrapped,'solid')){const body=rep.cast(w);solids.push(body);shapes.push(body);if(solids.length>EXPLODED_LIMIT)throw new Error('Demasiados cuerpos: reducí el alcance o usá piezas completas');}if(solids.length)bodies=solids;}
            for(const body of bodies){const key=`${entry.id}:c${defs.length}`;keepMesh(key,extractMesh(body));defs.push({key,name:part.meta.name+(bodies.length>1?` / cuerpo ${defs.length+1}`:'')});}
          }
          for(const data of built.meshOnly??[]){const key=`${entry.id}:c${defs.length}`;keepMesh(key,data);defs.push({key,name:part.meta.name+' / malla',meshOnly:true});}
          }
        }
        if(!defs.length)throw new Error('No hay sólidos ni mallas para despiece');
      }catch(error){defs.length=0;excluded.push({partId:entry.id,name:entry.part.meta.name,quantity:instances.filter(i=>i.partId===entry.id).length,reason:error.message});}
      finally{shapes.forEach(s=>s.delete?.());built?.shape?.delete?.();}
    }
    for(const d of defs){if(items.length>=EXPLODED_LIMIT)throw new Error(`Máximo ${EXPLODED_LIMIT} cuerpos/miembros: reducí el alcance o elegí piezas completas`);
      const data=geometries[d.key],corners=Float32Array.from([0,1].flatMap(x=>[0,1].flatMap(y=>[0,1].flatMap(z=>[data.bounds[x?'max':'min'][0],data.bounds[y?'max':'min'][1],data.bounds[z?'max':'min'][2]])))),world=transformMesh({vertices:corners,normals:new Float32Array(),triangles:new Uint32Array(),edges:[]},inst);
      items.push({...d,id:`${inst.id}:c${d.key.split(':c').at(-1)}`,instanceId:settings.scope==='assembly'?inst.id:null,partId:inst.partId,material:entry.part.meta.material??'',purchased:Boolean(entry.part.meta.purchased),pos:[...inst.pos],rot:[...inst.rot],bounds:[world.bounds.min,world.bounds.max]});
    }
  }
  for(const e of excluded)warnings.push(`${e.name} ×${e.quantity}: excluida (${e.reason})`);
  if(!items.length)throw new Error('No hay componentes válidos. '+excluded.map(e=>e.reason).join('; '));
  const used=new Set(items.map(i=>i.key));for(const k of Object.keys(geometries))if(!used.has(k))delete geometries[k];
  return {version:1,sourceSignature:signature,settings,items,geometries,warnings:[...new Set(warnings)],excluded};
}
