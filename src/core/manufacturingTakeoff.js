import {purchasedFurnitureItems} from './furnitureAccessories.js';
import { furnitureManifest } from './furnitureJoinery.js';
import { evaluateParams } from './expression.js';
import { frameSpec } from '../kernel/frameGeometry.js';
// Lecturas B-Rep locales recibidas por API. No calcula medidas desde cajas de instancias giradas.
export function manufacturingTakeoff(project, readings, materialTable = {}) {
  const useAssembly=project.instances.length>0,counts=new Map();
  if(useAssembly)for(const i of project.instances)counts.set(i.partId,(counts.get(i.partId)??0)+1);
  const stocks=[],items=[],excluded=[];
  const add=(key,stock,item)=>{let known=stocks.find(s=>s.key===key);if(!known){known={id:`stock${stocks.length+1}`,key,kerf:3,trim:5,density:null,unitPrice:null,...stock};stocks.push(known);}items.push({...item,minimum:{length:item.length,width:item.width,thickness:item.thickness},stockId:known.id,edgeLength:0,rotate:false});};
  for(const entry of project.parts){
    if(entry.part.meta.purchased)continue;
    const qty=useAssembly?(counts.get(entry.id)??0):1;if(!qty)continue;
    const measure=Object.hasOwn(readings,entry.id)?readings[entry.id]:null,part=entry.part,material=materialTable[part.meta.material],name=material?.label&&part.meta.material?material.label:'Material sin asignar';
    if(!measure||measure.error){excluded.push({id:entry.id,name:part.meta.name,quantity:qty,reason:measure?.error??'Sin lectura geométrica'});continue;}
    const params=evaluateParams(part.params);if(Object.keys(params.errors).length){excluded.push({id:entry.id,name:part.meta.name,quantity:qty,reason:'Parámetros inválidos'});continue;}
    const active=part.features.filter(f=>!f.suppressed),frames=active.filter(f=>f.type==='frame');
    if(frames.length&&active.every(f=>f.type==='frame')){
      const specs=frames.map(f=>({feature:f,spec:frameSpec(f,params.values)}));
      const nominal=specs.reduce((sum,{spec})=>sum+spec.members.reduce((s,m)=>s+m.length*spec.shape.area,0),0);
      for(const {feature,spec}of specs)for(const m of spec.members){
        const profile=spec.profile,key=JSON.stringify([part.meta.material,'bar',profile.kind,profile.w,profile.h,profile.t]);
        const length=m.length+Math.hypot(profile.w,profile.h)/2*m.miter.reduce((s,cut)=>s+(cut?Math.tan(cut.angle*Math.PI/180):0),0);
        add(key,{name:`${name} · ${profile.label??profile.kind}`,kind:'bar',length:6000,width:0,thickness:0,area:spec.shape.area,density:material?.density||null},
          {id:`${entry.id}:${feature.id}:${m.index}`,partId:entry.id,name:`${part.meta.name} / ${m.label||'Barra '+(m.index+1)}`,quantity:qty,length,width:0,thickness:0,netVolume:measure.volume*m.length*spec.shape.area/nominal,notes:`Largo de eje ${m.length.toFixed(2)} mm; bruto conservador para ingletes. Ángulos ${m.miter[0]?.angle??0}° / ${m.miter[1]?.angle??0}° respecto de escuadra. Revisar punta larga.`});
      }
    }else{
      const dims=measure.bounds.size.map(v=>Math.round(v*1e4)/1e4).sort((a,b)=>b-a),[length,width,thickness]=dims;
      const kind=thickness/Math.max(width,1)<.2?'sheet':'block',key=JSON.stringify([part.meta.material,kind,Math.round(thickness*1e4)/1e4]);
      const rectangular=Math.abs(measure.volume-length*width*thickness)<Math.max(1,length*width*thickness)*1e-5;
      add(key,{name:`${name} · ${kind==='sheet'?'placa':'bloque'} ${thickness.toFixed(2)} mm`,kind,trim:kind==='block'?0:5,length:kind==='sheet'?3000:length,width:kind==='sheet'?1500:width,thickness,area:0,density:material?.density||null},
        {id:entry.id,partId:entry.id,name:part.meta.name,quantity:qty,length,width,thickness,netVolume:measure.volume,notes:rectangular?'Bruto rectangular obtenido del B-Rep local. Definí veta, cantos y mecanizados.':'Caja envolvente conservadora: requiere revisar orientación/bruto. No es nesting del contorno ni despiece automático de varios cuerpos.'});
    }
  }
  const manifests=(project.furnitureAssemblies??[]).map(r=>furnitureManifest(project,r));
  return {config:{version:1,currency:'ARS',minRemnant:100,stocks,items,extras:[...manifests.flatMap(m=>m.extras),...purchasedFurnitureItems(project)]},excluded,warnings:manifests.flatMap(m=>m.warnings),scope:useAssembly?'Instancias del conjunto; catálogo sin colocar excluido':'Catálogo completo: una unidad de cada definición'};
}
