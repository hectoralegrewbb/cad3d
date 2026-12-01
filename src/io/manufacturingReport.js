const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const cell = value => {let s=String(value??'');if(typeof value!=='number'&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
export function manufacturingCsv(report) {
  const rows=[['Estado',report.excluded?.length||report.warnings?.length?'PARCIAL: hay piezas o uniones a revisar':'PIEZAS EXTRAÍDAS / BRUTOS DECLARADOS'],['Método',report.method],['Moneda',report.currency],['Material','Formato','Unidades a comprar','Piezas','Volumen comprado mm3','Volumen bruto piezas mm3','Volumen neto mm3','Pérdida de corte/saneo mm3','Retazo reutilizable mm3','Retazo descarte mm3','Sobrante sin localizar mm3','Viruta/mecanizado mm3','Masa neta kg','Masa compra kg','Cantos mm','Costo']];
  for(const g of report.groups)rows.push([g.stock.name,g.stock.kind,g.purchasedUnits,g.quantity,g.purchasedVolume,g.blankVolume,g.netVolume,g.cuttingLoss,g.reusableVolume,g.scrapVolume,g.unlocatedRemainder,g.machiningVolume,g.netMassKg,g.purchasedMassKg,g.edgeLength,g.cost]);
  rows.push([],['DESPIECE DE BRUTOS'],['Material','Unidad comercial','Pieza','Copia','Largo mm','Ancho mm','Espesor mm','X mm','Y mm','Girado 90°','Notas']);
  for(const g of report.groups)g.units.forEach((u,n)=>u.placements.forEach(p=>rows.push([g.stock.name,n+1,p.name,p.copy,p.length,p.width,p.thickness,p.x,p.y,p.rotated?'Sí':'No',p.notes??''])));
  rows.push([],['INSUMOS ADICIONALES'],['Insumo','Cantidad','Unidad','Precio unitario']);for(const e of report.extras)rows.push([e.name,e.quantity,e.unit,e.unitPrice]);
  rows.push([],['Costo conocido',report.knownCost],['Costo total (vacío si falta información)',report.totalCost],['Precios faltantes',report.missingPrices],[],['EXCLUIDOS'],['Pieza','Cantidad','Motivo']);for(const e of report.excluded??[])rows.push([e.name,e.quantity,e.reason]);
  rows.push([],['UNIONES A REVISAR']);for(const warning of report.warnings??[])rows.push([warning]);
  return '\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\r\n');
}
export function cuttingSvg(group, index) {
  const s=group.stock,u=group.units[index];if(!u||s.kind==='block')throw new Error('No hay croquis de corte para ese formato');
  const height=s.kind==='bar'?Math.max(50,s.length*.05):s.width, font=Math.max(8,Math.min(s.length,height)*.035);
  let body=`<title>${esc(s.name)} · bruto ${index+1}</title><desc>Distribución rectangular de brutos, no trayectoria CNC. mm. Ancho de corte ${s.kerf}; saneo ${s.trim}.</desc><rect width="${s.length}" height="${height}" fill="#f2f4f7" stroke="#152236"/>`;
  for(const r of u.remnants)if(r.w>1e-6&&r.h>1e-6)body+=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${s.kind==='bar'?height:r.h}" fill="${r.reusable?'#d8edda':'#eeeeee'}" stroke="#b1bbc8" stroke-width=".5"/>`;
  for(const p of u.placements){const h=s.kind==='bar'?height:p.h;body+=`<g><title>${esc(p.name)} · ${p.length}×${p.width}×${p.thickness} mm</title><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${h}" fill="#a7c9ed" stroke="#183655" stroke-width="1"/><text x="${p.x+p.w/2}" y="${p.y+h/2}" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="${Math.min(font,h*.3,p.w/Math.max(2,(p.id+'.'+p.copy).length*.65))}" fill="#152236">${esc(p.id)}.${p.copy}</text></g>`;}
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.length} ${height}" width="100%" role="img">${body}</svg>`;
}
