import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshStandardMaterial,Vector3} from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {createFloorFinishes,auditoriumFinishes} from '../../../teaching/id3/floor-finishes.js';
import {addStudentInteriors,studentFinishRole,updateAccentLightPool} from '../../../teaching/id3/student-interiors.js';
import {pendantLayouts} from '../../../teaching/id3/pendant-layouts.js';

globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const base=new URL('../../../teaching/id3/',import.meta.url);
const read=name=>readFileSync(new URL(name,base));
function supportsPoint(level,x,z){
 const p=level.positions;
 for(let i=0;i<p.length;i+=3){
  const [a,b,c]=[p[i],p[i+1],p[i+2]];
  const edge=(f,t)=>(t[0]-f[0])*(z-f[2])-(t[2]-f[2])*(x-f[0]);
  const s=[edge(a,b),edge(b,c),edge(c,a)];
  if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))<1e-8)continue;
  if(Math.max(...s)<.001||Math.min(...s)>-.001)return true;
 }
 return false;
}
const models=JSON.parse(read('models/catalog.json')).projects;
assert.ok(models.some(project=>project.key==='aaron-freeman'));
assert.ok(models.every(project=>project.floorFinish),'Each exhibited student needs an indoor floor finish');
let floorCount=0,pendants=0,modelledRooms=0;
for(const model of models){
 const key=model.key,glb=gunzipSync(read(model.url));
 const root=(await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')).scene;
 const sidecar=JSON.parse(gunzipSync(read(model.floorFinish)));
 if(key==='bryce-butler'){
  const tiers=auditoriumFinishes(root);
  assert.equal(tiers.length,27,'Tier caps and both half-step aisles');
  assert(tiers.flatMap(l=>l.positions).every(([x,y,z])=>x>=-55.8&&x<=-43&&y>2.5&&y<6.52&&z>=31.8&&z<=37.6));
  sidecar.levels.push(...tiers);
 }
 const floors=createFloorFinishes(sidecar,new MeshStandardMaterial());
 for(const m of floors.children){
  assert(m.userData.walkSurface&&m.userData.layer==='Interior / Wood flooring'&&m.name.startsWith('Oak floor'));
  assert.equal(m.geometry.attributes.position.count,m.geometry.attributes.uv.count);
  floorCount++;
 }
 addStudentInteriors(root,key);root.updateMatrixWorld(true);
 let lamps=[],nativeAreas=new Set(),warmGlass,graphite;
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const m=mesh.material;
  if(m.userData.studentFinish==='mullion'){graphite=m;assert(m.metalness>=.8&&m.roughness<=.23);}
  if(m.userData.studentFinish==='glass')warmGlass=m;
  if(mesh.userData.opalDiffuser&&/lighting|ceiling rafts/i.test(mesh.userData.layer||'')){
   assert(m.emissive.r>0,'Luminous material: '+key);lamps.push(mesh);nativeAreas.add(mesh.userData.layer);
  }
 });
 assert(lamps.length,key+' has no public-room lights');
 if(key==='caleigh-bovensiep')assert(warmGlass.transparent&&warmGlass.opacity<.3&&graphite);
 const layout=pendantLayouts[key]||[];
 for(const [label,,length,fixtures] of layout){
  assert(nativeAreas.has('Interior / Suspended lighting / '+label));
  for(const [x,z,y,left,right] of fixtures){
   assert(length<4&&left>y&&right>y,'Suspension geometry: '+key+' '+label);
   assert(sidecar.levels.some(level=>level.elevation<=y-2.35&&supportsPoint(level,x,z)));
   assert([x,z,y].every(Number.isFinite));
   pendants++;
  }
 }
 modelledRooms+=nativeAreas.size;
 const lights=[];root.traverse(o=>{if(o.isPointLight)lights.push(o);});
 assert.equal(lights.length,2);
 const position=lamps[0].geometry.attributes.position;
 const camera={position:new Vector3().fromBufferAttribute(position,0).applyMatrix4(lamps[0].matrixWorld)};
 updateAccentLightPool(root,camera);assert(lights.some(l=>l.intensity>0));
 camera.position.set(500,500,500);updateAccentLightPool(root,camera);
 assert(lights.every(l=>l.intensity===0));
}
// Shared material names occur in glazing, framing, rubber gaskets and timber.
assert.equal(studentFinishRole('amelia-day','Enclosure / Curtain wall / East','Recessed EPDM gasket'),null);
assert.equal(studentFinishRole('amelia-day','Enclosure / Wave','Fired terracotta'),null);
assert.equal(studentFinishRole('madison-pounall','Enclosure / Facade Framing','Exposed timber screen framing'),null);
console.log('Checked',models.length,'models,',floorCount,'oak levels/tier caps,',modelledRooms,'lighting layers and',pendants,'new pendants');
