import {el,field,textInput,selectInput,checkInput} from './dom.js';
import {furnitureAccessoryPlan} from '../core/furnitureAccessories.js';

// API UI: edita sólo el objeto recibido; el propietario valida/aplica el documento.
export function furnitureAccessoriesFields(values) {
  const root=el('section',{class:'furniture-accessories','aria-label':'Cajones y complementos'}),a=values.accessories,summary=el('p',{class:'hint',role:'status','aria-live':'polite'});
  const describe=()=>{try{const p=furnitureAccessoryPlan(values);summary.textContent=`${a.drawers.count} cajones · ${a.doors.count} puertas · ${p.placements.filter(i=>['Pata','Rueda'].includes(i.role)).length} apoyos. ${p.bays.length} huecos numerados desde abajo. ${p.motion.length?'Revisá el espacio frontal de apertura en el manifiesto. ':''}${p.warnings.join(' ')}`;summary.className='hint';}catch(e){summary.textContent=e.message+' Corregí las medidas antes de aplicar.';summary.className='err-block';}};
  const number=(label,obj,key)=>{const input=textInput(String(obj[key]),v=>{obj[key]=v.trim()===''?NaN:Number(v.replace(',','.'));describe();});input.setAttribute('inputmode','decimal');return field(label,input);};
  const ref=(g)=>field('Referencia / código del proveedor',textInput(g.reference,v=>{g.reference=v;describe();}));
  const section=(title,open)=>{const details=el('details',{class:'furniture-accessory-group',open},el('summary',{text:title})),body=el('div',{class:'furniture-accessory-fields'});details.append(body);root.append(details);return body;};
  const rebuild=()=>{root.replaceChildren();draw();};
  function draw(){
    root.append(el('h4',{text:'Cajones y complementos'}),el('p',{class:'muted',text:'Medidas en mm. Herrajes de referencia con envolvente de montaje; ajustá patrones según proveedor. El alto total incluye patas/ruedas. Huecos contados de abajo hacia arriba; puertas y cajones van en huecos distintos.'}));
    const drawers=section('Cajones y correderas',a.drawers.count>0),d=a.drawers;
    drawers.append(field('Cantidad de cajones en el hueco',selectInput(Array.from({length:13},(_,i)=>[String(i),String(i)]),String(d.count),v=>{d.count=Number(v);rebuild();})));
    if(d.count){
      for(const [label,k]of [['Hueco de cajones (desde 1)','bay'],['Espesor lateral / testero','thickness'],['Espesor fondo de cajón','bottom'],['Altura de lateral','sideHeight'],['Profundidad de cajón','depth'],['Holgura lateral por corredera','sideGap'],['Luz entre fachadas','gap'],['Separación trasera mínima','rearGap'],['Largo de corredera','railLength'],['Retiro de corredera desde frente','setback'],['Recorrido declarado de apertura','travel'],['Alto de corredera','railHeight'],['Primer agujero desde inicio del riel','railInset'],['Distancia entre agujeros del riel','railPitch'],['Altura de agujeros desde fondo','railHoleZ']])drawers.append(number(label,d,k));
      drawers.append(ref(d));
    }
    const doors=section('Puertas y bisagras',a.doors.count>0),v=a.doors;
    doors.append(field('Cantidad de puertas en el hueco',selectInput([['0','Sin puertas'],['1','Una puerta'],['2','Dos puertas']],String(v.count),n=>{v.count=Number(n);rebuild();})));
    if(v.count){for(const [label,k]of [['Hueco de puertas (desde 1)','bay'],['Luz perimetral de puerta','gap'],['Bisagras por puerta (2 a 4)','hinges'],['Primer/último centro desde borde vertical','hingeInset'],['Diámetro cazoleta','cup'],['Profundidad cazoleta','cupDepth'],['Centro cazoleta desde canto','cupEdge'],['Distancia tornillos de cazoleta','cupPitch'],['Distancia tornillos de placa','platePitch'],['Retiro placa desde frente del cuerpo','plateSetback'],['Centro manija desde canto libre','handleInset']])doors.append(number(label,v,k));doors.append(ref(v));}
    const handles=section('Manijas y perforaciones',false),h=a.handles;
    handles.append(checkInput(h.enabled,n=>{h.enabled=n;rebuild();},'Agregar manijas a fachadas y puertas'));
    if(h.enabled){for(const [label,k]of [['Distancia entre tornillos de manija','pitch'],['Sección de manija','bar'],['Proyección de manija','projection'],['Taladro pasante para manija','hole'],['Diámetro tornillo de manija','screw'],['Longitud tornillo de manija','length']])handles.append(number(label,h,k));handles.append(ref(h));}
    const supports=section('Patas y ruedas',a.supports.mode!=='none'),s=a.supports;
    supports.append(field('Apoyo inferior',selectInput([['none','Sin apoyos'],['legs','Cuatro patas'],['wheels','Cuatro ruedas']],s.mode,n=>{s.mode=n;rebuild();})));
    if(s.mode!=='none'){for(const [label,k]of [['Altura total del apoyo','height'],['Diámetro de rueda / pata','width'],['Lado de placa de apoyo','plate'],['Distancia entre tornillos de placa','pitch'],['Retiro del centro desde borde (tableros)','inset']])supports.append(number(label,s,k));supports.append(ref(s),el('p',{class:'muted',text:'En estructura metálica se colocan bajo los postes. Capacidad de carga, freno, adaptadores y fijación al tubo requieren especificación del proveedor.'}));}
    const brackets=section('Escuadras para estantes',a.brackets.enabled),b=a.brackets;
    brackets.append(checkInput(b.enabled,n=>{b.enabled=n;rebuild();},'Cuatro escuadras por estante'));
    if(b.enabled){for(const [label,k]of [['Lado de escuadra','size'],['Espesor de escuadra','thickness'],['Retiro frontal/trasero desde interior','inset']])brackets.append(number(label,b,k));brackets.append(ref(b));}
    const mounting=section('Patrones de fijación',false),m=a.mounting;
    mounting.append(checkInput(m.enabled,n=>{m.enabled=n;rebuild();},'Perforar tableros para rieles, placas y escuadras'));
    if(m.enabled){for(const [label,k]of [['Diámetro taladro de montaje','hole'],['Diámetro tornillo de montaje','diameter'],['Longitud tornillo de montaje','length']])mounting.append(number(label,m,k));mounting.append(ref(m));}
    mounting.append(el('p',{class:'muted',text:'Laterales/base/estantes: taladros pasantes; cazoletas: ciegos en cara posterior de puerta. Los herrajes se compran por unidad/par y se excluyen de cortes de material. Revisá tornillos, fijación de fachada/fondo y resistencia antes de fabricar.'}));
    root.append(summary);describe();
  }
  draw();return root;
}
