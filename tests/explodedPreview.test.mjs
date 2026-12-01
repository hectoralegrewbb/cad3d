import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
if(!process.env.ELCAD_EXPLODED_PREVIEW_TEST){const result=spawnSync(process.execPath,['--experimental-loader','./scripts/three-loader.mjs','tests/explodedPreview.test.mjs'],{encoding:'utf8',env:{...process.env,ELCAD_EXPLODED_PREVIEW_TEST:'1'}});assert.equal(result.status,0,result.stdout+result.stderr);console.log('explodedPreview OK');}
else{
 const {buildPresentationObjects,disposePresentationObjects}=await import('../src/viewer/explodedPreview.js');
 const data={vertices:Float32Array.from([0,0,0,10,0,0,0,10,0]),normals:Float32Array.from([0,0,1,0,0,1,0,0,1]),triangles:Uint32Array.from([0,1,2]),edges:[{points:Float32Array.from([0,0,0,10,0,0])}]};
 const source={geometries:{p:data}},plan={settings:{guides:true},items:[0,1].map(n=>({id:`i${n}`,key:'p',number:1,pos:[10*n,20,30],rot:[0,0,90],offset:[50,0,0],bounds:[[50+10*n,20,30],[60+10*n,30,30]]}))},before=structuredClone(source);
 const root=buildPresentationObjects(source,plan),meshes=root.children.filter(n=>n.isMesh);assert.equal(meshes.length,2);assert.equal(meshes[0].geometry,meshes[1].geometry);assert.equal(meshes[1].position.x,60);assert.equal(meshes[0].rotation.order,'ZYX');assert.deepEqual(source,before);
 const resources=[...root.userData.resources];let count=0;resources.forEach(r=>r.addEventListener('dispose',()=>count++));disposePresentationObjects(root);assert.equal(count,resources.length);assert.equal(root.children.length,0);
}
