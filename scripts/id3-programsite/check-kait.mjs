// Run with Node from the repository. No browser or WebGL context is needed.
import assert from 'node:assert/strict';
import * as T from '../../teaching/id3/lib/three.module.min.js';
import {construct} from '../../teaching/id3/morphology/programsite/frames.js';
import {openings} from '../../teaching/id3/morphology/programsite/openings.js';
import {world,doorstep,height} from '../../teaching/id3/morphology/programsite/kait.js';

const g=new T.Group();
construct(g,27);
g.updateMatrixWorld(true);
assert.equal(openings.length,59);
for(const [x,y,w,h] of openings){
 const [a,b]=world((x+w/2-49.8)*.837,(y+h/2-10.6)*.837,0);
 const ray=new T.Raycaster(new T.Vector3(a,20,b),new T.Vector3(0,-1,0));
 const hits=ray.intersectObjects(g.children,false);
 assert.deepEqual(hits.map(m=>m.object.userData.layer),[7],'Only the floor should be hit at '+[x,y]);
}
assert.equal(doorstep.filter(Boolean).length,3);
for(const [i,p] of doorstep.entries())if(p){
 const [x,z,y]=world(...p,height(...p)+1);
 const v=new T.Vector3(...([[1,0,0],[],[-1,0,0],[0,0,-1]][i]));
 const ray=new T.Raycaster(new T.Vector3(x,y,z).addScaledVector(v,-1),v,0,2);
 assert.equal(ray.intersectObjects(g.children,false).length,0,'Obstructed entry '+i);
}
// Weld by actual Float32 coordinates, including separate reveal normals.
for(const layer of [4,5]){
 const mesh=g.children.find(m=>m.userData.layer===layer);
 const pos=mesh.geometry.attributes.position,ids=[],f=mesh.geometry.index.array;
 const edges=new Map(),v=new Map();
 for(let i=0;i<pos.count;i++){
  const k=[pos.getX(i),pos.getY(i),pos.getZ(i)].join(',');
  if(!v.has(k))v.set(k,v.size);
  ids.push(v.get(k));
 }
 for(let k=0;k<f.length;k+=3)for(let i=0;i<3;i++){
  const a=ids[f[k+i]],b=ids[f[k+(i+1)%3]],key=Math.min(a,b)*v.size+Math.max(a,b);
  assert.notEqual(a,b,'Collapsed edge');
  edges.set(key,(edges.get(key)||0)+1);
 }
 assert.ok([...edges.values()].every(n=>n===2),'Unpaired or non-manifold edge');
 assert.equal(v.size-edges.size+f.length/3,2-2*59,'Expected 59 through holes');
}
console.log('KAIT Plaza · 59 openings, three entrances, two closed roof solids');
