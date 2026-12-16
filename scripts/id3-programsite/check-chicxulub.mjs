// Geometric regression tests. These check the teaching model, not code clearance.
import assert from 'node:assert/strict';
import * as T from '../../teaching/id3/lib/three.module.min.js';
import {construct} from '../../teaching/id3/morphology/programsite/frames.js';
const plaza=new T.Group();
construct(plaza,29);
plaza.updateMatrixWorld(true);
function hits(x,z,h,dx,dy,dz,far,bay,l){
 const ray=new T.Raycaster(new T.Vector3(x,h,z),new T.Vector3(dx,dy,dz),0,far);
 return ray.intersectObjects(plaza.children.filter(m=>m.userData.bay===bay&&m.userData.layer===l),false);
}
for(let i=0;i<5;i++){
 const layers=plaza.children.filter(m=>m.userData.bay===i).map(m=>m.userData.layer);
 assert.equal(new Set(layers).size,5);
 const x=54.2+i*43.4;
 for(const z of [92,99,184,191]){
  assert(hits(x,z,10,0,-1,0,11,4,0).length);
  assert(hits(x,z,10,0,-1,0,11,4,1).length);
 }
 assert(hits(x,141,30,0,1,0,8,4,2).length);
 assert(!hits(x,141,1,0,1,0,34,4,1).length);
 if(i<4){
  assert(!hits(x+10,95,1,0,1,0,50,4,4).length);
  assert(hits(x+10,141,1,0,1,0,50,4,4).length);
 }
}
for(const z of [165,177,191])assert.equal(hits(425,z,7,1,0,0,45,3,1).length,0);
for(let i=0;i<3;i++){
 const x=272+i*58.3,z=243.5-i*14.58;
 assert(hits(x+29.15,z+5,0,0,1,0,40,i,4).length);
 for(const off of [-6,49])assert(hits(x+9,z+off,0,0,1,0,40,i,4).length);
 for(let j=0;j<=3;j++){
  const a=hits(x+9,z+j*14.58,30,0,-1,0,30,i,1)[0];
  const b=hits(x+9,z+j*14.58,0,0,1,0,30,i,2)[0];
  assert(Math.abs(a.point.y-b.point.y)<.001);
 }
}
console.log('Chicxulub OK');
