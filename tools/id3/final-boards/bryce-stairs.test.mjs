// Exercise the actual landing and threshold geometry with the gallery controller.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Vector3,MeshStandardMaterial} from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
import {Walker} from '../../../teaching/id3/walk-mode.js';
import {createFloorFinishes} from '../../../teaching/id3/floor-finishes.js';

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const base=new URL('../../../teaching/id3/models/',import.meta.url);
const read=name=>gunzipSync(readFileSync(new URL(name,base)));
const data=read('bryce-butler.glb.gz');
const root=(await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene;
root.traverse(o=>{if(o.userData.initialHidden)o.visible=false});
root.add(createFloorFinishes(JSON.parse(read('floors/bryce-butler.json.gz')),new MeshStandardMaterial()));
const doors=new WalkDoors(root);
const surface=new WalkSurfaces([root],{doors});
const stairs=doors.entries.filter(d=>d.group.startsWith('bryce-stair-'));
assert.equal(stairs.length,8);
for(const door of stairs)assert(doors.toggle(door));
for(let i=0;i<9;i++)doors.update(.06);
for(const door of stairs)assert.equal(door.value,1);

function walk(label,from,to,path){
 const [x,z]=path[0],y=surface.floorAt(x,z,from-.05,from+.05,true);
 assert.notEqual(y,null,label+' has no start landing');
 const visitor=new Walker(surface,new Vector3(x,y,z),new Vector3(0,0,-1));
 assert(surface.canStand(visitor.feet),label+' has a blocked start');
 for(const [tx,tz] of path.slice(1)){
  const dx=tx-visitor.feet.x,dz=tz-visitor.feet.z;
  const steps=Math.ceil(Math.hypot(dx,dz)/.04);
  for(let i=0;i<steps;i++){
   assert(visitor.stepAcross(dx/steps,dz/steps)&&visitor.grounded,label+' blocked at '+visitor.feet.toArray());
  }
 }
 assert(Math.abs(visitor.feet.y-to)<.05,label+' ended on the wrong floor');
}
function both(label,from,to,points){
 walk(label,from,to,points);
 walk(label+' reverse',to,from,[...points].reverse());
}
const west=[[-72.57,18.84],[-72.57,14.43],[-70.945,14.43],[-70.945,18.84]];
const east=[[-42.32,28.245],[-46.80,28.245],[-46.80,29.83],[-42.32,29.83]];
const basement=-1.7521,lounge=2.2103,classrooms=8.4976,terrace=14.2855;
const lobby=2.444,hall=6.6455,roof=14.2835;
both('West staircase',basement,terrace,[...west,...west,...west,...west,...west]);
for(const level of [basement,lounge,classrooms,terrace]){
 both('West doorway at '+level,level,level,[[-72.395,21.48],[-72.395,18.84],[-70.945,18.84]]);
}
both('East staircase',lobby,roof,[
 [-48.48,30.83],[-46.98,30.83],[-46.98,31.13],[-42.32,31.13],...east,
 [-42.24,28.77],[-43.18,28.77],[-43.445,28.245],...east.slice(1),...east,
 [-42.32,30.1],[-40.45,30.1]
]);
both('Large event hall',hall,hall,[[-42.24,28.77],[-43.18,28.77],[-43.20,28.32],[-43.20,27.20],[-43.26,26.82],[-43.40,26.48],[-43.4,25.58]]);
both('Small event hall',hall,hall,[[-42.32,29.83],[-42.32,29.13],[-40.66,29.13]]);
for(const z of [32.64,36.6])both('Auditorium aisle '+z,lobby,hall,[[-56.10,z],[-41.68,z]]);
