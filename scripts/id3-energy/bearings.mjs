// Regression test for the installed PV geometry. The separating-axis test
// also works for non-orthogonal roof patches. Units and tolerance in metres.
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
function part(p){
 if(p.g.type!=='BoxGeometry')return null;
 const center=v().setFromMatrixPosition(p.m),A=[0,1,2].map(i=>v().setFromMatrixColumn(p.m,i)),B=A.map((a,i)=>a.clone().cross(A[(i+1)%3]).normalize()),inv=p.m.clone().invert();
 const bb=v(.05,.05,.05);
 for(const a of A)bb.add(v(Math.abs(a.x),Math.abs(a.y),Math.abs(a.z)).multiplyScalar(.5));
 return {p,center,A,B,inv,lo:center.clone().sub(bb),hi:center.clone().add(bb)}
}
function dist(a,b){
 let gap=-Infinity;const dlt=a.center.clone().sub(b.center);
 for(const n of [...a.B,...b.B,...a.A.flatMap(q=>b.A.map(r=>q.clone().cross(r)))]){
  const size=n.length();if(size<1e-11)continue;
  let g=Math.abs(dlt.dot(n));
  for(let k=0;k<3;k++)g-=.5*(Math.abs(a.A[k].dot(n))+Math.abs(b.A[k].dot(n)));
  gap=Math.max(gap,g/size);
  if(gap>.12)return gap;
 }
 return gap;
}
function contains(b,p){const q=p.clone().applyMatrix4(b.inv);return Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))<.500001}
for(const i of ids){
 const f=fabric();(i===24?academy:i>=31?solar:i>=27?solarMid:solarWest)(f,i);
 const supports=new Map();
 const feet=new Set(f.units.flatMap(u=>u.parts.filter(p=>p.layer===1).slice(0,i===30?2:4)));

 for(const p of f.parts){
  if(p.glazed||feet.has(p)||(p.u&&p.layer>1))continue;
  const b=part(p);if(!b)continue;

  cells(b.lo,b.hi,key=>{if(!supports.has(key))supports.set(key,[]);supports.get(key).push(b)})
 }
 const nearby=a=>{
  const candidates=new Set();
  cells(a.lo,a.hi,k=>{for(const b of supports.get(k)||[])candidates.add(b)});
  return [...candidates];
 };
 if(i===34){
  // The wall uses direct fixings to rails, the roof fixes to 80 mm battens.
  for(const u of f.units)for(const [end] of u.guides){
   assert.ok(nearby({lo:end,hi:end}).some(b=>contains(b,end)), 'Fastener misses host at '+u.id);
  }
  console.log(i,f.units.length*4,'rail and batten screws');
  continue;
 }
 assert.equal(feet.size,f.units.length*(i===30?2:4));
 const obstacles=new Map();
 for(const foot of feet){
  const a=part(foot),msg='Case '+i+', module '+foot.u.id;
  const hosts=nearby(a).filter(b=>dist(a,b)<=.000001);
  assert.ok(hosts.every(b=>dist(a,b)>=-.000001),'Foot penetrates support. '+msg);
  for(const x of [-.5,0,.5])for(const z of [-.5,0,.5]){
   const q=v(x,-.5,z).applyMatrix4(foot.m);
   assert.ok(hosts.some(b=>contains(b,q)),'Unseated shoe. '+msg);
  }
  const seen=new Set();
  cells(a.lo,a.hi,k=>{
   if(!obstacles.has(k))obstacles.set(k,[]);
   const previous=obstacles.get(k);
   for(const other of previous)if(!seen.has(other)){
    seen.add(other);
    assert.ok(dist(a,other)>=-.000001,'Shoe overlap. '+msg+' with '+other.p.u.id);
   }
   previous.push(a);
  });
 }
 console.log(i,feet.size,'shoes');
 count+=feet.size;
}
console.log(count,'shoes tested at nine points each');
