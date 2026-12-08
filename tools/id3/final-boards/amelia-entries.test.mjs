// Exercise the authored site stairs and entry thresholds with the gallery controller.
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
const data=read('amelia-day.glb.gz');
const root=(await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene;
root.traverse(o=>{if(o.userData.initialHidden)o.visible=false});
root.add(createFloorFinishes(JSON.parse(read('floors/amelia-day.json.gz')),new MeshStandardMaterial()));
const doors=new WalkDoors(root);
const surface=new WalkSurfaces([root],{doors});
const entries=doors.entries.filter(d=>d.group.startsWith('amelia-gallery-'));
assert.equal(entries.length,4);
for(const door of entries)assert(door.open);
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

const low=.3048, high=2.9718;
both('North stair and entrance',low,high,[[-57.5,2.36],[-30.04,2.36],[-30.04,7.50]]);
both('South stair and entrance',low,high,[[-57.5,30.2],[-35.46,30.2],[-35.46,25]]);
both('North companion door',high,high,[[-28.83,2.35],[-28.83,7.55]]);
both('South companion door',high,high,[[-32.74,31.5],[-32.74,25.2]]);

// The same surface must support a visitor before and after the oak layer loads.
const finish=JSON.parse(read('floors/amelia-day.json.gz'));
assert.equal(finish.finish,undefined,'The gallery must use its textured oak finish');
assert.equal(finish.levels.length,5);
const bare=(await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene;
bare.traverse(o=>{if(o.userData.initialHidden)o.visible=false});
const support=new WalkSurfaces([bare],{doors:new WalkDoors(bare)});
const ft=.3048;
for(const [level,{elevation,positions}] of finish.levels.entries()){
 const y=elevation-finish.finishThickness;
 for(let j=0;j<positions.length;j+=3){
  const center=new Vector3();
  for(const point of positions.slice(j,j+3))center.add(new Vector3(...point).multiplyScalar(1/3));
  const contact=support.floorAt(center.x,center.z,y-.002,y+.002,true);
  assert(contact!==null && Math.abs(contact-y)<.002,'Missing slab under oak on level '+level);
  assert(Math.abs(surface.floorAt(center.x,center.z,y+.009,y+.015,true)-elevation)<.001);
 }
}
for(const scene of [surface,support]){
 const level=finish.levels[3].elevation;
 assert.equal(scene.floorAt(-206*ft,42*ft,level-.2,level+.1,true),null,'Atrium must stay open');
 assert.equal(scene.floorAt(-171*ft,25*ft,level-.1,level+.1,true),null,'Stairwell must stay open');
}
for(const d of doors.entries)if(!d.value)doors.toggle(d);
for(let i=0;i<9;i++)doors.update(.06);
function feetRoute(name,from,to,points){
 both(name,from*ft,to*ft,points.map(([x,z])=>[x*ft,z*ft]));
}
feetRoute('Lobby stair',1,9.833,[[-204,41],[-179,41]]);
feetRoute('Lower hall',1,1,[[-253,28],[-222,28]]);
feetRoute('Event hall',9.833,9.833,[[-155,42],[-90,42]]);
feetRoute('Second floor',21.5,21.5,[[-248,40],[-155,40]]);
feetRoute('West platform and atrium',33.083,33.083,[[-255,70],[-216,70],[-216,25],[-186,25],[-186,37],[-155,37]]);
feetRoute('Upper lobby',47.333,47.333,[[-173,37],[-163,37]]);
const ramp=[[-214.84,21.6]];
for(let i=0;i<9;i++){
 const x=-214.84+i*23/6,z=i%2?19.15:34.18;
 ramp.push([x,z]);
 if(i<8)ramp.push([x+23/6,z]);
}
feetRoute('Switchback ramp',1,9.833,[...ramp,[-184.18,41],[-178,41]]);
for(const [name,outside,inside] of [['North',19.35,29.1],['South',72.8,63.1]]){
 const path=[[-179.2,outside],[-162.85,outside]];
 for(let i=0;i<3;i++)path.push([-162.85,inside],[-178.13,inside],[-178.13,outside],[-162.85,outside]);
 feetRoute(name+' stair',1,47.5,path);
}

// The furniture layout and rails must leave usable paths in both directions.
for (const [i,z] of [35.58,42.21,50.33,56.96].entries()){
 feetRoute('Fourth Avenue entrance '+(i+1),1,1,[[-267,z],[-253,z]]);
}
feetRoute('Market ramp',1,9.75,[[-104.5,130.64],[-155.3,130.64],[-155.3,123.79],[-99.65,123.79]]);
feetRoute('Fourth floor meeting room',47.333,47.333,[[-84.72,34],[-84.72,25.2]]);
feetRoute('Fourth floor administration',47.333,47.333,[[-132,70],[-119,70]]);
feetRoute('Fourth floor seminar',47.333,47.333,[[-119.45,45.62],[-112.84,45.62]]);
feetRoute('Hall center aisle',9.833,9.833,[[-121.3,21],[-121.3,59]]);
