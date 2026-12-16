import * as T from '../../lib/three.module.min.js';
import {alu,steel,v} from './fabric.js?v=build6';

// One instanced volume for all segments. Fade the silhouette of each column.
// Position and length are the world-space BVH intersections, independent of view.
export function shafts(xyz,rgb,widths,chains,planes){
 const g=new T.CylinderGeometry(1,1,1,16,1,true);
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:true,clipping:true,clippingPlanes:planes,
  vertexShader:`
   #include <clipping_planes_pars_vertex>
   varying vec3 tint;
   varying float alpha;
   void main(){
    vec4 mvPosition = modelViewMatrix*instanceMatrix*vec4(position,1.);
    #include <clipping_planes_vertex>
    vec3 n = normalize(normalMatrix*mat3(instanceMatrix)*normal);
    tint = instanceColor;
    float incidence = abs(dot(n, isOrthographic ? vec3(0.,0.,1.) : normalize(-mvPosition.xyz)));
    alpha = (.048+.235*incidence)*(tint.r>.9 ? 1. : .37);
    gl_Position = projectionMatrix*mvPosition;
   }`,
  fragmentShader:`
   #include <clipping_planes_pars_fragment>
   varying vec3 tint;
   varying float alpha;
   void main(){
    #include <clipping_planes_fragment>
    gl_FragColor=vec4(tint,alpha);
    #include <colorspace_fragment>
   }`
 });
 const bundle=new T.InstancedMesh(g,material,xyz.length/6);
 const dir=v(),a=v(),b=v(),up=v(0,1,0),m=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();
 // The shared shader planes trim the *width* of each cylinder. At the CPU
 // discard entire paths whose glazing was removed and stop at the first
 // crossing. Otherwise a later reflection can reappear without its source.
 const kept=p=>planes.every(plane=>plane.distanceToPoint(p)>=0);
 // The first frame may be wholly clipped, before any visible instance
 // has set its color. Allocate that attribute before shader compilation.
 if(bundle.count)bundle.setColorAt(0,c);
 const last=planes.map(()=>new T.Plane());
 let done=false;
 bundle.userData.slice=()=>{
  if(done&&planes.every((plane,i)=>plane.equals(last[i])))return;
  planes.forEach((plane,i)=>last[i].copy(plane));
  done=true;bundle.count=0;
  for(const [first,end,x,y,z] of chains){
   if(!kept(a.set(x,y,z)))continue;
   for(let i=first;i<end;i++){
    a.fromArray(xyz,6*i);b.fromArray(xyz,6*i+3);
    if(i!==first&&!kept(a))break;
    dir.subVectors(b,a);
    const r=widths[i*2],length=dir.length(),slot=bundle.count++;
    m.compose(a.lerp(b,.5),q.setFromUnitVectors(up,dir.normalize()),v(r,length,r));
    bundle.setMatrixAt(slot,m);bundle.setColorAt(slot,c.fromArray(rgb,6*i));
    if(!kept(b))break;
   }
  }
  bundle.instanceMatrix.needsUpdate=true;
  if(bundle.instanceColor)bundle.instanceColor.needsUpdate=true;
  bundle.visible=bundle.count>0;
  return bundle.count;
 };
 bundle.frustumCulled=false;bundle.renderOrder=4;
 return bundle;
}
export function traceGeometry(f){
 const meshes=f.batches.filter(m=>m.isMesh).map(m=>{
  const a=m.geometry.attributes,pts=a.position.array.slice(),col=a.color.array.slice();
  const polished=new Uint8Array(pts.length/9),ids=m.userData.ids.slice();
  let face=0;
  for(const p of f.parts)if(p.glazed===m.material.transparent){
   for(const r of p.ranges||[])if(r.home&&r.pos===a.position.array)pts.set(r.home,r.start);
   const end=face+(p.g.index?.count||p.g.attributes.position.count)/3;
   if(p.c===alu||p.c===steel)polished.fill(1,face,end);
   face=end;
  }
  return [pts,col,m.material.transparent,ids,polished];
 });
 const openings=f.units.map(u=>({origin:u.origin.toArray(),axis:u.along.toArray(),normal:u.normal.toArray(),L:u.L,W:u.W,secondary:!!u.secondary,interior:!!u.interior}));
 return {meshes,openings,box:[f.bounds.min.toArray(),f.bounds.max.toArray()]};
}
export function transport(f,scene,paint,container,id,maxTex,planes){
 const progress=document.createElement('span');progress.className='en-tracing';
 progress.hidden=true;container.append(progress);
 const layer=new T.Group();scene.add(layer);
 const hidden=document.createElement('span');hidden.className='en-tracing';
 hidden.textContent='No visible light path · Move the cut or select Reset';
 hidden.hidden=true;container.append(hidden);
 function slice(){
  hidden.hidden=true;
  if(!layer.visible||!layer.children.length)return;
  const count=layer.children[0].userData.slice();
  if(count!=null)container.dataset.paths=String(count);
  hidden.hidden=!progress.hidden||!!layer.children[0].count;
 }
 let grid='',sourceCount=0,fieldSun='',worker,serial=0,timer,current='',preview='',ready='',want=false,scale=v(),buffer;
 const flux=f.flux;
 function clear(){
  for(const o of layer.children){o.geometry.dispose();o.material.dispose();o.dispose()}
  layer.clear();delete container.dataset.paths;
 }
 function init(){
  worker=new Worker(new URL('./photons.js?v=cut7',import.meta.url),{type:'module'});
  const data=traceGeometry(f);
  worker.onerror=()=>{progress.textContent='Indirect light unavailable';};
  worker.postMessage({...data,maxTex},data.meshes.flatMap(a=>a.filter(ArrayBuffer.isView).map(b=>b.buffer)));
  worker.onmessage=({data})=>{

   // An interrupted request may still have produced a reusable field.
   if(data.light)buffer=data.light;
   if(data.request!==serial)return;
   if(data.bins){
    const [xyz,colors]=data.bins[1];
    clear();ready='';preview=current;
    if(xyz.length)layer.add(shafts(xyz,colors,data.widths,data.chains,planes));
    container.dataset.paths=String(xyz.length/6);
    sourceCount=data.sources;container.dataset.sources=String(sourceCount);
    layer.visible=want;progress.textContent='Tracing building…';
    if(data.preview){paint();return}
   }
   progress.hidden=true;
   const {cells,origin}=data;
   if(buffer){
    const tex=new T.Data3DTexture(buffer,3*cells[0],2*cells[1],cells[2]);
    tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
    flux.tex.value.dispose();flux.tex.value=tex;buffer=null;
    flux.centre.value.set(...origin);scale.set(...data.scale);
   }
   ready=current;fieldSun=current;flux.active.value.copy(scale);
   container.dataset.grid=grid=cells.join('×');
   layer.visible=want;
   paint();
  };
 }
 function update(active,sun,showBeams){
  want=showBeams;
  const key=active?sun.toArray().join(','):'';
  layer.visible=want&&(key===ready||key===preview);
  if(key===current)return;
  current=key;clearTimeout(timer);const request=++serial;
  if(!active){progress.hidden=true;flux.active.value.setScalar(0);return}
  if(key===ready){progress.hidden=true;container.dataset.grid=grid;container.dataset.sources=String(sourceCount);container.dataset.paths=String(layer.children[0]?.count||0);flux.active.value.copy(scale);return}
  delete container.dataset.paths;delete container.dataset.sources;delete container.dataset.grid;
  progress.hidden=false;progress.textContent='Tracing interior light…';
  if(fieldSun===sun.toArray().join(','))flux.active.value.copy(scale);
  else flux.active.value.setScalar(0);
  timer=setTimeout(()=>{
   if(!worker)init();
   worker.postMessage({progressive:true,request,sun:sun.toArray(),mode:({1:.35,2:.78,3:.75,11:.46,19:.32})[id]||0});
  },100);
 }
 return {update,slice,dispose(){serial++;clearTimeout(timer);worker?.terminate();clear();flux.tex.value.dispose()}};
}
