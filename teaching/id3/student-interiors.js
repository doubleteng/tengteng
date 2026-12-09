import * as T from './lib/three.module.min.js';
import {mergeGeometries} from './lib/utils/BufferGeometryUtils.js';
import {pendantLayouts} from './pendant-layouts.js?v=1ecb44ce99';

const finishes = {
 mullion: {color:0x40484c,metalness:.82,roughness:.22,reflection:1.24},
 folded: {metalness:.78,roughness:.22,reflection:1.22},
 silver: {color:0xa8b6c1,metalness:.79,roughness:.21,reflection:1.22},
 sage: {color:0xa6aa88,metalness:.56,roughness:.37},
 timber: {color:0xc99c62,metalness:0,roughness:.55},
 glass: {color:0xd0dfe0,metalness:.03,roughness:.09,opacity:.25},
};

function layerOf(mesh) {
 for(let o=mesh;o;o=o.parent)if(o.userData.layer)return o.userData.layer.replaceAll('::',' / ');
 return mesh.name;
}

export function studentFinishRole(key,layer,name) {
 if(key==='caleigh-bovensiep'){
  if(/paneling \/ surfaces \/ type 1/i.test(layer))return 'sage';
  if(/paneling \/ surfaces \/ type 2/i.test(layer))return 'silver';
  if(/paneling \/ surfaces \/ type 3/i.test(layer))return 'glass';
  if(/structure \/ (?:market canopy \/ (?:primary girders|secondary joists|tertiary purlins|supplemental edge posts)|canopy structure|large bay|small bay|roof \/ structure)/i.test(layer))return 'timber';
 }
 if(/mullion|glazing fram(?:e|ing)|window frame|fixed transoms|paneling \/ framing|rooflights \/ pressure caps|rooflight framing \/ (?:crossbars|perimeter receptors|glazing rafters)/i.test(layer))return 'mullion';
 if(/curtain wall/i.test(layer)&&/pressure plate|dark gray steel/i.test(name))return 'mullion';
 if(/facade panel frames/i.test(name)||(/enclosure \/ secondary framing/i.test(layer)&&/alumin/i.test(name)))return 'mullion';
 if(/corrugated|folded (?:metal|steel|copper|sheet)|standing seam/i.test(layer+' '+name)||
    /new metal panel/i.test(layer)&&/copper/i.test(name))return 'folded';
 return null;
}

function finishMaterial(original,role,cache) {
 if(!role||!original.isMeshStandardMaterial)return original;
 let variants=cache.get(original);
 if(!variants){variants=new Map();cache.set(original,variants);}
 if(variants.has(role))return variants.get(role);
 const material=original.clone(), spec=finishes[role];
 if(spec.color!==undefined)material.color.setHex(spec.color);
 material.metalness=spec.metalness;
 material.roughness=spec.roughness;
 if(spec.opacity!==undefined){material.opacity=spec.opacity;material.transparent=true;material.depthWrite=false;}
 material.userData.studentFinish=role;
 if(spec.reflection)material.userData.reflectionGain=spec.reflection;
 variants.set(role,material);
 return material;
}

const lampPools=new WeakMap();
const up=new T.Vector3(0,1,0);
function cable(base,top) {
 const height=top-base.y;
 const shape=new T.CylinderGeometry(.010,.010,height,6,1);
 return shape.translate(base.x,base.y+height/2,base.z);
}

function addFixture(parts,origin,angle,length,design,anchors) {
 const ax=new T.Vector3(Math.cos(angle),0,Math.sin(angle));
 const across=new T.Vector3(-ax.z,0,ax.x);
 function point(t){
  const offset=design==='arc'?.38*Math.cos(t*Math.PI):design==='wave'?.26*Math.sin(t*Math.PI*2):.075*Math.cos(t*Math.PI);
  return origin.clone().addScaledVector(ax,t*length).addScaledVector(across,offset);
 }
 const path=Array.from({length:13},(_,i)=>point(i/12-.5));
 for(const [bucket,radius,offset] of [[parts.housing,.049,0],[parts.diffusers,.035,-.041]]){
  const curve=new T.CatmullRomCurve3(path.map(p=>p.clone().addScaledVector(up,offset)));
  bucket.push(new T.TubeGeometry(curve,18,radius,8,false));
  for(const t of [-.5,.5]){const end=point(t);end.y+=offset;bucket.push(new T.SphereGeometry(radius,8,5).translate(end.x,end.y,end.z));}
 }
 for(const [i,t] of [-.36,.36].entries()){
  const base=point(t),top=anchors[i];
  parts.housing.push(cable(base,top),new T.CylinderGeometry(.073,.073,.035,10).translate(base.x,top-.0175,base.z));
 }
}

const designs={'ava-barbat':'arc','caleigh-bovensiep':'wave','hannah-brown':'arc','bryce-butler':'wave',
 'evan-bergsma':'linear','madison-pounall':'arc','madi-vue':'linear','donovan-yousif':'wave'};

function mergeRoom(parts,material,layer,emitter=false){
 const geometry=mergeGeometries(parts);
 for(const part of parts)part.dispose();
 const mesh=new T.Mesh(geometry,material);mesh.name=layer+(emitter?' / Opal light':' / Suspension');
 mesh.userData={layer,opalDiffuser:emitter,walkSurface:false,walkable:false,noOutline:true,noShadowCast:true,projectSurface:true};
 return mesh;
}

// All centers and the two canopy anchors are in the same registered world
// coordinates as the slabs. Small fixed batches keep draw counts independent
// of the number of cables, castings, and diffusers in each room.
export function addStudentInteriors(root,key) {
 if(lampPools.has(root))return;
 root.updateWorldMatrix(true,true);
 const variants=new Map(),sources=[],world=new T.Vector3();
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const layer=layerOf(mesh),set=m=>finishMaterial(m,studentFinishRole(key,layer,m.name),variants);
  mesh.material=Array.isArray(mesh.material)?mesh.material.map(set):set(mesh.material);
  const isOriginalOpal=mesh.userData.opalDiffuser&&/lighting|ceiling rafts/i.test(layer);
  const isAvaLamp=key==='ava-barbat'&&/lighting fixtures/i.test(layer)&&/faf4e1/i.test(mesh.material.name);
  if(!(isOriginalOpal||isAvaLamp))return;
  if(isAvaLamp){mesh.material=mesh.material.clone();mesh.material.emissive.setHex(0xffdda8);mesh.userData.opalDiffuser=true;}
  const positions=mesh.geometry.attributes.position;
  // Some GLBs combine widely separated luminaires in one mesh. Sample the
  // luminous surface itself so a light cannot be placed between two rooms.
  for(let i=0,stride=Math.max(1,Math.ceil(positions.count/64));i<positions.count;i+=stride){
   world.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
   if(sources.some(s=>s.mesh===mesh&&s.position.distanceToSquared(world)<6.25))continue;
   sources.push({mesh,position:world.clone().addScaledVector(up,-.09)});
  }
 });
 const layouts=pendantLayouts[key];
 const interior=new T.Group();interior.name='Installed accent lighting';
 interior.applyMatrix4(root.matrixWorld.clone().invert());
 if(layouts){
  const housing=new T.MeshStandardMaterial({name:'Satin graphite pendant housing',color:0x464543,roughness:.34,metalness:.68});
  const opal=new T.MeshStandardMaterial({name:'Warm opal linear diffuser',color:0xffefd8,emissive:0xffdfad,emissiveIntensity:1.6,roughness:.38});
  for(const [room,angle,length,fixtures] of layouts){
   const parts={housing:[],diffusers:[]},layer='Interior / Suspended lighting / '+room;
   for(const [x,z,y,topA,topB] of fixtures){
    addFixture(parts,new T.Vector3(x,y,z),angle*Math.PI/180,length,designs[key],[topA,topB]);
   }
   const diffuser=mergeRoom(parts.diffusers,opal,layer,true);
   interior.add(mergeRoom(parts.housing,housing,layer),diffuser);
   for(const [x,z,y] of fixtures)sources.push({mesh:diffuser,position:new T.Vector3(x,y-.12,z)});
  }
 }
 if(!sources.length)return;
 const lights=Array.from({length:2},()=>{
  const light=new T.PointLight(0xffdfb4,0,9,2);light.name='Pendant illumination';interior.add(light);return light;
 });
 root.add(interior);lampPools.set(root,{lights,sources});
}

export function updateAccentLightPool(root,camera) {
 const pool=lampPools.get(root);
 if(!pool)return;
 let near=null,second=null,d1=20*20,d2=d1;
 for(const s of pool.sources){
  if(!s.mesh.visible||(s.mesh.userData.sourceMaterial&&s.mesh.material!==s.mesh.userData.sourceMaterial))continue;
  const ds=s.position.distanceToSquared(camera.position);
  if(ds<d1){second=near;d2=d1;near=s;d1=ds;}
  else if(ds<d2){second=s;d2=ds;}
 }
 const selected=[near,second],distances=[d1,d2];
 for(const [i,light] of pool.lights.entries()){
  const s=selected[i];light.intensity=s?19*(1-T.MathUtils.smoothstep(Math.sqrt(distances[i]),10,20)):0;
  if(s)light.position.copy(s.position);
 }
}
