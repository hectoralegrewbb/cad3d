// Presentaciones puras. Nunca modifica piezas, instancias, mates ni simulación.
export const EXPLODED_LIMIT=1000;
const id=v=>typeof v==='string'&&/^[\w:.-]{1,160}$/.test(v);
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e8);
const strings=(v,label)=>{if(!Array.isArray(v)||v.length>EXPLODED_LIMIT||v.some(x=>!id(x))||new Set(v).size!==v.length)throw new Error(`${label}: referencias inválidas`);return [...v];};
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function normalizeExplodedSettings(input={}) {
  if(!obj(input))throw new Error('Configuración de despiece inválida');
  const s={scope:'assembly',selection:[],expansion:'parts',mode:'explode',view:'iso',page:'A4',camera:null,axis:'x',gap:50,columns:4,unique:false,balloons:true,guides:true,groups:[],hidden:[],order:[],overrides:[],...input};
  if(!['assembly','catalog'].includes(s.scope)||!['parts','bodies','members'].includes(s.expansion)||!['assembled','line','grid','explode'].includes(s.mode)||!['x','y','z','auto'].includes(s.axis))throw new Error('Modo de despiece inválido');
  if(!['iso','front','top','side'].includes(s.view)||!['A4','A3'].includes(s.page)||s.camera!==null&&(!obj(s.camera)||!vector(s.camera.position)||!vector(s.camera.target)||Math.hypot(...s.camera.position.map((v,k)=>v-s.camera.target[k]))<1e-6))throw new Error('Cámara/hoja de despiece inválida');
  if(!Number.isFinite(s.gap)||s.gap<0||s.gap>100000||!Number.isSafeInteger(s.columns)||s.columns<1||s.columns>50)throw new Error('Separación/columnas inválidas');
  for(const k of ['unique','balloons','guides'])if(typeof s[k]!=='boolean')throw new Error('Opción de despiece inválida');
  for(const k of ['selection','hidden','order'])s[k]=strings(s[k],k);
  if(!Array.isArray(s.groups)||s.groups.length>100||!Array.isArray(s.overrides)||s.overrides.length>EXPLODED_LIMIT)throw new Error('Demasiados grupos/ajustes de despiece');
  const groupIds=new Set(),owned=new Set();s.groups=s.groups.map(g=>{
    if(!obj(g)||!id(g.id)||groupIds.has(g.id)||typeof g.name!=='string'||!g.name.trim()||g.name.length>80||typeof g.collapsed!=='boolean'||!['auto','x','y','z'].includes(g.axis)||![1,-1].includes(g.sign)||!vector(g.offset))throw new Error('Grupo de despiece inválido');
    groupIds.add(g.id);const items=strings(g.items,'Grupo');if(!items.length||items.some(i=>owned.has(i)))throw new Error('Un componente no puede pertenecer a dos grupos');items.forEach(i=>owned.add(i));return {id:g.id,name:g.name,items,collapsed:g.collapsed,axis:g.axis,sign:g.sign,offset:[...g.offset]};
  });
  const used=new Set();s.overrides=s.overrides.map(o=>{if(!obj(o)||!id(o.id)||used.has(o.id)||!vector(o.offset)||!['auto','x','y','z'].includes(o.axis)||![1,-1].includes(o.sign))throw new Error('Ajuste de componente inválido');used.add(o.id);return {id:o.id,offset:[...o.offset],axis:o.axis,sign:o.sign};});
  if(s.camera)s.camera={position:[...s.camera.position],target:[...s.camera.target]};
  return Object.fromEntries(['scope','selection','expansion','mode','view','page','camera','axis','gap','columns','unique','balloons','guides','groups','hidden','order','overrides'].map(k=>[k,s[k]]));
}
export function explodedSourceSignature(project) {
  const text=JSON.stringify({parts:project.parts,instances:project.instances,mates:project.mates??[],furniture:(project.furnitureAssemblies??[]).map(r=>[r.id,r.name,r.instances])});let a=2166136261,b=5381;
  for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c;}
  return `${text.length}:${(a>>>0).toString(16)}:${(b>>>0).toString(16)}`;
}
export function validateExplodedViews(project) {
  if(project.explodedViews===undefined)return;
  if(!Array.isArray(project.explodedViews)||project.explodedViews.length>20)throw new Error('Máximo 20 vistas de despiece');const ids=new Set();
  for(const v of project.explodedViews){if(!obj(v)||v.version!==1||!id(v.id)||ids.has(v.id)||typeof v.name!=='string'||!v.name.trim()||v.name.length>80||typeof v.sourceSignature!=='string'||!/^\d+:[a-f0-9]+:[a-f0-9]+$/.test(v.sourceSignature)||v.sourceSignature.length>80)throw new Error('Vista de despiece inválida');ids.add(v.id);normalizeExplodedSettings(v.settings);}
}
export function saveExplodedView(project,view) {
  const settings=normalizeExplodedSettings(view.settings),views=project.explodedViews??[];if(view.sourceSignature!==explodedSourceSignature(project))throw new Error('El modelo cambió: recalculá las referencias antes de guardar');
  const previous=view.id&&views.find(v=>v.id===view.id);if(view.id&&!previous)throw new Error('La vista ya no existe');
  let n=1;while(views.some(v=>v.id===`explode${n}`))n++;
  const value={version:1,id:previous?.id??`explode${n}`,name:view.name,sourceSignature:view.sourceSignature,settings};
  const next={...project,explodedViews:previous?views.map(v=>v.id===value.id?value:v):[...views,value]};validateExplodedViews(next);return next;
}
export function deleteExplodedView(project,id) {return {...project,explodedViews:(project.explodedViews??[]).filter(v=>v.id!==id)};}
export function rebaseExplodedSettings(settings,source) {
  const s=normalizeExplodedSettings(settings),ids=new Set(source.items.map(i=>i.id));return normalizeExplodedSettings({...s,hidden:s.hidden.filter(i=>ids.has(i)),order:s.order.filter(i=>ids.has(i)),overrides:s.overrides.filter(o=>ids.has(o.id)),groups:s.groups.map(g=>({...g,items:g.items.filter(i=>ids.has(i))})).filter(g=>g.items.length)});
}
const center=b=>b[0].map((v,k)=>(v+b[1][k])/2);
const union=items=>[0,1].map(end=>[0,1,2].map(k=>Math[end?'max':'min'](...items.map(i=>i.bounds[end][k]))));
export function layoutExploded(source,input={}) {
  const s=normalizeExplodedSettings(input);if(!Array.isArray(source?.items)||source.items.length>EXPLODED_LIMIT)throw new Error('Fuente de despiece inválida');
  const ids=new Set();for(const i of source.items){if(!id(i.id)||ids.has(i.id)||!id(i.key)||!vector(i.pos)||!vector(i.rot)||!Array.isArray(i.bounds)||i.bounds.length!==2||!i.bounds.every(vector)||i.bounds[0].some((v,k)=>v>i.bounds[1][k]))throw new Error('Caja/referencia de componente inválida');ids.add(i.id);}
  for(const key of [...s.hidden,...s.order,...s.groups.flatMap(g=>g.items),...s.overrides.map(o=>o.id)])if(!ids.has(key))throw new Error('Las referencias cambiaron: recalculá el despiece');
  const bom=[],numbers=new Map();for(const i of source.items){let row=bom.find(b=>b.key===i.key);if(!row){row={number:bom.length+1,key:i.key,name:i.name,material:i.material??'',purchased:Boolean(i.purchased),quantity:0,shown:0,ids:[]};bom.push(row);}row.quantity++;row.ids.push(i.id);numbers.set(i.id,row.number);}
  const representatives=new Set(),hidden=new Set(s.hidden);let visible=source.items.filter(i=>{if(hidden.has(i.id))return false;if(s.unique&&representatives.has(i.key))return false;representatives.add(i.key);return true;});
  const order=new Map(s.order.map((id,n)=>[id,n]));visible=[...visible].sort((a,b)=>(order.get(a.id)??1e6)-(order.get(b.id)??1e6));
  const consumed=new Set(),units=[];
  for(const i of visible){if(consumed.has(i.id))continue;const group=s.groups.find(g=>g.items.includes(i.id));const items=group?.collapsed?visible.filter(v=>group.items.includes(v.id)):[i];items.forEach(v=>consumed.add(v.id));units.push({items,group,bounds:union(items)});}
  const all=units.length?union(units):[[0,0,0],[1,1,1]],origin=center(all),axis=s.axis==='auto'?0:'xyz'.indexOf(s.axis),second=(axis+1)%3,normal=(axis+2)%3,columns=Math.min(s.columns,units.length||1),widths=Array(columns).fill(0),heights=[];
  units.forEach((u,n)=>{const row=Math.floor(n/columns);widths[n%columns]=Math.max(widths[n%columns],u.bounds[1][axis]-u.bounds[0][axis]);heights[row]=Math.max(heights[row]??0,u.bounds[1][second]-u.bounds[0][second]);});
  let cursor=0;const items=[],warnings=[...(source.warnings??[])];
  units.forEach((u,n)=>{
    const offset=[0,0,0],c=center(u.bounds),override=s.overrides.find(o=>o.id===u.items[0].id),group=u.group;
    if(s.mode==='line'){offset[axis]=cursor-u.bounds[0][axis];offset[second]=-u.bounds[0][second];offset[normal]=-u.bounds[0][normal];cursor+=u.bounds[1][axis]-u.bounds[0][axis]+s.gap;}
    if(s.mode==='grid'){const col=n%columns,row=Math.floor(n/columns);offset[axis]=widths.slice(0,col).reduce((a,b)=>a+b+s.gap,0)-u.bounds[0][axis];offset[second]=heights.slice(0,row).reduce((a,b)=>a+b+s.gap,0)-u.bounds[0][second];offset[normal]=-u.bounds[0][normal];}
    if(s.mode==='explode'){
      const choice=override?.axis!=='auto'&&override?.axis?override.axis:group?.axis!=='auto'&&group?.axis?group.axis:s.axis;
      const k=choice==='auto'?[0,1,2].sort((a,b)=>Math.abs(c[b]-origin[b])-Math.abs(c[a]-origin[a]))[0]:'xyz'.indexOf(choice);
      const sign=override?.axis!=='auto'&&override?.axis?override.sign:group?.axis!=='auto'&&group?.axis?group.sign:Math.sign(c[k]-origin[k])||(n%2?1:-1);
      offset[k]=sign*s.gap*(n+1);
    }
    for(const i of u.items){let delta=[...offset];if(s.mode!=='assembled'){const individual=s.overrides.find(o=>o.id===i.id);delta=delta.map((v,k)=>v+(group?.offset[k]??0)+(individual?.offset[k]??0));}
      const bounds=i.bounds.map(b=>b.map((v,k)=>v+delta[k])),item={...i,offset:delta,bounds,number:numbers.get(i.id),quantity:bom[numbers.get(i.id)-1].quantity};items.push(item);bom[item.number-1].shown++;
    }
  });
  const collapsed=new Map(s.groups.filter(g=>g.collapsed).flatMap(g=>g.items.map(id=>[id,g.id])));
  const overlaps=[];if(s.mode!=='assembled'){
    const sorted=[...items].sort((a,b)=>a.bounds[0][0]-b.bounds[0][0]);
    for(let a=0;a<sorted.length;a++)for(let b=a+1;b<sorted.length&&sorted[b].bounds[0][0]<sorted[a].bounds[1][0]-1e-6;b++){
      const x=sorted[a],y=sorted[b];if(collapsed.has(x.id)&&collapsed.get(x.id)===collapsed.get(y.id))continue;
      if([0,1,2].every(k=>Math.min(x.bounds[1][k],y.bounds[1][k])-Math.max(x.bounds[0][k],y.bounds[0][k])>1e-6)&&overlaps.length<100)overlaps.push([x.id,y.id]);
    }
  }
  if(overlaps.length)warnings.push(`${overlaps.length}${overlaps.length===100?'+':''} pares con cajas superpuestas: ajustá dirección/separación. No es un análisis de interferencias físicas.`);
  if(s.unique)warnings.push('Se muestra un representante por definición; las cantidades corresponden a todos los componentes del alcance.');
  if(hidden.size)warnings.push('Ocultar componentes no reduce las cantidades del listado.');
  return {version:1,settings:s,items,bom,bounds:items.length?union(items):[[0,0,0],[1,1,1]],overlaps,warnings:[...new Set(warnings)]};
}

// Punto local de geometría → coordenada de presentación (mismo orden X/Y/Z del montaje).
export function explodedWorldPoint(item,point) {
  let [x,y,z]=point;for(const [k,angle]of item.rot.entries()){const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);if(k===0)[y,z]=[c*y-s*z,s*y+c*z];else if(k===1)[x,z]=[c*x+s*z,-s*x+c*z];else [x,y]=[c*x-s*y,s*x+c*y];}return [x,y,z].map((v,k)=>v+item.pos[k]+(item.offset?.[k]??0));
}
