import {profileCatalog} from '../kernel/frameGeometry.js';

// API pura: dimensiones de montaje declaradas, sin datos de marca ni kernel B-Rep.
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const check=(v,label,min,max,integer=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isSafeInteger(v)))throw new Error(`${label}: valor fuera de rango (${min}–${max})`);};
const group=(input,key,defaults)=>{if(input[key]!==undefined&&!object(input[key]))throw new Error(`Complemento ${key} inválido`);return Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,input[key]&&Object.hasOwn(input[key],k)?input[key][k]:v]));};
export function normalizeFurnitureAccessories(input={}) {
  if(!object(input))throw new Error('Complementos de mueble inválidos');
  const a={
    drawers:group(input,'drawers',{count:0,bay:1,thickness:12,bottom:6,sideHeight:100,depth:300,sideGap:13,gap:3,setback:20,rearGap:10,railLength:250,travel:250,railHeight:35,railInset:35,railPitch:200,railHoleZ:45,reference:''}),
    doors:group(input,'doors',{count:0,bay:2,gap:3,hinges:2,hingeInset:60,cup:35,cupDepth:12,cupEdge:22.5,cupPitch:45,platePitch:32,plateSetback:37,handleInset:60,reference:''}),
    handles:group(input,'handles',{enabled:true,pitch:96,bar:10,projection:30,hole:4.5,screw:4,length:25,reference:''}),
    supports:group(input,'supports',{mode:'none',height:100,width:50,plate:50,pitch:32,inset:60,reference:''}),
    brackets:group(input,'brackets',{enabled:false,size:20,thickness:2,inset:45,reference:''}),
    mounting:group(input,'mounting',{enabled:true,hole:3.5,diameter:3,length:16,reference:''}),
  };
  check(a.drawers.count,'Cajones',0,12,true);check(a.doors.count,'Puertas',0,2,true);
  check(a.drawers.bay,'Hueco de cajones',1,21,true);check(a.doors.bay,'Hueco de puertas',1,21,true);check(a.doors.hinges,'Bisagras por puerta',2,4,true);
  for(const [name,g]of Object.entries(a))for(const [k,v]of Object.entries(g)){
    if(['enabled'].includes(k)){if(typeof v!=='boolean')throw new Error(`${name}: activación inválida`);}
    else if(k==='reference'){if(typeof v!=='string'||v.length>40)throw new Error('Referencia de herraje: máximo 40 caracteres');}
    else if(k==='mode'){if(!['none','legs','wheels'].includes(v))throw new Error('Apoyo inválido');}
    else if(!['count','bay','hinges'].includes(k))check(v,`${name}.${k}`,0.1,10000);
  }
  if(a.mounting.hole<a.mounting.diameter||a.handles.hole<a.handles.screw)throw new Error('El agujero de montaje debe admitir el diámetro declarado de tornillo');
  if(a.handles.projection<=a.handles.bar||a.handles.pitch<=a.handles.bar||a.handles.hole>=a.handles.bar)throw new Error('Revisá separación, sección y agujero de la manija');
  if(a.brackets.thickness>=a.brackets.size/2)throw new Error('Espesor de escuadra demasiado grande');
  if(a.supports.mode!=='none'&&(a.supports.plate<8||a.supports.pitch>=a.supports.plate-4||a.supports.height<10||a.supports.mode==='wheels'&&a.supports.height<a.supports.width+8))throw new Error('Revisá altura, diámetro/ancho y placa del apoyo');
  return a;
}
export function furnitureBodySpec(spec) {
  const lift=spec.accessories?.supports.mode==='none'||!spec.accessories?0:spec.accessories.supports.height;
  return {...spec,height:spec.height-lift};
}
const skuKey=text=>{let h=2166136261,g=5381;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);h=Math.imul(h^c,16777619);g=Math.imul(g,33)^c;}return (h>>>0).toString(16)+'-'+(g>>>0).toString(16);};
export function validateFurniturePurchase(p) {
  if(p===undefined)return;
  if(!object(p)||typeof p.key!=='string'||!/^[\w:.-]{1,128}$/.test(p.key)||typeof p.name!=='string'||!p.name.trim()||p.name.length>160||typeof p.reference!=='string'||p.reference.length>40||!['u','par'].includes(p.unit)||p.perInstance!==(p.unit==='par'?.5:1)||!object(p.fasteners))throw new Error('Componente comprado inválido');
  for(const k of ['quantity','diameter','length'])check(p.fasteners[k],`Fijación ${k}`,0,10000,k==='quantity');
  if(p.fasteners.quantity&&(p.fasteners.diameter<=0||p.fasteners.length<=0))throw new Error('Fijación sin dimensiones');
  if(typeof p.fasteners.reference!=='string'||p.fasteners.reference.length>40)throw new Error('Referencia de fijación inválida');
}
export function purchasedFurnitureItems(project,{catalogWhenEmpty=true}={}) {
  const counts=new Map(),groups=new Map(),useAssembly=project.instances.length>0;
  if(useAssembly)for(const i of project.instances)counts.set(i.partId,(counts.get(i.partId)??0)+1);
  const add=(key,name,quantity,unit)=>{const old=groups.get(key);if(old)old.quantity+=quantity;else groups.set(key,{id:`purchase:${key}`,auto:true,purchased:true,name,quantity,unit,unitPrice:null});};
  for(const e of project.parts){const p=e.part.meta.purchased;if(!p)continue;validateFurniturePurchase(p);const count=useAssembly?(counts.get(e.id)??0):catalogWhenEmpty?1:0;if(!count)continue;
    add(p.key,p.name.slice(0,115)+(p.reference?` · ${p.reference}`:''),count*p.perInstance,p.unit);
    if(p.fasteners.quantity){const f=p.fasteners,key='fix-'+skuKey(JSON.stringify([f.diameter,f.length,f.reference]));add(key,`Fijaciones declaradas Ø${f.diameter}×${f.length} mm${f.reference?' · '+f.reference:''}`,count*f.quantity,'u');}
  }
  return [...groups.values()].map(e=>e.unit==='par'?{...e,requiredQuantity:e.quantity,quantity:Math.ceil(e.quantity)}:e);
}
export function furnitureAccessoryPlan(spec) {
  const a=normalizeFurnitureAccessories(spec.accessories),s=furnitureBodySpec({...spec,accessories:a}),T=s.thickness,p=s.kind==='mixed'?profileCatalog[s.profile]:null;
  if(s.kind==='mixed'&&(!p||p.kind!=='tube'||p.w!==p.h))throw new Error('Elegí un tubo cuadrado del catálogo');
  const inset=p?p.w:T,D=s.depth-(p?0:s.back),W=s.width-2*inset,H=s.height;
  if(H<=(s.shelves+2)*T||W<=0||D<=0)throw new Error('El cuerpo no cabe con estos apoyos y estantes');
  const bays=[];
  if(!p)for(let i=0;i<=s.shelves;i++)bays.push({bottom:i*(H-T)/(s.shelves+1)+T,top:(i+1)*(H-T)/(s.shelves+1)});
  else if(s.shelves){for(let i=0;i<s.shelves;i++)bays.push({bottom:p.h+i*(H-T-p.h)/s.shelves+T,top:p.h/2+(i+1)*(H-T-p.h)/s.shelves-p.h/2});}
  else bays.push({bottom:0,top:H-T-p.h});
  const definitions=[],placements=[],drills={},operations=[],warnings=[],motion=[];
  const add=(role,name,shape,purchase=null)=>{definitions.push({role,name,shape,purchase});};
  const at=(role,id,pos,rot=[0,0,0])=>placements.push({role,id,pos,rot});
  const box=(w,d,h)=>({kind:'box',w,d,h});
  const bought=(role,name,shape,settings,unit='u',perInstance=1,screws=0)=>{const signature=JSON.stringify([role,shape,settings.reference,a.mounting,unit]);add(role,name,shape,{key:role+'-'+skuKey(signature),name,reference:settings.reference,unit,perInstance,fasteners:{quantity:screws,diameter:role==='Manija'?a.handles.screw:a.mounting.diameter,length:role==='Manija'?a.handles.length:a.mounting.length,reference:a.mounting.reference}});};
  const hole=(role,h,reason)=>{(drills[role]??=[]).push(h);operations.push({partRole:role,...h,reason});};
  const through=(role,x,y,d,reason)=>hole(role,{plane:'XY',offset:0,x,y,d,through:true},reason);
  const sideHole=(side,y,z,reason)=>{if(!a.mounting.enabled)return;if(p){warnings.push('Montaje sobre metal: perforaciones, soportes y acceso a tornillos deben resolverse según perfil/herraje');return;}through(side==='left'?'Laterales':'LateralDerecho',H-z,y,a.mounting.hole,reason);};
  const bay=(n,label)=>{const b=bays[n-1];if(!b)throw new Error(`${label}: elegí un hueco entre 1 y ${bays.length}`);return b;};
  const handle=(role,width,height,localX,worldX,worldY,z,id)=>{if(!a.handles.enabled)return;const h=a.handles;if(localX-h.pitch/2-h.hole/2<=0||localX+h.pitch/2+h.hole/2>=width||height<=h.hole+2)throw new Error('La manija no cabe en el frente/puerta');
    if(!definitions.some(d=>d.role==='Manija'))bought('Manija',`Manija ${h.pitch} mm`,{kind:'handle',...h},h,'u',1,2);
    // La definición compartida se perfora una vez; cada instancia conserva su montaje.
    if(!operations.some(o=>o.partRole===role&&o.reason==='Manija'))for(const x of [localX-h.pitch/2,localX+h.pitch/2])through(role,x,height/2,h.hole,'Manija');
    at('Manija',`handle-${id}`,[worldX+localX-(h.pitch+h.bar)/2,worldY-T-h.projection,z+height/2-h.bar/2]);
  };
  if(a.mounting.enabled&&(a.drawers.count||a.doors.count||a.supports.mode!=='none'||a.brackets.enabled)&&a.mounting.hole>=T)throw new Error('Taladro de montaje demasiado grande para el tablero');
  const d=a.drawers;
  if(!a.mounting.enabled&&(d.count||a.doors.count||a.supports.mode!=='none'||a.brackets.enabled))warnings.push('Patrones de montaje desactivados: fijaciones y perforaciones pendientes de definir');
  if(d.count){
    warnings.push('Uniones de caja, fondo y fachada de cajón: definí método y fijaciones de ensamble en insumos manuales');
    const b=bay(d.bay,'Cajones'),cell=(b.top-b.bottom)/d.count,outerW=W-2*d.sideGap,frontW=W-2*d.gap,frontH=cell-2*d.gap;
    if(outerW<=2*d.thickness+10||d.sideHeight+d.bottom+2*d.gap>=cell||d.depth-d.gap+d.rearGap>D||d.railLength+d.setback>d.depth||d.travel>d.railLength||d.depth<=2*d.thickness+10||d.railHeight>=d.sideHeight||d.sideGap<2||d.railInset+d.railPitch>=d.railLength-a.mounting.hole||d.railPitch<=a.mounting.hole||d.railInset<=a.mounting.hole||d.railHoleZ<=d.bottom||d.railHoleZ>=d.bottom+d.sideHeight||d.railHeight/2>=d.railHoleZ-d.bottom||d.railHeight/2>=d.bottom+d.sideHeight-d.railHoleZ||d.gap>=T||d.gap>=Math.min(frontW,frontH)/2||a.mounting.enabled&&a.mounting.hole>=d.thickness)throw new Error('Los cajones/correderas no caben: revisá hueco, altura, profundidad, holguras y patrón de montaje');
    add('CajonLaterales','Lateral de cajón',box(d.sideHeight,d.depth,d.thickness));add('CajonTesteros','Frente interior / trasera de cajón',box(outerW-2*d.thickness,d.sideHeight,d.thickness));add('CajonFondo','Fondo de cajón',box(outerW,d.depth,d.bottom));add('CajonFachada','Fachada de cajón',box(frontW,frontH,T));
    bought('Corredera',`Correderas ${d.railLength} mm · par`,box(d.sideGap,d.railLength,d.railHeight),d,'par',.5,a.mounting.enabled?4:0);
    if(a.mounting.enabled)for(const y of [d.railInset,d.railInset+d.railPitch])through('CajonLaterales',d.sideHeight-(d.railHoleZ-d.bottom),d.setback+y,a.mounting.hole,'Corredera en cajón');
    for(let i=0;i<d.count;i++){
      const z=b.bottom+i*cell+d.gap,x=inset+d.sideGap,y=-d.gap;
      at('CajonFondo',`drawer-${i+1}-bottom`,[x,y,z]);
      at('CajonLaterales',`drawer-${i+1}-left`,[x,y,z+d.bottom+d.sideHeight],[0,90,0]);at('CajonLaterales',`drawer-${i+1}-right`,[x+outerW-d.thickness,y,z+d.bottom+d.sideHeight],[0,90,0]);
      at('CajonTesteros',`drawer-${i+1}-inner-front`,[x+d.thickness,y+d.thickness,z+d.bottom],[90,0,0]);at('CajonTesteros',`drawer-${i+1}-back`,[x+d.thickness,y+d.depth,z+d.bottom],[90,0,0]);
      at('CajonFachada',`drawer-${i+1}-face`,[inset+d.gap,-d.gap,z],[90,0,0]);
      for(const side of ['left','right']){at('Corredera',`rail-${i+1}-${side}`,[side==='left'?inset:inset+W-d.sideGap,y+d.setback,z+d.railHoleZ-d.railHeight/2]);for(const dy of [d.railInset,d.railInset+d.railPitch])sideHole(side,y+d.setback+dy,z+d.railHoleZ,'Corredera en mueble');}
      handle('CajonFachada',frontW,frontH,frontW/2,inset+d.gap,-d.gap,z,`drawer-${i+1}`);
      motion.push({role:`drawer-${i+1}`,axis:[0,-1,0],travel:d.travel,envelope:{min:[inset+d.gap,-d.gap-T-d.travel,z],max:[inset+W-d.gap,d.depth-d.gap,z+frontH]},note:'Espacio reservado para apertura; no simula una corredera de fabricante'});
    }
  }
  const door=a.doors;
  if(door.count){
    if(d.count&&d.bay===door.bay)throw new Error('Puertas y fachadas de cajones ocupan el mismo hueco: elegí huecos distintos');
    const b=bay(door.bay,'Puertas'),height=b.top-b.bottom-2*door.gap,width=(W-(door.count+1)*door.gap)/door.count;
    if(height<=2*door.hingeInset+door.cupPitch||door.hingeInset<=Math.max(door.cupPitch,door.platePitch)/2+a.mounting.hole||(height-2*door.hingeInset)/(door.hinges-1)<=Math.max(door.cupPitch,door.platePitch)+a.mounting.hole||door.cup<=1||door.cupDepth<=.2||door.plateSetback<=a.mounting.hole||door.gap>=T||width<=2*door.cupEdge+door.cup||door.cupDepth>=T||door.cupEdge<=Math.max(door.cup,a.mounting.hole)/2||door.cupPitch<=door.cup+a.mounting.hole||door.plateSetback>=D-a.mounting.hole/2||door.handleInset>=width/2)throw new Error('Puertas/bisagras no caben: revisá hueco, cazoleta, espesor y separaciones');
    bought('Bisagra',`Bisagra cazoleta Ø${door.cup} mm`,{kind:'cup',diameter:door.cup-.4,depth:door.cupDepth-.2},door,'u',1,a.mounting.enabled?4:0);
    for(let i=0;i<door.count;i++){
      const side=i===0?'left':'right',role=i===0?'PuertaIzquierda':'PuertaDerecha',x=inset+door.gap+i*(width+door.gap),z=b.bottom+door.gap,cx=i===0?door.cupEdge:width-door.cupEdge;
      add(role,i===0?'Puerta izquierda':'Puerta derecha',box(width,height,T));at(role,`door-${side}`,[x,-door.gap,z],[90,0,0]);
      for(let n=0;n<door.hinges;n++){
        const hz=door.hingeInset+n*(height-2*door.hingeInset)/(door.hinges-1);
        hole(role,{plane:'XY',offset:0,x:cx,y:hz,d:door.cup,depth:door.cupDepth,through:false,reverse:true},'Cazoleta de bisagra');
        if(a.mounting.enabled)for(const sign of [-1,1]){hole(role,{plane:'XY',offset:0,x:cx,y:hz+sign*door.cupPitch/2,d:a.mounting.hole,depth:door.cupDepth,through:false,reverse:true},'Fijación de cazoleta');sideHole(side,door.plateSetback,z+hz+sign*door.platePitch/2,'Placa de bisagra');}
        at('Bisagra',`hinge-${side}-${n+1}`,[x+cx,-door.gap,z+hz],[90,0,0]);
      }
      handle(role,width,height,i===0?width-door.handleInset:door.handleInset,x,-door.gap,z,`door-${side}`);
      motion.push({role:`door-${side}`,axis:[0,0,1],radius:width,envelope:{min:[x-width,-door.gap-T-width,z],max:[x+2*width,0,z+height]},note:'Envolvente conservadora de apertura; el eje real depende de la bisagra'});
    }
  }
  const support=a.supports;
  if(support.mode!=='none'){
    const half=support.plate/2,edge=p?p.w/2:support.inset;
    if(a.mounting.enabled&&(support.pitch<=a.mounting.hole||support.pitch+2*a.mounting.hole>=support.plate))throw new Error('Los taladros de la placa de apoyo se solapan o salen del borde');
    if(!p&&(edge-half<=T||edge-half<=0||edge+half>=D/2||edge+half>=s.width/2)||support.width>support.plate*2)throw new Error('Los apoyos no caben bajo la base: revisá placa, ancho y distancia al borde');
    const role=support.mode==='wheels'?'Rueda':'Pata';bought(role,support.mode==='wheels'?`Rueda Ø${support.width} · altura ${support.height} mm`:`Pata altura ${support.height} mm`,{kind:support.mode,height:support.height,width:support.width,plate:support.plate,pitch:support.pitch},support,'u',1,a.mounting.enabled?4:0);
    for(const [i,x]of [edge,s.width-edge].entries())for(const [j,y]of [edge,D-edge].entries()){
      at(role,`support-${i}-${j}`,[x,y,0]);
      if(a.mounting.enabled&&!p)for(const dx of [-support.pitch/2,support.pitch/2])for(const dy of [-support.pitch/2,support.pitch/2])through('BaseApoyos',x+dx-T,y+dy,a.mounting.hole,'Placa de apoyo');
    }
    if(p&&a.mounting.enabled)warnings.push('Apoyos metálicos: placa/adaptador y patrón de fijación al tubo pendientes de resolver');
  }
  if(a.brackets.enabled&&s.shelves){
    const q=a.brackets,bracketInset=q.inset+(p?p.h:0);if(q.size<=2*a.mounting.hole||q.size>=W/2||2*(bracketInset+q.size)>=D||q.size>=Math.min(...bays.map(b=>b.top-b.bottom)))throw new Error('Las escuadras no caben en el hueco');
    bought('Escuadra',`Escuadra ${q.size}×${q.size}×${q.thickness} mm`,{kind:'bracket',...q},q,'u',1,a.mounting.enabled?2:0);
    const levels=!p?Array.from({length:s.shelves},(_,i)=>(i+1)*(H-T)/(s.shelves+1)):Array.from({length:s.shelves},(_,i)=>p.h+i*(H-T-p.h)/s.shelves);
    if(a.mounting.enabled&&!p)for(const x of [q.size/2,W-q.size/2])for(const y of [bracketInset-q.size/2,D-bracketInset-q.size/2])through('EstanteEscuadras',x,y,a.mounting.hole,'Escuadra en estante');
    levels.forEach((z,k)=>{for(const side of ['left','right'])for(const [n,y]of [bracketInset,D-bracketInset].entries()){const right=side==='right';at('Escuadra',`bracket-${k+1}-${side}-${n}`,[right?s.width-inset:inset,right?y:y-q.size,z-q.size],[0,0,right?180:0]);sideHole(side,y-q.size/2,z-q.size/2,'Escuadra de estante');}});
  }
  return {definitions,placements,drills,operations,bays,lift:support.mode==='none'?0:support.height,motion,warnings:[...new Set(warnings)],splitSides:!p&&Boolean(d.count||door.count||a.brackets.enabled&&s.shelves),splitBottom:!p&&support.mode!=='none'&&a.mounting.enabled};
}
