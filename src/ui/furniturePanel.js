import {furnitureAccessoriesFields} from './furnitureAccessoriesPanel.js';
import {el,button,field,textInput,selectInput} from './dom.js';
import {normalizeFurnitureSpec} from '../core/furnitureState.js';
export function openFurniturePanel(hooks) {
  const overlay=el('div',{class:'modal-overlay'}),card=el('div',{class:'modal furniture-modal'}),status=el('p',{role:'status','aria-live':'polite'}),form=el('div');overlay.append(card);document.body.append(overlay);
  let values=normalizeFurnitureSpec(),placement=[0,0,0],selected='',busy=false,closed=false;
  const close=()=>{closed=true;document.removeEventListener('keydown',key);overlay.remove();};const key=e=>{if(e.key==='Escape')close();};document.addEventListener('keydown',key);
  const number=(label,obj,k)=>field(label,textInput(String(obj[k]),v=>{obj[k]=Number(v.replace(',','.'));}));
  const get=()=>hooks.list?.().find(r=>r.id===selected);
  const select=selectInput([['','Nuevo mueble'],...(hooks.list?.()??[]).map(r=>[r.id,`${r.name} · ${r.id}`])],'',v=>{
    selected=v;const r=get();values=normalizeFurnitureSpec(r?.spec);placement=r?[...r.placement]:[0,0,0];draw();
  });
  const apply=button('Agregar mueble al conjunto',async()=>{
    if(busy)return;busy=true;card.setAttribute('aria-busy','true');apply.disabled=true;select.disabled=true;form.inert=true;status.textContent=selected?'Actualizando piezas y posiciones del mueble…':'Preparando piezas y ubicando el mueble…';
    try {const spec=normalizeFurnitureSpec(values);if(selected)await hooks.update(selected,spec,placement,()=>!closed);else await hooks.add(spec,()=>!closed);if(!closed)close();}
    catch(e){if(!closed)status.textContent=e.message+' No se aplicaron cambios parciales. Corregí los valores o desvinculá para editar manualmente.';}
    finally{busy=false;card.setAttribute('aria-busy','false');if(!closed){select.disabled=false;form.inert=false;apply.disabled=Boolean(selected&&!get()?.state?.editable);}}
  });
  function draw(){
    const recipe=get(),blocked=Boolean(recipe&&!recipe.state?.editable);form.replaceChildren();apply.textContent=selected?'Actualizar mueble':'Agregar mueble al conjunto';apply.disabled=blocked;
    const kind=selectInput([['cabinet','Mueble abierto de tableros'],['mixed','Estantería / mesa con tubo y tableros']],values.kind,v=>{values.kind=v;values.joinery.mode='none';draw();});kind.disabled=Boolean(selected);form.append(field('Tipo',kind));
    for(const [name,k]of [['Ancho mm','width'],['Alto mm','height'],['Profundidad mm','depth'],['Espesor tablero mm','thickness'],['Fondo de mueble mm','back'],['Estantes interiores','shelves']])form.append(number(name,values,k));
    form.append(field('Tubo para estructura mixta',selectInput([['tubo-30x30x2','30×30×2'],['tubo-40x40x2','40×40×2'],['tubo-50x50x2','50×50×2']],values.profile,v=>{values.profile=v;})));
    const j=values.joinery;
    form.append(field('Uniones',selectInput([['none','Sólo geometría: uniones por definir'],[values.kind==='cabinet'?'screws':'weld',values.kind==='cabinet'?'Tornillos declarados + taladros reales':'Metal a tope + cordón declarado']],j.mode,v=>{j.mode=v;draw();})));
    if(j.mode==='screws'){
      form.append(el('p',{class:'muted',text:'Paso en laterales y pilotos de canto en horizontales. Valores según tornillo/material del proveedor; no se calcula resistencia. Fondo y herrajes adicionales por definir.'}));
      for(const [label,k]of [['Tornillos por borde (2 a 4)','perEdge'],['Separación desde frente/fondo mm','inset'],['Diámetro tornillo mm','diameter'],['Longitud tornillo mm','length'],['Diámetro paso lateral mm','clearance'],['Diámetro piloto mm','pilot'],['Profundidad piloto mm','pilotDepth']])form.append(number(label,j,k));
    }else if(j.mode==='weld')form.append(number('Cordón por unión mm (0 = pendiente)',j,'weldPerJoint'),el('p',{class:'muted',text:'Lista los encuentros metálicos y suma el cordón declarado. No modela soldadura ni calcula consumible/resistencia. La fijación de tableros a metal queda por definir.'}));
    form.append(furnitureAccessoriesFields(values));
    if(recipe){
      for(let k=0;k<3;k++)form.append(field(`Origen ${['X','Y','Z'][k]} mm`,textInput(String(placement[k]),v=>{placement[k]=Number(v.replace(',','.'));})));
      form.append(button('Exportar uniones y taladros JSON',()=>{try{hooks.export?.(selected);}catch(e){status.textContent=e.message;}}));
      form.append(button('Desvincular conservando piezas',()=>{try{hooks.detach(selected);close();}catch(e){status.textContent=e.message;}}));
      status.textContent=blocked?recipe.state.reasons.join('; ')+'. Actualización bloqueada para conservar tus cambios.':'La actualización conserva los IDs de piezas y roles existentes. Las cotas manuales deben revisarse después de cambiar dimensiones.';
    }else status.textContent='Los muebles sin receta permanecen como piezas independientes. Creá uno nuevo para disponer de receta editable.';
  }
  card.append(el('h3',{text:'Muebles · medidas y uniones'}),el('p',{class:'muted',text:'Actualiza dimensiones, estantes y uniones como un conjunto. Una edición individual, fijación, relación o uso compartido bloquea la regeneración para conservar esas piezas.'}),field('Mueble',select),form,apply,button('Cerrar',close),status);
  draw();return{close};
}
