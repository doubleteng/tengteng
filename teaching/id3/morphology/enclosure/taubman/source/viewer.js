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
const project=(v,w,h)=>{const p=new THREE.Vector3(...v).multiplyScalar(.3048).project(camera);return [(p.x+1)*w/2,(1-p.y)*h/2,p.z]};
function sv(type,att){const a=document.createElementNS(svgNS,type);Object.entries(att).forEach(([k,v])=>a.setAttribute(k,String(v)));return a}
function findRoles(roles,fn){if(!active)return;for(const node of active.children){if(roles.includes(node.userData?.role))fn(node)}}
function drawLabels(){
 overlay.replaceChildren();if(!showLabels||!active||!home)return;const w=els.box.clientWidth,h=els.box.clientHeight;if(w<80||h<80)return;overlay.setAttribute('viewBox','0 0 '+w+' '+h);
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
let stage=0,serial=0,active=null,manifest=null,selection=null,activeMaterials=[],lastClick=null,softFaces=null,home=null;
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
 if(!active||!lastClick||Math.hypot(event.clientX-lastClick.x,event.clientY-lastClick.y)>5)return;
 const r=surface.getBoundingClientRect(),p=new THREE.Vector2(((event.clientX-r.left)/r.width)*2-1,-((event.clientY-r.top)/r.height)*2+1);
 ray.setFromCamera(p,camera);const hit=ray.intersectObject(active,true).find(x=>x.object.isMesh&&visibleToRoot(x.object)&&!x.object.userData.ignorePick);choose(hit?.object||null);
}
surface.addEventListener('pointerdown',e=>lastClick={x:e.clientX,y:e.clientY});surface.addEventListener('pointerup',selectAt);
$('clear-selection').onclick=clearSelection;
function render(){
 if(renderer)renderer.render(scene,camera);else drawSoftware();drawLabels();
}
controls.addEventListener('change',render);
function resize(){
 const r=els.box.getBoundingClientRect();if(!r.width||!r.height)return;camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
 if(renderer)renderer.setSize(r.width,r.height,false);else{softwareCanvas.width=Math.round(r.width*Math.min(window.devicePixelRatio||1,1.5));softwareCanvas.height=Math.round(r.height*Math.min(window.devicePixelRatio||1,1.5))}
 if(active&&home&&!home.userMoved)fit(false);else render();
}
function fit(mark){
 if(!home)return;let dir=new THREE.Vector3().fromArray(home.camera).sub(new THREE.Vector3().fromArray(home.target));let dist=dir.length();dir.normalize();
 const target=new THREE.Vector3().fromArray(home.target);camera.fov=home.fov||34;camera.aspect=els.box.clientWidth/Math.max(1,els.box.clientHeight);camera.position.copy(target).addScaledVector(dir,dist);camera.lookAt(target);camera.updateMatrixWorld();camera.updateProjectionMatrix();
 const b=new THREE.Box3().setFromObject(active);if(!b.isEmpty()){
  const inv=camera.matrixWorldInverse;const asc=new THREE.Vector3();const tY=Math.tan(THREE.MathUtils.degToRad(camera.fov*0.5)),tX=tY*camera.aspect;
  let need=dist;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){asc.set(x,y,z).applyMatrix4(inv);need=Math.max(need,dist+asc.z+Math.abs(asc.x)/(tX*.93),dist+asc.z+Math.abs(asc.y)/(tY*.86))}
  dist=need;
 }
 camera.position.copy(target).addScaledVector(dir,dist);camera.near=Math.max(.003,dist/1500);camera.far=Math.max(100,dist*18);camera.updateProjectionMatrix();
 controls.target.copy(target);controls.minDistance=Math.max(.07,dist*.026);controls.maxDistance=dist*8;controls.update();if(mark)home.userMoved=false;render();
}
function zoom(factor){if(!home)return;home.userMoved=true;let d=camera.position.clone().sub(controls.target);let len=THREE.MathUtils.clamp(d.length()*factor,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).addScaledVector(d.normalize(),len);controls.update();render()}
controls.addEventListener('start',()=>{if(home)home.userMoved=true});
$('minus').onclick=()=>zoom(1.24);$('plus').onclick=()=>zoom(.805);$('reset').onclick=()=>{backView=false;fixClose=false;fit(true);actionsFor(stage)};
surface.addEventListener('keydown',e=>{
 if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();zoom(e.key==='-'?1.15:.87);return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)||!home)return;e.preventDefault();if(e.key==='Home'){fit(true);return}
 let d=camera.position.clone().sub(controls.target);let s=new THREE.Spherical().setFromVector3(d);s.theta+=e.key==='ArrowLeft'?.12:e.key==='ArrowRight'?-.12:0;s.phi+=e.key==='ArrowUp'?-.10:e.key==='ArrowDown'?.10:0;s.makeSafe();home.userMoved=true;camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));controls.update();render();
});
function buildSoftware(model){
 let list=[];model.updateMatrixWorld(true);model.traverse(o=>{if(!o.isMesh||!visibleToRoot(o))return;const g=o.geometry,a=g.attributes.position,index=g.index;const count=index?index.count:a.count;const baseColor=(Array.isArray(o.material)?o.material[0]:o.material)?.color||new THREE.Color(.7,.7,.7);for(let j=0;j<count;j+=3){const vs=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(a,index?index.getX(j+k):j+k).applyMatrix4(o.matrixWorld));let normal=vs[1].clone().sub(vs[0]).cross(vs[2].clone().sub(vs[0])).normalize();let strength=.68+.32*Math.abs(normal.dot(new THREE.Vector3(-.42,.69,.58)));list.push({o,vs,c:baseColor.clone().multiplyScalar(strength).getStyle()})}});return list;
}
function drawSoftware(){
 if(!softwareCanvas)return;const ctx=softwareCanvas.getContext('2d');const w=softwareCanvas.width,h=softwareCanvas.height;ctx.clearRect(0,0,w,h);if(!softFaces)return;
 camera.updateMatrixWorld();let faces=[];for(const f of softFaces){const a=f.vs.map(v=>v.clone().project(camera));if(a.some(v=>v.z<-1||v.z>1)||((a[1].x-a[0].x)*(a[2].y-a[0].y)-(a[1].y-a[0].y)*(a[2].x-a[0].x))<=0)continue;faces.push({a,z:(a[0].z+a[1].z+a[2].z)/3,c:f.o===selection?'#e6aa62':f.c})}faces.sort((a,b)=>b.z-a.z);for(const f of faces){ctx.beginPath();f.a.forEach((v,i)=>{let x=(v.x+1)*w/2,y=(1-v.y)*h/2;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle=ctx.strokeStyle=f.c;ctx.lineWidth=.35;ctx.fill();ctx.stroke()}
}
function actionsFor(i){
 const wrap=$('actions');wrap.replaceChildren();const btn=(title,cb)=>{const el=make('button','action',title);el.type='button';el.onclick=()=>{if(!active)return;cb(el)};wrap.append(el);return el};
 if(i===0)btn(veilHidden?'Replace outer screen':'Look behind the screen',el=>{veilHidden=!veilHidden;findRoles(['screen'],n=>n.visible=!veilHidden);el.textContent=veilHidden?'Replace outer screen':'Look behind the screen';updateGeometry()});
 if(i===1||i===3)btn(backView?'View from the street':'View from behind',el=>{backView=!backView;fixClose=false;clearSelection();if(backView){
   let pos=i===1?[-3.1,4.7,-8.2]:[4.65,3.0,-4.15],tgt=i===1?[4.12,1.95,-.19]:[1.35,.92,-.21];toCamera(pos,tgt)}else fit(true);actionsFor(i);render()});
 if(i===2)btn(joined?'Separate layers':'Assemble the panel',el=>{joined=!joined;findRoles(['inner'],n=>n.position.set(...(joined?[1.15*.3048,-.12*.3048,1.97*.3048]:[0,0,0])));findRoles(['outer'],n=>n.position.set(...(joined?[-1.15*.3048,.12*.3048,-1.969*.3048]:[0,0,0])));el.textContent=joined?'Separate layers':'Assemble the panel';updateGeometry()});
 if(i===3)btn(fixClose?'Fit connection':'Inspect concealed fixing',el=>{fixClose=!fixClose;backView=false;clearSelection();if(fixClose){toCamera([1.63,1.62,.48],[1.3716,1.365,.032])}else fit(true);actionsFor(i);render()});
}
function updateGeometry(){if(!active)return;clearSelection();active.updateMatrixWorld(true);if(softwareCanvas)softFaces=buildSoftware(active);render()}
function toCamera(pos,tgt){camera.position.fromArray(pos);controls.target.fromArray(tgt);controls.update();if(home)home.userMoved=true;render()}
function restoreDefaults(){
 if(active){findRoles(['screen'],n=>n.visible=true);findRoles(['inner','outer'],n=>n.position.set(0,0,0));active.updateMatrixWorld(true)}
 veilHidden=false;backView=false;joined=false;fixClose=false;
}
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
 const req=++serial;restoreDefaults();stage=i;populateStage(i);actionsFor(i);clearSelection();if(active)scene.remove(active);active=null;softFaces=null;home=null;render();setStatus('Loading the 3D model…');
 try{if(!manifest)manifest=standalone?.manifest||(await (await fetch(asset('camera.json'))).json());const entry=manifest.stages[i],obj=await getSceneData(entry.file);if(req!==serial)return;
 active=obj;scene.add(obj);obj.updateMatrixWorld(true);if(softwareCanvas)softFaces=buildSoftware(obj);home={...entry,userMoved:false};fit(false);setStatus('');document.documentElement.dataset.loadedStage=String(i+1);
 }catch(e){if(req!==serial)return;setStatus('The model could not be loaded. Select the stage again to retry.');console.error(e)}
}
study.stages.forEach((s,i)=>{const b=make('button');b.type='button';b.dataset.stage=String(i);b.append(make('span','num',String(i+1).padStart(2,'0')),document.createTextNode(s.label));b.onclick=()=>go(i);els.stages.append(b)});
$('prev').onclick=()=>go(stage-1);$('next').onclick=()=>go((stage+1)%study.stages.length);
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
