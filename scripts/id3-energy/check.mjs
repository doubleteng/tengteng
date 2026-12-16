// Run with node scripts/id3-energy/check.mjs
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Group,Vector3} from '../../teaching/id3/lib/three.module.min.js';
import {cases} from '../../teaching/id3/morphology/energy/data.js';
import {references} from '../../teaching/id3/morphology/energy/sources.js';
import {construct} from '../../teaching/id3/morphology/energy/building.js';
import {section,overlay} from '../../teaching/id3/morphology/energy/sections.js';

import {sunVector,response,moduleRating} from '../../teaching/id3/morphology/energy/daylight.js';
import {traceGeometry} from '../../teaching/id3/morphology/energy/transport.js';
import {inventory} from '../../teaching/id3/morphology/energy/inventory.js';
import {site,solarDay} from '../../teaching/id3/morphology/energy/sites.js';
import {fabric} from '../../teaching/id3/morphology/energy/fabric.js';
import {directExposure} from '../../teaching/id3/morphology/energy/exposure.js';
assert.equal(inventory.length,17);
assert.equal(moduleRating(33,'Terrace PV glazing').watts,291);
assert.ok(moduleRating(33,'Roof array').mean);
assert.equal(moduleRating(29).eff,.221);
assert.equal(moduleRating(32).watts,undefined);
assert.equal(moduleRating(24).watts*1600,521000);
const up=new Vector3(0,1,0);
for(const date of ['2026-06-21','2026-12-21']){
 const {dec,transit}=solarDay(date,0);
 assert.ok(Math.abs(dec-(date.includes('06-')?23.44:-23.44))<.04);
 assert.ok(Math.abs(transit-Date.parse(date+'T12:00:00Z'))<4*60000);
}
const screen=fabric(),panel=screen.aperture('test',0,0,0,2,2,0,{pvFace:0});
screen.box(-.5,1,0,1,.01,3);
const shade=directExposure(screen);
assert.equal(shade(panel,up,8).fraction,.5);
assert.equal(shade(panel,new Vector3(1,1,0).normalize(),8).fraction,1);
assert.equal(shade(panel,up.clone().negate()).fraction,0);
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
for(const project of cases.filter(p=>!process.env.CASES||process.env.CASES.split(',').map(Number).includes(p.modelId))){
 const f=await construct(project),u=f.defaultUnit;
 assert.ok(u&&references[project.slug]&&f.units.length,project.title);
 const hash=()=>{
  const sha=createHash('sha256');
  for(const mesh of f.batches)sha.update(mesh.geometry.attributes.position.array);
  return sha.digest('hex');
 };
 const before=hash();
 const id=project.modelId;
 const {lat,yaw}=site(id);
 const local=u.normal.clone().applyAxisAngle(up,-yaw);
 const sun=sunVector(lat,0,local.x<-.45?14.75:local.x>.45?9.25:11.5).applyAxisAngle(up,yaw);
 if(id>=15&&id<=19)assert.ok(local.z<-.5,project.title);
 const counts={8:120,9:291,10:57,11:224,14:160,16:250,20:8,21:96,22:1230,34:360};
 if(id in counts)assert.equal(f.units.filter(a=>!a.secondary).length,counts[id],project.title);
 if([24,30,32,35,38].includes(id))assert.equal(f.units.length,({24:1600,30:2403,32:1062,35:704,38:250})[id]);
 if(id===29)assert.equal(f.units.length,917);
 if(id===33){
  assert.equal(f.units.filter(a=>a.title==='Roof array').length,1066);
  const patio=f.units.filter(a=>a.title==='Terrace PV glazing');
  assert.equal(patio.length,192);
  assert.ok(patio.every(a=>Math.abs(a.L-2.057)+Math.abs(a.W-1.117)<1e-8));
 }
 if(id===34)assert.ok(f.units.every(a=>Math.abs(a.L*a.W-.637*1.507)<1e-8));
 if(id===36)assert.equal(f.units.length,588);
 for(const m of f.batches)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
 const pickIds=new Set(f.batches.filter(m=>m.isMesh&&m.material.transparent).flatMap(m=>[...new Set(m.userData.ids)]));
 for(const a of f.units){
  if(!a.pv)assert.ok(pickIds.has(a.id),project.title+' missing glass pick ID '+a.id);
  assert.equal(f.units[a.id],a,project.title);
  if(a.secondary){
   assert.ok(a.parts.some(p=>p.glazed&&p.layer===3)&&a.L>0&&a.W>0,project.title);
   assert.ok(a.layers.length>=2&&Math.abs(a.normal.length()-1)<1e-5,project.title);
  }else assert.ok(a.parts.some(p=>p.layer===3)&&a.parts.some(p=>p.layer>3),project.title);
  if(a.pv){
   assert.ok(a.load?.length>=3&&a.load.length===a.loadLabels?.length,project.title+' path missing '+a.id);
   assert.ok(a.load.every(p=>p.isVector3&&p.toArray().every(Number.isFinite)),project.title);
   assert.ok(a.load.at(-1).y<=.01,project.title+' route above grade '+a.id);
   assert.equal(a.guides.length,4,project.title);
   assert.equal(new Set(a.guides.map(([p])=>p.toArray().join(','))).size,4);
   const cross=a.at(0,0,1).sub(a.origin);
   // A curved roof is represented by skew patches. Both tangent vectors
   // must lie in the module plane even when they are not mutually square.
   assert.ok(Math.abs(a.normal.dot(a.along))+Math.abs(cross.dot(a.normal))<1e-8,project.title);
   if(!a.tilt)assert.ok(Math.abs(cross.dot(a.along))<1e-8,project.title);
   assert.ok(cross.clone().cross(a.along).normalize().dot(a.normal)>.99999,project.title);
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
  self.onmessage({data:traceGeometry(f)});
  const request={sun:sun.toArray(),mode:({1:.35,2:.78,3:.75,11:.46,19:.32})[id]||0};
  self.onmessage({data:request});
  assert.ok(traced.chains.every(row=>f.units[row[5]]&&!f.units[row[5]].interior));
  assert.ok(traced.sources>1,project.title+' single source');
  assert.equal(traced.sources,new Set(traced.chains.map(row=>row[5])).size);
  assert.ok(traced.chains.every(([a,b])=>b>a&&a>=0&&b*6<=traced.bins[1][0].length));
  const {widths,cells,scale,origin,bins}=traced;
  assert.equal(traced.light.length,24*cells[0]*cells[1]*cells[2]);
  assert.ok(scale.every((s,j)=>s*(f.bounds.max.getComponent(j)-f.bounds.min.getComponent(j))<1));
  assert.equal(widths.length,bins[1][0].length/3);
  for(let j=0;j<3;j++){
   const values=bins[1][0].filter((_,k)=>k%3===j);
   assert.ok(Math.max(...values)-Math.min(...values)>1e-5,project.title+' flat rays');
  }
  assert.ok(traced.light.some(c=>c>0),project.title);
  assert.ok(traced.bins[0][0].length&&traced.bins[1][0].length,project.title);
  assert.ok(traced.bins.every(([xyz,col])=>xyz.length===col.length&&xyz.every(Number.isFinite)&&col.every(Number.isFinite)),project.title);
  console.log("transport",id,traced.sources,"window groups",traced.chains.length,"paths");
 }
 assert.equal(hash(),before);
 f.shift(u,.3);assert.notEqual(hash(),before);
 f.shift(u,0);assert.equal(hash(),before);
 total+=f.units.length;
 console.log(project.slug,f.units.length);
}
console.log(cases.length,'buildings,',total,'units');
