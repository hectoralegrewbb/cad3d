import {primitivesToSvg} from '../drawing/svgWriter.js';
const cell=v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
export function explodedCsv(source,plan) {
  const rows=[['DESPIECE DE PRESENTACIÓN',source.excluded?.length?'PARCIAL: hay piezas excluidas':'COMPONENTES EXTRAÍDOS'],['Alcance','No modifica fabricación ni representa secuencia de desmontaje'],['Número','Nombre','Material','Cantidad alcance','Visibles','Origen','Referencias']];
  for(const row of plan.bom)rows.push([row.number,row.name,row.material,row.quantity,row.shown,row.purchased?'COMPRADO':'PIEZA/CUERPO',row.ids.join(' ')]);
  rows.push([],['ADVERTENCIAS']);for(const note of plan.warnings)rows.push([note]);for(const e of source.excluded??[])rows.push([e.name,e.quantity,e.reason]);return '\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\r\n');
}
export const explodedSvgPages=drawing=>drawing.pages.map((p,i)=>({name:`despiece-${i+1}.svg`,text:primitivesToSvg(p.sheet,p.primitives)}));
export function explodedPrintHtml(drawing) {
  const pages=explodedSvgPages(drawing),s=drawing.sheet;
  return `<!doctype html><html lang="es"><meta charset="utf-8"><title>Despiece</title><style>@page{size:${s.width}mm ${s.height}mm;margin:0}html,body{margin:0}svg{display:block;break-after:page;width:${s.width}mm;height:${s.height}mm}svg:last-child{break-after:auto}</style>${pages.map(p=>p.text).join('')}</html>`;
}
