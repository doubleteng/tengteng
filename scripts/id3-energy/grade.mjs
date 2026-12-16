// Run with node scripts/id3-energy/grade.mjs or CASES=5,6,8,35 for a subset.
import assert from 'node:assert/strict';
import {Plane,Vector3,Raycaster,Box3} from '../../teaching/id3/lib/three.module.min.js';
import {construct} from '../../teaching/id3/morphology/energy/building.js';
import {cases} from '../../teaching/id3/morphology/energy/data.js';
import {groundPlane} from '../../teaching/id3/morphology/energy/ground.js';

const projects=cases.filter(p=>!process.env.CASES||process.env.CASES.split(',').map(Number).includes(p.modelId));
assert.ok(projects.length,'No matching projects');
const tolerance=.0001; // Float32 geometry in metres.
let count=0,loads=0;
for(const project of projects){
 const f=await construct(project),bounds=f.bounds.clone(),u=f.defaultUnit;
 const label=project.title;
 const planes=Array.from({length:6},(_,i)=>new Plane(new Vector3().setComponent(i>>1,i%2?1:-1),3000));
 const ground=groundPlane(f,project,planes);
 const {syncCut,update}=ground.userData;
 update(0,false,u);syncCut();
 assert.ok(bounds.equals(f.bounds),label+' ground changed framing');
 const base=ground.children.filter(m=>m.visible);
 assert.ok(base.length,label+' missing ground');
 const coverage=new Box3();
 for(const m of base){
  const {position,color}=m.geometry.attributes;
  assert.ok(position.count>0&&position.array.every(Number.isFinite),label+' invalid grade');
  assert.ok(color.count===position.count&&color.array.every(x=>x>0),label+' missing finish');
  assert.ok(m.receiveShadow&&m.material.depthWrite&&!m.material.transparent,label+' unlit or translucent site');
  assert.equal(m.material.clippingPlanes,planes,label+' detached cut controls');
  coverage.union(m.geometry.boundingBox);
 }
 for(const k of ['x','z']){
  assert.ok(coverage.min[k]<bounds.min[k]&&coverage.max[k]>bounds.max[k],label+' insufficient ground coverage');
 }
 const height=(x,z)=>new Raycaster(new Vector3(x,100,z),new Vector3(0,-1,0)).intersectObjects(base,false)[0]?.point.y;
 if(project.modelId===5)assert.ok(Math.abs(height(-4,0)+1.44)<tolerance,'BJK lowest landing');
 if(project.modelId===6){
  // Leave the basement extension under the yard clear and preserve the diagonal facade.
  assert.equal(height(-5,0),undefined,'RW forecourt basement');
  assert.equal(height(8,0),undefined,'RW main basement');
  assert.ok(Math.abs(height(19,15)+.024)<tolerance,'RW soil outside diagonal facade');
 }
 if(project.modelId===8){
  assert.equal(height(-2.72,33),undefined,'Kimbell pool covered');
  assert.ok(Math.abs(height(-8,0)+.024)<tolerance,'Kimbell raised approach');
  assert.ok(Math.abs(height(55,0)+6.096)<tolerance,'Kimbell service entrance');
 }
 update(1,false,u);
 for(const plane of planes){
  const mid=bounds.getCenter(new Vector3());
  if(plane.normal.y)mid.y=base[0].geometry.boundingBox.getCenter(new Vector3()).y;
  plane.constant=-plane.normal.dot(mid);
  syncCut();
  const caps=ground.children.filter(m=>m.visible&&!base.includes(m));
  assert.ok(caps.length,label+' missing site edge at '+plane.normal.toArray());
  for(const m of caps){
   const pos=m.geometry.attributes.position;
   assert.ok(pos.count>=3&&pos.count%3===0&&pos.array.every(Number.isFinite),label+' invalid cap triangles');
   assert.ok(!m.material.clippingPlanes.includes(plane),label+' self-clipping grade');
   const v=new Vector3();
   for(let i=0;i<pos.count;i++)assert.ok(Math.abs(plane.distanceToPoint(v.fromBufferAttribute(pos,i)))<tolerance,label+' detached cap');
  }
  plane.constant=3000;syncCut();
  assert.ok(caps.every(m=>!m.visible),label+' residual edge after reset');
  count++;
 }
 if(u.pv){
  update(3,true,u);syncCut();
  assert.ok(base.every(m=>m.material.transparent&&m.material.opacity>0&&m.material.opacity<1&&!m.material.depthWrite),label+' footing obscured');
  loads++;
 }
 update(3,false,u);syncCut();
 assert.ok(base.every(m=>m.material.depthWrite&&!m.material.transparent&&m.material.opacity===1),label+' grade not restored');
 ground.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
}
console.log(projects.length+' buildings, '+count+' ground cuts, '+loads+' PV load views');
