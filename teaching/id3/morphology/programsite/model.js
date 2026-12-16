import * as T from '../../lib/three.module.min.js';
import {OrbitControls} from '../../lib/controls/OrbitControls.js';
import {frame,shape,solid} from './structure.js?v=p1';

const V=(...a)=>new T.Vector3(...a);
const paint=(color,params={})=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.92,...params});
function mesh(parent,g,m,edge=false){
 const o=new T.Mesh(g,m);
 parent.add(o);
 if(edge)o.add(new T.LineSegments(new T.EdgesGeometry(g,26),new T.LineBasicMaterial({color:0x294041,transparent:true,opacity:.52})));
 return o;
}
// Registration pairs [building X,Z, site X,Z, site units per building unit, rotation].
const site=[
 [116,39,133,55,1.02,0],[0,0,0,0,1,0],[100,102,137,73,.16,0],[96,70,72,81,.48,0],[64,52,88,66,.34,8],
 [72,73,51,70,.76,0],[98,70,89,64,.44,-30],[72,105,101,108,.21,0],[94,65,101,70,.3,0],[90,34,142,53,.63,0],
 [55,65,99,99,.145,0],[148,100,110,47,.31,-90],[99,61,132,30,.44,0],[0,0,0,0,1,0],[65,29,88,65,.71,13],[87,61,62,44,.21,60]
];
// The plaza has a dished surface. Sample across the footprint, keeping its perimeter.
function plazaFloor(){
 const g=new T.PlaneGeometry(1,1,80,56),a=g.attributes.position;
 for(let j=0;j<a.count;j++){
  const u=a.getX(j)+.5,v=.5-a.getY(j);
  const x=16+(170-18*v)*u,z=18-5*u+v*(88+17*u-3.5*Math.sin(u*Math.PI));
  a.setXYZ(j,x,-4*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),z);
 }
 g.computeVertexNormals();return g;
}
export function viewer(root,c,category){
 const area=root.querySelector('.ps-stage'),canvas=area.querySelector('canvas');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
 const scene=new T.Scene(),building=new T.Group(),roof=new T.Group(),path=new T.Group();
 const sun=new T.DirectionalLight(0xfff7e6,1.86);
 sun.position.set(-60,120,70);
 scene.add(building,roof,path,new T.HemisphereLight(0xffffff,0xe9e6de,1.57),sun);
 const perspective=new T.PerspectiveCamera(36,1,.1,4200),axon=new T.OrthographicCamera(-1,1,1,-1,.1,4200);
 let camera=perspective,control,request,dead=false,step=0,mode=0,selection=-1,open=false;
 const draw=()=>{if(!request&&!dead)request=requestAnimationFrame(()=>{request=0;renderer.render(scene,camera);});};
 const entry=c.entry=([1,3,4,7,11,23].includes(c.id)?1:0);
 let y=0;
 const levels=c.levels.map((l,i)=>{
  const g=new T.Group();
  building.add(g);
  const color=[0xe9a770,0x8ab7b4,0xe2be5d,0xbe9ca7][i];
  const slab=mesh(g,c.id===27?plazaFloor():solid(l.parts,y-.84,.84),paint(0xede9de),true);
  const walls=l.walls.length?mesh(g,solid(l.walls,y,l.h-.84,.1),paint(0xe6e2d6),true):null;
  const geometry=c.id===27?plazaFloor().translate(0,.04,0):new T.ShapeGeometry(l.parts.map(p=>shape(p))).rotateX(-Math.PI/2).translate(0,y+.04,0);
  const plan=mesh(g,geometry,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:true,opacity:.01,depthWrite:false}));
  const record={y,g,slab,plan,walls,color};
  y+=l.h;
  return record;
 });
 frame(c,roof,y-.84);
 // Architectural perimeter surfaces are separate from the partition tracings.
 const envelope=new T.Group();
 const tones=[0xe5e0d0,0xb57950,0xf2f2f2,0xbe9940,0xbe845b,0xc37f5c,0xa7acac,0xa38062,0xb88856,0xf5f4ee,0xf5f4ee,0x544942,0xb79571,0x473f42,0x886c53,0xb68059,0xb3a393,0xe1ded6,0xf2f2e9,0xaa8c78,0x89684e,0xae8f69,0xe8e4d8,0xe7e4de,0x9ea6ab];
 if(c.id<25){
  scene.add(envelope);
  levels.forEach(({y},i)=>{
   if(i<entry||c.id===5||c.id===7||c.id===8||c.id===12||c.id===15)return;
   const l=c.levels[i];
   for(const [p] of l.parts){
    for(let k=0;k<p.length;k+=2){
     const a=V(p[k],y,p[k+1]),b=V(p[(k+2)%p.length],y,p[(k+3)%p.length]);
     const w=a.distanceTo(b),h=l.h-.84;
     if(w<3)continue;
     const midpoint=a.clone().lerp(b,.5),angle=-Math.atan2(b.z-a.z,b.x-a.x);
     const tint=paint(i===entry?0x92b4bb:tones[c.id],{transparent:true,opacity:i===entry?.34:.51,depthWrite:false});
     mesh(envelope,new T.PlaneGeometry(w,h).rotateY(angle).translate(midpoint.x,y+h/2,midpoint.z),tint);
     mesh(envelope,new T.BoxGeometry(w,.65,.54).rotateY(angle).translate(midpoint.x,y+h-.32,midpoint.z),paint(tones[c.id]));
    }
   }
  });
 }
 const box=new T.Box3().setFromObject(building).expandByObject(roof);
 const center=box.getCenter(V()),size=box.getSize(V()),extent=Math.max(size.x,size.z,size.y);
 const gy=levels[entry].y-(c.id===27?4.6:1);
 const ground=mesh(scene,new T.CylinderGeometry(extent*.94,extent*.94,.65,96),paint(0xdce2d7,{transparent:true,opacity:.79}));
 ground.position.set(center.x,gy-.34,center.z);
 const map=mesh(scene,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,depthWrite:false}));
 const textures=new Map();
 function drawing(id,fn){
  if(!id)return;
  if(!textures.has(id))textures.set(id,new Promise(resolve=>{
   const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';
   img.onload=()=>{
    if(dead)return;
    const texture=new T.Texture(img);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
    resolve(texture);
   };
   img.onerror=()=>resolve(null);
   img.src='https://lh3.googleusercontent.com/d/'+id+'=w800';
  }));
  textures.get(id).then(t=>{if(!dead&&t){fn(t,200*t.image.height/t.image.width);draw();}});
 }
 c.levels.forEach((l,i)=>drawing(l.drawing,(t,h)=>{
  const p=levels[i].plan,[x,z,s]=l.offset,{uv,position}=p.geometry.attributes;
  for(let n=0;n<uv.count;n++)uv.setXY(n,(position.getX(n)-x)/(s*200),1-(position.getZ(n)-z)/(s*h));
  uv.needsUpdate=true;p.material.map=t;p.material.needsUpdate=true;update();
 }));
 if(category===0&&site[c.id])drawing(c.context,(t,h)=>{
  const [x,z,u,v,s,a]=site[c.id],angle=a*Math.PI/180;
  map.scale.set(200/s,1,h/s);map.rotation.y=angle;
  map.position.copy(V((100-u)/s,0,(h/2-v)/s).applyAxisAngle(V(0,1,0),angle).add(V(x,gy+.015,z)));
  map.material.map=t;map.material.needsUpdate=true;update();
 });
 const points=c.route.split(' ').map(Number),r=extent*.006;
 const routeMaterial=new T.MeshBasicMaterial({color:0xd84424,depthTest:false,transparent:true,opacity:.93});
 const arrows=[];
 for(let j=0;j<points.length;j+=2){
  const p=V(points[j],levels[entry].y+1.2,points[j+1]);
  if(j){
   const q=V(points[j-2],p.y,points[j-1]);
   const bar=mesh(path,new T.CylinderGeometry(r,r,p.distanceTo(q),10),routeMaterial);
   bar.position.copy(p).lerp(q,.5);bar.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize());bar.renderOrder=9;
   const cone=mesh(path,new T.ConeGeometry(r*2.65,r*5.2,12),routeMaterial);
   cone.position.copy(bar.position);cone.renderOrder=11;
   arrows.push([cone,q.clone()]);
  }
  const dot=mesh(path,new T.SphereGeometry(j?1.5*r:2.7*r,12,10),routeMaterial);
  dot.position.copy(p);dot.renderOrder=10;
 }
 function resize(){
  const w=area.clientWidth||600,h=area.clientHeight||440,aspect=w/h;
  renderer.setSize(w,h,false);perspective.aspect=aspect;perspective.updateProjectionMatrix();
  const margin=extent*(mode===2?.62:.79)/Math.min(aspect,1);
  Object.assign(axon,{top:margin,bottom:-margin,left:-margin*aspect,right:margin*aspect});axon.updateProjectionMatrix();draw();
 }
 function view(n){
  mode=n;control?.dispose();camera=n?axon:perspective;camera.zoom=1;resize();
  const dist=extent*(category===0?2.19:2.08)/Math.min(perspective.aspect,1);
  camera.position.copy(center).addScaledVector((n===2?V(0,1,.0001):V(.55,.72,1)).normalize(),dist);
  control=new OrbitControls(camera,canvas);
  control.target.copy(center);control.maxPolarAngle=Math.PI*.49999;control.enableRotate=n!==2;
  control.addEventListener('change',draw);control.update();
  root.querySelectorAll('[data-view]').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
  draw();
 }
 function update(){
  const program=category===1,market=category===2,route=step===3||(program&&step===2);
  const auto=route||program&&step===1||category===0&&step===2;
  const isolated=selection===-2?-1:selection>=0?selection:auto?entry:-1;
  const explode=program&&step===0&&selection===-1;
  levels.forEach(({g,walls,slab,plan,color},i)=>{
   g.visible=isolated<0||i===isolated;g.position.y=explode?(i-(levels.length-1)/2)*extent*.095:0;
   slab.material.color.set(explode?color:step===2?0xffcf88:0xede9de);
   plan.material.opacity=plan.material.map?(explode?.31:step===2?.58:.89):.01;
   if(walls){
    walls.material.color.set(market&&step===1?0xbecdc9:0xe5dfd0);
    walls.scale.y=route||mode===2?.13:1;
    walls.position.y=levels[i].y*(1-walls.scale.y);
   }
  });
  const assembled=selection===-2,occupancy=market&&step>=2&&selection===-1;
  const roofAllowed=assembled||occupancy||isolated<0&&!program&&step<2;
  roof.visible=!open&&roofAllowed;
  if(market)roof.traverse(o=>{if(o.material){o.material.transparent=step===1||occupancy;o.material.opacity=occupancy?.12:step===1?.74:1;o.material.depthWrite=!o.material.transparent;}});
  envelope.visible=roof.visible&&(assembled||step===0);
  path.visible=route&&(assembled||isolated===entry);
  const outward=program&&step===3;
  routeMaterial.color.set(outward?0xb92e24:0x007770);
  for(const [arrow,q] of arrows)arrow.quaternion.setFromUnitVectors(V(0,1,0),q.clone().multiplyScalar(outward?1:-1));

  root.querySelectorAll('[data-level]').forEach((button,i)=>button.setAttribute('aria-pressed',isolated===i));
  ground.visible=!explode&&(isolated<0||isolated===entry);
  map.visible=!!map.material.map&&ground.visible&&step!==1;
  if(map.visible)ground.visible=false;
  map.material.opacity=step===2?.98:.8;
  root.querySelector('[data-roof]').disabled=!roofAllowed;
  root.querySelector('[data-roof]').textContent=open?'Show roof':'Hide roof';
  root.querySelector('.ps-tag').textContent=(path.visible?(program&&step===3?'Exit direction · ':'Approach · '):'')+(isolated<0?(explode?'Levels separated':'Whole building'):c.levels[isolated].name.split(' · ')[0]);
  draw();
 }
 root.querySelectorAll('[data-view]').forEach((b,i)=>b.onclick=()=>{view(i);update();});
 root.querySelector('[data-roof]').onclick=()=>{open=!open;update();};
 root.querySelector('select').onchange=e=>{selection=+e.target.value;update();};
 const observer=new ResizeObserver(resize);observer.observe(area);view(0);update();
 return {
  set(i){step=i;update();},
  destroy(){
   dead=true;cancelAnimationFrame(request);observer.disconnect();control.dispose();
   scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
   textures.forEach(p=>p.then(t=>t?.dispose()));renderer.dispose();renderer.forceContextLoss();
  }
 };
}
