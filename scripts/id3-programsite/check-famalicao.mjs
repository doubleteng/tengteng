// Geometric regression tests. These check the teaching model, not code clearance.
import assert from 'node:assert/strict';
import * as T from '../../teaching/id3/lib/three.module.min.js';
import {construct} from '../../teaching/id3/morphology/programsite/frames.js';
import {approaches,P} from '../../teaching/id3/morphology/programsite/famalicao.js';
const hall=new T.Group();
construct(hall,28);
hall.updateMatrixWorld(true);
const point=([x,z,h])=>new T.Vector3(x,h,z);
const matrix=new T.Matrix4();
for(let bay=0;bay<5;bay++){
 const parts=hall.children.filter(m=>m.userData.bay===bay);
 assert.equal(new Set(parts.map(m=>m.userData.layer)).size,5);
 const panels=parts.filter(m=>m.userData.layer===3);
 assert.equal(panels.filter(m=>m.userData.normal[2]===1).length,4);
 assert.equal(panels.length,bay===0||bay===4?7:6);
 const legs=parts.filter(m=>m.userData.layer===1&&m.geometry.type==='CylinderGeometry');
 const feet=[0,0];
 for(const leg of legs)for(let n=0;n<leg.count;n++){
  leg.getMatrixAt(n,matrix);
  const base=new T.Vector3(0,-.5,0).applyMatrix4(matrix);
  for(const [i,z] of [.49,31.21].entries()){
   if(base.distanceTo(point(P((bay+.5)*10.1,z,.055)))<.36)feet[i]++;
  }
 }
 assert.deepEqual(feet,[2,2]);
}
const obstacles=hall.children.filter(m=>m.userData.layer<2||m.userData.layer===6);
for(const path of approaches)for(let i=1;i<path.length;i++){
 const a=point(path[i-1]),d=point(path[i]).sub(a);
 for(const h of [1.1,4,6.35]){
  const ray=new T.Raycaster(a.clone().add(new T.Vector3(0,h,0)),d.clone().normalize(),0,d.length());
  assert.equal(ray.intersectObjects(obstacles).length,0,'Route obstruction at segment '+i);
 }
}
console.log('Famalicão · 5 bays, 10 V feet, 20 roof screens, 2 clear circulation centerlines');
