import * as T from '../../lib/three.module.min.js';
import {OrbitControls} from '../../lib/controls/OrbitControls.js';
import {v} from './fabric.js?v=precision3';
import {section,overlay} from './sections.js?v=precision3';
import {construct} from './building.js?v=precision3';

function clear(group){
 group.traverse(o=>{
  o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();
 });
 group.clear();
}

export async function study(container,p,selectUnit){
 const f=await construct(p);
 if(!container.isConnected){clear(f.building);return}
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio));
 renderer.localClippingEnabled=true;
 const canvas=renderer.domElement;
 container.replaceChildren(canvas);
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,1600);
 const ctrl=new OrbitControls(camera,canvas);
 ctrl.enablePan=true;ctrl.minZoom=.25;ctrl.maxZoom=24;
 const ambient=new T.HemisphereLight(0xfffef3,0xdbe2ff,1.98),key=new T.DirectionalLight(0xfff5df,1.91);
 key.position.set(-6,9,5);
 const extras=new T.Group(),solar=new T.Group();
 scene.add(ambient,key,f.building,extras,solar);
 overlay(solar,p,f).globe();
 const ink=overlay(extras,p,f);
 const center=f.bounds.getCenter(v()),size=f.bounds.getSize(v());
 const radius=Math.max(Math.hypot(size.x,size.z)*.62,size.y*1.24);
 const planes=[v(-1,0,0),v(1,0,0),v(0,-1,0),v(0,1,0),v(0,0,-1),v(0,0,1)].map(n=>new T.Plane(n,1000));
 for(const m of f.batches)m.material.clippingPlanes=planes;
 const raycaster=new T.Raycaster();
 let u=f.defaultUnit,step=-1,raf=0,down,extent=12,spread=0,aspect=1,assembled=false,posing=false;
 const paint=()=>renderer.render(scene,camera);
 const zoom=()=>{
  const a=extent*.5;
  camera.top=a;camera.bottom=-a;camera.right=a*aspect;camera.left=-camera.right;
  camera.updateProjectionMatrix();
 };
 function view(){
  const o=u.origin,side=u.normal.x>.05?1:-1;
  const src=step===0?center.clone():o.clone(),unit=Math.max(u.L,u.W);
  let dir=v(-.83,.62,1),span=radius*Math.max(1.63,2.45/aspect);
  if(step===0){
   src.y=radius*.4;
   if(p.modelId===34)dir.x=1.26;
   if(p.modelId===28||p.modelId===37)dir=v(-.33,.51,1);
  }
  if(step===1){
   dir=v(side*.87,Math.abs(u.normal.x)>.85 ? .54:1.45,1);
   span=Math.max(7,unit*3.22)*Math.max(1,1.12/aspect);
  }
  if(step===2){
   dir=v(.055,.044,1);
   const base=u.pv?o.y-4.3:p.form==='grid'?8.75:u.floor??(p.form==='lens'?-6:0);
   const top=o.y+Math.max(u.pv?4.85:5.3,u.L*.62+3.1);
   src.y=(top+base)*.5;
   src.x=o.x-side*(u.pv?0:Math.abs(u.normal.x)>.8?Math.min(3.15,(u.reach||6)*.39):.45);
   span=Math.max((top-base)*1.14,(u.pv?9:12)/aspect);
  }
  if(step===3){
   dir=u.normal.clone().multiplyScalar(.86).addScaledVector(u.along,u.along.y<0?-.48:.48);
   dir.z+=1.12;
   if(Math.abs(u.normal.x)<.05)dir.x=-.62;
   if(!assembled)src.addScaledVector(u.normal,gap()*1.64);
   span=(p.form==='vault'?7.3:unit*1.36+1.22)*Math.max(1,1.1/aspect);
  }
  return {src,dir:dir.normalize(),span};
 }
 function resize(){
  const w=container.clientWidth,h=container.clientHeight;
  if(!w||!h)return;
  aspect=w/h;renderer.setSize(w,h,false);
  if(step>=0)extent=view().span;
  zoom();paint();
 }
 const gap=()=>Math.min(.48,Math.max(.22,Math.max(u.W,u.L)*.115));
 const observer=new ResizeObserver(resize);observer.observe(container);
 ctrl.addEventListener('change',()=>{if(!posing)paint()});
 ctrl.addEventListener('start',()=>{if(raf)finish()});
 let finish=()=>{};
 function show(i,selection=u){
  if(i===step&&selection===u&&i!==3)return;
  assembled=i===3&&step===3&&!assembled;
  cancelAnimationFrame(raf);raf=0;
  const initial=step===-1;
  if(!initial)f.highlight(u,false);
  if(selection!==u&&spread)f.shift(u,0);
  u=selection;step=i;
  selectUnit(u,i,assembled);
  canvas.dataset.opening=String(u.id);canvas.dataset.step=String(i+1);
  clear(extras);
  if(i===1)f.highlight(u,true);
  for(const m of f.batches)if(m.isLineSegments)m.material.opacity=i===0 ? .145:i===1 ? .34:.57;
  const end=view(),start=ctrl.target.clone();
  const direction=camera.position.clone().sub(start).normalize();
  const begin=extent/camera.zoom,prev=spread,next=i===3&&!assembled?gap():0;
  const planeStart=planes.map(q=>q.constant),limits=planes.map(()=>radius*4);
  const axes=[v(-1,0,0),v(1,0,0),v(0,-1,0),v(0,1,0)];
  if(i===3){
   axes[0]=u.along.clone().negate();axes[1]=u.along.clone();
   axes[2]=u.normal.clone().negate();axes[3]=u.normal.clone();
  }
  axes.push(v(0,0,-1),v(0,0,1));
  if(i===3){
   axes[5].crossVectors(u.along,u.normal).normalize();
   axes[4].copy(axes[5]).negate();
  }
  axes.forEach((n,j)=>{
   if(planes[j].normal.distanceTo(n)>.001)planeStart[j]=radius*4;
   planes[j].normal.copy(n);
  });
  if(i===2){
   const cut=section(f,u);
   extras.add(cut.group);ink.rays(u,cut);
   limits[4]=cut.z;
  }
  if(i===3){
   if(!assembled)ink.assembly(u,next);
   const margin=p.form==='vault'?1.16:p.form==='louver' ? .19:.42;
   planes.forEach(({normal},j)=>{
    const extent=j<2?u.L/2+margin:j>=4?u.W/2+.16:j===2?5*next+1.04:
      p.form==='vault'?2.27+next:p.form==='leaf'?1.88+next:p.form==='cone'?1.96:1.39;
    limits[j]=-normal.dot(u.origin)+extent;
   });
  }
  const startTime=performance.now();
  function pose(t){
   const a=t*t*(3-2*t);
   solar.visible=i===0;
   extras.visible=t>.87;
   ctrl.target.lerpVectors(start,end.src,a);
   const dir=direction.clone().lerp(end.dir,a);
   if(dir.lengthSq()<.0001)dir.copy(end.dir);
   camera.position.copy(ctrl.target).addScaledVector(dir.normalize(),520);
   camera.zoom=1;extent=begin*(1-a)+end.span*a;zoom();
   planes.forEach((q,j)=>{
    const origin=-q.normal.dot(u.origin);
    const far=origin+radius*2.3;
    const from=Math.min(far,planeStart[j]),to=Math.min(far,limits[j]);
    const k=to<from?1-(1-a)**3:a;
    q.constant=t===1?limits[j]:from*(1-k)+to*k;
   });
   const travel=next>0?Math.max(0,(t-.36)/.64):Math.min(1,t*1.65);
   const distance=prev+(next-prev)*travel*travel*(3-2*travel);
   if(distance!==spread){spread=distance;f.shift(u,distance)}
   posing=true;ctrl.update();posing=false;paint();
  }
  finish=()=>{cancelAnimationFrame(raf);raf=0;pose(1)};
  if(initial||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
  function tick(now){
   const t=Math.min(1,Math.max(0,(now-startTime)/1900));
   pose(t);raf=t<1?requestAnimationFrame(tick):0;
  }
  tick(startTime);
 }
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
 canvas.addEventListener('pointerup',e=>{
  if(step>1||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
  const b=canvas.getBoundingClientRect();
  raycaster.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
  const hits=raycaster.intersectObjects(f.batches.filter(m=>m.isMesh),false);
  for(const hit of hits){
   const n=hit.object.userData.ids[hit.faceIndex];
   if(n>=0){show(1,f.units[n]);break}
   if(!hit.object.material.transparent)break;
  }
 });
 resize();
 return {show,dispose(){
  observer.disconnect();cancelAnimationFrame(raf);ctrl.dispose();clear(scene);
  renderer.dispose();renderer.forceContextLoss();canvas.remove();
 }};
}
