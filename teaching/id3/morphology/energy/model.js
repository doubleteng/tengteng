import {controls} from './daylight.js?v=site5';
import {transport} from './transport.js?v=site5';
import * as T from '../../lib/three.module.min.js';
import {OrbitControls} from '../../lib/controls/OrbitControls.js';
import {v} from './fabric.js?v=site5';
import {section,sectionPlane,overlay} from './sections.js?v=site5';
import {construct} from './building.js?v=site5';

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
 const ortho=new T.OrthographicCamera(-1,1,1,-1,.03,2000);
 const perspective=new T.PerspectiveCamera(42,1,.03,2000);
 let camera=perspective;camera.position.set(0,0,20);
 const ctrl=new OrbitControls(camera,canvas);
 ctrl.enablePan=true;ctrl.minZoom=.25;ctrl.maxZoom=24;
 const ambient=new T.HemisphereLight(0xfffef3,0xdbe2ff,1.98),key=new T.DirectionalLight(0xfff5df,1.91);
 key.position.set(-6,9,5);
 const extras=new T.Group(),solar=new T.Group();
 scene.add(ambient,key,f.building,extras,solar);
 overlay(solar,p,f).globe();
 extras.name='analysis';
 const ink=overlay(extras,p,f);
 const center=f.bounds.getCenter(v()),size=f.bounds.getSize(v());
 const radius=Math.max(Math.hypot(size.x,size.z)*.62,size.y*1.24);
 const planes=[v(-1,0,0),v(1,0,0),v(0,-1,0),v(0,1,0),v(0,0,-1),v(0,0,1)].map(n=>new T.Plane(n,1000));
 for(const m of f.batches)m.material.clippingPlanes=planes;
 const raycaster=new T.Raycaster();
 let u=f.defaultUnit,step=-1,raf=0,down,extent=12,spread=0,aspect=1,assembled=false,posing=false;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);
 key.shadow.bias=-.000065;key.shadow.normalBias=.012;
 key.color.set(0xfff0d5);
 const ground=new T.Mesh(new T.PlaneGeometry(radius*3,radius*3),new T.ShadowMaterial({opacity:.38}));
 ground.rotation.x=-Math.PI/2;ground.position.set(center.x,Math.max(0,f.bounds.min.y)-.015,center.z);ground.receiveShadow=true;
 scene.add(ground,key.target);
 for(const m of f.batches)if(m.isMesh){
  m.receiveShadow=true;m.castShadow=!m.material.transparent;m.material.clipShadows=false;
  if(!m.castShadow)m.material.opacity=({1:.39,2:.49,3:.52,5:.3,8:.22,24:.24,26:.18,35:.43})[p.modelId]||.23;
 }
 const paint=()=>renderer.render(scene,camera);
 const bounce=transport(f,scene,paint,container,p.modelId);
 let cut,drag=false;
 const ui=controls(container,p,f,solar,illuminate,axon=>{
   if(raf)finish();
   const dst=axon?ortho:perspective;if(dst===camera)return;
   const dir=camera.position.clone().sub(ctrl.target);
   extent=camera===ortho?extent/camera.zoom:dir.length()*2*Math.tan(21*Math.PI/180);
   camera=dst;ctrl.object=dst;camera.zoom=1;
   camera.position.copy(ctrl.target).addScaledVector(dir.normalize(),distance());
   zoom();ctrl.update();paint();
 });
 function illuminate(){
   const local=step===1||step===2,shade=local&&!u.pv;
   const reach=local?Math.max(10,u.L*2,u.W*2):radius*1.2;
   key.target.position.copy(local?u.origin:center);
   key.position.copy(key.target.position).addScaledVector(ui.pos,radius*2+50);
   Object.assign(key.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:.1,far:radius*5+120});
   key.shadow.camera.updateProjectionMatrix();
   ground.visible=step===0;key.castShadow=step!==3;
   key.intensity=step===3?2.2:shade?5.8:3.1;
   ambient.intensity=step===3?1.95:shade?.19:1.08;
   if(step===3)key.position.copy(center).add(v(-12,19,15));
   renderer.shadowMap.needsUpdate=true;
   if(step===2&&cut){
    if(u.pv){clear(extras);ink.rays(u,null,ui.pos,ui.light)}
    else if(!cut.group){cut=section(f,u);extras.add(cut.group)}
   }
   bounce.update(shade?u:null,ui.pos,step===2?cut?.z:null);
   paint();
 }
 function distance(){return camera===ortho?520:extent/(2*Math.tan(21*Math.PI/180))}

 const zoom=()=>{
  const a=extent*.5;
  camera.aspect=aspect;camera.top=a;camera.bottom=-a;camera.right=a*aspect;camera.left=-camera.right;
  camera.updateProjectionMatrix();
 };
 function view(){
  const o=u.origin,across=Math.abs(u.normal.z)>.8,side=(across?u.normal.z:u.normal.x)>.05?1:-1;
  const src=step===0?center.clone():o.clone(),unit=Math.max(u.L,u.W);
  let dir=v(-.83,.62,1),span=radius*Math.max(2.04,2.48/aspect);
  if(step===0){
   src.y=radius*.27;
   if(p.modelId===34)dir.x=1.26;
   if(p.modelId===28||p.modelId===37)dir=v(-.33,.51,1);
  }
  if(step===1&&!u.pv){
   const base=u.floor??0;
   src.y=o.y-Math.max(.3,Math.min(3.5,(o.y-base)*.48));
   if(Math.abs(u.normal.y)<.6)src.addScaledVector(u.normal,-1.9);
   dir=across?v(1,.36,side*.46):v(side*.46,.36,1);
   span=Math.max(6,unit*1.55,(o.y-base)*1.29)*Math.max(1,1.05/aspect);
  }
  if(step===1&&u.pv){
   dir=v(side*.87,Math.abs(u.normal.x)>.85 ? .54:1.45,1);
   span=Math.max(7,unit*3.22)*Math.max(1,1.12/aspect);
  }
  if(step===2&&!u.pv){
   dir=across?v(1,.023,.014):v(.014,.023,1);
   const base=u.pv?o.y-4.3:p.form==='grid'?8.75:u.floor??(p.form==='lens'?-6:0);
   const top=o.y+Math.max(u.pv?4.85:5.3,u.L*.62+3.1);
   src.y=(top+base)*.5;
   if(Math.abs(u.normal.y)<.6)src.addScaledVector(u.normal,-Math.min(3.15,(u.reach||6)*.39));
   span=Math.max((top-base)*1.14,(u.pv?9:12)/aspect);
  }
  if(step===2&&u.pv){
   // Look across the incidence plane to read the normal and the beam separately.
   const acrossSun=v().crossVectors(u.normal,ui.pos);
   if(acrossSun.lengthSq()<.01)acrossSun.crossVectors(u.normal,u.along);
   dir=acrossSun.normalize().addScaledVector(u.normal,.65).add(v(0,.16,0));
   if(dir.y<.18)dir.y=.22;
   src.y+=.72;span=Math.max(8,unit*2.3)*Math.max(1,1.26/aspect);
  }
  if(step===3){
   dir=u.normal.clone().multiplyScalar(.86).addScaledVector(u.along,u.along.y<0?-.48:.48);
   dir.addScaledVector(v().crossVectors(u.along,u.normal),1.12);
   if(Math.abs(u.normal.y)>.98)dir.x=-.62;
   if(!assembled)src.addScaledVector(u.normal,gap()*1.64);
   span=(p.form==='vault'?7.3:unit*1.25+(u.pv?1.72:1.22))*Math.max(1,1.1/aspect);
  }
  if(step===3&&assembled&&u.pv){
   // Pull back to the installed bay, looking up at roof supports from below.
   const overhead=u.normal.y>.45;
   const depth=overhead?Math.min(6,Math.max(2,(o.y-(u.base||0))*.68)):1;
   src.y-=depth*.35;
   dir=u.normal.clone().multiplyScalar(overhead?.36:1).addScaledVector(u.along,.57).addScaledVector(v().crossVectors(u.along,u.normal),1.28);
   span=Math.max(7,depth*1.75,unit*3.8)*Math.max(1,1.1/aspect);
  }
  return {src,dir:dir.normalize(),span};
 }
 function resize(){
  const w=container.clientWidth,h=container.clientHeight;
  if(!w||!h)return;
  aspect=w/h;renderer.setSize(w,h,false);
  if(step>=0&&!raf){
   const d=camera.position.clone().sub(ctrl.target).normalize();
   extent=view().span;camera.position.copy(ctrl.target).addScaledVector(d,distance());
  }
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
  if((i===1||i===2||assembled)&&u.pv)f.highlight(u,true);
  if(i===1&&!u.pv){
   const frame=new T.BufferGeometry().setFromPoints([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([s,t])=>u.at(s*u.L/2,.071,t*u.W/2)));
   extras.add(new T.Line(frame,new T.LineBasicMaterial({color:0xee9d19})));
  }
  ui.show(i,u);
  for(const m of f.batches)if(m.isLineSegments)m.material.opacity=i===0 ? .145:i===1 ? .34:.57;
  const end=view(),start=ctrl.target.clone();
  const direction=camera.position.clone().sub(start).normalize();
  const begin=camera===perspective?camera.position.distanceTo(start)*2*Math.tan(Math.PI*21/180):extent/camera.zoom,prev=spread,next=i===3&&!assembled?gap():0;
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
   cut=sectionPlane(u);
   if(!u.pv)limits[cut.axis==='x'?0:4]=cut.z;
  }
  if(i===3){
   if(!assembled)ink.assembly(u,next);
   const margin=u.title==="Photovoltaic louver"?.085:p.form==='vault'?1.16:p.form==='louver' ? .19:.42;
   planes.forEach(({normal},j)=>{
    const extent=j<2?u.L/2+margin:j>=4?u.W/2+.16:j===2?5*next+1.04:
      p.form==='vault'?2.27+next:p.form==='leaf'?1.88+next:p.form==='cone'?1.96:u.pv?2.35:1.39;
    const context=u.pv&&assembled?(j===3?6:j===2?1.5:j===4?0:3.2):0;
    limits[j]=-normal.dot(u.origin)+Math.max(extent,context);
   });
  }
  if(i===1&&!u.pv){
   const axis=sectionPlane(u).axis;
   limits[axis==='x'?0:4]=u.origin[axis]+Math.max(.58,.49*u.W);
  }
  illuminate();
  const startTime=performance.now();
  function pose(t){
   const a=t*t*(3-2*t);
   solar.visible=i===0;
   extras.visible=t>.87;
   ctrl.target.lerpVectors(start,end.src,a);
   const dir=direction.clone().lerp(end.dir,a);
   if(dir.lengthSq()<.0001)dir.copy(end.dir);

   camera.zoom=1;extent=begin*(1-a)+end.span*a;zoom();
   camera.position.copy(ctrl.target).addScaledVector(dir.normalize(),camera===ortho?520:extent/(2*Math.tan(21*Math.PI/180)));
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
   if(t===1)renderer.shadowMap.needsUpdate=true;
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
 canvas.addEventListener('pointerdown',e=>{
  if(step===0&&ui.pick(camera,e.clientX,e.clientY,true)){
   drag=true;down=null;canvas.setPointerCapture(e.pointerId);e.stopImmediatePropagation();
  }
 },true);
 canvas.addEventListener('pointermove',e=>{if(drag)ui.pick(camera,e.clientX,e.clientY,false)});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=false,true);
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
 canvas.addEventListener('pointerup',e=>{
  if(step>1||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
  const b=canvas.getBoundingClientRect();
  raycaster.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
  const hits=raycaster.intersectObjects(f.batches.filter(m=>m.isMesh),false);
  for(const hit of hits){
   if(planes.some(plane=>plane.distanceToPoint(hit.point)<-.0001))continue;
   const n=hit.object.userData.ids[hit.faceIndex];
   if(n>=0){show(1,f.units[n]);break}
   if(!hit.object.material.transparent)break;
  }
 });
 resize();
 return {show,dispose(){
  bounce.dispose();observer.disconnect();cancelAnimationFrame(raf);ctrl.dispose();clear(scene);
  renderer.dispose();renderer.forceContextLoss();canvas.remove();
 }};
}
