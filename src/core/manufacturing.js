// Planificación de material declarada. Sin DOM/kernel: geometría de compra, no trayectorias CNC.
export const MANUFACTURING_LIMIT = 2000;
const dimension = (v, label, zero = false) => { if (typeof v !== 'number' || !Number.isFinite(v) || v < (zero ? 0 : .001) || v > 100000) throw new Error(`${label}: ingresá milímetros válidos (máximo 100000)`); return v; };
const text = (v, label) => { if (typeof v !== 'string' || !v.trim() || v.length > 160) throw new Error(`${label}: texto inválido`); return v; };
const identifier = v => typeof v === 'string' && /^[\w:.-]{1,128}$/.test(v);
const count = v => { if (!Number.isSafeInteger(v) || v < 1 || v > MANUFACTURING_LIMIT) throw new Error('Cantidad: entero entre 1 y 2000'); return v; };
const price = v => { if (v !== null && (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1e12)) throw new Error('Precio inválido; dejalo vacío si no se conoce'); };
export function validateManufacturing(value) {
  if (!value || value.version !== 1 || !Array.isArray(value.stocks) || !Array.isArray(value.items) || value.stocks.length > 200 || value.items.length > MANUFACTURING_LIMIT) throw new Error('Configuración de fabricación inválida');
  text(value.currency, 'Moneda'); dimension(value.minRemnant ?? 100, 'Retazo mínimo', true);
  const stocks = new Map();
  for (const s of value.stocks) {
    if (!identifier(s.id) || stocks.has(s.id) || !['sheet', 'bar', 'block'].includes(s.kind)) throw new Error('Formato de compra duplicado o inválido');
    text(s.name, 'Material/formato'); dimension(s.length, 'Largo comercial'); dimension(s.kerf, 'Ancho de corte', true); dimension(s.trim, 'Saneo por borde/extremo', true);
    if (s.kind !== 'bar') { dimension(s.width, 'Ancho comercial'); dimension(s.thickness, 'Espesor comercial'); }
    else dimension(s.area, 'Área de sección mm²');
    if (s.density !== null && (typeof s.density !== 'number' || !Number.isFinite(s.density) || s.density <= 0 || s.density > 30)) throw new Error('Densidad: g/cm³ positivos, o vacío');
    price(s.unitPrice); stocks.set(s.id, s);
    if (2 * s.trim >= s.length || (s.kind !== 'bar' && 2 * s.trim >= s.width) || (s.kind === 'block' && 2 * s.trim >= s.thickness)) throw new Error('El saneo consume todo el formato de compra');
  }
  const ids = new Set(); let total = 0;
  for (const item of value.items) {
    if (!identifier(item.id) || ids.has(item.id) || !stocks.has(item.stockId)) throw new Error('Pieza o asignación de material inválida');
    ids.add(item.id); text(item.name, 'Nombre de pieza'); count(item.quantity); total += item.quantity;
    if (total > MANUFACTURING_LIMIT) throw new Error('Máximo 2000 cortes/piezas por cálculo; dividí el proyecto en lotes');
    dimension(item.length, 'Largo de pieza');
    if(item.minimum){for(const key of ['length','width','thickness']){dimension(item.minimum[key], 'Mínimo geométrico', true);if(item[key]+1e-7<item.minimum[key])throw new Error(`${item.name}: el bruto no puede ser menor que la envolvente del CAD`);}}
    const stock = stocks.get(item.stockId);
    if (stock.kind !== 'bar') { dimension(item.width, 'Ancho de pieza'); dimension(item.thickness, 'Espesor de pieza'); }
    if (stock.kind === 'sheet' && Math.abs(item.thickness - stock.thickness) > 1e-5) throw new Error(`${item.name}: el espesor no coincide con la placa`);
    if (item.rotate !== undefined && typeof item.rotate !== 'boolean') throw new Error('Orientación de pieza inválida');
    const blank = stock.kind === 'bar' ? item.length * stock.area : item.length * item.width * item.thickness;
    if (item.netVolume !== null && (typeof item.netVolume !== 'number' || !Number.isFinite(item.netVolume) || item.netVolume < 0 || item.netVolume > blank * (1 + 1e-5))) throw new Error(`${item.name}: el volumen neto supera el material en bruto; revisá medidas/sección`);
    dimension(item.edgeLength ?? 0, 'Canto por pieza', true);
  }
  if (!Array.isArray(value.extras) || value.extras.length > 200) throw new Error('Insumos adicionales inválidos');
  for (const e of value.extras) { if(e.auto!==undefined&&(typeof e.auto!=='boolean'||!identifier(e.id)))throw new Error('Referencia de insumo automático inválida'); text(e.name, 'Insumo'); if (!Number.isFinite(e.quantity) || e.quantity <= 0 || e.quantity > 1e9) throw new Error('Cantidad de insumo inválida'); text(e.unit, 'Unidad'); price(e.unitPrice); }
  return structuredClone(value);
}
const volume = s => s.kind === 'bar' ? s.length * s.area : s.length * s.width * s.thickness;
const expanded = rows => rows.flatMap(row => Array.from({ length: row.quantity }, (_, i) => ({ ...row, copy: i + 1 })));
function bars(stock, items) {
  const units = [], length = stock.length - 2 * stock.trim;
  for (const item of expanded(items).sort((a,b) => b.length-a.length || a.id.localeCompare(b.id))) {
    if (item.length > length + 1e-7) throw new Error(`${item.name}: no entra en una barra del largo indicado`);
    let unit = units.filter(u => item.length <= u.remaining + 1e-7).sort((a,b) => a.remaining-b.remaining)[0];
    if (!unit) { unit = { placements:[], remaining:length, kerf:0 }; units.push(unit); }
    const k = Math.min(stock.kerf, Math.max(0, unit.remaining-item.length));
    const x = stock.length-stock.trim-unit.remaining;
    unit.placements.push({ ...item, x, y:0, w:item.length, h:1, rotated:false }); unit.remaining -= item.length+k; unit.kerf += k;
  }
  return units.map(u => ({ ...u, remnants:[{x:stock.length-stock.trim-u.remaining,y:0,w:Math.max(0,u.remaining),h:1}], trimLoss:2*stock.trim, loss:u.kerf+2*stock.trim }));
}
function sheets(stock, items) {
  const units = [], width=stock.length-2*stock.trim, height=stock.width-2*stock.trim;
  for (const item of expanded(items).sort((a,b) => b.length*b.width-a.length*a.width || Math.max(b.length,b.width)-Math.max(a.length,a.width) || a.id.localeCompare(b.id))) {
    const orientations = [[item.length,item.width,false], ...(item.rotate && Math.abs(item.length-item.width)>1e-8 ? [[item.width,item.length,true]] : [])];
    if (!orientations.some(([w,h])=>w<=width+1e-7&&h<=height+1e-7)) throw new Error(`${item.name}: no entra en la placa con la orientación permitida`);
    let best;
    const inspect = unit => unit.free.forEach((f,i) => orientations.forEach(([w,h,rotated]) => {
      if (w>f.w+1e-7 || h>f.h+1e-7) return;
      const score = f.w*f.h-w*h;
      if (!best || score<best.score) best={unit,i,f,w,h,rotated,score};
    }));
    units.forEach(inspect);
    if (!best) { const unit={free:[{x:stock.trim,y:stock.trim,w:width,h:height}],placements:[],kerf:0};units.push(unit);inspect(unit); }
    const {unit,i,f,w,h,rotated}=best;
    unit.free.splice(i,1); unit.placements.push({...item,x:f.x,y:f.y,w,h,rotated});
    const kx=Math.min(stock.kerf,Math.max(0,f.w-w)),ky=Math.min(stock.kerf,Math.max(0,f.h-h));
    // Dos cortes de guillotina; se elige el orden que deja el mayor retazo rectangular.
    const vertical=[{x:f.x+w+kx,y:f.y,w:f.w-w-kx,h:f.h},{x:f.x,y:f.y+h+ky,w,h:f.h-h-ky}];
    const horizontal=[{x:f.x,y:f.y+h+ky,w:f.w,h:f.h-h-ky},{x:f.x+w+kx,y:f.y,w:f.w-w-kx,h}];
    const area=r=>Math.max(0,r.w)*Math.max(0,r.h),max=rs=>Math.max(...rs.map(area));
    const pieces=max(vertical)>=max(horizontal)?vertical:horizontal;
    unit.free.push(...pieces.filter(r=>r.w>1e-7&&r.h>1e-7));
    unit.kerf+=f.w*f.h-w*h-pieces.reduce((n,r)=>n+area(r),0);
  }
  const trimLoss=stock.length*stock.width-width*height;
  return units.map(u=>({...u,remnants:u.free,trimLoss,loss:u.kerf+trimLoss}));
}
function blocks(stock, items) {
  return expanded(items).map(item=>{
    const dims=[item.length,item.width,item.thickness], available=[stock.length,stock.width,stock.thickness].map(v=>v-2*stock.trim);
    if (item.rotate) { dims.sort((a,b)=>b-a); available.sort((a,b)=>b-a); }
    if(dims.some((v,i)=>v>available[i]+1e-7))throw new Error(`${item.name}: el bruto no entra en el bloque comercial`);
    const trimLoss=volume(stock)-(stock.length-2*stock.trim)*(stock.width-2*stock.trim)*(stock.thickness-2*stock.trim);
    return {placements:[{...item,x:stock.trim,y:stock.trim,w:item.length,h:item.width}],remnants:[],loss:trimLoss,kerf:0,trimLoss};
  });
}
export function planManufacturing(input) {
  const config=validateManufacturing(input), groups=[];
  for(const stock of config.stocks){
    const items=config.items.filter(i=>i.stockId===stock.id); if(!items.length)continue;
    const units=stock.kind==='sheet'?sheets(stock,items):stock.kind==='bar'?bars(stock,items):blocks(stock,items);
    const factor=stock.kind==='sheet'?stock.thickness:stock.kind==='bar'?stock.area:1;
    const purchasedVolume=units.length*volume(stock);
    const blankVolume=items.reduce((sum,i)=>sum+i.quantity*(stock.kind==='bar'?i.length*stock.area:i.length*i.width*i.thickness),0);
    const unknownNet=items.some(i=>i.netVolume===null);
    const netVolume=unknownNet?null:items.reduce((sum,i)=>sum+i.quantity*i.netVolume,0);
    const cuttingLoss=units.reduce((sum,u)=>sum+u.loss,0)*factor;
    let reusableVolume=0, scrapVolume=0;
    for(const unit of units)for(const r of unit.remnants){r.reusable=stock.kind==='bar'?r.w>=(config.minRemnant??100):Math.min(r.w,r.h)>=(config.minRemnant??100);if(r.reusable)reusableVolume+=r.w*r.h*factor;else scrapVolume+=r.w*r.h*factor;}
    const unlocatedRemainder=stock.kind==='block'?Math.max(0,purchasedVolume-blankVolume-cuttingLoss):0;
    groups.push({stock,units,quantity:items.reduce((s,i)=>s+i.quantity,0),purchasedUnits:units.length,purchasedVolume,blankVolume,netVolume,cuttingLoss,reusableVolume,scrapVolume,unlocatedRemainder,machiningVolume:netVolume===null?null:Math.max(0,blankVolume-netVolume),unusedVolume:Math.max(0,purchasedVolume-blankVolume),utilization:blankVolume/purchasedVolume,netMassKg:netVolume===null||stock.density===null?null:netVolume*stock.density/1e6,purchasedMassKg:stock.density===null?null:purchasedVolume*stock.density/1e6,edgeLength:items.reduce((s,i)=>s+i.quantity*(i.edgeLength??0),0),cost:stock.unitPrice===null?null:units.length*stock.unitPrice});
  }
  const extraCost=config.extras.reduce((s,e)=>s+(e.unitPrice??0)*e.quantity,0),missingPrices=groups.filter(g=>g.cost===null).length+config.extras.filter(e=>e.unitPrice===null).length;
  return {version:1,method:'Heurística de barras y guillotina rectangular; bloques: un bruto por pieza',currency:config.currency,groups,extras:config.extras,knownCost:groups.reduce((s,g)=>s+(g.cost??0),0)+extraCost,totalCost:missingPrices?null:groups.reduce((s,g)=>s+(g.cost??0),0)+extraCost,missingPrices};
}
