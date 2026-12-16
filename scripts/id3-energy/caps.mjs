import assert from 'node:assert/strict';
import * as T from '../../teaching/id3/lib/three.module.min.js';
import {capGeometry} from '../../teaching/id3/morphology/energy/caps.js';

const v=(...a)=>new T.Vector3(...a);
const plane=(x,y,z,d=0)=>new T.Plane(v(x,y,z),d).normalize();
const cube=()=>new T.BoxGeometry(2,2,2);
const sheet=(...geometries)=>{
 const buf=new T.BufferGeometry();
 const coords=geometries.flatMap(g=>Array.from((g.index?g.toNonIndexed():g).attributes.position.array));
 buf.setAttribute('position',new T.Float32BufferAttribute(coords,3));return buf;
};
let checks=0;
function test(tag,g,p,expected){
 const flat=capGeometry(g,p);
 assert.equal(flat.length%9,0,tag);
 if(expected===0)assert.equal(flat.length,0,tag);
 const faces=[];let area=0;
 for(let i=0;i<flat.length;i+=9){
  const [a,b,c]=[0,3,6].map(k=>v().fromArray(flat,i+k));
  const tri=new T.Triangle(a,b,c);
  assert.ok(tri.getNormal(v()).dot(p.normal)<-.99999,tag+' cap winding');
  for(const t of [a,b,c])assert.ok(Math.abs(p.distanceToPoint(t))<1e-7,tag+' plane');
  faces.push(tri);area+=tri.getArea();
 }
 assert.ok(Math.abs(area-expected)<1e-6*Math.max(1,expected),tag+' area '+area+' vs '+expected);
 checks++;
 return pt=>faces.some(tri=>tri.containsPoint(v(...pt)));
}

for(const g of [cube(),sheet(cube()),new T.BoxGeometry(2,2,2,2,2,2)]){
 test('axis',g,plane(1,0,0,-.21),4);
 test('opposite',g,plane(-1,0,0,.21),4);
 test('two edges',g,plane(1,1,0),4*Math.SQRT2);
 test('oblique hexagon',g,plane(1,1,1),3*Math.sqrt(3));
 test('three vertices',g,plane(1,1,1,-1),2*Math.sqrt(3));
 test('outside',g,plane(1,0,0,2),0);
 test('face',g,plane(0,1,0,-1),0);
 test('edge',g,plane(1,1,0,2),0);
 test('corner',g,plane(1,1,1,3),0);
 test('almost tangent',g,plane(1,0,0,1-1e-9),0);
}
const transformed=cube().rotateX(.485).rotateY(.756).translate(1,2,3);
const n=v(0,1,0).applyAxisAngle(v(1,0,0),.485).applyAxisAngle(v(0,1,0),.756);
test('rotated local shape',transformed,new T.Plane().setFromNormalAndCoplanarPoint(n,v(1,2,3)),4);
const pin=new T.CylinderGeometry(1,1,2,32,2);
test('cylinder across seam',pin,plane(1,0,0),4);
test('cylinder through vertex ring',pin,plane(0,1,0),16*Math.sin(Math.PI/16));
test('cylinder between rings',pin,plane(0,-1,0,.314),16*Math.sin(Math.PI/16));
test('cylinder tangent',pin,plane(1,0,0,-1),0);
const shifted=(x,y,z=0)=>cube().translate(x,y,z);
test('two disconnected solids',sheet(shifted(0,-3),shifted(0,3)),plane(0,0,1),8);
test('tangent component',sheet(shifted(-3,0),shifted(3,0,1)),plane(0,0,1),4);
test('touching at one vertex',sheet(shifted(-1,-1),shifted(1,1)),plane(0,0,1),8);
test('open sheet',new T.PlaneGeometry(),plane(1,0,0),0);
test('coincident sheet',new T.PlaneGeometry(),plane(0,0,-1),0);

function path(points){
 const result=new T.Shape(points.map(pt=>new T.Vector2(...pt)));
 result.closePath();return result;
}
const rect=(w,h)=>path([[-w,-h],[w,-h],[w,h],[-w,h]]);
const extrusion=s=>new T.ExtrudeGeometry(s,{depth:2,bevelEnabled:false}).translate(0,0,-1);
const hollow=rect(2,1);hollow.holes.push(rect(1,.5));
const tube=extrusion(hollow);
const cover=test('tube end',tube,plane(0,0,1),6);
assert.ok(cover([1.5,0,0])&&!cover([0,0,0]));
const split=test('tube longitudinal',tube,plane(0,1,0),4);
assert.ok(split([1.5,0,0])&&!split([0,0,0]));
for(const sign of [-1,1]){
 test('along inner flange',tube,plane(0,1,0,sign*.5),4);
 test('along inner web',tube,plane(1,0,0,sign),2);
}
const nested=test('island in tube',sheet(tube,new T.BoxGeometry(1,.5,2)),plane(0,0,-1),6.5);
assert.ok(nested([0,0,0])&&!nested([.75,0,0]));
const profile=extrusion(path([[0,0],[4,0],[4,1],[1,1],[1,3],[0,3]]));
const concave=test('angle profile',profile,plane(0,0,1),6);
assert.ok(concave([.5,2,0])&&!concave([2,2,0]));
test('coplanar shoulder',profile,plane(0,1,0,-1),2);
test('other shoulder',profile,plane(-1,0,0,1),2);
console.log(checks+' local section tests passed');
