import {el,button,field,textInput,selectInput} from './dom.js';
import {validateManufacturing} from '../core/manufacturing.js';
import {manufacturingCsv,cuttingSvg} from '../io/manufacturingReport.js';

export async function openManufacturingPanel(hooks) {
  const overlay=el('div',{class:'modal-overlay'}),card=el('div',{class:'modal manufacturing-modal'}),status=el('p',{role:'status','aria-live':'polite'}),form=el('div'),summary=el('div'),previews=el('div',{class:'manufacturing-previews'});
  overlay.append(card);document.body.append(overlay);let config=null,report=null,excluded=[],warnings=[],closed=false,busy=false,abort=null;const urls=new Set();const clearUrls=()=>{for(const url of urls)URL.revokeObjectURL(url);urls.clear();};
  const close=()=>{closed=true;clearUrls();abort?.abort();document.removeEventListener('keydown',key);overlay.remove();};const key=e=>{if(e.key==='Escape')close();};document.addEventListener('keydown',key);
  const say=(s,error=false)=>{status.textContent=s;status.className=error?'err-block':'hint-block';};
  const invalidate=()=>{clearUrls();report=null;csv.disabled=true;bundle.disabled=true;summary.replaceChildren();previews.replaceChildren();};
  const input=(label,obj,k,nullable=false)=>field(label,textInput(obj[k]===null?'':String(obj[k]??''),v=>{obj[k]=nullable&&!v.trim()?null:Number(v.replace(',','.'));invalidate();}));
  const string=(label,obj,k)=>field(label,textInput(obj[k]??'',v=>{obj[k]=v;invalidate();}));
  const run=async fn=>{if(busy||closed)return;busy=true;card.setAttribute('aria-busy','true');for(const n of controls.querySelectorAll('button'))n.disabled=true;form.inert=true;try{await fn();}catch(e){if(!closed)say(e.message+' Revisá formatos, cantidades o actualizá la extracción.',true);}finally{busy=false;if(!closed){card.setAttribute('aria-busy','false');form.inert=false;for(const n of controls.querySelectorAll('button'))n.disabled=false;csv.disabled=!report;bundle.disabled=!report;manual.disabled=!config;calculate.disabled=!config;save.disabled=!config;}}};
  const saved=hooks.saved?.();
  function restoreSettings(fresh) {
    if(!saved)return fresh;
    for(const s of fresh.stocks){const previous=saved.stocks?.find(p=>p.key===s.key);if(previous)Object.assign(s,{...previous,id:s.id,key:s.key});}
    for(const i of fresh.items){const previous=saved.items?.find(p=>p.id===i.id);if(previous){i.rotate=previous.rotate??false;i.edgeLength=previous.edgeLength??0;}}
    const manualStocks=(saved.stocks??[]).filter(s=>s.id.startsWith('manual'));fresh.stocks.push(...structuredClone(manualStocks));fresh.items.push(...structuredClone((saved.items??[]).filter(i=>i.id.startsWith('manual'))));fresh.extras=[...fresh.extras.map(e=>({...e,unitPrice:(saved.extras??[]).find(p=>p.id===e.id)?.unitPrice??null})),...structuredClone((saved.extras??[]).filter(e=>!e.auto))];fresh.currency=saved.currency??fresh.currency;fresh.minRemnant=saved.minRemnant??fresh.minRemnant;return fresh;
  }
  function drawForm(){
    form.replaceChildren(string('Moneda para todos los precios',config,'currency'),input('Retazo mínimo reutilizable mm',config,'minRemnant'));
    for(const stock of config.stocks){
      const box=el('details',{class:'manufacturing-stock',open:true}),body=el('div',{class:'manufacturing-fields'});box.append(el('summary',{text:stock.name}),body);
      body.append(string('Material / formato de compra (no cambia el material del CAD)',stock,'name'),field('Formato de compra',selectInput([['sheet','Placa / tablero / chapa'],['bar','Barra / perfil'],['block','Bloque: un bruto por pieza']],stock.kind,v=>{stock.kind=v;invalidate();drawForm();})),input('Largo comercial mm',stock,'length'));
      if(stock.kind==='bar')body.append(input('Área de sección real mm²',stock,'area'));else body.append(input('Ancho comercial mm',stock,'width'),input('Espesor comercial mm',stock,'thickness'));
      body.append(input('Ancho de corte (sierra/fresa) mm',stock,'kerf'),input('Saneo por borde/extremo mm',stock,'trim'),input('Densidad g/cm³ (vacío = desconocida)',stock,'density',true),input('Precio por placa/barra/bloque (vacío = desconocido)',stock,'unitPrice',true));
      const pieces=el('div',{class:'manufacturing-pieces'});
      for(const item of config.items.filter(i=>i.stockId===stock.id)){
        const row=el('details',{class:'entity'},el('summary',{text:`${item.name} · ${item.quantity} u.`}));
        row.append(string('Pieza / bruto',item,'name'));
        if(item.id.startsWith('manual'))row.append(input('Cantidad',item,'quantity'));else row.append(el('p',{class:'muted',text:`${item.quantity} unidades según el alcance extraído del CAD.`}));
        row.append(input('Largo de bruto mm',item,'length'));if(stock.kind!=='bar')row.append(input('Ancho de bruto mm',item,'width'),input('Espesor de bruto mm',item,'thickness'));
        row.append(field('Orientación',selectInput([['fixed','Conservar / veta fija'],['rotate','Permitir giro 90° (bloques: reorientar ejes)']],item.rotate?'rotate':'fixed',v=>{item.rotate=v==='rotate';invalidate();})),input('Canto adicional por pieza mm',item,'edgeLength'),el('p',{class:'muted',text:item.notes??'Material declarado manualmente; volumen neto desconocido.'}));
        if(item.id.startsWith('manual'))row.append(button('Quitar pieza manual',()=>{config.items=config.items.filter(i=>i.id!==item.id);invalidate();drawForm();}));pieces.append(row);
      }
      box.append(pieces);form.append(box);
    }
    const extra=el('details',{open:true},el('summary',{text:'Herrajes, soldadura, cantos y otros insumos declarados'}));
    config.extras.forEach((item,index)=>extra.append(el('div',{class:'manufacturing-extra'},...(item.auto?[el('p',{text:`${item.name}: ${item.quantity} ${item.unit} · según receta del mueble`})]:[string('Insumo',item,'name'),input('Cantidad',item,'quantity'),string('Unidad (u, m, kg, h…)',item,'unit')]),input('Precio unitario',item,'unitPrice',true),item.auto?null:button('Quitar insumo',()=>{config.extras.splice(index,1);invalidate();drawForm();}))));
    extra.append(button('+ Insumo',()=>{config.extras.push({name:'Insumo a definir',quantity:1,unit:'u',unitPrice:null});invalidate();drawForm();}));form.append(extra);
  }
  async function extract(){invalidate();say('Midiendo piezas reales y contando instancias…');const result=await hooks.collect(text=>{if(!closed)say(text);},()=>!closed);if(closed)return;config=restoreSettings(result.config);excluded=result.excluded;warnings=result.warnings??[];drawForm();say(`${result.scope}. ${config.items.length} renglones; ${excluded.length} excluidos. Los formatos comerciales iniciales son ejemplos: ajustalos a lo que comprás.`,excluded.length>0);if(warnings.length)summary.append(el('p',{class:'err-block',text:warnings.join('\n')}));if(excluded.length)summary.append(el('p',{class:'err-block',text:excluded.map(e=>`${e.name} ×${e.quantity}: ${e.reason}`).join('\n')}));}
  function renderReport(){
    summary.replaceChildren(el('h3',{text:excluded.length||warnings.length?'Resultado parcial: hay piezas o uniones a revisar':'Materiales y cortes'}),el('p',{text:`${report.method}. Los brutos se presupuestan por envolventes. Revisá formatos de compra, veta, mecanizados y uniones.`}));
    if(warnings.length)summary.append(el('p',{class:'err-block',text:warnings.join('\n')}));
    if(excluded.length)summary.append(el('p',{class:'err-block',text:excluded.map(e=>`${e.name} ×${e.quantity}: ${e.reason}`).join('\n')}));
    const fmt=v=>v===null?'Sin definir':Number(v).toLocaleString('es-AR',{maximumFractionDigits:3});
    const table=el('table'),head=el('tr');for(const t of ['Material','Compra','Piezas','Aprovechamiento de brutos','Masa compra kg','Corte/saneo','Retazos reutilizables','Retazo pequeño','Costo'])head.append(el('th',{text:t}));table.append(el('thead',{},head));const tbody=el('tbody');
    for(const g of report.groups){const unit=g.stock.kind==='bar'?'m':g.stock.kind==='sheet'?'m²':'m³',factor=g.stock.kind==='bar'?g.stock.area*1000:g.stock.kind==='sheet'?g.stock.thickness*1e6:1e9;const row=el('tr');for(const t of [g.stock.name,`${g.purchasedUnits} ${g.stock.kind==='sheet'?'placas':g.stock.kind==='bar'?'barras':'bloques'}`,g.quantity,fmt(g.utilization*100)+' %',fmt(g.purchasedMassKg),fmt(g.cuttingLoss/factor)+' '+unit,fmt(g.reusableVolume/factor)+' '+unit,fmt(g.scrapVolume/factor)+' '+unit,fmt(g.cost)])row.append(el('td',{text:t}));tbody.append(row);
      summary.append(el('p',{class:'muted',text:`${g.stock.name}: bruto ${fmt(g.blankVolume/1e9)} m³ · neto ${g.netVolume===null?'desconocido':fmt(g.netVolume/1e9)+' m³'} · remanente de formato ${fmt(g.unusedVolume/1e9)} m³ · remoción entre bruto y neto ${g.machiningVolume===null?'desconocida':fmt(g.machiningVolume/1e9)+' m³'} · cantos ${fmt(g.edgeLength/1000)} m. ${g.stock.kind==='block'?'Bloques sin reparto de retazos: uno por pieza.':''}`}));
    }table.append(tbody);summary.prepend(el('div',{class:'manufacturing-table'},table));summary.append(el('p',{text:`Costo ${report.totalCost===null?'parcial conocido':'total declarado'}: ${fmt(report.knownCost)} ${report.currency}. Precios faltantes: ${report.missingPrices}. Densidades de catálogo referenciales: ajustalas a la ficha del material.`}));
    clearUrls();previews.replaceChildren();for(const g of report.groups)if(g.stock.kind!=='block')g.units.slice(0,12).forEach((u,i)=>{const box=el('figure',{},el('figcaption',{text:`${g.stock.name} · unidad ${i+1}`}));const image=el('img',{alt:`Distribución de brutos en ${g.stock.name}, unidad ${i+1}`});const blob=new Blob([cuttingSvg(g,i)],{type:'image/svg+xml'}),url=URL.createObjectURL(blob);urls.add(url);image.src=url;image.addEventListener('load',()=>{URL.revokeObjectURL(url);urls.delete(url);},{once:true});box.append(image);previews.append(box);});
  }
  const calculate=button('Calcular materiales y cortes',()=>run(async()=>{if(!hooks.valid())throw new Error('El proyecto cambió; cerrá y volvé a abrir la herramienta');const configSignature=JSON.stringify(config),normalized=validateManufacturing(config);abort=new AbortController();say('Distribuyendo cortes en un cálculo cancelable…');const result=await hooks.plan(normalized,abort.signal);if(closed)return;if(!hooks.valid())throw new Error('El proyecto cambió durante el cálculo');if(configSignature!==JSON.stringify(config))throw new Error('La configuración cambió durante el cálculo');report={...result,excluded,warnings,totalCost:excluded.length||warnings.length?null:result.totalCost};renderReport();say('Plan preliminar calculado. CSV/ZIP incluyen exclusiones y precios desconocidos.');}));
  const save=button('Guardar configuración en el proyecto',()=>run(async()=>{if(!hooks.valid())throw new Error('El proyecto cambió');hooks.save(validateManufacturing(config));say('Configuración guardada. Las medidas y cantidades del modelo se reextraen al abrir; se conservan formatos, orientación, cantos e insumos.');}));
  const check=()=>{if(!report||!hooks.valid())throw new Error('El resultado está desactualizado: volvé a extraer y calcular');};
  const csv=button('Exportar informe CSV',()=>run(async()=>{check();hooks.file('materiales-y-cortes.csv',manufacturingCsv(report),'text/csv;charset=utf-8');}));
  const bundle=button('Exportar plan ZIP',()=>run(async()=>{check();const files=[{name:'materiales-y-cortes.csv',data:manufacturingCsv(report)},{name:'configuracion.json',data:JSON.stringify(config,null,2)},{name:'informe.json',data:JSON.stringify(report,null,2)}];for(let gi=0;gi<report.groups.length;gi++){const g=report.groups[gi];if(g.stock.kind!=='block')g.units.forEach((u,i)=>files.push({name:`croquis-${gi+1}-${i+1}.svg`,data:cuttingSvg(g,i)}));}hooks.bundle(files);}));csv.disabled=true;bundle.disabled=true;
  const manual=button('+ Material / pieza manual',()=>{let n=1;while(config.stocks.some(s=>s.id===`manual${n}`))n++;const id=`manual${n}`;config.stocks.push({id,key:id,name:'Material personalizado (APM, metal, madera…)',kind:'sheet',length:3000,width:1500,thickness:18,area:100,kerf:3,trim:5,density:null,unitPrice:null});config.items.push({id,stockId:id,name:'Bruto manual',quantity:1,length:600,width:400,thickness:18,netVolume:null,edgeLength:0,rotate:false});invalidate();drawForm();});
  const controls=el('div',{class:'manufacturing-actions'},calculate,save,csv,bundle,manual);
  card.append(el('h3',{text:'Materiales y fabricación · todo el proyecto'}),el('p',{class:'muted',text:'Placas, tableros, barras, perfiles y bloques. Separación de neto, bruto, pérdida de corte/saneo y retazos. No genera trayectorias CNC ni verifica resistencia estructural. Precios y formatos son declarados.'}),button('Cerrar / cancelar',close),status,controls,form,summary,previews);
  await run(extract);return{close};
}
