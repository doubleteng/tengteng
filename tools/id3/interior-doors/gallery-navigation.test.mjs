// Exercise the two visitor controllers on the exhibited GLBs. Each polyline
// follows measured tread centers, including turns, stair landings and ramps.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshStandardMaterial,Vector3} from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {withDoorDetails} from '../../../teaching/id3/door-details.js';
import {createFloorFinishes} from '../../../teaching/id3/floor-finishes.js';
import {openStairwells} from '../../../teaching/id3/stair-openings.js';
import {addStudentInteriors} from '../../../teaching/id3/student-interiors.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {Walker} from '../../../teaching/id3/walk-mode.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
import {StreetTraversal} from '../../../teaching/id3/street-traversal.js';

globalThis.self=globalThis;
globalThis.createImageBitmap??=async()=>({width:1,height:1,close(){}});
const assets=new URL('../../../teaching/id3/models/',import.meta.url);
const routes=JSON.parse(readFileSync(new URL('./navigation-routes.json',import.meta.url)));
const catalog=JSON.parse(readFileSync(new URL('catalog.json',assets)));
const forward=new Set(['KeyW']),idle=new Set(),zero=new Vector3();
function bytes(path){
 const data=gunzipSync(readFileSync(new URL(path.split('?')[0],assets)));
 return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
}
function follow(surfaces,coords,gta,label){
 const points=coords.map(p=>new Vector3(...p)),start=points[0].clone();
 const y=surfaces.floorAt(start.x,start.z,start.y-.105,start.y+.105,true);
 assert.notEqual(y,null,label+' has no starting surface');start.y=y;
 assert(surfaces.canStand(start),label+' has no entry clearance');
 const walker=new Walker(surfaces,start,zero),street=gta?new StreetTraversal(surfaces):null;
 for(let i=1;i<points.length;i++){
  const goal=points[i],from=walker.feet.clone(),length=Math.hypot(goal.x-from.x,goal.z-from.z);
  const steps=Math.ceil(length/.04),dt=length/(2.15*steps);
  walker.yaw=Math.atan2(goal.x-from.x,from.z-goal.z);
  for(let j=1;j<=steps;j++){
   if(street)street.step(walker,dt,forward);else walker.step(dt,forward);
   assert(walker.grounded,label+' lost support near '+walker.feet.toArray());
   const dx=from.x+(goal.x-from.x)*j/steps-walker.feet.x,dz=from.z+(goal.z-from.z)*j/steps-walker.feet.z;
   assert(Math.hypot(dx,dz)<.028,label+' obstructed near '+walker.feet.toArray());
  }
  // Spiral nosings overlap the adjacent wedge at some intermediate sample
  // points. The sweep must still culminate on the expected storey or tread.
  const tolerance=(i===points.length-1)?.24:.48;
  assert(Math.abs(walker.feet.y-goal.y)<tolerance,label+' reached the wrong elevation at '+goal.toArray());
 }
}
function floorLandings(root,surfaces){
 let sampled=0,landed=0;
 root.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.userData.floorFinish)return;
  const p=mesh.geometry.attributes.position,idx=mesh.geometry.index;
  const v=i=>new Vector3().fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let i=0;i<(idx?.count??p.count);i+=3){
   const a=v(i),b=v(i+1),c=v(i+2);
   if(b.clone().sub(a).cross(c.clone().sub(a)).length()<.12)continue;
   const at=a.add(b).add(c).multiplyScalar(1/3);
   assert.notEqual(surfaces.floorAt(at.x,at.z,at.y-.04,at.y+.04,true),null,mesh.name+' has no collision');sampled++;
   if(!surfaces.canStand(at))continue;
   const walker=new Walker(surfaces,at.clone().setY(at.y+.25),zero);walker.grounded=false;
   for(let i=0;i<35&&!walker.grounded;i++)walker.step(1/60,idle);
   assert(walker.grounded&&walker.feet.y>=at.y-.04,mesh.name+' drops the visitor through its finish');landed++;
  }
 });
 assert(sampled&&landed,'No finished floor samples');
 return {sampled,landed};
}
for(const project of catalog.projects){
 const key=project.key;
 if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue;
 assert(routes[key]?.length,key+' has no measured navigation routes');
 let data=bytes(key+'.glb.gz');
 if(project.doorDetails)data=withDoorDetails(data,bytes(project.doorDetails.file));
 const root=(await new GLTFLoader().parseAsync(data,'')).scene;
 root.traverse(mesh=>{
  if(mesh.userData.initialHidden)mesh.visible=false;
  for(let node=mesh.parent;node;node=node.parent){
   for(const tag of ['layer','walkable','walkSurface'])mesh.userData[tag]??=node.userData[tag];
  }
 });
 const finish=JSON.parse(new TextDecoder().decode(bytes('floors/'+key+'.json.gz')));
 root.add(createFloorFinishes(finish,new MeshStandardMaterial()));
 openStairwells(root,key);addStudentInteriors(root,key);
 const doors=new WalkDoors(root),surfaces=new WalkSurfaces([root],{doors});
 for(const door of doors.entries)if(!door.value)doors.toggle(door);
 for(let i=0;i<12;i++)doors.update(.06);
 for(const [i,path] of routes[key].entries())for(const gta of [false,true]){
  const label=key+' route '+(i+1)+(gta?' GTA':' walk');
  follow(surfaces,path,gta,label+' up');
  follow(surfaces,[...path].reverse(),gta,label+' down');
 }
 const {sampled,landed}=floorLandings(root,surfaces);
 console.log(key,routes[key].length*4,'walks,',sampled,'floor samples,',landed,'standing landings');
}
