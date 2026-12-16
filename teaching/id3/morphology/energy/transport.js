import * as T from '../../lib/three.module.min.js';
import {alu,steel} from './fabric.js?v=site5';

// The receiver cache belongs to the building material. Every orbit uses the
// same world-space radiance until the selected unit or solar vector changes.
export function transport(f,scene,paint,container,id){
 const progress=document.createElement('span');progress.className='en-tracing';
 progress.hidden=true;container.append(progress);
 const layer=new T.Group();scene.add(layer);
 let worker,serial=0,timer,busy=false,pending;
 const flux=f.flux;
 function reset(){
  layer.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});layer.clear();
  flux.active.value=0;
  delete container.dataset.paths;
 }
 function enqueue(){
  if(!busy&&pending){
   busy=true;worker.postMessage(pending);pending=null;
  }
 }
 function update(unit,sun,cut){
  reset();clearTimeout(timer);const request=++serial;pending=null;
  progress.hidden=!unit;
  if(!unit)return;
  progress.textContent='Tracing light…';
  timer=setTimeout(()=>{
   if(!worker){
    worker=new Worker(new URL('./photons.js?v=site5',import.meta.url),{type:'module'});
    const meshes=f.batches.filter(m=>m.isMesh).map(m=>{
     const a=m.geometry.attributes,pts=a.position.array.slice(),col=a.color.array.slice();
     // Always use installed positions, including if the first visit follows Assembly.
     for(const u of f.units)for(const p of u.parts)for(const r of p.ranges||[])if(r.home&&r.pos===a.position.array)pts.set(r.home,r.start);
     const polished=new Uint8Array(pts.length/9);
     let face=0;
     for(const p of f.parts)if(p.glazed===m.material.transparent){
      const end=face+(p.g.index?.count||p.g.attributes.position.count)/3;
      if(p.c===alu||p.c===steel)polished.fill(1,face,end);
      face=end;
     }
     return [pts,col,m.material.transparent,m.userData.ids.slice(),polished];
    });
    worker.onerror=()=>{progress.textContent='Indirect light unavailable'};
    worker.postMessage({meshes,box:[f.bounds.min.toArray(),f.bounds.max.toArray()]},meshes.flatMap(a=>a.filter(ArrayBuffer.isView).map(b=>b.buffer)));
    worker.onmessage=({data})=>{
     busy=false;enqueue();
     if(data.request!==serial)return;
     progress.hidden=true;
     const {cells,half,origin,light}=data;
     const tex=new T.Data3DTexture(light,3*cells,2*cells,cells);
     tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
     flux.tex.value.dispose();flux.tex.value=tex;flux.centre.value.set(...origin);
     flux.active.value=1/(2*half);
     const [xyz,colors]=data.bins[1];
     container.dataset.paths=String(xyz.length/6);
     if(xyz.length){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      const m=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.93,depthTest:false,depthWrite:false});
      const obj=new T.LineSegments(g,m);
      obj.renderOrder=4;layer.add(obj);
     }
     paint();
    };
   }
   pending={request,sun:sun.toArray(),cut,origin:unit.origin.toArray(),axis:unit.along.toArray(),normal:unit.normal.toArray(),L:unit.L,W:unit.W,unitId:unit.id,mode:({1:.35,2:.78,3:.75,11:.46,19:.32})[id]||0};
   enqueue();
  },125);
 }
 return {update,dispose(){serial++;pending=null;clearTimeout(timer);worker?.terminate();reset();flux.tex.value.dispose()}};
}
