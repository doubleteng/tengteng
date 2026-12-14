import {loadGroups} from './load-paths.js';
import {panelAxes} from './panel-assembly.js';
import * as T from '../../../lib/three.module.min.js';
import {OrbitControls} from '../../../lib/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
import {InstalledModel} from './installed-model.js';
import {local} from './integrated-model.js';
import {StudySelection,middle} from './study-selection.js';
import {studyParts,wallParts,zoneIndex,zoneLegend} from './display-parts.js';

const vec=p=>new T.Vector3(...p);
function release(group){
  for(const obj of [...group.children]){obj.geometry.dispose();obj.material.dispose();group.remove(obj);}
}
function makeGeometry(data,normals){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));if(normals)g.computeVertexNormals();return g;
}
function transmission(p){
  if(/glass[- ]mat|glass[- ]fi(?:ber|bre)|gypsum|clip|spacer|bracket|gasket|frame|backpan|pressure plate|edge rail|retainer|insulat|opaque|outrigger|socket|clamp/i.test(p.name))return 1;
  if(/\bETFE\b/i.test(p.name))return .22;
  if(/glass|glazed|glazing|\blite\b/i.test(p.name))return .52;
  return 1;
}
function pushSlice(out,source,start,end){for(let i=start;i<end;i++)out.push(source[i]);}
export class StudyViewport{
  constructor(host,events){
    this.host=host;this.events=events;this.scene=new T.Scene();this.meshes=new T.Group();this.scene.add(this.meshes);
    try{this.renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{this.renderer=new SoftwareRenderer();}
    this.renderer.setPixelRatio(Math.min(2,Math.max(1.4,devicePixelRatio)));
    const canvas=this.renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive 3D building. Drag to turn it and select a part to learn what it does.');host.prepend(canvas);
    this.marker=document.createElement('button');
    this.marker.type='button';this.marker.className='hb-pin';this.marker.textContent='Selected panel';
    this.marker.setAttribute('aria-label','Zoom to the selected panel');
    this.marker.hidden=true;this.marker.onclick=()=>{if(this.wide)this.attachmentScale(false);else this.fit();};
    host.append(this.marker);
    this.ortho=new T.OrthographicCamera(-1,1,1,-1,.005,5000);this.perspective=new T.PerspectiveCamera(39,1,.005,5000);
    this.camera=this.perspective;this.controls=new OrbitControls(this.camera,canvas);this.controls.screenSpacePanning=true;
    this.controls.addEventListener('change',()=>this.draw());
    this.controls.addEventListener('start',()=>this.stopFlight());
    this.scene.add(new T.HemisphereLight(0xffffff,0xe0e3d8,1.8));const sun=new T.DirectionalLight(0xfffbf0,1.65);sun.position.set(5,9,5);this.scene.add(sun);
    this.ray=new T.Raycaster();this.layerOff=new Set();
    canvas.addEventListener('pointerdown',e=>{this.stopFlight();this.down=[e.clientX,e.clientY];});
    canvas.addEventListener('pointerup',e=>{if(e.button===0&&this.down&&Math.hypot(e.clientX-this.down[0],e.clientY-this.down[1])<5)this.pick(e);});
    canvas.addEventListener('keydown',e=>{if(e.key==='Home')this.fit();else if(e.key==='+'||e.key==='=')this.zoom(1.3);else if(e.key==='-')this.zoom(1/1.3);else return;e.preventDefault();});
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);
  }
  open(data,zone,study,packed){
    this.stopFlight();this.ready=false;
    this.building=new InstalledModel(data,zone,packed);this.zone=zone;
    const bounds=new T.Box3(vec(this.building.bounds.lo),vec(this.building.bounds.hi));
    this.sphere=bounds.getBoundingSphere(new T.Sphere());
    this.selection=new StudySelection(this.building,study);
    this.layerOff.clear();this.selected=null;this.prepared=null;this.wide=false;
  }
  track(path,step){
    if(this.stage!==0)return;
    const refit=this.loadStep<0||step<0||path!==this.path;
    this.path=path;this.loadStep=step;this.loadGroups=loadGroups(this.building.parts,path);
    this.selected=null;this.noDecks=false;this.layerOff.clear();this.prepare();
    if(refit)this.fit();
  }
  setStage(stage,pose){
    this.stopFlight();
    const previous=this.stage;
    // Exchange the two views partway through the move. Never overlay copies
    // of the same solid. When moving in, keep the building for orientation.
    if(this.ready&&previous!==stage&&Math.max(stage,previous)>=3&&!this.reduced()){
      this.departure=this.meshes;
      this.meshes=new T.Group();this.meshes.visible=false;this.scene.add(this.meshes);
    }
    this.loadStep=-1;this.stage=stage;this.wall=false;this.zoneMap=false;this.noDecks=false;
    this.layerOff.clear();this.selected=null;this.isolated=false;this.wide=false;this.explosion=stage===4?1:0;
    this.prepare();
    if(stage===4&&!this.rows.some(r=>r.delta.some(v=>Math.abs(v)>1e-5))){this.explosion=0;this.applyOffsets();}
    this.fit(null,pose);
  }
  activate(family,unit,point){this.selection.activate(family,unit,point);this.prepared=null;}
  prepare(){
    const id=[this.stage,this.selection.family.index,this.selection.unit.id,this.wide,this.wall,this.zoneMap].join('|');
    if(this.prepared!==id){this.original=this.wall?wallParts(this.selection):studyParts(this.selection,this.zoneMap?1:this.stage,this.wide);this.prepared=id;}
    this.rows=this.original.filter(r=>(!this.noDecks||!this.deck(r.p))&&!this.layerOff.has(r.p.layer)&&(!this.isolated||r.p.id===this.selected));
    this.byId=new Map(this.rows.map(r=>[r.p.id,r]));
    this.rebuild();this.events.change?.();
  }
  deck(p){
    if(!p.frame)return false;
    if(/^(Timber rib|Box rim|Timber box skin)$/.test(p.name))return true;
    if(/girder|beam|truss|joist|chord|column|brac|web |purlin|rib|upright|rafter|strut/i.test(p.name))return false;
    if(/cover flange|deck|slab|floor|topping|roof|timber box skin|terrace|plate at|canopy|plank|gallery|pergola panel|saddle|waffle|landing/i.test(p.name)){
      const [x,y,z]=p.bb.hi.map((v,i)=>v-p.bb.lo[i]);
      return y<1||y<Math.max(x,z)*.35;
    }
    return false;
  }
  rebuild(){
    release(this.meshes);const batches=new Map();
    for(const row of this.rows){
      const p=row.p;
      let opacity=row.context?.13:transmission(p),tint=p.color;
      if(this.loadStep>=0){
        const step=this.loadGroups.get(p.id),current=step===this.loadStep;
        opacity=step===undefined?.052:step<this.loadStep?.085:1;
        tint=current?'#df5925':step>this.loadStep?'#2b7d7e':'#98adaa';
      }else if(row.context)tint='#bdc8c7';
      else if(this.selected===p.id&&this.stage!==1)tint='#209187';
      else if(this.zoneMap)tint=zoneLegend[zoneIndex(p)][1];
      else if(this.stage===5&&this.wide&&row.owner){tint='#137f7b';opacity=1;}
      const k=[tint,opacity,...row.delta].join('|');
      if(!batches.has(k))batches.set(k,{context:!!row.context,pos:[],hits:[],tint,opacity,delta:row.delta});
      const b=batches.get(k),source=row.clipped||this.building.geometry.batches.get(p.key);
      const start=row.clipped?0:p.start,end=row.clipped?source.pos.length:p.end;
      pushSlice(b.pos,source.pos,start,end);
      for(let i=start;i<end;i+=9)b.hits.push(p.id);
    }
    for(const b of batches.values()){
      const m=new T.Mesh(makeGeometry(b.pos,true),new T.MeshStandardMaterial({color:b.tint,side:T.DoubleSide,roughness:.79,transparent:b.opacity<1,opacity:b.opacity,depthWrite:b.opacity===1}));
      m.userData.hits=b.hits;m.userData.context=b.context||b.opacity<.1;
      m.userData.offset=b.delta;this.meshes.add(m);
    }
    this.applyOffsets();this.draw();
  }
  applyOffsets(){for(const o of this.meshes.children)o.position.fromArray(o.userData.offset).multiplyScalar(this.explosion);}
  setExplosion(num){this.explosion=num;this.applyOffsets();this.draw();}
  select(id){
    const row=this.byId.get(id);if(!row)return;
    if(this.stage===1||this.zoneMap){const matched=this.selection.match(row.p,this.at||middle(row.p.localBounds));if(matched){this.events.zone(matched);return;}}
    if(this.stage===3&&row.owner&&['panel','finish','backing'].includes(row.p.layer)){
      this.events.panel(row.owner,id);return;
    }
    this.selected=id;this.rebuild();this.events.pick?.(row);
  }
  pick(e){
    this.stopFlight();
    const r=this.host.getBoundingClientRect(),xy=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
    this.ray.setFromCamera(xy,this.camera);this.meshes.updateMatrixWorld(true);
    const hits=this.ray.intersectObjects(this.meshes.children.filter(o=>o.isMesh&&!o.userData.context),false);
    if(!hits.length)return;
    let hit=hits[0];
    if(this.stage===1||this.zoneMap){
      for(const h of hits){
        const p=this.building.parts[h.object.userData.hits[h.faceIndex]];
        if(this.selection.match(p,local(this.zone,h.point.toArray()))){hit=h;break;}
        if(transmission(p)===1)break;
      }
    }
    this.at=local(this.zone,hit.point.toArray());this.select(hit.object.userData.hits[hit.faceIndex]);this.at=null;
  }
  capturePose(){
    return {projection:this.camera,position:this.camera.position.clone(),target:this.controls.target.clone(),
      zoom:this.camera.zoom,span:this.baseSpan,near:this.camera.near,far:this.camera.far,explosion:this.explosion};
  }
  restorePose(pose){
    if(this.camera!==pose.projection)return;
    this.camera.position.copy(pose.position);this.controls.target.copy(pose.target);
    this.camera.zoom=pose.zoom;this.camera.near=pose.near;this.camera.far=pose.far;this.baseSpan=pose.span;
    this.project();this.controls.update();this.draw();
  }
  frame(allExploded=true){
    const frame=new T.Box3();
    for(const r of this.rows){if(this.loadStep>=0&&!this.loadGroups.has(r.p.id))continue;if(r.context||this.stage===5&&!this.wide&&!this.isolated&&!r.owner)continue;const bounds=r.base;for(const factor of (allExploded&&this.stage>=3?[0,1]:[this.explosion])){
      const delta=vec(r.delta).multiplyScalar(factor);
      frame.expandByPoint(vec(bounds.lo).add(delta));frame.expandByPoint(vec(bounds.hi).add(delta));
    }}
    return frame.isEmpty()?new T.Box3(vec(this.building.bounds.lo),vec(this.building.bounds.hi)):frame;
  }
  fit(direction,pose){
    if(this.flight)this.stopFlight();
    if(!this.rows?.length){this.finishSwap();return;}
    const from=this.ready?this.capturePose():null;
    const z=this.stage===4?panelAxes(this.selection):this.zone,angle=this.loadStep>=0?.37:this.stage<2||this.zoneMap?.68:this.stage===4?.72:this.stage===5?(this.wide?.68:1.12):this.stage===3?.68:.44,height=this.loadStep>=0?.28:this.stage<2?.55:.32;
    if(!direction&&this.viewType==='plan')direction=vec([0,1,.00001]);
    if(!direction&&this.viewType==='elevation')direction=vec([z.outward[0],0,z.outward[1]]);
    const side=1;
    const dir=(direction||vec([side*z.outward[0]+z.along[0]*angle,height,side*z.outward[1]+z.along[1]*angle])).normalize();
    const frame=this.frame(),target=frame.getCenter(new T.Vector3()),size=frame.getSize(new T.Vector3()),d=Math.max(.05,size.length());
    const temp=new T.OrthographicCamera();temp.position.copy(target).addScaledVector(dir,d*2);temp.lookAt(target);temp.updateMatrixWorld();
    const b=new T.Box3();for(const x of [frame.min.x,frame.max.x])for(const y of [frame.min.y,frame.max.y])for(const zz of [frame.min.z,frame.max.z])b.expandByPoint(new T.Vector3(x,y,zz).applyMatrix4(temp.matrixWorldInverse));
    const s=b.getSize(new T.Vector3()),aspect=this.host.clientWidth/Math.max(this.host.clientHeight,1);
    this.baseSpan=Math.max(.035,s.y,s.x/Math.max(.2,aspect))*(this.stage===5&&!this.wide?1.46:1.15);
    this.fitting=true;this.camera.zoom=1;this.controls.target.copy(target);
    const dist=this.camera.isPerspectiveCamera?this.baseSpan/(2*Math.tan(T.MathUtils.degToRad(this.camera.fov*.5)))+s.z*.38:d*1.65;
    this.camera.position.copy(target).addScaledVector(dir,dist);this.camera.near=Math.max(.001,dist*.004);this.camera.far=Math.max(1,dist+d*5);
    this.camera.lookAt(target);this.project();this.controls.update();this.fitting=false;
    if(pose?.projection===this.camera)this.restorePose(pose);
    this.ready=true;
    if(from&&!this.reduced())this.fly(from,this.capturePose());
    else {this.finishSwap();this.draw();}
  }
  project(){
    const a=Math.max(.2,this.host.clientWidth/Math.max(1,this.host.clientHeight)),s=(this.baseSpan||1)/2;
    if(this.camera.isPerspectiveCamera)this.camera.aspect=a;else Object.assign(this.camera,{left:-s*a,right:s*a,top:s,bottom:-s});
    this.camera.updateProjectionMatrix();
  }
  projection(type){
    this.stopFlight();this.ready=false;
    this.viewType=type;
    this.camera=type==='perspective'?this.perspective:this.ortho;this.controls.object=this.camera;
    this.fit();
  }
  reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches;}
  finishSwap(){
    if(!this.departure)return;
    this.scene.remove(this.departure);release(this.departure);
    this.departure=null;this.meshes.visible=true;
  }
  stopFlight(){
    cancelAnimationFrame(this.flight);this.flight=0;
    this.finishSwap();
    if(this.renderer.moving){this.renderer.moving=false;}
    this.draw();
  }
  fly(a,b){
    const spherical=p=>new T.Spherical().setFromVector3(p.position.clone().sub(p.target));
    const u=spherical(a),v=spherical(b),turn=v.theta-u.theta;
    const yaw=Math.atan2(Math.sin(turn),Math.cos(turn));
    const begin=performance.now(),duration=760;
    const ratio=this.camera.isPerspectiveCamera?v.radius/u.radius:(b.span/b.zoom)/(a.span/a.zoom);
    const travel=a.target.distanceTo(b.target);
    // Change the aim most when the field of view is wide. Crossing between
    // nearby details includes a small pull back to show their relationship.
    const arc=Math.max(0,.19-Math.abs(Math.log(ratio))*.1);
    const extra=Math.min(travel*.62,Math.max(u.radius,v.radius)*10);
    const step=now=>{
      if(this.closed)return;
      const t=Math.min(1,Math.max(0,(now-begin)/duration)),f=t*t*(3-2*t),bump=Math.sin(Math.PI*f);
      const aim=ratio<1?1-Math.pow(1-f,2):f*f;
      const mix=(x,y)=>x*Math.pow(y/x,f);
      const offset=new T.Spherical(mix(u.radius,v.radius)*(1+arc*bump)+extra*bump,
        T.MathUtils.lerp(u.phi,v.phi,f),u.theta+yaw*f);
      this.controls.target.lerpVectors(a.target,b.target,aim);
      this.camera.position.setFromSpherical(offset).add(this.controls.target);
      this.baseSpan=mix(a.span,b.span)*(1+arc*bump)+extra*bump;
      this.camera.zoom=mix(a.zoom,b.zoom);
      if(t>=(ratio<1?.59:.35))this.finishSwap();
      this.project();this.controls.update();this.draw();
      if(t<1)this.flight=requestAnimationFrame(step);
      else {this.stopFlight();this.restorePose(b);}
      // Resize the software buffer and fill it in the same paint. Resizing a
      // live canvas between two frames clears the picture on slow devices.
      cancelAnimationFrame(this.request);this.request=0;this.paint();
    };
    if(this.renderer instanceof SoftwareRenderer){this.renderer.moving=true;}
    cancelAnimationFrame(this.request);this.request=0;
    this.flight=requestAnimationFrame(step);
  }
  attachmentScale(wide){if(this.stage!==5||wide===this.wide)return;
    this.wide=wide;this.selected=null;this.isolated=false;
    const direction=this.camera.position.clone().sub(this.controls.target).normalize();
    this.prepare();this.fit(direction);
  }
  zoom(f){this.stopFlight();if(this.camera.isPerspectiveCamera)this.camera.position.sub(this.controls.target).multiplyScalar(1/f).add(this.controls.target);else this.camera.zoom=T.MathUtils.clamp(this.camera.zoom*f,.05,80);
    this.camera.updateProjectionMatrix();this.controls.update();this.draw();}
  resize(){if(!this.host.clientWidth||!this.host.clientHeight)return;if(!(this.renderer instanceof SoftwareRenderer))this.renderer.setSize(this.host.clientWidth,this.host.clientHeight,false);this.project();this.draw();}
  draw(){if(this.request||this.closed||this.flight)return;this.request=requestAnimationFrame(()=>{this.request=0;this.paint();});}
  paint(){
    if(this.closed)return;
    if(this.renderer instanceof SoftwareRenderer)this.renderer.setSize(this.host.clientWidth,this.host.clientHeight);
    // Keep usable depth precision both at a fastener and far outside a block.
    if(this.sphere){
      const cam=this.camera,d=cam.position.distanceTo(this.controls.target);
      const offset=cam.position.distanceTo(this.sphere.center),radius=this.sphere.radius+4;
      cam.near=Math.max(.00025,d*.045,offset-radius);
      cam.far=Math.max(cam.near+1,offset+radius,d*1.3);
      cam.updateProjectionMatrix();
    }
    this.renderer.render(this.scene,this.camera);
    this.locate();
  }
  locate(){
    if(!this.marker)return;
    this.marker.hidden=true;
    if(this.stage!==5||this.flight)return;
    const bounds=new T.Box3();
    for(const r of this.rows)if(r.owner){
      const shift=vec(r.delta).multiplyScalar(this.explosion);
      for(const a of [r.base.lo,r.base.hi])bounds.expandByPoint(vec(a).add(shift));
    }
    if(bounds.isEmpty())return;
    const c=bounds.getCenter(new T.Vector3()),d=c.distanceTo(this.camera.position);
    const span=this.camera.isPerspectiveCamera?2*d*Math.tan(T.MathUtils.degToRad(this.camera.fov*.5))/this.camera.zoom:this.baseSpan/this.camera.zoom;
    if(bounds.getSize(new T.Vector3()).length()>span*.08&&!this.wide)return;
    c.project(this.camera);
    if(Math.max(Math.abs(c.x),Math.abs(c.y),Math.abs(c.z))>1)return;
    this.marker.style.left=(1+c.x)*50+'%';this.marker.style.top=(1-c.y)*50+'%';
    this.marker.classList.toggle('left',c.x>.38);this.marker.classList.toggle('below',c.y>.72);
    this.marker.hidden=false;
  }
  destroy(){this.closed=true;this.stopFlight();cancelAnimationFrame(this.request);this.resizeObserver.disconnect();this.controls.dispose();release(this.meshes);this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove();this.marker?.remove();}
}
