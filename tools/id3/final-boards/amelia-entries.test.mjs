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
