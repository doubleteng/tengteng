import assert from 'node:assert/strict';
import * as T from '../../../teaching/id3/lib/three.module.min.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {WalkMode} from '../../../teaching/id3/walk-mode.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
const v=(x,y,z)=>new T.Vector3(x,y,z);
function build(geom,hinge,disable=false){
  const scene=new T.Group(),leaf=new T.Mesh(geom,new T.MeshBasicMaterial());
  leaf.userData.walkDoor=disable?false:{group:'test',label:'Test shutter',angle:90,hinge};
  scene.add(leaf);return {scene,leaf,doors:new WalkDoors(scene)};
}
const g=new T.BoxGeometry(1,2,.04);g.translate(.5,1,0);g.rotateY(-Math.PI/4);
const {scene,doors,leaf}=build(g,[0,0,0]);
assert.equal(leaf.userData.walkDoor.group,'test');
assert.equal(new WalkDoors(scene).entries[0].label,'Test shutter');
const entry=doors.entries[0],normal=v(1,0,-1).normalize(),center=v(.35,1,.35);
// Stationary glazing, angled or curved submissions often bake orientation into vertex positions.
// This position is in the world bounds of the leaf but the ray goes away from its surface.
assert.equal(doors.target(v(.67,1,.03),v(0,0,-1)),null,'aim into the air beside an oblique door');
assert.equal(doors.target(center.clone().addScaledVector(normal,1),normal.clone().negate()),entry);
assert.equal(doors.target(center.clone().addScaledVector(normal,-1),normal),entry);
const wall=new T.Mesh(new T.BoxGeometry(1.5,2,.008),new T.MeshBasicMaterial());
wall.rotation.y=-Math.PI/4;wall.position.copy(center).addScaledVector(normal,.04);scene.add(wall);
const surface=new WalkSurfaces([scene],{doors});
const fm=Object.create(WalkMode.prototype);
Object.assign(fm,{v:{camera:{position:center.clone().addScaledVector(normal,1)}},doors,surfaces:surface,forward:normal.clone().negate(),ray:new T.Raycaster(),hint:{hidden:true}});
fm.updateTarget();assert.equal(fm.door,null,'a thin fixed wall blocks F from targeting the leaf behind it');
wall.visible=false;fm.updateTarget();assert.equal(fm.door,entry);
assert(doors.toggle(entry,center.clone().addScaledVector(normal,1.2)));
for(let i=0;i<60;i++)doors.update(1/60);
assert(entry.open&&entry.value===1);const closer=doors.target(center.clone().addScaledVector(normal,-1),normal);assert.equal(closer,entry);
assert(doors.toggle(closer,center.clone().addScaledVector(normal,-1.2)));for(let i=0;i<60;i++)doors.update(1/60);
assert(!entry.open&&entry.value===0);assert.equal(leaf.position.x,0);
assert(doors.toggle(entry,v(.02,1.62,.65)),'a diagonal leaf must open away from a person outside its swept geometry');
doors.reset();
// The near side of this angled door sweeps through the standing visitor.
// Test the actual prompt, key dispatch and full animation with the eye present.
const eye=fm.v.camera.position;
let starts=0;
fm.start=()=>starts++;
for(const side of [1,-1])for(const distance of [.26,.45,.75,1.2,2.75]){
 eye.copy(center).addScaledVector(normal,side*distance);eye.y=1.62;
 fm.forward.copy(normal).multiplyScalar(-side);
 fm.updateTarget();
 assert.equal(fm.hint.hidden,false);
 assert.equal(fm.hint.textContent,'F · Open door');
 const before=starts;
 fm.press('KeyF');
 assert.equal(starts,before+1);
 for(let i=0;i<30;i++)doors.update(1/60,eye);
 assert.equal(entry.value,1,'opening must finish at distance '+distance+' on side '+side);
 assert(!doors.moving);
 if(side===1&&distance===.45){
  assert.equal(doors.toggle(entry,eye),false,'closing still protects a visitor in the swing');
  assert.equal(entry.value,1);
 }
 doors.reset();
}
eye.copy(center).addScaledVector(normal,2.95);
fm.forward.copy(normal).negate();fm.updateTarget();fm.press('KeyF');
assert(fm.hint.hidden&&!doors.moving,'no remote opening beyond the prompt range');
eye.copy(center).addScaledVector(normal,.42);
wall.visible=true;fm.updateTarget();fm.press('KeyF');
assert(fm.hint.hidden&&!doors.moving,'no opening through an occluding wall');
wall.visible=false;fm.updateTarget();
assert.equal(fm.door,entry);
fm.lookPending=true;
fm.pose=()=>assert.fail('pending pointer input must not replace the displayed prompt');
fm.forward.negate();
fm.press('KeyF');
assert(entry.open&&doors.moving,'F must act on the last displayed target');
console.log('Oblique leaf, close-range opening on both sides, occlusion, prompt ownership and closing protection passed.');
