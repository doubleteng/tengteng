// Audit the same registered meshes and optional leaf splits loaded by the gallery.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {Vector3} from '../../../teaching/id3/lib/three.module.min.js';
import {withDoorDetails} from '../../../teaching/id3/door-details.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {completeDoorDetails} from '../../../teaching/id3/door-fittings.js';

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const site=new URL('../../../teaching/id3/',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('models/catalog.json',site)));
function unpack(url){
 const bytes=gunzipSync(readFileSync(url));
 return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
}
function center(m){return m.geometry.boundingBox.getCenter(new Vector3()).applyMatrix4(m.matrixWorld);}
const proposals=catalog.projects.filter(p=>p.author&&p.url?.includes('.glb.gz'));
assert(proposals.length>0,'No registered proposals were tested');
for(const p of proposals){
 const url=new URL(p.url,site),base=unpack(url);
 const bytes=p.doorDetails?.version===url.searchParams.get('v')?withDoorDetails(base,unpack(new URL(p.doorDetails.file,url))):base;
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const doors=new WalkDoors(scene),audit=completeDoorDetails(scene,doors);
 assert(audit.groups>0,p.key);
 assert.equal(audit.leaves,audit.existingHandles+audit.addedHandles,p.key);
 const stationary=[],moving=[];
 for(const d of doors.entries)d.pose(0);
 scene.updateWorldMatrix(true,true);
 scene.traverse(m=>{
  if(m.name==='Door lever and rose')moving.push([m,center(m)]);
  if(m.name==='Fixed doorway casing')stationary.push([m,center(m)]);
 });
 assert.equal(moving.length,audit.addedHandles);
 for(const d of doors.entries)d.pose(1);
 scene.updateWorldMatrix(true,true);
 for(const [m,start] of moving)assert(center(m).distanceTo(start)>.12,p.key+' '+m.parent.name+' handle must move');
 for(const [m,start] of stationary)assert(center(m).distanceTo(start)<1e-6,p.key+' frame must stay fixed');
 for(const d of doors.entries)d.pose(0);
 scene.updateWorldMatrix(true,true);
 for(const [m,start] of moving)assert(center(m).distanceTo(start)<1e-5,p.key+' handle returns to latch');
}
