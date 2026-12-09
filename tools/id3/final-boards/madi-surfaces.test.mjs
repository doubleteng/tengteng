// The auditorium and lower floor used to share their visible surfaces with the terrain.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Raycaster,Triangle,Vector3} from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';

globalThis.self=globalThis;
globalThis.createImageBitmap??=async()=>({width:1,height:1,close(){}});
const source=new URL('../../../teaching/id3/models/madi-vue.glb.gz',import.meta.url);
const bytes=gunzipSync(readFileSync(source));
const metadata=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12))).extras;
assert.equal(metadata.sourceSHA256,'97413023b019596cd6e32bf71654190757c9dea68de5966b29d8e6e7d1f20b8e');
assert.equal(metadata.coplanarRepair.originalDisplaySHA256,'eb0dca5689395fe1591662793ad651b16768c13b95ebf11cfa63b83717861aba');
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
scene.updateMatrixWorld(true);
const floors=[],routes=[],down=new Vector3(0,-1,0);
scene.traverse(mesh=>{
 if(!mesh.isMesh)return;
 const path=mesh.userData.layer;
 if(['Site / Terrain','Structure / Basement floor slab','Structure / Ground slab and substructure'].includes(path))floors.push(mesh);
 if(path==='Market routes / Vendor service · 3 ft clear')routes.push(mesh);
});
for(const [x,y,z,layer] of [
 [-78,1.305,17,'Structure / Ground slab and substructure'],
 [-73,-2.15,16,'Structure / Basement floor slab'],
 [-69,-2.15,30,'Structure / Basement floor slab'],
 [-64,-2.15,20,'Structure / Basement floor slab']
]){
 const ray=new Raycaster(new Vector3(x,y+.05,z),down,0,.1);
 assert.deepEqual(ray.intersectObjects(floors,false).map(hit=>hit.object.userData.layer),[layer],x+', '+z);
}
assert.equal(routes.length,1);
const {geometry,matrixWorld}=routes[0],vertices=geometry.getAttribute('position'),index=geometry.index;
const triangle=new Triangle();let area=0;
for(let k=0;k<index.count;k+=3){
 for(const [j,p] of [triangle.a,triangle.b,triangle.c].entries()){
  p.fromBufferAttribute(vertices,index.getX(k+j)).applyMatrix4(matrixWorld);
 }
 area+=triangle.getArea();
}
// The surveyed route outline encloses 23.3368 m². Stacking duplicate copies
// previously made the summed triangle area exceed 218 m².
assert(Math.abs(area-23.3368)<.003,'Vendor service route area '+area);

// The hall lining meets the upper timber beam within two millimetres. The
// concealed strip belongs to the structural layer when the lining is hidden.
const beams=[];
scene.traverse(mesh=>{
 if(mesh.isMesh&&mesh.userData.layer==='Structure / Timber beams')beams.push(mesh);
});
const exposed=beams.filter(mesh=>!mesh.userData.coveredByLayer);
const embedded=beams.filter(mesh=>mesh.userData.coveredByLayer==='Interior / Partitions');
assert.equal(embedded.length,1);
for(const [x,y] of [[-70,9.56],[-68,9.55],[-74,9.54]]){
 const ray=new Raycaster(new Vector3(x,y,23.9),new Vector3(0,0,1),0,.17);
 assert.equal(ray.intersectObjects(exposed,false).length,0,'Uncovered render includes concealed timber');
 assert(ray.intersectObjects(embedded,false).length>0,'Missing timber when its lining is hidden');
}
