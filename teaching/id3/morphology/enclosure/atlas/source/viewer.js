import * as THREE from 'three';
import {prepareFeatureEdges, shadeFeatureEdges, drawFeatureFaces, sizeSoftwareCanvas} from './edge-renderer.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js';
const study=window.ENCLOSURE_STUDY, $=id=>document.getElementById(id);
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
let traceIndex=-1, traceMaterials=[];
function resetTrace(){
 for(const [mesh,previous,highlight] of traceMaterials){mesh.material=previous;highlight.dispose()}
 traceMaterials=[];traceIndex=-1;
}
function traceStep(i){
 const next=(traceIndex+1)%5;clearSelection();resetTrace();
 if(next===4){actionsFor(i);render();return}
 const mass=study.slug==='arizona-hsib';
 const roles=mass?[['slab'],['slab','front'],['front','primary'],['primary','overview','slab']]:[['front'],['secondary','middle'],['fixing'],['primary','overview','slab']];
 const label=mass?['Floor slab','Slab-to-wall junction','Cast concrete wall','Concrete floor and core']:['Panel / facing','Secondary carrier','Fixing at the support','Primary structure and floor'];
 traceIndex=next;
 for(const group of active.children){
  const chosen=roles[next].includes(group.userData.role);
  group.traverse(mesh=>{
   if(!mesh.isMesh||mesh.userData.ignorePick||Array.isArray(mesh.material))return;
   const before=mesh.material,m=before.clone();if(chosen){m.emissive?.setHex(0xbb6b29);m.emissiveIntensity=.30}
   else{m.transparent=true;m.opacity=.10;m.depthWrite=false}
   mesh.material=m;traceMaterials.push([mesh,before,m]);
  });
 }
 $('selection').hidden=false;$('part-title').textContent=label[next];$('part-description').textContent=mass?['Start at the cut floor edge.','Trace the floor to the adjoining cast wall.','The cast wall receives the floor reaction.','At the corner the walls return into the same core.'][next]:['Start at the outer piece on the elevation.','Follow the rail or framed edge behind the face.','Find the connection between the carrier and the building.','The floor or perimeter member receives the load.'][next];actionsFor(i);render();
}
function sv(type,attrs){const e=document.createElementNS(svgNS,type);for(const [key,val] of Object.entries(attrs))e.setAttribute(key,val);return e}
function drawLabels(){
 overlay.replaceChildren();if(!showLabels||!active||!home||flight)return;
 const w=els.box.clientWidth,h=els.box.clientHeight;if(w<100||h<120)return;
 overlay.setAttribute('viewBox','0 0 '+w+' '+h);
 const roles=stage<2?['focus']:stage===2?(active.children.some(n=>n.userData.role==='insulation')?['front','insulation','back']:['front','middle','back']):stage===5?['secondary','slab','overview']:stage===4?['joint','fixing','primary']:['secondary','slab','primary'];
 const placed=[];
 roles.forEach((role,j)=>{
  const node=active.children.find(n=>n.userData.role===role);if(!node)return;
  const bb=new THREE.Box3().setFromObject(node),v=bb.getCenter(new THREE.Vector3());
  v.y=THREE.MathUtils.lerp(bb.min.y,bb.max.y,role==='fixing'?.76:.68);v.project(camera);
  if(Math.abs(v.z)>1||Math.abs(v.x)>.98||Math.abs(v.y)>.94)return;
  const px=(v.x+1)*w/2,py=(1-v.y)*h/2,label=node.userData.title;
  const width=Math.min(w*.63,12+label.length*(w<450?4.85:5.8)),right=j===0;
  let x=THREE.MathUtils.clamp(px+(right?1:-1)*(width/2+16),width/2+4,w-width/2-4);
  let y=THREE.MathUtils.clamp(py+(j%2?27:-29),82,h-43);
  for(let tries=0;tries<5&&placed.some(a=>Math.abs(y-a.y)<17&&Math.abs(x-a.x)<(width+a.width)/2+5);tries++) y=THREE.MathUtils.clamp(y+19,72,h-35);
  placed.push({x,y,width});overlay.append(sv('line',{x1:px,y1:py,x2:x,y2:y,stroke:'#344d49','stroke-width':1}),sv('circle',{cx:px,cy:py,r:2,fill:'#344d49'}),sv('rect',{x:x-width/2,y:y-8,width,height:16,rx:2,fill:'#fafbf5','fill-opacity':.95}));
  const t=sv('text',{x,y:y+.5,'dominant-baseline':'middle','text-anchor':'middle',fill:'#293a37','font-size':w<450?9:10.5});t.textContent=label;overlay.append(t);
 });
}
$('labels').onclick=()=>{showLabels=!showLabels;$('labels').setAttribute('aria-pressed',String(showLabels));drawLabels()};
let stage=0,serial=0,active=null,manifest=null,selection=null,activeMaterials=[],lastClick=null,home=null;
const asset=name=>'assets/'+name;
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const setStatus=t=>{els.loading.hidden=!t;els.loading.textContent=t};
function getSceneData(file){
 if(!assetCache.has(file))assetCache.set(file,(async()=>{
  const response=await fetch(asset(file));if(!response.ok)throw Error('Unable to load '+file);
  let data=new Uint8Array(await response.arrayBuffer());if(data[0]===31&&data[1]===139)data=gunzipSync(data);
  const result=await loader.parseAsync(data.buffer,'');prepareFeatureEdges(result.scene,renderer?.getPixelRatio()||1);
  for(const n of result.scene.children)n.userData.base=n.position.toArray();return result.scene;
 })().catch(error=>{assetCache.delete(file);throw error}));return assetCache.get(file);
}
function getMeshMeta(obj){
 let current=obj;
 while(current&&current!==scene){const data=current.userData||{};if(data.title||data.description||data.role)return data;current=current.parent}
 return {title:obj.name.replace(/_/g,' ')}
}
function clearSelection(){
 if(traceIndex>=0)resetTrace();
 for(const [n,m,temp] of activeMaterials){n.material=m;for(const t of temp)t.dispose()}
 activeMaterials=[];selection=null;$('selection').hidden=true;render();
}
function choose(o){
 clearSelection();if(!o)return;
 selection=o;const meta=getMeshMeta(o);$('part-title').textContent=meta.title||meta.role||o.name;$('part-description').textContent=meta.description||'';$('selection').hidden=false;
 const old=o.material,temp=(Array.isArray(old)?old:[old]).map(m=>{const c=shadeFeatureEdges(m.clone(),renderer?.getPixelRatio()||1); if(c.emissive){c.emissive.set(0xf0a544);c.emissiveIntensity=.37}return c});o.material=Array.isArray(old)?temp:temp[0];activeMaterials.push([o,old,temp]);render();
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
 if(renderer)renderer.setSize(r.width,r.height,false);else sizeSoftwareCanvas(softwareCanvas,els.box.clientWidth,els.box.clientHeight,Boolean(flight))
 if(active&&home&&!home.userMoved&&!flight&&requested===stage)fit(false);else render();
}
const registration=Array.from({length:6},()=>new THREE.Vector3());
const models=new Map();
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
let flight=null, requested=0, frameNumber=0, settingView=false;
const playback=make('div','motion-dock'), commands=make('div','motion-commands');
const replay=make('button','motion-replay','Replay animation'),pause=make('button','','Pause'),skip=make('button','','Skip');
replay.id='replay-stage';pause.id='pause-stage';skip.id='skip-stage';
for(const b of [replay,pause,skip])b.type='button';
const cue=make('span','motion-cue');cue.id='motion-status';cue.setAttribute('role','status');
const progress=make('progress');progress.id='motion-progress';progress.max=1;progress.setAttribute('aria-label','Animation progress');
commands.append(replay,pause,skip);playback.append(commands,cue,progress);els.viewer.append(playback);
replay.hidden=true;pause.hidden=true;skip.hidden=true;cue.hidden=true;progress.hidden=true;
function playbackUI(playing){
 replay.hidden=playing||!active;pause.hidden=!playing;skip.hidden=!playing;
 cue.hidden=!playing;progress.hidden=!playing;
 playback.classList.toggle('is-playing',playing);pause.textContent='Pause';pause.setAttribute('aria-pressed','false');
}
replay.onclick=()=>go(requested,{replay:true,userAction:true});
pause.onclick=()=>{if(!flight)return;flight.paused=!flight.paused;flight.lastTime=null;pause.textContent=flight.paused?'Resume':'Pause';pause.setAttribute('aria-pressed',String(flight.paused));if(flight.paused)cancelAnimationFrame(frameNumber);else frameNumber=requestAnimationFrame(flight.tick)};
skip.onclick=()=>{if(flight)flight.finish()};
const setCue=t=>{if(cue.textContent!==t)cue.textContent=t};
function worldPoint(values,i){return new THREE.Vector3(...values).add(registration[i])}
function getRecord(index,model){
 if(models.has(index))return models.get(index);
 const originals=new Map();
 model.traverse(n=>{if(n.isMesh)for(const m of Array.isArray(n.material)?n.material:[n.material]){
   if(!originals.has(m))originals.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});
 }});
 const r={index,model,originals,open:1,seat:0,veil:0,alpha:0};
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
 r.open=open;r.seat=seat;
 for(const n of r.model.children){
  const a=n.userData,role=a.role;
  if(!a.base)continue;
  const delay=role==='middle'?.18:role==='back'?.37:role==='fixing'?.26:0;
  const t=THREE.MathUtils.smootherstep(open,delay,Math.min(1,.72+delay));
  n.position.fromArray(a.base);const m=a.travel||[0,0,0];
  n.position.x+=t*m[0];n.position.y+=t*m[1];n.position.z+=t*m[2];
  if(role==='focus'&&r.index<2){
    n.position.z+=r.veil*study.size[0]*.49;
    if(r.index===1)n.position.y+=Math.sin(Math.PI*t)*study.size[1]*.065;
  }
 }r.model.updateMatrixWorld(true);
}
function homeView(index){
 const entry=manifest.stages[index], target=worldPoint(entry.target,index);
 const direction=new THREE.Vector3().fromArray(entry.camera).sub(new THREE.Vector3().fromArray(entry.target)).normalize();
 if(entry.photoLens){
  const lens=entry.photoLens,aspect=els.box.clientWidth/Math.max(1,els.box.clientHeight);
  const fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.max(lens.height,lens.width/aspect)/(2*lens.focal)));
  const distance=new THREE.Vector3().fromArray(entry.camera).distanceTo(new THREE.Vector3().fromArray(entry.target));
  return {target,direction,distance,fov};
 }
 if(!study.reviewed&&(index===3||index===4))direction.set(index===3?.79:-.84,.49,-1).normalize();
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
 const v=mixView(start,end,.50),span=Math.max(study.size[1],study.size[0]/Math.max(.5,camera.aspect));
 v.target=new THREE.Vector3(0,0,.18);v.distance=Math.min(Math.max(span*2.1,Math.min(start.distance,end.distance)*.70),Math.max(start.distance,end.distance));
 return v;
}
const ramp=(value,begin,end)=>THREE.MathUtils.smootherstep(value,begin,end);
function lockModel(lock){
 controls.enabled=!lock;
 for(const key of ['minus','plus','reset'])$(key).disabled=lock;
 $('actions').querySelectorAll('button').forEach(b=>b.disabled=lock);
}
function markFinished(){
 delete document.documentElement.dataset.transition;
 if(requested===stage){actionsFor(stage);lockModel(false);document.documentElement.dataset.loadedStage=String(stage+1)}
 else{lockModel(true);delete document.documentElement.dataset.loadedStage}
 playbackUI(false);render();
}
function settle(r){
 flight=null;cancelAnimationFrame(frameNumber);
 for(const other of models.values())opacity(other,other===r?1:0);
 r.veil=0;articulate(r,1,0);
 active=r.model;home={...manifest.stages[r.index],userMoved:false};stage=r.index;
 veilHidden=false;backView=false;joined=false;fixClose=false;
 const v=homeView(stage);controls.minDistance=Math.max(.04,v.distance*.011);controls.maxDistance=v.distance*10;applyView(v);
 setStatus('');markFinished();
}
function startTrack(to,from,duration,draw,done,kind){
 cancelAnimationFrame(frameNumber);
 const state={to,paused:false,lastTime:null,elapsed:0,duration,draw,finish:null,tick:null};flight=state;
 document.documentElement.dataset.transition=String(from+1)+'-'+String(to.index+1);
 document.documentElement.dataset.motionKind=kind;delete document.documentElement.dataset.loadedStage;
 lockModel(true);playbackUI(true);setStatus('');progress.value=0;
 state.finish=()=>{if(flight!==state)return;cancelAnimationFrame(frameNumber);draw(1);progress.value=1;flight=null;done()};
 state.tick=time=>{
   if(flight!==state||state.paused)return;
   if(state.lastTime!==null)state.elapsed+=Math.min(85,Math.max(0,time-state.lastTime));state.lastTime=time;
   const p=Math.min(1,state.elapsed/state.duration);progress.value=p;
   if(p>=1){state.finish();return}draw(p);render();frameNumber=requestAnimationFrame(state.tick);
 };
 draw(0);render();frameNumber=requestAnimationFrame(state.tick);
}
function detailView(i,end){
 if(i>=4)return {...end,distance:end.distance*.87};
 const factor=[.66,.58,.80,.65][i];
 return {target:new THREE.Vector3(0,i===3?-.15*study.size[1]:0,.12),direction:end.direction.clone(),distance:end.distance*factor,fov:end.fov};
}
function showStageCue(i,p){
 const begin=['Find the selected façade field','Follow the joints around one unit','Move in to the selected assembly','Locate the wall at the structure'];
 const finish=['Bring the selected field forward','Lift the unit out of its neighbours','Separate the components in depth','Expose the fixing and supporting frame'];
 setCue(i===5?'Locate the selected wall within the primary structure':i===4?'Trace both faces around the corner':p<.40?begin[i]:finish[i]);
}
function stageReplay(r,initial=false){
 const end=homeView(r.index),short=motionPreference.matches;
 let start=initial?{...end,target:end.target.clone(),direction:end.direction.clone(),distance:end.distance*(short?1.08:1.22)}:currentView();
 if(initial){active=r.model;stage=r.index;home={...manifest.stages[r.index],userMoved:false};opacity(r,1);r.veil=0;articulate(r,0);applyView(start)}
 const wasOpen=r.open,wasVeil=r.veil,wasSeat=r.seat;const inspect=detailView(r.index,end);
 const duration=short?(initial?1650:2100):(initial?3000:3850);
 startTrack(r,r.index,duration,p=>{
   const close=initial?0:ramp(p,0,.28),apart=ramp(p,initial?.11:.34,.87);
   let open=THREE.MathUtils.lerp(wasOpen,0,close);if(initial)open=0;
   open=THREE.MathUtils.lerp(open,1,apart);r.veil=wasVeil*(1-ramp(p,0,.34));articulate(r,open,wasSeat*(1-p));
   const approach=mixView(start,inspect,ramp(p,0,.39));applyView(mixView(approach,end,ramp(p,.79,1)));
   showStageCue(r.index,p,true);
 },()=>settle(r),initial?'introduction':'replay');
}
function beginFlight(to,replayRequested=false){
 const start=currentView();cancelAnimationFrame(frameNumber);
 const sources=[...models.values()].filter(r=>r.alpha>.001);
 const dominant=sources.reduce((a,b)=>a.alpha>b.alpha?a:b);
 if(dominant===to&&sources.length===1&&to.alpha>.998)return stageReplay(to);
 const from=dominant.index,wasPresent=to.alpha>.001;
 if(!wasPresent){to.veil=0;articulate(to,to.index===1&&from>=2?1:0,to.index===2&&from===3?1:0)}
 // Always animate an arriving unit. If a wider scene arrives from a more
 // detailed stage, first seat its matching panel, then lift it into view.
 const records=sources.map(r=>({r,alpha:r.alpha,open:r.open,seat:r.seat,veil:r.veil}));
 if(!wasPresent)records.push({r:to,alpha:0,open:to.open,seat:to.seat,veil:0});
 const end=homeView(to.index),bridge=bridgeView(from,to.index,start,end),inspect=detailView(to.index,end);
 const short=motionPreference.matches;
 if(short){bridge.direction=mixView(start,end,.50).direction;bridge.distance=Math.max(bridge.distance,Math.min(start.distance,end.distance)*.87)}
 const duration=short?2450:Math.abs(from-to.index)>1?4350:3950;
 startTrack(to,from,duration,p=>{
   const dissolve=ramp(p,.25,.43);
   for(const entry of records){
     const {r,alpha,open,seat,veil}=entry,arriving=r===to;
     opacity(r,arriving?THREE.MathUtils.lerp(alpha,1,dissolve):alpha*(1-dissolve));
     let opening,depth;
     if(arriving){
       const seated=THREE.MathUtils.lerp(open,0,ramp(p,.14,.44));
       opening=THREE.MathUtils.lerp(seated,1,ramp(p,.43,.91));depth=seat*(1-ramp(p,.43,.85));
     }else{
       const close=ramp(p,.03,.38),goal=r.index===1&&to.index>=2?1:0;
       opening=THREE.MathUtils.lerp(open,goal,close);depth=THREE.MathUtils.lerp(seat,r.index===2&&to.index===3?1:0,close);
     }
     r.veil=veil*(1-ramp(p,0,.47));articulate(r,opening,depth);
   }
   const approach=mixView(start,bridge,ramp(p,0,.36));
   const observation=mixView(approach,inspect,ramp(p,.36,.64));
   applyView(mixView(observation,end,ramp(p,.79,1)));showStageCue(to.index,p,false);
 },()=>settle(to),replayRequested?'replay':'stage');
}
function animateControl(title,options={}){
 if(!active||flight)return;
 clearSelection();const r=models.get(stage),start=currentView(),end=options.view||start;
 const fromOpen=r.open,fromVeil=r.veil,toOpen=options.open??fromOpen,toVeil=options.veil??fromVeil,seat=r.seat;
 const duration=motionPreference.matches?1300:options.view?1800:2100;
 const draw=p=>{
   const t=ramp(p,0,.94);r.veil=THREE.MathUtils.lerp(fromVeil,toVeil,t);
   articulate(r,THREE.MathUtils.lerp(fromOpen,toOpen,t),seat);
   applyView(mixView(start,end,t));setCue(title);
 };
 startTrack(r,stage,duration,draw,()=>{
   if(options.done)options.done();
   if(home&&options.view)home.userMoved=true;
   markFinished();
 },'inspection');
}
function zoom(factor){if(!referencePane.hidden){referenceZoom(1/factor);return}if(!home||flight)return;home.userMoved=true;let d=camera.position.clone().sub(controls.target);let len=THREE.MathUtils.clamp(d.length()*factor,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).addScaledVector(d.normalize(),len);controls.update();render()}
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
     tris.push([a*3,b*3,c*3,col.clone().multiplyScalar(.68+.32*Math.abs(normal.dot(dir))).getStyle(),geom.userData.faceEdgeMasks?.[j/3]||0]);
   }
   parts.push({o,positions,tris,projected:new Float32Array(positions.count*3)});
 });return parts;
}
function drawSoftware(){
 if(!softwareCanvas)return;
 sizeSoftwareCanvas(softwareCanvas,els.box.clientWidth,els.box.clientHeight,Boolean(flight));
 const ctx=softwareCanvas.getContext('2d'),w=softwareCanvas.width,h=softwareCanvas.height;ctx.clearRect(0,0,w,h);
 camera.updateMatrixWorld();const faces=[],vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),m=new THREE.Matrix4(),v=new THREE.Vector3();
 for(const r of models.values()){
   if(r.alpha<.001)continue;
   for(const part of r.parts||[]){
     const {o,positions,tris,projected:q}=part;if(!visibleToRoot(o))continue;
     m.multiplyMatrices(vp,o.matrixWorld);
     for(let i=0;i<positions.count;i++){v.fromBufferAttribute(positions,i).applyMatrix4(m);q[3*i]=v.x;q[3*i+1]=v.y;q[3*i+2]=v.z}
     for(const [a,b,c,color,edgeMask] of tris){
       if(Math.min(q[a+2],q[b+2],q[c+2]) < -1||Math.max(q[a+2],q[b+2],q[c+2])>1)continue;
       if((q[b]-q[a])*(q[c+1]-q[a+1])-(q[b+1]-q[a+1])*(q[c]-q[a])<=0)continue;
       faces.push({q,a,b,c,edgeMask,fineJoint:o.material.userData.fineJoint,z:q[a+2]+q[b+2]+q[c+2],color:o===selection?'#e6aa62':color,alpha:o.material.opacity});
     }
   }
 }
 drawFeatureFaces(ctx,faces,w,h,softwareCanvas.width/Math.max(1,els.box.clientWidth));
}

// Sidebar controls sit below the canvas on a phone. Start a reader-requested
// motion where it can be watched; initial page loading never changes scroll.
function revealModelIfNeeded(){
 const rect=els.viewer.getBoundingClientRect();
 let top=window.visualViewport?.offsetTop||0,bottom=top+(window.visualViewport?.height||window.innerHeight);
 // If the handbook embeds this case, a parent scroller can clip a canvas
 // that still looks visible inside its own frame.
 let frameWindow=window,origin=0,scale=1;
 try{
   while(frameWindow!==frameWindow.parent&&frameWindow.frameElement){
     const frame=frameWindow.frameElement,fr=frame.getBoundingClientRect();
     const localScale=fr.height/(frame.offsetHeight||fr.height||1);
     origin=fr.top+(frame.clientTop+origin)*localScale;scale*=localScale;
     frameWindow=frameWindow.parent;
     const edge=frameWindow.visualViewport?.offsetTop||0;
     const height=frameWindow.visualViewport?.height||frameWindow.innerHeight;
     top=Math.max(top,(edge-origin)/scale);bottom=Math.min(bottom,(edge+height-origin)/scale);
   }
 }catch{}
 const visible=Math.max(0,Math.min(rect.bottom,bottom)-Math.max(rect.top,top));
 const capacity=Math.min(rect.height,window.visualViewport?.height||window.innerHeight);
 if(visible>=capacity*.78)return;
 els.viewer.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
}
const referencePane=make('div','reference-pane'),referenceImage=make('img');
referencePane.setAttribute('role','region');referencePane.setAttribute('aria-label','Project reference');
referencePane.tabIndex=0;referencePane.append(referenceImage);els.box.append(referencePane);referencePane.hidden=true;
let refScale=1,refX=0,refY=0,panStart=null;
function referenceTransform(){referenceImage.style.transform='translate('+refX+'px,'+refY+'px) scale('+refScale+')'}
function referenceZoom(factor){refScale=Math.max(1,Math.min(6,refScale*factor));if(refScale===1){refX=0;refY=0}referenceTransform()}
referencePane.addEventListener('wheel',e=>{e.preventDefault();referenceZoom(e.deltaY<0?1.15:1/1.15)},{passive:false});
referencePane.addEventListener('pointerdown',e=>{panStart=[e.clientX-refX,e.clientY-refY];referencePane.setPointerCapture(e.pointerId)});
referencePane.addEventListener('pointermove',e=>{if(panStart&&refScale>1){refX=e.clientX-panStart[0];refY=e.clientY-panStart[1];referenceTransform()}});
for(const event of ['pointercancel','pointerup'])referencePane.addEventListener(event,()=>panStart=null);
referencePane.addEventListener('keydown',e=>{if(['+','=','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home'){refScale=1;refX=0;refY=0;referenceTransform()}else referenceZoom(e.key==='-'?.8:1.25)}});
function setReference(i,key){
 const item=study.evidence[key];refScale=1;refX=0;refY=0;referenceTransform();
 referenceImage.src=asset(item.file);referenceImage.alt=item.title;referencePane.hidden=false;
 els.viewer.classList.add('reference-open');controls.enabled=false;$('selection').hidden=true;
 els.viewer.querySelector('.orbit-key').textContent='Scroll to zoom · Drag to inspect';
 referencePane.getAnimations().forEach(a=>a.cancel());
 if(!motionPreference.matches)referencePane.animate([{opacity:.35,transform:'scale(.965)'},{opacity:1,transform:'scale(1)'}],{duration:580,easing:'ease-out'});
}
function hideReference(){
 referencePane.hidden=true;els.viewer.classList.remove('reference-open');panStart=null;
 els.viewer.querySelector('.orbit-key').textContent='Drag to orbit · Scroll to zoom · Click a part';
}
function reviewButton(wrapper,title,cb,selected){
 const b=make('button','action',title);b.type='button';b.onclick=cb;
 if(selected!==undefined)b.setAttribute('aria-pressed',String(selected));wrapper.append(b);
}
function reviewedActions(i){
 const wrap=$('actions'),rec=study.manifest.stages[i];wrap.replaceChildren();
 if(i>=3){
   const group=make('div','connection-views');group.setAttribute('aria-label','Connection view');wrap.append(group);
   ['Floor edge','Outside corner','Building structure'].forEach((title,j)=>reviewButton(group,title,()=>go(3+j,{userAction:true}),i===3+j));
 }else reviewButton(wrap,'Building structure',()=>go(5,{userAction:true}));
 if(rec.mode==='source')return;
 if(!referencePane.hidden){
   reviewButton(wrap,'Return to model',()=>go(i,{replay:true,userAction:true}));return;
 }
 reviewButton(wrap,'Compare with drawing / photo',()=>{if(flight)flight.finish();setReference(i,rec.reference);reviewedActions(i)});
 if(rec.overlay)reviewButton(wrap,'Overlay model on drawing',()=>{if(flight)flight.finish();setReference(i,rec.overlay);reviewedActions(i)});
 if(active?.children.some(n=>(n.userData.travel||[]).some(v=>Math.abs(v)>.0001))&&i>=2){
   reviewButton(wrap,joined?'Separate the parts':'Assemble the parts',()=>{if(flight)return;const next=!joined;animateControl(next?'Assemble':'Separate',{open:next?0:1,done:()=>{joined=next}})});
 }
 if(i===1&&study.patternStudy&&active){
   const bg=active.children.find(n=>n.userData.role==='context'),joint=active.children.find(n=>n.userData.role==='stackJoint');
   if(bg)reviewButton(wrap,bg.visible?'Isolate the motif':'Show neighbouring motifs',()=>{bg.visible=!bg.visible;const v=homeView(i);if(!bg.visible)v.distance*=.5;applyView(v);reviewedActions(i);render()});
   if(joint)reviewButton(wrap,joint.visible?'Hide horizontal joint':'Show horizontal joint',()=>{joint.visible=!joint.visible;reviewedActions(i);render()});
 }
}
function actionsFor(i){
 if(study.reviewed)return reviewedActions(i);
 const wrap=$('actions');wrap.replaceChildren();const btn=(title,cb)=>{const el=make('button','action',title);el.type='button';el.onclick=()=>{if(!active||flight)return;revealModelIfNeeded();cb(el)};wrap.append(el);return el};
 if(i>=3){
  const views=document.createElement('div');views.className='connection-views';views.setAttribute('role','group');views.setAttribute('aria-label','Connection view');wrap.append(views);
  ['Floor edge','Outside corner','Structural context'].forEach((name,j)=>{
   const button=make('button','action',name);button.type='button';button.setAttribute('aria-pressed',String(i===j+3));
   button.onclick=()=>{if(!flight&&i!==j+3){revealModelIfNeeded();go(j+3,{userAction:true})}};views.append(button);
  });
 }
 if(i>=3)btn(traceIndex<0?'Trace load path':traceIndex===3?'Show full assembly':'Next load-path component',()=>traceStep(i));
 if(i===1&&study.patternStudy){
  const background=active?.children.find(n=>n.userData.role==='context');
  const stackJoint=active?.children.find(n=>n.userData.role==='stackJoint');
  if(stackJoint)btn(stackJoint.visible?'Hide horizontal joint':'Show horizontal joint',()=>{
    stackJoint.visible=!stackJoint.visible;actionsFor(i);render();
  });
  if(background)btn(background.visible?'Isolate the motif':'Show neighbouring motifs',()=>{
   background.visible=!background.visible;
   const v=homeView(i);
   if(!background.visible)v.distance*=.50;
   applyView(v);drawLabels();actionsFor(i);render();
  });
 }
 if(i===0||i===1)btn(study.patternStudy?(veilHidden?'Return the motif':'Pull the motif forward'):(veilHidden?'Return the unit':'Pull the unit forward'),()=>{
   const next=!veilHidden;animateControl(next?'Extract the selected unit':'Seat the selected unit',{veil:next?1:0,done:()=>{veilHidden=next}});
 });
 if(i===2||i===3||i===4)btn(joined?'Separate the assembly':'Assemble the components',()=>{
  const next=!joined;animateControl(next?'Bring the components together':'Separate the components in depth',{open:next?0:1,done:()=>{joined=next}});
 });
 if(i===1||i===3||i===4)btn((i>=3?!backView:backView)?'View from outside':'View from behind',()=>{
  const next=!backView,v=homeView(i);if(next)v.direction=new THREE.Vector3(.68,.42,i>=3?1:-1).normalize();
  animateControl(next?'Orbit to the support side':'Return to the exterior',{view:v,done:()=>{backView=next}});
 });
}
function localCamera(pos,tgt){
 const target=worldPoint(tgt,stage),offset=worldPoint(pos,stage).sub(target);
 return {target,direction:offset.clone().normalize(),distance:offset.length(),fov:camera.fov};
}
function populateStage(i){
 const step=Math.min(i,3),st=i>=4?study.views[i-4]:study.stages[step];$('view-title').textContent=st.short;$('step-mark').textContent='Stage '+(step+1)+' of '+study.stages.length;$('question').textContent=st.question;$('explanation').textContent=st.explanation;$('look').textContent=st.look;
 $('legend').replaceChildren(...st.facts.map(s=>make('span','',s)));for(const b of els.stages.children){if(Number(b.dataset.stage)===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')}
 $('prev').disabled=i===0;$('next').textContent=step===study.stages.length-1?'Back to zones ↺':'Next stage →';
 const cards=st.evidence.map(key=>{const item=study.evidence[key],b=make('button','evidence-card');b.type='button';const crop=make('span','crop'),img=make('img',key==='facade'||key==='construction'?'photo':'');img.alt='';img.src=asset(item.file);crop.append(img);const copy=make('span','copy');copy.append(make('strong','',item.title),make('small','',item.type));b.append(crop,copy);b.onclick=()=>{ $('image-title').textContent=item.title;const el=$('enlarged');el.src=asset(item.file);el.alt=item.title;$('image-caption').textContent=item.caption+' — '+item.credit;const origin=$('image-origin');origin.replaceChildren();if(item.publication){const a=make('a','','Open source');a.href=item.publication;a.target='_blank';a.rel='noopener noreferrer';origin.append(a)}$('image-dialog').showModal()};return b});
 $('evidence-grid').replaceChildren(...cards);
 let source=$('field-reference');if(!source){source=make('a','action','Open project reference ↗');source.id='field-reference';source.target='_blank';source.rel='noopener noreferrer';$('study-figure').after(source)}
 source.href=study.evidence[st.evidence[0]].publication||study.wallReference;
 const focused=st.evidence[0],pic=study.evidence[focused],f=make('button','study-image');f.type='button';const img=make('img');img.alt='';img.src=asset(pic.file);const caption=make('span');caption.append(make('small','minor','Study '+(pic.type.toLowerCase().includes('photo')?'photograph':'drawing')),make('strong','',pic.title));f.append(img,caption);f.onclick=()=>cards[0].click();$('study-figure').replaceChildren(f);
}
async function go(i,options={}){
 if(!Number.isInteger(i)||i<0||i>=study.manifest.stages.length)return;
 const repeat=options.replay||Boolean(active&&requested===i&&!flight&&stage===i);
 const req=++serial;requested=i;
 if(study.patternStudy && active)for(const n of active.children)if(n.userData.role==='context')n.visible=true;
 if(study.reviewed){
  if(flight)flight.finish();
  hideReference();
  manifest=study.manifest;
  const rec=manifest.stages[i];
  if(rec.mode==='source'){
    active=null;home=null;stage=i;
    for(const m of models.values())opacity(m,0);
    clearSelection();populateStage(i);setReference(i,rec.reference);reviewedActions(i);
    playbackUI(false);setStatus('');lockModel(false);controls.enabled=false;
    document.documentElement.dataset.loadedStage=String(i+1);delete document.documentElement.dataset.transition;
    if(options.userAction)revealModelIfNeeded();
    return;
  }
 }
 populateStage(i);actionsFor(i);
 if(options.userAction)revealModelIfNeeded();
 if(active){clearSelection();lockModel(true)}else setStatus('Loading the 3D model…');
 try{
   if(!manifest)manifest=study.manifest;
   const obj=await getSceneData(manifest.stages[i].file);if(req!==serial)return;
   const r=getRecord(i,obj);
   if(study.patternStudy&&i===1)for(const group of r.model.children)if(group.userData.role==='stackJoint')group.visible=false;
   if(!active)stageReplay(r,true);else beginFlight(r,repeat);
 }catch(e){
   if(req!==serial)return;
   if(active){requested=stage;populateStage(stage);actionsFor(stage);lockModel(Boolean(flight))}
   setStatus('The model could not be loaded. Select the stage again to retry.');console.error(e)
 }
}
study.stages.forEach((s,i)=>{const b=make('button');b.type='button';b.dataset.stage=String(i);b.append(make('span','num',String(i+1).padStart(2,'0')),document.createTextNode(s.label));b.onclick=()=>go(i,{userAction:true});els.stages.append(b)});
$('prev').onclick=()=>go(Math.min(requested,3)-1,{userAction:true});$('next').onclick=()=>go((Math.min(requested,3)+1)%study.stages.length,{userAction:true});
function fullLabel(on){$('full').setAttribute('aria-label',on?'Exit full screen':'Enter full screen');$('full').title=on?'Exit full screen':'Full screen'}
$('full').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 const fallback=els.viewer.classList.contains('fullscreen-fallback');if(!fallback&&els.viewer.requestFullscreen){try{await els.viewer.requestFullscreen();return}catch{}}
 els.viewer.classList.toggle('fullscreen-fallback',!fallback);fullLabel(!fallback);resize();
};document.addEventListener('fullscreenchange',()=>{fullLabel(!!document.fullscreenElement);resize()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&els.viewer.classList.contains('fullscreen-fallback')){els.viewer.classList.remove('fullscreen-fallback');fullLabel(false);resize()}});
const oldFit=$('reset').onclick;
$('reset').onclick=e=>{if(!referencePane.hidden){refScale=1;refX=0;refY=0;referenceTransform()}else oldFit?.call($('reset'),e)};
const notes=$('notes-content');
notes.append(make('p','',study.note),make('p','','The study models one façade fragment. Dimensions are approximate unless a project source is named beside the measurement. Exploded distances are enlarged for reading.'));
const downloads=make('p','download-links'),rh=make('a','','Download Rhino 7 study');rh.href=asset('study.3dm?v='+study.revision);rh.download=study.slug+'.3dm';downloads.append(rh);notes.append(downloads);
const ul=make('ul');for(const s of study.sources){const li=make('li'),a=make('a','',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a,document.createTextNode(' — '+s.publisher));ul.append(li)}notes.append(ul);
$('notes').onclick=()=>$('notes-dialog').showModal();for(const d of document.querySelectorAll('dialog')){d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})}
const ro=new ResizeObserver(resize);ro.observe(els.box);resize();go(Number(new URLSearchParams(location.search).get('connection'))===5?5:Number(new URLSearchParams(location.search).get('connection'))===4?4:new URLSearchParams(location.search).has('connection')?3:Math.max(0,Math.min(3,(parseInt(new URLSearchParams(location.search).get('step'),10)||1)-1)));
