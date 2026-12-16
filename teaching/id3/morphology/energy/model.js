import {controls} from './daylight.js?v=build6';
import {transport} from './transport.js?v=build6';
import * as T from '../../lib/three.module.min.js';
import {OrbitControls} from '../../lib/controls/OrbitControls.js';
import {v} from './fabric.js?v=build6';
import {studyTools} from './study-tools.js?v=build6';
import {supportView,alignNumbers,routeFrame} from './supports.js?v=build6';
import {overlay} from './sections.js?v=build6';
import {construct} from './building.js?v=build6';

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
 let u=f.defaultUnit,step=-1,raf=0,down,extent=12,spread=0,aspect=1,wide=false,posing=false,spacingFrame=0,cutState;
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
 const paint=()=>{
  if(wide)alignNumbers(extras,camera,canvas.clientHeight||600);
  renderer.render(scene,camera);
 };
 const bounce=transport(f,scene,paint,container,p.modelId,renderer.getContext().getParameter(renderer.getContext().MAX_3D_TEXTURE_SIZE));
 let drag=false;
 const original=f.batches.map(m=>m.material);
 const ghost=f.batches.map(m=>m.isMesh?new T.MeshBasicMaterial({color:0x69878a,depthWrite:false,transparent:true,opacity:m.material.transparent?.008:.027,side:T.FrontSide}):new T.LineBasicMaterial({color:0x587174,transparent:true,depthWrite:false,opacity:.036}));
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tools=studyTools(container,f,adjustCut,setSpace,load=>show(3,u,load));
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
   const shade=!u.pv&&(step===1||step===2),local=u.pv&&step===1;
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
   if(step===1&&u.pv){clear(extras);ink.rays(u,null,ui.pos,ui.light)}
   bounce.update(shade?u:null,ui.pos,shade&&step===2);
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
  if((step===1||step===2)&&!u.pv){
   const base=u.floor??0;
   src.y=o.y-Math.max(.3,Math.min(3.5,(o.y-base)*.48));
   if(Math.abs(u.normal.y)<.6)src.addScaledVector(u.normal,-1.9);
   dir=across?v(1,.36,side*.46):v(side*.46,.36,1);
   span=Math.max(6,unit*1.55,(o.y-base)*1.29)*Math.max(1,1.05/aspect);
  }
  if(step===1&&u.pv){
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
   src.addScaledVector(u.normal,gap()*1.08);
   span=(p.form==='vault'?7.3:unit*1.25+(u.pv?1.72:1.22))*Math.max(1,1.1/aspect);
  }
  if(wide){
   const frame=routeFrame(u);
   frame.span*=Math.max(1,1.15/aspect);
   return frame;
  }
  return {src,dir:dir.normalize(),span};
 }
 function resize(){
  const tray=container.querySelector('.en-tools');
  const margin=tray.hidden?0:tray.offsetHeight+20;
  const w=container.clientWidth,h=container.clientHeight-margin;
  if(!w||h<=0||h===canvas.clientHeight&&canvas.width===Math.floor(w*renderer.getPixelRatio())&&canvas.height===Math.floor(h*renderer.getPixelRatio()))return;
  canvas.style.height=h+'px';
  aspect=w/h;renderer.setSize(w,h,false);
  zoom();paint();
 }
 const gap=()=>Math.min(.48,Math.max(.22,Math.max(u.W,u.L)*.115));
 const observer=new ResizeObserver(resize);observer.observe(container);observer.observe(container.querySelector(".en-tools"));
 ctrl.addEventListener('change',()=>{if(!posing)paint()});
 ctrl.addEventListener('start',()=>{if(raf)finish()});
 let finish=()=>{};
 function clipLimits(limits){
  if(!cutState?.enabled)return;
  const {k,t,sign}=cutState;
  limits[({x:0,y:2,z:4})[k]+(sign<0?1:0)]=sign*t;
 }
 function adjustCut(state){
  if(raf)finish();
  cutState=state;
  const limits=planes.map(()=>radius*4);
  clipLimits(limits);planes.forEach((plane,j)=>plane.constant=limits[j]);
  paint();
 }
 function moveParts(d){
  if(d!==spread){f.shift(u,d);spread=d}
  tools.spacing(d/gap());
  if(step===3&&!wide){
   clear(extras);
   if(d>.001)ink.assembly(u,d);
  }
 }
 function setSpace(n,animate){
  if(step!==3)return;
  if(wide){show(3,u,false,n);return}
  if(raf)finish();
  cancelAnimationFrame(spacingFrame);
  const from=spread,to=n*gap(),start=performance.now();
  function frame(now){
   const t=animate&&!reduced()?Math.min(1,(now-start)/1050):1;
   moveParts(from+(to-from)*t*t*(3-2*t));paint();
   spacingFrame=t<1?requestAnimationFrame(frame):0;
  }
  frame(start);
 }
 function show(i,selection=u,load=i===3&&selection.pv&&!!selection.load?.length,opening=0){
  if(i===step&&selection===u&&wide===load&&i!==3)return;
  if(i===3&&step===3&&wide===load&&selection===u)return;
  const initial=step===-1,sameInterior=!selection.pv&&selection===u&&(step===1||step===2)&&(i===1||i===2);
  cancelAnimationFrame(raf);cancelAnimationFrame(spacingFrame);raf=spacingFrame=0;
  if(!initial&&u.pv)f.highlight(u,false);
  if(selection!==u&&spread){f.shift(u,0);spread=0}
  u=selection;step=i;wide=!!load;
  f.batches.forEach((m,j)=>m.material=wide?ghost[j]:original[j]);
  selectUnit(u,i,wide);
  canvas.dataset.opening=String(u.id);
  canvas.dataset.step=String(u.pv&&i===3?3:i+1);
  canvas.dataset.mode=wide?'load':i===3?'assembly':i===2?'beams':i===0?'building':u.pv?'array':'aperture';
  clear(extras);
  if(i===1&&u.pv)f.highlight(u,true);
  if((i===1||i===2)&&!u.pv){
   const frame=new T.BufferGeometry().setFromPoints([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([s,t])=>u.at(s*u.L/2,.071,t*u.W/2)));
   extras.add(new T.Line(frame,new T.LineBasicMaterial({color:0xee9d19,clippingPlanes:planes})));
  }
  if(wide)supportView(extras,f,u);
  ui.show(i,u);cutState=tools.show(u,i,wide);
  resize();
  if(i===3)tools.spacing(opening);
  for(const m of f.batches)if(m.isLineSegments&&!wide)m.material.opacity=i===0?.145:i===1||i===2?.34:.57;
  const planeStart=planes.map(q=>q.constant),limits=planes.map(()=>radius*4);
  const axes=[v(-1,0,0),v(1,0,0),v(0,-1,0),v(0,1,0),v(0,0,-1),v(0,0,1)];
  if(i===3&&!wide){
   axes[0]=u.along.clone().negate();axes[1]=u.along.clone();
   axes[2]=u.normal.clone().negate();axes[3]=u.normal.clone();
   axes[5].crossVectors(u.along,u.normal).normalize();axes[4].copy(axes[5]).negate();
  }
  axes.forEach((n,j)=>{
   if(planes[j].normal.distanceTo(n)>.001)planeStart[j]=radius*4;
   planes[j].normal.copy(n);
  });
  if(i===3&&!wide){
   const margin=u.title==="Photovoltaic louver"?.085:p.form==='vault'?1.16:p.form==='louver'?.19:.42;
   planes.forEach(({normal},j)=>{
    const marginInside=p.form==='vault'?2.27:p.form==='leaf'?1.88:p.form==='cone'?1.96:u.pv?2.35:1.39;
    const reach=j<2?u.L/2+margin:j>=4?u.W/2+.16:j===2?5*gap()+1.04:marginInside;
    limits[j]=-normal.dot(u.origin)+reach;
   });
  }
  clipLimits(limits);
  if(sameInterior){
   // Do not call OrbitControls.update(), fit, or write any camera value.
   // This includes a hand-panned target and the user's current axon zoom.
   planes.forEach((q,j)=>q.constant=limits[j]);
   solar.visible=false;extras.visible=true;
   illuminate();return;
  }
  const end=view(),start=ctrl.target.clone();
  const direction=camera.position.clone().sub(start).normalize();
  const begin=camera===perspective?camera.position.distanceTo(start)*2*Math.tan(Math.PI*21/180):extent/camera.zoom,prev=spread,next=i===3&&!wide?gap()*opening:0;
  illuminate();
  const startTime=performance.now();
  function pose(t){
   const a=t*t*(3-2*t);
   solar.visible=i===0;extras.visible=t>.62;
   ctrl.target.lerpVectors(start,end.src,a);
   const dir=direction.clone().lerp(end.dir,a);
   if(dir.lengthSq()<.0001)dir.copy(end.dir);
   camera.zoom=1;extent=begin*(1-a)+end.span*a;zoom();
   camera.position.copy(ctrl.target).addScaledVector(dir.normalize(),distance());
   planes.forEach((q,j)=>{
    const far=-q.normal.dot(u.origin)+radius*2.3;
    const from=Math.min(far,planeStart[j]),to=Math.min(far,limits[j]);
    const k=to<from?1-(1-a)**3:a;
    q.constant=t===1?limits[j]:from*(1-k)+to*k;
   });
   const travel=next>0?Math.max(0,(t-.36)/.64):Math.min(1,t*1.65);
   const d=prev+(next-prev)*travel*travel*(3-2*travel);
   if(d!==spread)moveParts(d);
   if(t===1)renderer.shadowMap.needsUpdate=true;
   posing=true;ctrl.update();posing=false;paint();
  }
  finish=()=>{cancelAnimationFrame(raf);raf=0;pose(1)};
  if(initial||reduced()){finish();return}
  function tick(now){
   const t=Math.min(1,Math.max(0,(now-startTime)/1700));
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
  if(step>2||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
  const b=canvas.getBoundingClientRect();
  raycaster.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
  const hits=raycaster.intersectObjects(f.batches.filter(m=>m.isMesh),false);
  for(const hit of hits){
   if(planes.some(plane=>plane.distanceToPoint(hit.point)<-.0001))continue;
   const n=hit.object.userData.ids[hit.faceIndex];
   if(n>=0){show(step===2?2:1,f.units[n]);break}
   if(!hit.object.material.transparent)break;
  }
 });
 resize();
 return {show,dispose(){
  cancelAnimationFrame(spacingFrame);ghost.forEach(m=>m.dispose());original.forEach(m=>m.dispose());bounce.dispose();observer.disconnect();cancelAnimationFrame(raf);ctrl.dispose();clear(scene);
  renderer.dispose();renderer.forceContextLoss();canvas.remove();
 }};
}
