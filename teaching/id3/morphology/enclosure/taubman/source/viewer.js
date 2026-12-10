import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const study=window.TAUBMAN_STUDY, $=id=>document.getElementById(id);
const els={box:$('model-box'),loading:$('loading'),stages:$('stages'),viewer:document.querySelector('.viewer')};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.015,1000);
const canvas=document.createElement('canvas');canvas.tabIndex=0;canvas.setAttribute('aria-label','Three-dimensional wall model. Drag to orbit or use the arrow keys. Use plus or minus to zoom.');els.box.append(canvas);
let renderer=null;
try{
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
}catch(_){canvas.remove()}
const softwareCanvas=renderer?null:document.createElement('canvas');
if(softwareCanvas){softwareCanvas.tabIndex=0; softwareCanvas.setAttribute('aria-label',canvas.getAttribute('aria-label'));els.box.append(softwareCanvas)}
const surface=renderer?canvas:softwareCanvas, controls=new OrbitControls(camera,surface);controls.enablePan=true;controls.enableDamping=false;controls.screenSpacePanning=true;controls.zoomSpeed=.83;
scene.add(new THREE.HemisphereLight(0xffffff,0xc1c4b4,1.82));const sun=new THREE.DirectionalLight(0xfffcf1,2.28);sun.position.set(-4,9,7);scene.add(sun);const fill=new THREE.DirectionalLight(0xe9f5ff,1.1);fill.position.set(4,2,-4);scene.add(fill);
if(renderer){const pm=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(renderer);scene.environment=pm.fromScene(room,.05).texture;room.dispose();pm.dispose()}
const loader=new GLTFLoader(), ray=new THREE.Raycaster(),assetCache=new Map();
const svgNS='http://www.w3.org/2000/svg', overlay=document.createElementNS(svgNS,'svg');overlay.classList.add('model-labels');overlay.setAttribute('aria-hidden','true');els.box.append(overlay);let showLabels=true;
let veilHidden=false,backView=false,joined=false,fixClose=false;
const annotations=[
 {dims:[[[9,40.3,1.5],[36,40.3,1.5],'27′ structural bay']],keys:[[[41,32,1.74],'ETFE screen',45,-8],[[41,14,.26],'Opaque belt',45,-6],[[41,5,-1.98],'Recessed base',45,8]]},
 {dims:[[[0,-.6,.4],[27,-.6,.4],'27′ structural bay'],[[9,9.55,1.96],[18,9.55,1.96],'9′'],[[18.44,6,1.96],[18.44,9,1.96],'3′']],keys:[[[13.5,7.4,.01],'Midpoint girt',-63,-48]]},
 {dims:[],keys:[[[8,2.8,2.24],'Exterior face',35,-11],[[4.6,2.76,.25],'Insulating core',-10,-36],[[1.2,1.8,-2.0],'Interior liner',-48,-30]]},
 {dims:[],keys:[[[4.5,4.55,.09],'Typical fixing',11,-43],[[9,6.15,.02],'Vertical girt',35,-14],[[0,5.9,-1.02],'Primary frame',-32,-26]]}
];
const project=(v,w,h)=>{const p=new THREE.Vector3(...v).multiplyScalar(.3048).add(registration[stage]).project(camera);return [(p.x+1)*w/2,(1-p.y)*h/2,p.z]};
function sv(type,att){const a=document.createElementNS(svgNS,type);Object.entries(att).forEach(([k,v])=>a.setAttribute(k,String(v)));return a}
function findRoles(roles,fn){if(!active)return;for(const node of active.children){if(roles.includes(node.userData?.role))fn(node)}}
function drawLabels(){
 overlay.replaceChildren();if(!showLabels||!active||!home||flight)return;const w=els.box.clientWidth,h=els.box.clientHeight;if(w<80||h<80)return;overlay.setAttribute('viewBox','0 0 '+w+' '+h);
 let shape=annotations[stage];if(stage===0&&veilHidden)shape={...shape,keys:[[[40,31,-.12],'Clerestory',45,-8],...shape.keys.slice(1)]};
 if(stage===1&&backView)shape={...shape,keys:[[[13.5,7.4,-.45],'Intermediate girt',-51,-26]]};
 if(stage===2&&joined)shape={dims:[],keys:[[[8.9,2.84,.21],'Bonded panel',45,-22]]};
 if(stage===3&&fixClose)shape={dims:[],keys:[[[4.5,4.43,.09],'Fastener',7,-31],[[4.68,4.57,.11],'Concealed clip',35,-13]]};
 const occupied=[];const thin=w<420;const fs=thin?9:11;const box=(label,x,y,minY=39)=>{const width=label.length*(fs*.53)+10;x=THREE.MathUtils.clamp(x,width/2+4,w-width/2-4);y=THREE.MathUtils.clamp(y,minY,h-46);
 for(let tries=0;tries<3&&occupied.some(a=>Math.abs(a.x-x)<(a.width+width)*.5+2&&Math.abs(a.y-y)<16);tries++)y=THREE.MathUtils.clamp(y+17,minY,h-40);
 occupied.push({x,y,width});const rect=sv('rect',{x:x-width/2,y:y-8,width,height:16,rx:2,fill:'#f9faf2','fill-opacity':.9});overlay.append(rect);const t=sv('text',{x,y:y+.4,'dominant-baseline':'middle','text-anchor':'middle',fill:'#344846','font-size':fs,'font-weight':560});t.textContent=label;overlay.append(t);return [x,y]};
 const line=(x1,y1,x2,y2,cl='#586a63')=>{overlay.append(sv('line',{x1,y1,x2,y2,stroke:cl,'stroke-width':1,'stroke-opacity':.78}))};
 for(const [v1,v2,label] of shape.dims){const a=project(v1,w,h),b=project(v2,w,h);if(Math.abs(a[2])>1||Math.abs(b[2])>1||[a,b].some(v=>v[0]<0||v[0]>w||v[1]<30||v[1]>h-31))continue;const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);if(d<10)continue;line(a[0],a[1],b[0],b[1]);for(const q of [a,b])line(q[0]-dy/d*3,q[1]+dx/d*3,q[0]+dy/d*3,q[1]-dx/d*3);box(label,(a[0]+b[0])/2,(a[1]+b[1])/2+(label==='3′'?0:-2))}
 for(const [v,label,ox,oy] of shape.keys){const p=project(v,w,h);if(Math.abs(p[2])>1||p[0]<3||p[0]>w-3||p[1]<22||p[1]>h-30)continue;const x=THREE.MathUtils.clamp(p[0]+ox*(thin?.72:1),label.length*fs*.29+6,w-label.length*fs*.29-6),y=THREE.MathUtils.clamp(p[1]+oy,43,h-47);const stop=box(label,x,y),ln=sv('line',{x1:p[0],y1:p[1],x2:stop[0],y2:stop[1],stroke:'#556b60','stroke-width':1});overlay.insertBefore(ln,overlay.firstChild);overlay.append(sv('circle',{cx:p[0],cy:p[1],r:2.05,fill:'#405851'}))}
}
$('labels').onclick=()=>{showLabels=!showLabels;$('labels').setAttribute('aria-pressed',String(showLabels));drawLabels()};
let stage=0,serial=0,active=null,manifest=null,selection=null,activeMaterials=[],lastClick=null,home=null;
const standalone=window.TAUBMAN_EMBED||null, asset=name=>standalone?.images?.[name]||('assets/'+name);
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const setStatus=t=>{els.loading.hidden=!t;els.loading.textContent=t};
function getSceneData(file){
 if(!assetCache.has(file))assetCache.set(file,(async()=>{let ab;
   if(standalone){let b64=standalone.models[file];if(!b64)throw Error('Missing embedded model');ab=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer}
   else {let r=await fetch(asset(file));if(!r.ok)throw Error('Model unavailable');ab=await r.arrayBuffer()}
   const parsed=await loader.parseAsync(ab,'');return parsed.scene;
 })().catch(e=>{assetCache.delete(file);throw e}));
 return assetCache.get(file);
}
function getMeshMeta(obj){
 let current=obj;
 while(current&&current!==scene){const data=current.userData||{};if(data.title||data.description||data.role)return data;current=current.parent}
 return {title:obj.name.replace(/_/g,' ')}
}
function clearSelection(){
 for(const [n,m,temp] of activeMaterials){n.material=m;for(const t of temp)t.dispose()}
 activeMaterials=[];selection=null;$('selection').hidden=true;render();
}
function choose(o){
 clearSelection();if(!o)return;
 selection=o;const meta=getMeshMeta(o);$('part-title').textContent=meta.title||meta.role||o.name;$('part-description').textContent=meta.description||'';$('selection').hidden=false;
 const old=o.material,temp=(Array.isArray(old)?old:[old]).map(m=>{const c=m.clone(); if(c.emissive){c.emissive.set(0xf0a544);c.emissiveIntensity=.37}return c});o.material=Array.isArray(old)?temp:temp[0];activeMaterials.push([o,old,temp]);render();
}
function visibleToRoot(n){while(n){if(!n.visible)return false;n=n.parent}return true}
function selectAt(event){
 if(!controls.enabled||flight||!active||!lastClick||Math.hypot(event.clientX-lastClick.x,event.clientY-lastClick.y)>5)return;
 const r=surface.getBoundingClientRect(),p=new THREE.Vector2(((event.clientX-r.left)/r.width)*2-1,-((event.clientY-r.top)/r.height)*2+1);
 ray.setFromCamera(p,camera);const hit=ray.intersectObject(active,true).find(x=>x.object.isMesh&&visibleToRoot(x.object)&&!x.object.userData.ignorePick);choose(hit?.object||null);
}
surface.addEventListener('pointerdown',e=>lastClick={x:e.clientX,y:e.clientY});surface.addEventListener('pointerup',selectAt);
$('clear-selection').onclick=clearSelection;
function render(){
 if(renderer)renderer.render(scene,camera);else drawSoftware();drawLabels();
}
controls.addEventListener('change',()=>{if(!settingView)render()});
function resize(){
 const r=els.box.getBoundingClientRect();if(!r.width||!r.height)return;camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
 if(renderer)renderer.setSize(r.width,r.height,false);else{softwareCanvas.width=Math.round(r.width*Math.min(window.devicePixelRatio||1,1.5));softwareCanvas.height=Math.round(r.height*Math.min(window.devicePixelRatio||1,1.5))}
 if(active&&home&&!home.userMoved&&!flight&&requested===stage)fit(false);else render();
}
const foot=0.3048;
// All study models share the real bay origin. The panel demonstration happens at
// the extracted middle unit, 1.75 ft in front of its installed position.
const registration=[[0,0,0],[9,9,0],[18,15,1.75],[18,13.5,0]].map(v=>new THREE.Vector3(...v).multiplyScalar(foot));
const models=new Map();
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
let flight=null, requested=0, frameNumber=0, settingView=false;
function worldPoint(values,i){return new THREE.Vector3(...values).add(registration[i])}
function getRecord(index,model){
 if(models.has(index))return models.get(index);
 const originals=new Map();
 model.traverse(n=>{if(n.isMesh)for(const m of Array.isArray(n.material)?n.material:[n.material]){
   if(!originals.has(m))originals.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});
 }});
 const r={index,model,originals,open:1,seat:0,alpha:0};
 model.position.copy(registration[index]);model.visible=false;
 models.set(index,r);scene.add(model);
 if(softwareCanvas)r.parts=softwareParts(model);
 return r;
}
function opacity(r,a){
 r.alpha=a;r.model.visible=a>.001;
 for(const [m,base] of r.originals){
   m.transparent=base.transparent||a<.998;m.opacity=base.opacity*a;
   m.depthWrite=a>.998&&base.depthWrite;
 }
}
function articulate(r,open=1,seat=0){
 r.open=open;r.seat=seat;r.model.position.copy(registration[r.index]);
 if(r.index===2)r.model.position.z-=seat*1.75*foot;
 for(const n of r.model.children){
   const k=n.userData.role,s=1-open;
   if(r.index===1&&k==='focus')n.position.z=-1.75*foot*s;
   if(r.index===2&&k==='inner')n.position.set(1.15,-.12,1.97).multiplyScalar(foot*s);
   if(r.index===2&&k==='outer')n.position.set(-1.15,.12,-1.969).multiplyScalar(foot*s);
   if(r.index===3&&k==='installed')n.position.set(0,.26*Math.sin(Math.PI*open)*foot,-1.7*s*foot);
   if(r.index===3&&k==='fixing'){
     // In this study, the fastener travel is diagrammatic. The clip stays on its girt.
     n.traverse(child=>{if(child.isMesh&&child.material.name==='Fasteners')child.position.z=.22*Math.sin(Math.PI*open)*foot});
   }
 }
 r.model.updateMatrixWorld(true);
}
function homeView(index){
 const entry=manifest.stages[index], target=worldPoint(entry.target,index);
 const direction=new THREE.Vector3().fromArray(entry.camera).sub(new THREE.Vector3().fromArray(entry.target)).normalize();
 const frame=new THREE.PerspectiveCamera(entry.fov,els.box.clientWidth/Math.max(1,els.box.clientHeight),.003,1000);
 frame.position.copy(target);frame.lookAt(target.clone().sub(direction));frame.updateMatrixWorld();
 const [min,max]=entry.bounds,point=new THREE.Vector3(),ty=Math.tan(THREE.MathUtils.degToRad(entry.fov*.5)),tx=ty*frame.aspect;
 let d=new THREE.Vector3().fromArray(entry.camera).distanceTo(new THREE.Vector3().fromArray(entry.target));
 for(const x of [min[0],max[0]])for(const y of [min[1],max[1]])for(const z of [min[2],max[2]]){
   point.set(x,y,z).add(registration[index]).applyMatrix4(frame.matrixWorldInverse);
   d=Math.max(d,point.z+Math.abs(point.x)/(tx*.93),point.z+Math.abs(point.y)/(ty*.86));
 }
 return {target,direction,distance:d,fov:entry.fov};
}
function currentView(){
 const d=camera.position.clone().sub(controls.target);
 return {target:controls.target.clone(),direction:d.clone().normalize(),distance:d.length(),fov:camera.fov};
}
function mixView(a,b,t){
 const left=new THREE.Spherical().setFromVector3(a.direction),right=new THREE.Spherical().setFromVector3(b.direction);
 const turn=THREE.MathUtils.euclideanModulo(right.theta-left.theta+Math.PI,Math.PI*2)-Math.PI;
 const direction=new THREE.Vector3().setFromSpherical(new THREE.Spherical(1,THREE.MathUtils.lerp(left.phi,right.phi,t),left.theta+turn*t));
 return {target:a.target.clone().lerp(b.target,t),direction,distance:a.distance*Math.pow(b.distance/a.distance,t),fov:THREE.MathUtils.lerp(a.fov,b.fov,t)};
}
function applyView(v){
 camera.position.copy(v.target).addScaledVector(v.direction,v.distance);
 camera.fov=v.fov;camera.near=Math.max(.001,v.distance/2800);camera.far=Math.max(100,v.distance*22);
 camera.updateProjectionMatrix(); controls.target.copy(v.target);
 settingView=true;controls.update();settingView=false;camera.updateMatrixWorld();
}
function fit(mark){if(!home||flight||requested!==stage)return;const v=homeView(stage);applyView(v);if(mark)home.userMoved=false;render()}
function bridgeView(from,to,start,end){
 const lo=Math.min(from,to),hi=Math.max(from,to);
 const clip=lo===2&&hi===3;
 const bay=hi===1;
 const t=bay?worldPoint([13.5*foot,6.0*foot,.1*foot],1):clip?worldPoint([4.5*foot,4*foot,.16*foot],3):worldPoint([4.5*foot,1.5*foot,.13*foot],2);
 const v=mixView(start,end,.48);v.target=t;
 // Preserve the panel's projected width as the two models exchange places.
 const width=(bay?27:clip?6.4:9)*foot,height=(bay?12:clip?3:3.6)*foot;
 const tan=Math.tan(THREE.MathUtils.degToRad(v.fov*.5));v.distance=Math.max((width*.67)/(tan*camera.aspect),height*.70/tan);
 return v;
}
const ramp=(value,begin,end)=>THREE.MathUtils.smootherstep(value,begin,end);
function lockModel(lock){
 controls.enabled=!lock;
 for(const key of ['minus','plus','reset'])$(key).disabled=lock;
 $('actions').querySelectorAll('button').forEach(b=>b.disabled=lock);
}
function settle(r){
 flight=null;cancelAnimationFrame(frameNumber);
 for(const other of models.values())opacity(other,other===r?1:0);
 articulate(r,1,0);for(const n of r.model.children)if(n.userData.role==='screen')n.visible=true;
 active=r.model;home={...manifest.stages[r.index],userMoved:false};stage=r.index;
 veilHidden=false;backView=false;joined=false;fixClose=false;
 const v=homeView(stage);controls.minDistance=Math.max(.07,v.distance*.026);controls.maxDistance=v.distance*8;applyView(v);
 delete document.documentElement.dataset.transition;setStatus('');
 if(requested===stage){actionsFor(stage);lockModel(false);document.documentElement.dataset.loadedStage=String(stage+1)}
 else{lockModel(true);delete document.documentElement.dataset.loadedStage}
 render();
}
function beginFlight(to){
 const start=currentView();cancelAnimationFrame(frameNumber);
 const sources=[...models.values()].filter(r=>r.alpha>.001);
 const dominant=sources.reduce((a,b)=>a.alpha>b.alpha?a:b);
 if(dominant===to&&sources.length===1&&to.alpha>.998&&!flight)return settle(to);
 const from=dominant.index, wasPresent=to.alpha>.001;
 // A newly loaded detail initially occupies exactly the same plane as its
 // counterpart in the outgoing representation. Visible parts retain their pose
 // when a reader interrupts and retargets a transition.
 if(!wasPresent){
   const open=to.index===1&&from>=2?1:0,seat=to.index===2&&from===3?1:0;
   for(const n of to.model.children)if(n.userData.role==='screen')n.visible=true;
   articulate(to,open,seat);
 }
 const records=sources.map(r=>({r,alpha:r.alpha,open:r.open,seat:r.seat}));
 if(!wasPresent)records.push({r:to,alpha:0,open:to.open,seat:to.seat});
 const end=homeView(to.index),bridge=bridgeView(from,to.index,start,end);
 const flightState={to,records,start,bridge,end,lastTime:null,elapsed:0,duration:Math.abs(from-to.index)>1?2300:2000};
 flight=flightState;document.documentElement.dataset.transition=(from+1)+'-'+(to.index+1);delete document.documentElement.dataset.loadedStage;
 lockModel(true);setStatus('');
 function tick(time){
   if(flight!==flightState)return;
   // A long frame after a shader compile or a background tab should not skip
   // the entire movement of a facing or a fixing.
   if(flightState.lastTime!==null)flightState.elapsed+=Math.min(90,Math.max(0,time-flightState.lastTime));
   flightState.lastTime=time;
   const p=Math.min(1,flightState.elapsed/flightState.duration);
   const dissolve=ramp(p,.32,.66);
   for(const entry of records){
     const {r,alpha,open,seat}=entry,arriving=r===to;
     opacity(r,arriving?THREE.MathUtils.lerp(alpha,1,dissolve):alpha*(1-dissolve));
     const goalOpen=arriving?1:r.index===1&&to.index>=2?1:0;
     const goalSeat=!arriving&&r.index===2&&to.index===3?1:0;
     const move=arriving?ramp(p,.49,.95):ramp(p,.02,.47);
     articulate(r,THREE.MathUtils.lerp(open,goalOpen,move),THREE.MathUtils.lerp(seat,goalSeat,move));
   }
   // Compose two overlapping eased moves so the camera continues through the
   // matched view. A camera cut or a blank frame would break the scale cue.
   const approach=mixView(start,bridge,ramp(p,0,.58));
   const view=mixView(approach,end,ramp(p,.47,1)); applyView(view);render();
   if(p<1){frameNumber=requestAnimationFrame(tick)}else settle(to);
 }
 frameNumber=requestAnimationFrame(tick);
}
motionPreference.addEventListener?.('change',e=>{if(e.matches&&flight)settle(flight.to)});

function zoom(factor){if(!home||flight)return;home.userMoved=true;let d=camera.position.clone().sub(controls.target);let len=THREE.MathUtils.clamp(d.length()*factor,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).addScaledVector(d.normalize(),len);controls.update();render()}
controls.addEventListener('start',()=>{if(home)home.userMoved=true});
$('minus').onclick=()=>zoom(1.24);$('plus').onclick=()=>zoom(.805);$('reset').onclick=()=>{backView=false;fixClose=false;fit(true);actionsFor(stage)};
surface.addEventListener('keydown',e=>{
 if(flight)return;
 if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();zoom(e.key==='-'?1.15:.87);return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)||!home)return;e.preventDefault();if(e.key==='Home'){fit(true);return}
 let d=camera.position.clone().sub(controls.target);let s=new THREE.Spherical().setFromVector3(d);s.theta+=e.key==='ArrowLeft'?.12:e.key==='ArrowRight'?-.12:0;s.phi+=e.key==='ArrowUp'?-.10:e.key==='ArrowDown'?.10:0;s.makeSafe();home.userMoved=true;camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));controls.update();render();
});
// Index local vertices once. Moving a sheet only changes the projecting matrix;
// both the orbit and the exploded assembly therefore work without WebGL.
function softwareParts(model){
 const parts=[];model.traverse(o=>{
   if(!o.isMesh)return;
   const geom=o.geometry,positions=geom.attributes.position,index=geom.index;const col=o.material.color||new THREE.Color(.7,.7,.7),dir=new THREE.Vector3(-.42,.69,.58);
   const tris=[];for(let j=0;j<(index?index.count:positions.count);j+=3){
     const a=index?index.getX(j):j,b=index?index.getX(j+1):j+1,c=index?index.getX(j+2):j+2;
     const normal=new THREE.Vector3().fromBufferAttribute(geom.attributes.normal,a);
     tris.push([a*3,b*3,c*3,col.clone().multiplyScalar(.68+.32*Math.abs(normal.dot(dir))).getStyle()]);
   }
   parts.push({o,positions,tris,projected:new Float32Array(positions.count*3)});
 });return parts;
}
function drawSoftware(){
 if(!softwareCanvas)return;
 const ctx=softwareCanvas.getContext('2d'),w=softwareCanvas.width,h=softwareCanvas.height;ctx.clearRect(0,0,w,h);
 camera.updateMatrixWorld();const faces=[],vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),m=new THREE.Matrix4(),v=new THREE.Vector3();
 for(const r of models.values()){
   if(r.alpha<.001)continue;
   for(const part of r.parts||[]){
     const {o,positions,tris,projected:q}=part;if(!visibleToRoot(o))continue;
     m.multiplyMatrices(vp,o.matrixWorld);
     for(let i=0;i<positions.count;i++){v.fromBufferAttribute(positions,i).applyMatrix4(m);q[3*i]=v.x;q[3*i+1]=v.y;q[3*i+2]=v.z}
     for(const [a,b,c,color] of tris){
       if(Math.min(q[a+2],q[b+2],q[c+2]) < -1||Math.max(q[a+2],q[b+2],q[c+2])>1)continue;
       if((q[b]-q[a])*(q[c+1]-q[a+1])-(q[b+1]-q[a+1])*(q[c]-q[a])<=0)continue;
       faces.push({q,a,b,c,z:q[a+2]+q[b+2]+q[c+2],color:o===selection?'#e6aa62':color,alpha:o.material.opacity});
     }
   }
 }
 faces.sort((a,b)=>b.z-a.z);for(const f of faces){const {q,a,b,c}=f;
   ctx.globalAlpha=f.alpha;ctx.beginPath();ctx.moveTo((q[a]+1)*w/2,(1-q[a+1])*h/2);ctx.lineTo((q[b]+1)*w/2,(1-q[b+1])*h/2);ctx.lineTo((q[c]+1)*w/2,(1-q[c+1])*h/2);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=f.color;ctx.lineWidth=.35;ctx.fill();ctx.stroke();
 }ctx.globalAlpha=1;
}

function actionsFor(i){
 const wrap=$('actions');wrap.replaceChildren();const btn=(title,cb)=>{const el=make('button','action',title);el.type='button';el.onclick=()=>{if(!active||flight)return;cb(el)};wrap.append(el);return el};
 if(i===0)btn(veilHidden?'Replace outer screen':'Look behind the screen',el=>{veilHidden=!veilHidden;findRoles(['screen'],n=>n.visible=!veilHidden);el.textContent=veilHidden?'Replace outer screen':'Look behind the screen';updateGeometry()});
 if(i===1||i===3)btn(backView?'View from the street':'View from behind',el=>{backView=!backView;fixClose=false;clearSelection();if(backView){
   let pos=i===1?[-3.1,4.7,-8.2]:[4.65,3.0,-4.15],tgt=i===1?[4.12,1.95,-.19]:[1.35,.92,-.21];toCamera(pos,tgt)}else fit(true);actionsFor(i);render()});
 if(i===2)btn(joined?'Separate layers':'Assemble the panel',el=>{joined=!joined;articulate(models.get(stage),joined?0:1);el.textContent=joined?'Separate layers':'Assemble the panel';updateGeometry()});
 if(i===3)btn(fixClose?'Fit connection':'Inspect concealed fixing',el=>{fixClose=!fixClose;backView=false;clearSelection();if(fixClose){toCamera([1.63,1.62,.48],[1.3716,1.365,.032])}else fit(true);actionsFor(i);render()});
}
function updateGeometry(){if(!active)return;clearSelection();active.updateMatrixWorld(true);render()}
function toCamera(pos,tgt){camera.position.copy(worldPoint(pos,stage));controls.target.copy(worldPoint(tgt,stage));controls.update();if(home)home.userMoved=true;render()}
function populateStage(i){
 const st=study.stages[i];$('view-title').textContent=st.short;$('step-mark').textContent='Stage '+(i+1)+' of '+study.stages.length;$('question').textContent=st.question;$('explanation').textContent=st.explanation;$('look').textContent=st.look;
 $('legend').replaceChildren(...st.facts.map(s=>make('span','',s)));for(const b of els.stages.children){if(Number(b.dataset.stage)===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')}
 $('prev').disabled=i===0;$('next').textContent=i===study.stages.length-1?'Back to zones ↺':'Next stage →';
 const cards=st.evidence.map(key=>{const item=study.evidence[key],b=make('button','evidence-card');b.type='button';const crop=make('span','crop'),img=make('img',key==='facade'||key==='construction'?'photo':'');img.alt='';img.src=asset(item.file);crop.append(img);const copy=make('span','copy');copy.append(make('strong','',item.title),make('small','',item.type));b.append(crop,copy);b.onclick=()=>{ $('image-title').textContent=item.title;const el=$('enlarged');el.src=asset(item.file);el.alt=item.title;$('image-caption').textContent=item.caption+' — '+item.credit;const origin=$('image-origin');origin.replaceChildren();if(item.publication){const a=make('a','','Open source');a.href=item.publication;a.target='_blank';a.rel='noopener noreferrer';origin.append(a)}$('image-dialog').showModal()};return b});
 $('evidence-grid').replaceChildren(...cards);
 const focused=st.evidence[0],pic=study.evidence[focused],f=make('button','study-image');f.type='button';const img=make('img');img.alt='';img.src=asset(pic.file);const caption=make('span');caption.append(make('small','minor','Study '+(pic.type.toLowerCase().includes('photo')?'photograph':'drawing')),make('strong','',pic.title));f.append(img,caption);f.onclick=()=>cards[0].click();$('study-figure').replaceChildren(f);
}
async function go(i){
 if(!Number.isInteger(i)||i<0||i>=study.stages.length)return;
 if((flight?.to.index===i||(!flight&&active&&stage===i))&&requested===i)return;
 const req=++serial;requested=i;
 const deferReading=Boolean(active&&motionPreference.matches);
 if(deferReading){for(const b of els.stages.children){if(Number(b.dataset.stage)===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')}}
 else{populateStage(i);actionsFor(i)}
 if(active){clearSelection();lockModel(true)}else setStatus('Loading the 3D model…');
 try{
   if(!manifest)manifest=standalone?.manifest||(await (await fetch(asset('camera.json'))).json());
   const obj=await getSceneData(manifest.stages[i].file);if(req!==serial)return;
   const r=getRecord(i,obj);
   if(deferReading){populateStage(i);actionsFor(i)}
   if(!active||motionPreference.matches)settle(r);else beginFlight(r);
 }catch(e){
   if(req!==serial)return;
   if(active){requested=stage;populateStage(stage);actionsFor(stage);lockModel(false)}
   setStatus('The model could not be loaded. Select the stage again to retry.');console.error(e)
 }
}
study.stages.forEach((s,i)=>{const b=make('button');b.type='button';b.dataset.stage=String(i);b.append(make('span','num',String(i+1).padStart(2,'0')),document.createTextNode(s.label));b.onclick=()=>go(i);els.stages.append(b)});
$('prev').onclick=()=>go(requested-1);$('next').onclick=()=>go((requested+1)%study.stages.length);
function fullLabel(on){$('full').setAttribute('aria-label',on?'Exit full screen':'Enter full screen');$('full').title=on?'Exit full screen':'Full screen'}
$('full').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 const fallback=els.viewer.classList.contains('fullscreen-fallback');if(!fallback&&els.viewer.requestFullscreen){try{await els.viewer.requestFullscreen();return}catch{}}
 els.viewer.classList.toggle('fullscreen-fallback',!fallback);fullLabel(!fallback);resize();
};document.addEventListener('fullscreenchange',()=>{fullLabel(!!document.fullscreenElement);resize()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&els.viewer.classList.contains('fullscreen-fallback')){els.viewer.classList.remove('fullscreen-fallback');fullLabel(false);resize()}});
const notes=$('notes-content');
notes.append(make('p','','The model reconstructs a portion of the laboratory wing from project photographs, a published section and the ID3 dimensional study. The course study supplies the 27-foot bay, 9 × 3-foot panel module and 4-foot-6-inch girt spacing.'),make('p','','The screen is a separate ETFE assembly. The metal facings, core, joint and fixings illustrate a typical horizontal insulated metal panel. Public project sources do not establish its manufacturer, core material, as-built thickness or fastener specification.'));
const downloads=make('p','download-links');const rh=make('a','','Download Rhino 7 model');rh.href='https://teng-teng.org/teaching/id3/morphology/enclosure/taubman/Taubman-Enclosure.3dm';const glb=make('a','','Download assembled GLB');glb.download='taubman-section.glb';glb.href=standalone?.models?.['taubman-section.glb']?'data:model/gltf-binary;base64,'+standalone.models['taubman-section.glb']:asset('taubman-section.glb');downloads.append(rh,document.createTextNode(' · '),glb);notes.append(downloads);
const ul=make('ul');for(const s of study.sources){const li=make('li'),a=make('a','',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a,document.createTextNode(' — '+s.publisher));ul.append(li)}notes.append(ul);
$('notes').onclick=()=>$('notes-dialog').showModal();for(const d of document.querySelectorAll('dialog')){d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})}
const ro=new ResizeObserver(resize);ro.observe(els.box);resize();go(0);
