// Run with node scripts/id3-energy/check.mjs
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Group} from '../../teaching/id3/lib/three.module.min.js';
import {cases} from '../../teaching/id3/morphology/energy/data.js';
import {references} from '../../teaching/id3/morphology/energy/sources.js';
import {construct} from '../../teaching/id3/morphology/energy/building.js';
import {section,overlay} from '../../teaching/id3/morphology/energy/sections.js';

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
 if(id===29)assert.equal(f.units.length,917);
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
 assert.ok(new Set(paths.map(o=>o.material.color.getHex())).size===2,project.title);
 assert.equal(hash(),before);
 f.shift(u,.3);assert.notEqual(hash(),before);
 f.shift(u,0);assert.equal(hash(),before);
 total+=f.units.length;
 console.log(project.slug,f.units.length);
}
console.log(cases.length,'buildings,',total,'units');
