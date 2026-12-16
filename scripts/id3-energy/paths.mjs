import assert from 'node:assert/strict';
import {solar} from '../../teaching/id3/morphology/energy/solar.js';
import {fabric,v} from '../../teaching/id3/morphology/energy/fabric.js';
import {solarWest as solarMid} from '../../teaching/id3/morphology/energy/solarMid.js';
import {solarWest} from '../../teaching/id3/morphology/energy/solarWest.js';
import {academy} from '../../teaching/id3/morphology/energy/groningen.js';
const ids=Array.from({length:17},(_,i)=>i+22);
let count=0;
const bucket=p=>[p.x,p.y,p.z].map(Math.floor),hash=(x,y,z)=>x*1e6+y*1e3+z;
function cells(lo,hi,cb){
 const [x,y,z]=bucket(lo),[a,b,c]=bucket(hi);
 for(let i=x;i<=a;i++)for(let j=y;j<=b;j++)for(let k=z;k<=c;k++)cb(hash(i,j,k))
}
import {Ray,Box3} from '../../teaching/id3/lib/three.module.min.js';
// Sample a single representative gravity route per PV unit. This checks
// modeled material along the route, not strength or structural design.
const tol=.004,pt=v(),q=v(),a=v(),b=v(),c=v(),hit=v();
const ray=new Ray(v(),v(.43,.58,.72).normalize());
function inside({inv,box,g},p){
 q.copy(p).applyMatrix4(inv);
 if(!box.containsPoint(q))return false;
 if(g.type==='BoxGeometry')return true;
 if(g.type==='CylinderGeometry'){
  const {height,radiusBottom,radiusTop}=g.parameters;
  return Math.hypot(q.x,q.z)<=radiusBottom+(radiusTop-radiusBottom)*(q.y/height+.5)+box.max.x-Math.max(radiusBottom,radiusTop);
 }
 // Odd/even parity with the actual triangles of a solid.
 const pos=g.attributes.position,ix=g.index;
 ray.origin.copy(q);let n=0;
 const vertex=(p,i)=>p.fromBufferAttribute(pos,ix?ix.getX(i):i);
 for(let j=0;j<(ix?.count||pos.count);j+=3){
  if(ray.intersectTriangle(vertex(a,j),vertex(b,j+1),vertex(c,j+2),false,hit))n++;
 }
 return !!(n%2);
}
for(const id of ids){
 const f=fabric();(id===24?academy:id>=31?solar:id>=27?solarMid:solarWest)(f,id);
 const world=new Box3(),index=new Map(),segments=new Set();
 for(const p of f.parts){
  if(p.glazed)continue;
  const g=p.g;
  if(!g.boundingBox)g.computeBoundingBox();
  const inv=p.m.clone().invert();
  const expand=v(...[0,1,2].map(i=>tol/v().setFromMatrixColumn(p.m,i).length()));
  const item={inv,box:g.boundingBox.clone().expandByVector(expand),g};
  world.copy(item.box).applyMatrix4(p.m);
  cells(world.min,world.max,k=>{
   if(!index.has(k))index.set(k,[]);
   index.get(k).push(item);
  });
 }
 const errors={};let unique=0;
 for(const u of f.units){
  assert.ok(u.load?.length&&u.load.at(-1).y<=0);
  for(let j=1;j<u.load.length;j++){
   const A=u.load[j-1],B=u.load[j],label=u.loadLabels.slice(j-1,j+1).join(' to ');
   const key=[...A,...B].join(',');
   if(segments.has(key))continue;
   segments.add(key);
   const n=Math.max(2,Math.ceil(A.distanceTo(B)/.05));
   for(let k=0;k<=n;k++){
    pt.lerpVectors(A,B,k/n);
    const bin=index.get(hash(...bucket(pt)));
    if(!bin?.some(part=>inside(part,pt))){
     const row=errors[label]??={unit:u.id,at:pt.toArray().map(x=>x.toFixed(3)),miss:0};
     row.miss++;
    }
    unique++;
   }
  }
 }
 console.log(id,f.units.length,unique,JSON.stringify(errors));
 if(Object.keys(errors).length)process.exitCode=1;
 count+=unique;
}
console.log(count,'sample positions');
