import * as T from '../../lib/three.module.min.js';
export function transport(f,scene,paint,container){
 const progress=document.createElement('span');progress.className='en-tracing';
 progress.hidden=true;container.append(progress);
 const layer=new T.Group();scene.add(layer);
 let worker,serial=0,timer;
 function reset(){
  layer.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});layer.clear();
 }
 function update(unit,sun,cut){
  reset();clearTimeout(timer);const request=++serial;
  progress.hidden=!unit;
  if(!unit)return;
  progress.textContent='Tracing light…';
  timer=setTimeout(()=>{
   if(!worker){
    worker=new Worker(new URL('./photons.js',import.meta.url),{type:'module'});
    const meshes=f.batches.filter(m=>m.isMesh).map(m=>{
     const a=m.geometry.attributes;
     return [a.position.array.slice(),a.color.array.slice(),m.material.transparent];
    });
    worker.onerror=()=>{progress.textContent='Indirect light unavailable'};
    worker.postMessage({meshes,box:[f.bounds.min.toArray(),f.bounds.max.toArray()]},meshes.flatMap(([a,b])=>[a.buffer,b.buffer]));
    worker.onmessage=({data})=>{
     if(requestMismatch(data))return;
     progress.hidden=true;
     container.dataset.paths=String(data.bins[1][0].length/6);
     for(const [xyz,colors,size] of data.bins){
      if(!xyz.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      const m=size?new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
       vertexShader:'varying vec3 energy; void main(){energy=color; vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(82.*projectionMatrix[1][1]/gl_Position.w,2.,42.);}',
       fragmentShader:'varying vec3 energy; void main(){vec2 x=gl_PointCoord-.5; gl_FragColor=vec4(energy,exp(-dot(x,x)*20.));}'}):
       new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.94,depthTest:false,depthWrite:false});
      const obj=size?new T.Points(g,m):new T.LineSegments(g,m);
      obj.renderOrder=size?3:4;layer.add(obj);
     }
     paint();
    };
   }
   worker.postMessage({request,sun:sun.toArray(),cut,origin:unit.origin.toArray(),axis:unit.along.toArray(),normal:unit.normal.toArray(),L:unit.L,W:unit.W});
  },140);
 }
 function requestMismatch(d){return d.request!==serial}
 return {update,dispose(){serial++;clearTimeout(timer);worker?.terminate();reset()}};
}
