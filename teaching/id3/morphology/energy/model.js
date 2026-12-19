import {controls} from './daylight.js?v=trim8';
import {transport} from './transport.js?v=trim8';
import * as T from '../../lib/three.module.min.js';
import {OrbitControls} from '../../lib/controls/OrbitControls.js';
import {v} from './fabric.js?v=trim8';
import {cutSolids} from './solids.js?v=trim8';
import {detailPlan,detailView,assemblyDetail} from './detail.js?v=trim8';
import {groundPlane} from './ground.js?v=cut7';
import {studyTools} from './study-tools.js?v=trim8';
import {supportView,alignNumbers,routeFrame} from './supports.js?v=trim8';
import {overlay} from './sections.js?v=trim8';
import {construct} from './building.js?v=trim8';

function clear(group){
 group.traverse(o=>{
  o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();
 });
 group.clear();
}

export async function study(container,p,selectUnit){
 const f=await construct(p);
 if(!container.isConnected){clear(f.building);return}
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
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
 const ground=groundPlane(f,p,planes);
 let caps=null,detail=null;
 function discardCaps(){
  caps?.userData.dispose();caps=null;delete canvas.dataset.caps;
 }
 function seal(settled=false){
  if(settled&&caps?.userData.localDetail)return;
  discardCaps();
  if(wide)return;
  // Include planes in transit as the section box closes over the detail.
  // A plane completely beyond the model can also discard it wholesale.
  const active=planes.filter(q=>q.intersectsBox(f.bounds));
  if(settled&&detail)caps=assemblyDetail(f,p,u,detail);
  else if(step===3)caps=cutSolids(f,u,planes);
  else if(active.length)caps=cutSolids(f,spread?u:null,planes);
  if(!caps)return;
  caps.userData.spread(spread);scene.add(caps);
  const faces=settled&&detail?caps.userData.caps?.children??[]:caps.children;
  canvas.dataset.caps=String(faces.filter(m=>m.isMesh).reduce((a,m)=>a+m.geometry.attributes.position.count/3,0));
 }
 scene.add(ground,key.target);
 for(const m of f.batches)if(m.isMesh){
  m.receiveShadow=true;m.castShadow=!m.material.transparent;m.material.clipShadows=false;
  if(!m.castShadow)m.material.opacity=({1:.39,2:.49,3:.52,5:.3,8:.22,24:.24,26:.18,35:.43})[p.modelId]||.23;
 }
 let inputFrame=0;
 const requestPaint=()=>{if(!inputFrame)inputFrame=requestAnimationFrame(paint);};
 const paint=()=>{
  if(inputFrame){cancelAnimationFrame(inputFrame);inputFrame=0;}
  if(wide)alignNumbers(extras,camera,canvas.clientHeight||600);
  ground.userData.syncCut();bounce.slice();
  renderer.render(scene,camera);
 };
 const bounce=transport(f,scene,paint,container,p.modelId,renderer.getContext().getParameter(renderer.getContext().MAX_3D_TEXTURE_SIZE),planes);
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
   key.castShadow=step!==3;
   key.intensity=step===3?2.2:shade?5.8:3.1;
   ambient.intensity=step===3?1.95:shade?(p.modelId===6?.34:.19):1.08;
   if(p.modelId===6)for(let j=0;j<f.batches.length;j++){
    const m=f.batches[j];
    if(m.isMesh&&m.material.transparent)m.material.opacity=shade?.08:.23;
   }
   if(step===3)key.position.copy(center).add(v(-12,19,15));
   renderer.shadowMap.needsUpdate=true;
   if(step===1&&u.pv){clear(extras);ink.rays(u,null,ui.pos,ui.light)}
   bounce.update(shade,ui.pos,shade&&step===2);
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
   if(p.modelId===6&&u.title==='Chapel clerestory'){
    // Look along the slot from inside the raked nave. Keep both the beam
    // soffit above the opening and the sun patch at the seats in the frame.
    src.copy(o).add(v(-4.4,-1.76,-.45));
    dir.set(-.55,-.095,1);span=Math.max(9.25,13/aspect);
   }
  }
  if(step===1&&u.pv){
   // Look across the incidence plane to read the normal and the beam separately.
   const acrossSun=v().crossVectors(u.normal,ui.pos);
   if(acrossSun.lengthSq()<.01)acrossSun.crossVectors(u.normal,u.along);
   dir=acrossSun.normalize().addScaledVector(u.normal,.65).add(v(0,.16,0));
   if(dir.y<.18)dir.y=.22;
   src.y+=.72;span=Math.max(8,unit*2.3)*Math.max(1,1.26/aspect);
  }
  if(detail)return detailView(detail,u,gap(),aspect);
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
 ctrl.addEventListener('change',()=>{if(!posing)requestPaint()});
 ctrl.addEventListener('start',()=>{if(raf)finish()});
 let finish=()=>{};
 function clipLimits(limits){
  if(!cutState?.enabled)return;
  const {k,t,sign}=cutState;
  limits[({x:0,y:2,z:4})[k]+(sign<0?1:0)]=sign*t;
 }
 // Copy only the installed glass triangles. A flat rectangle would also
 // outline the voids of arched windows and project beyond sloping reveals.
 function highlightOpening(){
  const coords=[],pt=v();
  for(const p of u.parts){
   if(!p.glazed)continue;
   const g=p.g,attr=g.attributes.position;
   for(let j=0;j<(g.index?.count??attr.count);j++){
    pt.fromBufferAttribute(attr,g.index?g.index.getX(j):j).applyMatrix4(p.m);
    coords.push(pt.x,pt.y,pt.z);
   }
  }
  if(!coords.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  const fill=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffa117,transparent:true,opacity:.28,
   depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,clippingPlanes:planes}));
  const edges=new T.LineSegments(new T.EdgesGeometry(g,25),new T.LineBasicMaterial({
   color:0xff9c0b,transparent:true,depthWrite:false,clippingPlanes:planes}));
  fill.renderOrder=5;edges.renderOrder=6;extras.add(fill,edges);
 }
 function chooseWindow(unit){
  if(raf)finish();
  // Keep the orbit, section and complete light field. Only a deliberate
  // window choice can change the object that the Assembly tab will open.
  u=unit;tools.anchor(u);
  canvas.dataset.opening=String(u.id);
  selectUnit(u,step,false);
  clear(extras);highlightOpening();paint();
 }
 function adjustCut(state){
  if(raf)finish();
  cutState=state;
  const limits=planes.map(()=>radius*4);
  clipLimits(limits);planes.forEach((plane,j)=>plane.constant=limits[j]);
  seal();
  paint();
 }
 function moveParts(d){
  if(d!==spread){f.shift(u,d);spread=d;caps?.userData.spread(d)}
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
  if(!sameInterior)discardCaps();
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
  if((i===1||i===2)&&!u.pv)highlightOpening();
  ground.userData.update(i,wide,u);
  if(wide)supportView(extras,f,u);
  ui.show(i,u);cutState=tools.show(u,i,wide,sameInterior);
  resize();
  if(i===3)tools.spacing(opening);
  for(const m of f.batches)if(m.isLineSegments&&!wide)m.material.opacity=i===0?.145:i===1||i===2?.34:.57;
  const planeStart=planes.map(q=>q.constant),limits=planes.map(()=>radius*4);
  detail=i===3&&!wide?detailPlan(f,p,u):null;
  const section=detail?.approach;
  const axes=section?section.map(q=>q.normal):[v(-1,0,0),v(1,0,0),v(0,-1,0),v(0,1,0),v(0,0,-1),v(0,0,1)];
  axes.forEach((n,j)=>{
   if(planes[j].normal.distanceTo(n)>.001)planeStart[j]=radius*4;
   planes[j].normal.copy(n);
   if(section)limits[j]=section[j].constant;
  });
  clipLimits(limits);
  if(sameInterior){
   // Do not call OrbitControls.update(), fit, or write any camera value.
   // This includes a hand-panned target and the user's current axon zoom.
   planes.forEach((q,j)=>q.constant=limits[j]);
   seal();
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
   // Isolate the connection before the camera settles. In a direct
   // load-to-pull transition the unclipped layers must already be present
   // before a panel moves outside the installed section box.
   const isolated=!!detail&&t>=(next>0?.55:.8);
   const travel=next>0?Math.max(0,(t-.55)/.45):Math.min(1,t*1.65);
   const d=prev+(next-prev)*travel*travel*(3-2*travel);
   if(d!==spread)moveParts(d);
   seal(isolated);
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
  const occluder=caps?raycaster.intersectObjects(caps.children.filter(m=>m.isMesh),false)[0]?.distance:undefined;
  for(const hit of hits){
   if(planes.some(plane=>plane.distanceToPoint(hit.point)<-.0001))continue;
   // The plane cap is opaque too, so do not pick a window hidden behind it.
   if(occluder<hit.distance-.0001)break;
   const n=hit.object.userData.ids[hit.faceIndex];
   if(n>=0){
    if(!u.pv&&step>0)chooseWindow(f.units[n]);
    else show(1,f.units[n]);
    break;
   }
   if(!hit.object.material.transparent)break;
  }
 });
 resize();
 return {show,dispose(){
  cancelAnimationFrame(inputFrame);
  discardCaps();cancelAnimationFrame(spacingFrame);ghost.forEach(m=>m.dispose());original.forEach(m=>m.dispose());bounce.dispose();observer.disconnect();cancelAnimationFrame(raf);ctrl.dispose();clear(scene);
  renderer.dispose();renderer.forceContextLoss();canvas.remove();
 }};
}
