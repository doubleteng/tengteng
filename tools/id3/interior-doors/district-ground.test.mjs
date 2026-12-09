import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {closeDistrictGround} from '../../../teaching/id3/district-ground.js';

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const near=new URL('../../../teaching/id3/models/urban-near.glb',import.meta.url);
const loader=new GLTFLoader();
loader.manager.setURLModifier(url=>url.endsWith('.png')?'data:image/png;base64,iVBORw0KGgo=':url);
const bytes=readFileSync(near);
const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const face=closeDistrictGround(scene);
assert.equal(face.geometry.attributes.position.count,42,'Seven exposed surveyed district edges');
assert.equal(face.material.transparent,false);
const ray=new T.Raycaster();
const center=new T.Vector3(-50,-1,27);
for(const point of [[-79,0],[-47,0],[-4,0],[-82.906,28],[-64,57.912],[-45,57.912],[-21,30]]){
 const target=new T.Vector3(point[0],-1,point[1]),dir=target.clone().sub(center).normalize();
 ray.set(center,dir);const inside=ray.intersectObject(face)[0];assert(inside);
 ray.set(inside.point.clone().addScaledVector(dir,.4),dir.clone().negate());
 assert(ray.intersectObject(face).length,'Both sides of the cut are visible');
 ray.set(new T.Vector3(center.x,3,center.z),dir);
 assert.equal(ray.intersectObject(face).length,0,'A street-level view remains open above the surveyed edge');
}
assert.equal(closeDistrictGround(scene),undefined,'Switching projects cannot duplicate the shared district enclosure');
