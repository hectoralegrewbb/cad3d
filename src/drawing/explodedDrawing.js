import {explodedWorldPoint} from '../core/explodedView.js';
// Lámina vectorial de presentación: aristas muestreadas, sin cotas ni CAM.
export function buildExplodedDrawing(source,plan,{view='iso',title='Despiece',page='A4'}={}) {
  if(!['iso','front','top','side'].includes(view)||!['A4','A3'].includes(page))throw new Error('Vista/hoja inválida');
  const sheet=page==='A3'?{width:420,height:297}:{width:297,height:210},W=sheet.width,H=sheet.height,pad=14;
  const project=p=>view==='front'?[p[0],-p[2]]:view==='top'?[p[0],p[1]]:view==='side'?[p[1],-p[2]]:[(p[0]+p[1])*Math.SQRT1_2,(p[1]-p[0])*.408248-p[2]*.816497];
  const lines=[],centers=[],extraNotes=[];let points=0,simplified=false;
  for(const item of plan.items){const geometry=source.geometries[item.key];if(!geometry)throw new Error('Falta una geometría del despiece');
    if(points>=250000){
      simplified=true;const corners=[0,1].flatMap(x=>[0,1].flatMap(y=>[0,1].map(z=>[item.bounds[x][0],item.bounds[y][1],item.bounds[z][2]])));
      for(let a=0;a<8;a++)for(const bit of [1,2,4]){const b=a^bit;if(a<b)lines.push([project(corners[a]),project(corners[b])]);}
    }else for(const edge of geometry.edges??[]){if(edge.smooth)continue;if(points>=250000){simplified=true;break;}const poly=[];for(let i=0;i<edge.points.length&&points<250000;i+=3){points++;poly.push(project(explodedWorldPoint(item,edge.points.slice(i,i+3))));}if(poly.length>1)lines.push(poly);if(points>=250000)simplified=true;}

    const center=item.bounds[0].map((v,k)=>(v+item.bounds[1][k])/2);centers.push({item,p:project(center)});
  }
  if(simplified)extraNotes.push('Se alcanzó el límite de aristas de lámina: componentes restantes representados por cajas. Reducí el alcance para obtener detalle.');
  const values=lines.flat().concat(centers.map(c=>c.p));
  if(plan.settings.guides)for(const {item}of centers)values.push(project(item.bounds[0].map((v,k)=>(v+item.bounds[1][k])/2-item.offset[k])));if(!values.length)values.push([0,0],[1,1]);
  const lo=[0,1].map(k=>Math.min(...values.slice(0,50000).map(p=>p[k]))),hi=[0,1].map(k=>Math.max(...values.slice(0,50000).map(p=>p[k])));
  // Iterar evita límites de argumentos en modelos con muchas aristas.
  for(const p of values)for(let k=0;k<2;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}
  const scale=Math.min((W-2*pad-18)/Math.max(hi[0]-lo[0],1),(H-2*pad-35)/Math.max(hi[1]-lo[1],1)),map=p=>[pad+8+(p[0]-lo[0])*scale,pad+14+(p[1]-lo[1])*scale];
  const base=()=>[{k:'rect',layer:'paper',x:0,y:0,w:W,h:H},{k:'rect',layer:'frame',x:8,y:8,w:W-16,h:H-16},{k:'text',layer:'visible',x:pad,y:pad+1,size:4,text:title.slice(0,80)}];
  const primitives=base();for(const poly of lines)primitives.push({k:'poly',layer:'visible',points:poly.map(map)});
  for(const {item,p}of centers){const c=map(p);if(plan.settings.guides&&item.offset.some(v=>v!==0)){const original=item.bounds[0].map((v,k)=>(v+item.bounds[1][k])/2-item.offset[k]),a=map(project(original));primitives.push({k:'line',layer:'axes',x1:a[0],y1:a[1],x2:c[0],y2:c[1]});}
    if(plan.settings.balloons){const x=c[0]+4,y=c[1]-4;primitives.push({k:'line',layer:'dims',x1:c[0],y1:c[1],x2:x,y2:y},{k:'circle',layer:'visible',x,y,r:2.5},{k:'text',layer:'visible',x,y:y+1,size:2.5,anchor:'middle',text:String(item.number)});}
  }
  primitives.push({k:'text',layer:'visible',x:pad,y:H-15,size:2.6,text:`${source.excluded?.length?'PARCIAL · ':''}Presentación · ${plan.items.length} visibles · ${plan.bom.length} referencias · escala ajustada a hoja · aristas sin eliminación de ocultas`});
  const pages=[{sheet,primitives}],wrap=text=>String(text).match(/.{1,115}/gu)??[''];
  const addTextPages=(heading,rows)=>{let p=null,y=0;for(const text of rows){if(!p||y>H-28){p=base();p.push({k:'text',layer:'visible',x:pad,y:28,size:3,text:heading});pages.push({sheet,primitives:p});y=37;}p.push({k:'text',layer:'visible',x:pad,y,size:2.5,text});y+=5;}};
  const bomLines=plan.bom.flatMap(row=>wrap(`${row.number} · Cant. ${row.quantity} · Visibles ${row.shown} · ${row.name} · ${row.material||'Sin material'}${row.purchased?' · COMPRADO':''}`));
  addTextPages('Listado · cantidades del alcance original; ocultar no modifica cantidades',bomLines);
  const notes=[...new Set([...(plan.warnings??[]),...(source.excluded??[]).map(e=>`${e.name} ×${e.quantity}: ${e.reason}`),...extraNotes])];
  addTextPages('Advertencias y alcance de la presentación',notes.flatMap(wrap));

  return {version:1,pages,bom:plan.bom,warnings:notes,viewModels:[],sheet,primitives};
}
