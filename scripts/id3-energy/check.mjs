// Run with node scripts/id3-energy/check.mjs
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Group} from '../../teaching/id3/lib/three.module.min.js';
import {cases} from '../../teaching/id3/morphology/energy/data.js';
import {references} from '../../teaching/id3/morphology/energy/sources.js';
import {construct} from '../../teaching/id3/morphology/energy/building.js';
import {section,overlay} from '../../teaching/id3/morphology/energy/sections.js';

import {sunVector,response} from '../../teaching/id3/morphology/energy/daylight.js';
import {inventory} from '../../teaching/id3/morphology/energy/inventory.js';
assert.equal(inventory.length,17);
assert.equal(response(1).output,1);assert.equal(response(-.1).output,0);
assert.ok(Math.abs(response(.5).output-.475)<1e-8);
for(const lat of [0,-33,50]){
 assert.ok(Math.abs(sunVector(lat,0,12).y-Math.cos(lat*Math.PI/180))<1e-8);
 assert.ok(sunVector(lat,0,8).x>0);
}
globalThis.self={};
let traced;
globalThis.postMessage=m=>traced=m;
await import('../../teaching/id3/morphology/energy/photons.js');
assert.equal(new Set(cases.map(p=>p.modelId)).size,cases.length);
let total=0;
for(const project of cases){
 const f=await construct(project),u=f.defaultUnit;
 assert.ok(u&&references[project.slug]&&f.units.length,project.title);
 const hash=()=>{
  const sha=createHash('sha256');
  for(const mesh of f.batches)sha.update(mesh.geometry.attributes.position.array);
  return sha.digest('hex');
 };
 const before=hash();
 const id=project.modelId;
 if([24,30,32,35,38].includes(id))assert.equal(f.units.length,({24:1600,30:2403,32:1062,35:704,38:250})[id]);
 if(id===29)assert.equal(f.units.length,917);
 if(id===33)assert.equal(f.units.filter(a=>a.title==="Roof array").length,1066);
 if(id===36)assert.equal(f.units.length,588);
 for(const m of f.batches)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
 for(const a of f.units){
  assert.ok(a.parts.some(p=>p.layer===3)&&a.parts.some(p=>p.layer>3),project.title);
  if(a.pv){
   assert.equal(a.guides.length,4,project.title);
   assert.equal(new Set(a.guides.map(([p])=>p.toArray().join(','))).size,4);
   const cross=a.at(0,0,1).sub(a.origin);
   assert.ok(Math.abs(cross.dot(a.along))+Math.abs(cross.dot(a.normal))<1e-8);
   assert.ok(Math.abs(cross.length()-1)<1e-8);
  }
  f.shift(a,.24);
  f.shift(a,0);
  assert.ok(a.parts.every(p=>p.u===a&&p.ranges.length));
 }
 f.highlight(u,true);
 f.highlight(u,false);
 const cut=section(f,u),diagram=new Group();
 overlay(diagram,project,f).rays(u,cut);
 assert.ok(cut.group.children[1].geometry.attributes.position.count>0,project.title);
 const paths=diagram.children.filter(o=>o.geometry.type==='TubeGeometry');
 if(u.pv)assert.ok(new Set(paths.map(o=>o.material.color.getHex())).size>=3,project.title);
 else{
  const meshes=f.batches.filter(m=>m.isMesh).map(m=>[m.geometry.attributes.position.array,m.geometry.attributes.color.array,m.material.transparent]);
  self.onmessage({data:{meshes,box:[f.bounds.min.toArray(),f.bounds.max.toArray()]}});
  self.onmessage({data:{origin:u.origin.toArray(),axis:u.along.toArray(),normal:u.normal.toArray(),sun:sunVector(project.lat,0,id<8?14.5:11.5).toArray(),cut:cut.z,L:u.L,W:u.W}});
  assert.ok(traced.bins[0][0].length&&traced.bins[1][0].length,project.title);
  assert.ok(traced.bins.every(([xyz,col])=>xyz.length===col.length&&xyz.every(Number.isFinite)&&col.every(Number.isFinite)),project.title);
  console.log("transport",id,traced.bins.map(b=>b[0].length/3));
 }
 assert.equal(hash(),before);
 f.shift(u,.3);assert.notEqual(hash(),before);
 f.shift(u,0);assert.equal(hash(),before);
 total+=f.units.length;
 console.log(project.slug,f.units.length);
}
console.log(cases.length,'buildings,',total,'units');
