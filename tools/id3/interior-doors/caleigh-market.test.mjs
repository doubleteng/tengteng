// Exercise targeting, both pivots, and collision against the actual market glazing.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
import {WalkMode} from '../../../teaching/id3/walk-mode.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const bytes=gunzipSync(readFileSync(process.argv[2]||new URL('../../../teaching/id3/models/caleigh-bovensiep.glb.gz',import.meta.url)));
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
scene.traverse(m=>{if(m.userData.initialHidden)m.visible=false;});
const doors=new WalkDoors(scene),surfaces=new WalkSurfaces([scene],{doors});
const gate=doors.entries.find(d=>d.group==='caleigh-market-overhead');
const wicket=doors.entries.find(d=>d.group==='caleigh-market-wicket');
assert(gate&&wicket);
assert.equal(wicket.carrier,gate);
const angle=35*Math.PI/180;
const into=new T.Vector3(Math.cos(angle),0,Math.sin(angle));
const across=new T.Vector3(-into.z,0,into.x);
const site=(x,y,z)=>into.clone().multiplyScalar(x).addScaledVector(across,z).add(new T.Vector3(0,y,0));
const context={doors,surfaces,ray:new T.Raycaster()};
const target=z=>WalkMode.prototype.targetDoor.call(context,site(-36.75,-1.42,z),into);
const passage=z=>surfaces.canMove(site(-35.50,-2.988,z),site(-34.28,-2.988,z));
const finish=()=>{for(let n=0;n<24;n++)doors.update(1/60);};
assert.equal(target(49.84),wicket,'Aim at the green inset');
assert.equal(target(56.50),gate,'Aim at the surrounding blue leaf');
assert.equal(passage(49.84),false);
assert.equal(passage(56.50),false);
assert(doors.toggle(target(49.84)));finish();
assert.equal(passage(49.84),true,'Open wicket clears a person');
assert.equal(passage(56.50),false,'Rest of the glazed assembly stays closed');
assert.equal(gate.value,0);
assert(doors.toggle(target(56.50)));finish();
assert.equal(gate.value,1);
assert.equal(wicket.value,0,'The lifted panel carries its latched wicket');
assert(gate.bounds.min.y>0.32,'Lifted leaf clears the whole lowered market opening');
assert.equal(passage(49.84),true);assert.equal(passage(56.50),true);
assert.equal(target(49.84),gate,'Looking through raised wicket bay selects the whole carrier');
assert(doors.toggle(target(56.50)));finish();
assert.equal(target(49.84),wicket);assert.equal(passage(56.50),false);
for(const u of [-36.5,-35.75,-34.5,-33.5]){
 const p=site(u,-2.99,57),floor=surfaces.floorAt(p.x,p.z,-3.14,-2.75,true);
 assert(floor!=null,'Court threshold supports the camera at '+u);
}

// These two switchbacks reverse direction at a midlanding inside each shaft.
// Test clearing the head of each flight as well as walking across the landing.
const {Walker}=await import('../../../teaching/id3/walk-mode.js');
const {StreetTraversal}=await import('../../../teaching/id3/street-traversal.js');
const {openStairwells}=await import('../../../teaching/id3/stair-openings.js');
const {createFloorFinishes}=await import('../../../teaching/id3/floor-finishes.js');
const floorFile=new URL('../../../teaching/id3/models/floors/caleigh-bovensiep.json.gz',import.meta.url);
scene.add(createFloorFinishes(JSON.parse(gunzipSync(readFileSync(floorFile))),new T.MeshStandardMaterial()));
openStairwells(scene,'caleigh-bovensiep');
const contact=new WalkSurfaces([scene],{doors}), keys=new Set(['KeyW']);
for(const door of doors.entries)if(!door.open)doors.toggle(door);
finish();
const shafts=[
 {sides:[-6.19,-4.69],v:[35.9,32.0],levels:[[-2.99,-.88,1.08],[1.08,3.03,4.99]]},
 {sides:[-4.70,-6.21],v:[59.68,63.24],levels:[[-2.99,-.86,1.10],[1.10,3.05,5.01]]}
];
for(const core of shafts)for(const [bottom,half,upper] of core.levels){
 const [a,b]=core.sides,[entry,turn]=core.v;
 const levels=[site(a,bottom,entry),site(a,half,turn),site(b,half,turn),site(b,upper,entry)];
 for(const path of [levels,levels.slice().reverse()])for(const gta of [false,true]){
  const first=path[0].clone();const floor=contact.floorAt(first.x,first.z,first.y-.11,first.y+.11,true);
  assert(floor!==null);first.y=floor;
  const walker=new Walker(contact,first,into),street=gta?new StreetTraversal(contact):null;
  assert(contact.canStand(first));
  for(const destination of path.slice(1)){
   const move=destination.clone().sub(walker.feet);move.y=0;
   const steps=Math.ceil(move.length()/.04),dt=move.length()/steps/2.15;
   walker.yaw=Math.atan2(move.x,-move.z);
   for(let i=0;i<steps;i++){
    if(street)street.step(walker,dt,keys);else walker.step(dt,keys);
    assert(walker.grounded);
   }
   assert(Math.hypot(walker.feet.x-destination.x,walker.feet.z-destination.z)<.05,'Stair landing remains passable');
   assert(Math.abs(walker.feet.y-destination.y)<.23,'Camera reaches the next landing');
  }
 }
}
