import * as T from '../../lib/three.module.min.js';
import {alu,steel,v} from './fabric.js?v=build6';

// One instanced volume for all segments. Fade the silhouette of each column.
// Position and length are the world-space BVH intersections, independent of view.
export function shafts(xyz,rgb,widths){
 const g=new T.CylinderGeometry(1,1,1,16,1,true);
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:true,
  vertexShader:`
   varying vec3 tint;
   varying float alpha;
   void main(){
    vec4 pos = modelViewMatrix*instanceMatrix*vec4(position,1.);
    vec3 n = normalize(normalMatrix*mat3(instanceMatrix)*normal);
    tint = instanceColor;
    float incidence = abs(dot(n, isOrthographic ? vec3(0.,0.,1.) : normalize(-pos.xyz)));
    alpha = (.054+.27*incidence)*(tint.r>.9 ? 1. : .65);
    gl_Position = projectionMatrix*pos;
   }`,
  fragmentShader:`
   varying vec3 tint;
   varying float alpha;
   void main(){
    gl_FragColor=vec4(tint,alpha);
    #include <colorspace_fragment>
   }`
 });
 const bundle=new T.InstancedMesh(g,material,xyz.length/6);
 const dir=v(),a=v(),b=v(),up=v(0,1,0),m=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();
 for(let i=0;i<bundle.count;i++){
  a.fromArray(xyz,6*i);b.fromArray(xyz,6*i+3);dir.subVectors(b,a);
  const r=widths[i*2],length=dir.length();
  m.compose(a.lerp(b,.5),q.setFromUnitVectors(up,dir.normalize()),v(r,length,r));
  bundle.setMatrixAt(i,m);bundle.setColorAt(i,c.fromArray(rgb,6*i));
 }
 bundle.frustumCulled=false;bundle.renderOrder=4;
 return bundle;
}
export function transport(f,scene,paint,container,id,maxTex){
 const progress=document.createElement('span');progress.className='en-tracing';
 progress.hidden=true;container.append(progress);
 const layer=new T.Group();scene.add(layer);
 let worker,serial=0,timer,current='',preview='',ready='',want=false,scale=v(),buffer;
 const flux=f.flux;
 function clear(){
  for(const o of layer.children){o.geometry.dispose();o.material.dispose();o.dispose()}
  layer.clear();delete container.dataset.paths;
 }
 function init(){
  worker=new Worker(new URL('./photons.js?v=build6',import.meta.url),{type:'module'});
  const meshes=f.batches.filter(m=>m.isMesh).map(m=>{
   const a=m.geometry.attributes,pts=a.position.array.slice(),col=a.color.array.slice();
   const polished=new Uint8Array(pts.length/9);
   let face=0;
   for(const p of f.parts)if(p.glazed===m.material.transparent){
    for(const r of p.ranges||[])if(r.home&&r.pos===a.position.array)pts.set(r.home,r.start);
    const end=face+(p.g.index?.count||p.g.attributes.position.count)/3;
    if(p.c===alu||p.c===steel)polished.fill(1,face,end);
    face=end;
   }
   return [pts,col,m.material.transparent,m.userData.ids.slice(),polished];
  });
  const openings=f.units.map(u=>({origin:u.origin.toArray(),axis:u.along.toArray(),normal:u.normal.toArray(),L:u.L,W:u.W}));
  worker.onerror=()=>{progress.textContent='Indirect light unavailable';};
  worker.postMessage({meshes,box:[f.bounds.min.toArray(),f.bounds.max.toArray()],openings,maxTex},meshes.flatMap(a=>a.filter(ArrayBuffer.isView).map(b=>b.buffer)));
  worker.onmessage=({data})=>{

   // A coalesced request for a different unit can reuse this same irradiance.
   if(data.light)buffer=data.light;
   if(data.request!==serial)return;
   if(data.preview){
    const [xyz,colors]=data.bins[1];
    clear();ready='';preview=current;
    if(xyz.length)layer.add(shafts(xyz,colors,data.widths));
    container.dataset.paths=String(xyz.length/6);
    layer.visible=want;progress.textContent='Tracing building…';
    paint();return;
   }
   progress.hidden=true;
   const {cells,origin}=data;
   if(buffer){
    const tex=new T.Data3DTexture(buffer,3*cells[0],2*cells[1],cells[2]);
    tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
    flux.tex.value.dispose();flux.tex.value=tex;buffer=null;
    flux.centre.value.set(...origin);scale.set(...data.scale);
   }
   ready=current;flux.active.value.copy(scale);
   container.dataset.grid=cells.join('×');
   layer.visible=want;
   paint();
  };
 }
 function update(unit,sun,showBeams){
  want=showBeams;
  const key=unit?unit.id+'/'+sun.toArray().join(','):'';
  layer.visible=want&&(key===ready||key===preview);
  if(key===current)return;
  current=key;clearTimeout(timer);const request=++serial;
  if(!unit){progress.hidden=true;flux.active.value.setScalar(0);return}
  if(key===ready){progress.hidden=true;flux.active.value.copy(scale);return}
  delete container.dataset.paths;delete container.dataset.grid;
  progress.hidden=false;progress.textContent='Tracing interior light…';
  flux.active.value.setScalar(0);
  timer=setTimeout(()=>{
   if(!worker)init();
   worker.postMessage({progressive:true,request,sun:sun.toArray(),origin:unit.origin.toArray(),axis:unit.along.toArray(),normal:unit.normal.toArray(),L:unit.L,W:unit.W,unitId:unit.id,mode:({1:.35,2:.78,3:.75,11:.46,19:.32})[id]||0});
  },100);
 }
 return {update,dispose(){serial++;clearTimeout(timer);worker?.terminate();clear();flux.tex.value.dispose()}};
}
