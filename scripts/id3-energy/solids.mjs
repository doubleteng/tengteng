// Run with node scripts/id3-energy/solids.mjs (or CASES=5,38 for a subset).
import assert from 'node:assert/strict';
import {Plane} from '../../teaching/id3/lib/three.module.min.js';
import {cases} from '../../teaching/id3/morphology/energy/data.js';
import {construct} from '../../teaching/id3/morphology/energy/building.js';
import {fabric,steel,v} from '../../teaching/id3/morphology/energy/fabric.js';
import {assemblySection,cutSolids} from '../../teaching/id3/morphology/energy/solids.js';

const tolerance=.0001; // World-space float32 positions, in metres.
const gap=u=>Math.min(.48,Math.max(.22,Math.max(u.W,u.L)*.115));
function measure(group,planes,label){
 const faces=planes.map(()=>({area:0,moment:v()}));
 const a=v(),b=v(),c=v(),ab=v(),ac=v();
 group.updateMatrixWorld(true);
 group.traverseVisible(mesh=>{
  if(!mesh.isMesh)return;
  assert.ok(!mesh.material.transparent&&mesh.material.opacity===1&&mesh.material.depthWrite,label+' translucent cut');
  const {index,attributes:{position,color},drawRange}=mesh.geometry;
  assert.ok(color.count===position.count&&color.array.every(Number.isFinite),label+' invalid face colors');
  const start=drawRange.start,end=Math.min(index?.count??position.count,start+drawRange.count);
  assert.equal((end-start)%3,0,label);
  const point=(p,k)=>p.fromBufferAttribute(position,index?index.getX(k):k).applyMatrix4(mesh.matrixWorld);
  for(let k=start;k<end;k+=3){
   point(a,k);point(b,k+1);point(c,k+2);
   let face=-1;
   for(const [j,plane] of planes.entries()){
    const x=plane.distanceToPoint(a),y=plane.distanceToPoint(b),z=plane.distanceToPoint(c);
    assert.ok(Math.min(x,y,z)>=-tolerance,`${label} outside plane ${j}`);
    if(Math.max(x,y,z)<tolerance)face=j;
   }
   assert.ok(face>=0,label+' triangle detached from cut');
   const area=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length()/2;
   faces[face].area+=area;
   for(const p of [a,b,c])faces[face].moment.addScaledVector(p,area/3);
  }
 });
 return faces;
}

// A sloped frame cuts two opposite faces. A fixed sill cuts the other pair.
// The sill must stay fixed while the selected second layer travels twice d.
{
 const f=fabric(),u=f.aperture('Test',11,4,-12,1.4,.93,.38);
 u.B(0,0,0,4,.16,.26,steel,2);
 f.box(...u.at(0,-.4),.11,.17,5,steel,u.a);
 f.bake();
 const planes=assemblySection({},u,gap(u)),group=cutSolids(f,u,planes);
 for(const d of [0,.11,.22,0]){
  f.shift(u,d);group.userData.spread(d);
  const faces=measure(group,planes,'rotated frame');
  for(const j of [0,1,4,5]){
   const {area,moment}=faces[j],offset=moment.multiplyScalar(1/area).sub(u.origin).dot(u.normal);
   assert.ok(Math.abs(area-(j<2 ? .16*.26 : .11*.17))<1e-5,'incorrect cut area');
   assert.ok(Math.abs(offset-(j<2?2*d:-.4))<tolerance,'cap detached from member');
  }
  assert.equal(faces[2].area+faces[3].area,0,'enclosed space filled');
 }
 group.userData.dispose();
}

// For a large solid containing the crop volume every face must end exactly
// at the neighbouring cuts, including the inclined front and back.
{
 const f=fabric(),u=f.aperture('Test',-7,5,8,1.9,1.15,.63,{pv:true});
 f.box(...u.origin,12,12,12,steel);
 f.bake();
 const planes=assemblySection({},u,gap(u)),group=cutSolids(f,u,planes);
 const faces=measure(group,planes,'enclosing solid');
 const lengths=[0,2,4].map(i=>planes[i].constant+planes[i+1].constant);
 for(const [i,{area}] of faces.entries()){
  const dim=Math.floor(i/2);
  const expected=lengths[(dim+1)%3]*lengths[(dim+2)%3];
  assert.ok(Math.abs(area-expected)<tolerance,'incomplete solid face '+i);
 }
 group.userData.dispose();
}

// The active plane passes through the default opening's surround. Reversing
// it changes the retained side but must give the same section area.
function daylightCut(f,p){
 const box=q=>q.g.type==='BoxGeometry';
 const part=f.defaultUnit.parts.find(box)||f.parts.find(box);
 const anchor=v(.017,-.061,.039).applyMatrix4(part.m);
 for(const axis of ['x','y','z']){
  const label=p.slug+' '+axis;
  let before;
  for(const sign of [-1,1]){
   const n=v();n[axis]=sign;
   const planes=[new Plane(n,-n.dot(anchor))],group=cutSolids(f,null,planes);
   const [face]=measure(group,planes,label);
   assert.ok(face.area>0,label+' missing section');
   if(before)assert.ok(Math.abs(face.area-before)<=tolerance*Math.max(1,before),label+' area changed on flip');
   before=face.area;
   group.userData.dispose();
  }
 }
}

let views=0,models=0,dayCuts=0;
for(const p of cases){
 if(process.env.CASES&&!process.env.CASES.split(',').map(Number).includes(p.modelId))continue;
 const f=await construct(p);
 if(!f.defaultUnit.pv){daylightCut(f,p);dayCuts+=6}
 const types=new Map();
 for(const u of f.units){
  const key=u.title.replace(/\d+/g,'');
  if(!types.has(key))types.set(key,u);
 }
 const units=new Set([f.defaultUnit,...types.values(),f.units.at(-1)]);
 for(const u of units){
  const planes=assemblySection(p,u,gap(u)),group=cutSolids(f,u,planes);
  const label=p.slug+' #'+(u.id+1);
  assert.equal(planes.length,6,label);
  assert.ok(planes.every(q=>q.distanceToPoint(u.origin)>0),label);
  let home;
  for(const ratio of [0,.42,1,0]){
   const d=gap(u)*ratio;
   f.shift(u,d);group.userData.spread(d);
   const faces=measure(group,planes,label+' at '+ratio);
   assert.ok(faces.some(face=>face.area>0),label+' missing section caps');
   if(ratio===0){
    if(home)assert.deepEqual(faces,home,label+' changed after return');
    home=faces;
   }
  }
  group.userData.dispose();
  views++;
 }
 models++;
 console.log(p.slug,units.size);
}
assert.ok(models);
console.log(models,'buildings,',dayCuts,'daylighting sections,',views,'assembly selections checked at 0%, 42%, 100% and back at 0%');
