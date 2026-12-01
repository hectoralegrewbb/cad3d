import assert from 'node:assert/strict';
import {planManufacturing,validateManufacturing} from '../src/core/manufacturing.js';
import {manufacturingCsv,cuttingSvg} from '../src/io/manufacturingReport.js';
const stock=(kind,patch={})=>({id:'s',name:'Material',kind,length:1000,width:500,thickness:18,area:100,kerf:3,trim:0,density:null,unitPrice:null,...patch});
const item=(patch={})=>({id:'p',name:'Pieza',stockId:'s',quantity:1,length:400,width:300,thickness:18,netVolume:null,edgeLength:0,rotate:false,...patch});
const cfg=(s,items)=>({version:1,currency:'ARS',minRemnant:100,stocks:[s],items,extras:[]});
const close=(a,b)=>assert.ok(Math.abs(a-b)<Math.max(1,Math.abs(a))*1e-8,`${a} != ${b}`);
let input=cfg(stock('bar',{length:1000}),[item({length:400,quantity:2,width:0,thickness:0})]),r=planManufacturing(input),g=r.groups[0];assert.equal(g.purchasedUnits,1);close(g.cuttingLoss,600);close(g.reusableVolume,19400);close(g.blankVolume+g.cuttingLoss+g.reusableVolume+g.scrapVolume,g.purchasedVolume);assert.equal(r.totalCost,null);
r=planManufacturing(cfg(stock('bar'),[item({length:1000,width:0,thickness:0})]));close(r.groups[0].cuttingLoss,0);
assert.throws(()=>planManufacturing(cfg(stock('bar'),[item({length:1001,width:0,thickness:0})])),/no entra/);
r=planManufacturing(cfg(stock('sheet',{kerf:0}),[item({length:500,width:250,quantity:4})]));g=r.groups[0];assert.equal(g.purchasedUnits,1);close(g.utilization,1);close(g.cuttingLoss,0);
assert.throws(()=>planManufacturing(cfg(stock('sheet',{length:500,width:800}),[item({length:700,width:400})])),/orientación/);
r=planManufacturing(cfg(stock('sheet',{length:500,width:800}),[item({length:700,width:400,rotate:true})]));assert.equal(r.groups[0].units[0].placements[0].rotated,true);
// Material conservation, margin, kerf and non-overlapping guillotine pieces.
for(let seed=1;seed<=15;seed++){
 const items=Array.from({length:15},(_,i)=>item({id:'p'+i,length:60+(i*71+seed*13)%300,width:40+(i*37+seed*19)%180,quantity:1,rotate:i%2===0}));
 const report=planManufacturing(cfg(stock('sheet',{trim:7,kerf:4}),items)),gr=report.groups[0];
 close(gr.blankVolume+gr.cuttingLoss+gr.reusableVolume+gr.scrapVolume,gr.purchasedVolume);
 for(const u of gr.units)for(let i=0;i<u.placements.length;i++){const a=u.placements[i];assert.ok(a.x>=7&&a.y>=7&&a.x+a.w<=993+1e-7&&a.y+a.h<=493+1e-7);for(const b of u.placements.slice(i+1))assert.ok(a.x+a.w<=b.x+1e-7||b.x+b.w<=a.x+1e-7||a.y+a.h<=b.y+1e-7||b.y+b.h<=a.y+1e-7);}
}
r=planManufacturing(cfg(stock('block',{length:100,width:100,thickness:100,density:1,unitPrice:50}),[item({length:80,width:50,thickness:40,quantity:2,netVolume:100000})]));g=r.groups[0];assert.equal(g.purchasedUnits,2);close(g.netMassKg,.2);close(g.purchasedMassKg,2);assert.equal(r.totalCost,100);assert.equal(g.reusableVolume,0);close(g.blankVolume+g.unlocatedRemainder,g.purchasedVolume);close(g.machiningVolume,120000);
const withExtra=cfg(stock('bar',{unitPrice:10}),[item({length:100,width:0,thickness:0})]);withExtra.extras=[{name:'Tornillos',quantity:8,unit:'u',unitPrice:2}];assert.equal(planManufacturing(withExtra).totalCost,26);
assert.throws(()=>validateManufacturing({...input,items:[item({quantity:2001})]}),/Cantidad/);assert.throws(()=>planManufacturing(cfg(stock('sheet'),[item({minimum:{length:600,width:300,thickness:18}})])),/menor/);assert.throws(()=>validateManufacturing(cfg(stock('sheet'),[item({netVolume:1e10})])),/volumen/);
const before=JSON.stringify(input);planManufacturing(input);assert.equal(JSON.stringify(input),before,'no mutation');
const evil=planManufacturing(cfg(stock('sheet',{name:'=CMD<script>'}),[item({name:'<img src=x>',length:100,width:100})]));const svg=cuttingSvg(evil.groups[0],0);assert.ok(!svg.includes('<img'));assert.ok(svg.includes('&lt;img'));const csv=manufacturingCsv(evil);assert.ok(csv.includes("'=CMD"));
console.log('manufacturing: stock conservation, kerf/margins, grain, no overlap, unknown prices/density, block blanks and safe reports OK');
const trimmed=planManufacturing(cfg(stock('block',{length:100,width:100,thickness:100,trim:5}),[item({length:80,width:80,thickness:80})])).groups[0];close(trimmed.blankVolume+trimmed.cuttingLoss+trimmed.unlocatedRemainder,trimmed.purchasedVolume);assert.throws(()=>planManufacturing(cfg(stock('block',{length:100,width:100,thickness:100,trim:5}),[item({length:99,width:80,thickness:80})])),/no entra/);
