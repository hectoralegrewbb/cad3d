import {el,button,field,textInput,selectInput} from './dom.js';
export function openFurniturePanel(hooks) {
  const overlay=el('div',{class:'modal-overlay'}),card=el('div',{class:'modal furniture-modal'}),status=el('p',{role:'status','aria-live':'polite'});overlay.append(card);document.body.append(overlay);
  const values={kind:'cabinet',width:1200,height:1800,depth:400,thickness:18,back:4,shelves:3,profile:'tubo-40x40x2'};let busy=false,closed=false;
  const close=()=>{closed=true;document.removeEventListener('keydown',key);overlay.remove();};const key=e=>{if(e.key==='Escape')close();};document.addEventListener('keydown',key);
  const kind=selectInput([['cabinet','Mueble abierto de tableros'],['mixed','Estantería / mesa con tubo y tableros']],values.kind,v=>{values.kind=v;});
  card.append(el('h3',{text:'Crear mueble por medidas'}),el('p',{class:'muted',text:'Agrega piezas e instancias al proyecto, conservando lo existente. Cada tablero queda editable. Las uniones, herrajes, estabilidad y cargas requieren definición de taller.'}),field('Tipo',kind));
  for(const [name,key]of [['Ancho mm','width'],['Alto mm','height'],['Profundidad mm','depth'],['Espesor tablero mm','thickness'],['Fondo de mueble mm','back'],['Estantes interiores','shelves']])card.append(field(name,textInput(String(values[key]),v=>{values[key]=Number(v.replace(',','.'));})));
  card.append(field('Tubo para estructura mixta',selectInput([['tubo-30x30x2','30×30×2'],['tubo-40x40x2','40×40×2'],['tubo-50x50x2','50×50×2']],values.profile,v=>{values.profile=v;})));
  const create=button('Agregar mueble al conjunto',async()=>{if(busy)return;busy=true;create.disabled=true;status.textContent='Preparando piezas y ubicando el mueble…';try{await hooks.add(values,()=>!closed);if(!closed)close();}catch(e){if(!closed)status.textContent=e.message+' Corregí las medidas y reintentá.';}finally{busy=false;if(!closed)create.disabled=false;}});
  card.append(create,button('Cerrar',close),status);return{close};
}
