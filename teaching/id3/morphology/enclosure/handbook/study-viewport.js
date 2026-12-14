import {loadGroups} from './load-paths.js';
import {panelAxes} from './panel-assembly.js';
import * as T from '../../../lib/three.module.min.js';
import {OrbitControls} from '../../../lib/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
import {InstalledModel} from './installed-model.js';
import {local} from './integrated-model.js';
import {StudySelection,middle} from './study-selection.js';
import {profiles} from './profile-lines.js';
import {SurfaceSelection} from './surface-selection.js';
import {studyParts,wallParts} from './display-parts.js';

const vec=p=>new T.Vector3(...p);
function release(group){
  for(const obj of [...group.children]){obj.geometry.dispose();obj.material.dispose();group.remove(obj);}
}
function makeGeometry(data,normals){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(data instanceof Float32Array?data:new Float32Array(data),3));if(normals)g.computeVertexNormals();return g;
}
function transmission(p){
  if(/glass[- ]mat|glass[- ]fi(?:ber|bre)|gypsum|clip|spacer|bracket|gasket|frame|backpan|pressure plate|edge rail|retainer|insulat|opaque|outrigger|socket|clamp/i.test(p.name))return 1;
  if(/\bETFE\b/i.test(p.name))return .22;
  if(/glass|glazed|glazing|\blite\b/i.test(p.name))return .52;
  return 1;
}
function darkFace(color){
  const rgb=Number.parseInt(color.slice(1),16);
  return ((rgb>>16)*.21+((rgb>>8)&255)*.72+(rgb&255)*.07)<78;
}
function strokes(rows,context=false,accent=false,light=false){
  const lists=rows.map(profiles);
  const pos=new Float32Array(lists.reduce((count,x)=>count+x.length,0));
  let start=0;
  for(const x of lists){pos.set(x,start);start+=x.length;}
  const material=new T.LineBasicMaterial({
    color:accent?'#00bcb0':context?'#708688':light?'#c1cdca':'#1b2c31',opacity:accent?1:context?.18:light?.52:.61,
    transparent:true,depthWrite:false,toneMapped:false
  });
  // Keep the lines just in front of their own faces, with hidden lines
  // occluded by nearer geometry, including when the camera is far away.
  // WebGL implementations commonly draw a fixed one-pixel line. Offset
  // instances in screen space to make a picked outline legible on HiDPI
  // displays without changing the color or thickness of the solid.
  const pixel=new T.Vector2();
  let geometry=makeGeometry(pos,false);
  if(accent){
    const copies=new T.InstancedBufferGeometry();
    copies.setAttribute('position',geometry.attributes.position);
    copies.setAttribute('lineShift',new T.InstancedBufferAttribute(new Float32Array([
      0,0, .8,0, -.8,0, 0,.8, 0,-.8, .56,.56, -.56,.56, .56,-.56, -.56,-.56
    ]),2));
    copies.instanceCount=9;geometry=copies;
  }
  material.customProgramCacheKey=()=>accent?'picked-profile':'profile';
  material.onBeforeCompile=shader=>{
    let shift='';
    if(accent){
      shader.uniforms.profilePixel={value:pixel};
      shader.vertexShader='attribute vec2 lineShift;\nuniform vec2 profilePixel;\n'+shader.vertexShader;
      shift='gl_Position.xy += lineShift * profilePixel * gl_Position.w;';
    }
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n gl_Position.z -= 0.000003 * gl_Position.w;'+shift);
  };
  const line=new T.LineSegments(geometry,material);
  if(accent)line.onBeforeRender=renderer=>pixel.set(2/Math.max(1,renderer.domElement.clientWidth),2/Math.max(1,renderer.domElement.clientHeight));
  line.userData={context,accent,offset:rows[0].delta};
  line.renderOrder=accent?5:context?2:3;
  return line;
}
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
    this.controls.addEventListener('start',()=>{
      clearTimeout(this.settle);this.stopFlight();this.renderer.moving=true;
    });
    this.controls.addEventListener('end',()=>{
      this.settle=setTimeout(()=>{if(!this.flight){this.renderer.moving=false;this.draw();}},110);
    });
    this.scene.add(new T.HemisphereLight(0xffffff,0xe0e3d8,1.8));const sun=new T.DirectionalLight(0xfffbf0,1.65);sun.position.set(5,9,5);this.scene.add(sun);
    this.ray=new T.Raycaster();this.layerOff=new Set();
    canvas.addEventListener('pointerdown',e=>{this.stopFlight();this.down=[e.clientX,e.clientY];});
    canvas.addEventListener('pointerup',e=>{if(e.button===0&&this.down&&Math.hypot(e.clientX-this.down[0],e.clientY-this.down[1])<5)this.pick(e);});
    canvas.addEventListener('wheel',e=>this.wheel(e),{capture:true,passive:false});
    canvas.addEventListener('keydown',e=>{if(e.key==='Home')this.fit();else if(e.key==='+'||e.key==='=')this.zoom(1.3);else if(e.key==='-')this.zoom(1/1.3);else return;e.preventDefault();});
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);
  }
  open(data,zone,study,packed){
    this.stopFlight();this.ready=false;
    this.building=new InstalledModel(data,zone,packed);this.zone=zone;
    const bounds=new T.Box3(vec(this.building.bounds.lo),vec(this.building.bounds.hi));
    this.sphere=bounds.getBoundingSphere(new T.Sphere());
    this.detail=this.selection=new StudySelection(this.building,study);
    this.parentArea=null;this.focusScale=null;this.wheelLock=0;this.lastWheel=0;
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
    clearTimeout(this.settle);
    const focus=this.selection.unit.pieces.find(p=>p.layer==='panel'||p.layer==='finish')||this.selection.unit.pieces[0];
    if(this.ready&&!this.emphasis&&previous!==stage&&Math.min(previous,stage)>=1&&focus)
      this.mark(this.byId.get(focus.id));
    // Exchange the two views partway through the move. Never overlay copies
    // of the same solid. When moving in, keep the building for orientation.
    if(this.ready&&(previous!==stage||this.zoneMap)&&Math.max(stage,previous)>=2&&!this.reduced()){
      this.departure=this.meshes;
      this.meshes=new T.Group();this.meshes.visible=false;this.scene.add(this.meshes);
    }
    if(stage<2){this.zone=this.building.zone;this.parentArea=null;}
    else if(stage===2&&this.parentArea){this.useSelection(this.parentArea);this.parentArea=null;}
    else this.zone=this.selection.zone||this.building.zone;
    this.loadStep=-1;this.stage=stage;this.wall=false;this.zoneMap=false;this.noDecks=false;
    this.layerOff.clear();this.selected=null;this.isolated=false;this.wide=false;this.explosion=stage===4?1:0;
    if(pose?.projection===this.camera)this.explosion=pose.explosion;
    this.prepare();
    if(stage===4&&!this.rows.some(r=>r.delta.some(v=>Math.abs(v)>1e-5))){this.explosion=0;this.applyOffsets();}
    this.fit(null,pose);
  }
  useSelection(selection){
    this.selection=selection;this.zone=selection.zone||this.building.zone;this.prepared=null;
  }
  restoreArea(address){
    if(!address)return;
    const [id,...eye]=address.split(',').map(Number),seed=this.building.parts[id];
    if(seed&&eye.length===3&&eye.every(Number.isFinite)&&Math.abs(Math.hypot(...eye)-1)<.001)
      this.useSelection(new SurfaceSelection(this.building,seed,eye));
  }
  activate(family,unit,point){this.selection.activate(family,unit,point);this.prepared=null;}
  prepare(){
    const id=[this.stage,this.selection.family.index,this.selection.unit.id,this.wide,this.wall,this.zoneMap].join('|');
    if(this.prepared!==id){
      const stage=this.zoneMap?1:this.stage,s=this.selection;
      this.original=s.surface&&stage>=2?s.rows(stage,this.wall):this.wall?wallParts(s):studyParts(s,stage,this.wide);
      if(stage===3||stage===4){
        const focus=new Set(this.original.map(r=>r.p.id));
        // X-ray only the remainder. An exploded piece must not leave a
        // second, stationary copy in the wall behind it.
        for(const p of this.building.parts)if(!focus.has(p.id))
          this.original.push({p,base:p.bb,context:true,delta:[0,0,0]});
      }
      this.prepared=id;
    }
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
    release(this.meshes);const batches=new Map(),lines=new Map();
    for(const row of this.rows){
      const p=row.p;
      let opacity=row.context?.13:transmission(p),tint=p.color;
      if(this.loadStep>=0){
        const step=this.loadGroups.get(p.id),current=step===this.loadStep;
        opacity=step===undefined?.052:step<this.loadStep?.085:1;
        tint=current?'#df5925':step>this.loadStep?'#2b7d7e':'#98adaa';
      }else if(row.context)tint='#aebebf';
      const context=!!row.context||opacity<.1;
      const light=!context&&darkFace(tint);
      const edgeKey=[context,light,...row.delta].join('|'),k=[tint,opacity,edgeKey].join('|');
      if(!lines.has(edgeKey))lines.set(edgeKey,{context,light,rows:[]});
      lines.get(edgeKey).rows.push(row);
      if(!batches.has(k))batches.set(k,{context,rows:[],length:0,tint,opacity,delta:row.delta});
      const b=batches.get(k);b.rows.push(row);b.length+=row.clipped?row.clipped.pos.length:p.end-p.start;
    }
    for(const b of batches.values()){
      const pos=new Float32Array(b.length),hits=b.context&&this.stage!==2?null:new Uint32Array(b.length/9);
      let start=0;
      for(const {p,clipped} of b.rows){
        const slice=clipped?clipped.pos:this.building.geometry.batches.get(p.key).pos.subarray(p.start,p.end);
        pos.set(slice,start);hits?.fill(p.id,start/9,(start+slice.length)/9);start+=slice.length;
      }
      const options={color:b.tint,side:T.DoubleSide,transparent:b.opacity<1,opacity:b.opacity,depthWrite:b.opacity===1||b.context};
      const mat=b.context?new T.MeshBasicMaterial(options):new T.MeshStandardMaterial({...options,roughness:.79});
      const m=new T.Mesh(makeGeometry(pos,!b.context),mat);
      m.userData={hits,context:b.context,offset:b.delta};m.renderOrder=b.context?1:0;
      if(b.context&&!(this.renderer instanceof SoftwareRenderer)){
        // Resolve the nearest context surface once before drawing the wash.
        // Otherwise many transparent storeys would add up to an opaque wall.
        const depth=new T.Mesh(m.geometry,new T.MeshBasicMaterial({...options,colorWrite:false}));
        depth.material.forceSinglePass=true;depth.userData={context:true,offset:b.delta};
        depth.renderOrder=.5;this.meshes.add(depth);
        mat.forceSinglePass=true;mat.depthFunc=T.EqualDepth;mat.depthWrite=false;
      }
      this.meshes.add(m);
    }
    for(const b of lines.values())this.meshes.add(strokes(b.rows,b.context,false,b.light));
    this.emphasis=null;
    if(this.selected!=null)this.mark(this.byId.get(this.selected));
    this.applyOffsets();this.draw();
  }
  mark(row){
    if(this.emphasis){
      const o=this.emphasis;o.removeFromParent();o.geometry.dispose();o.material.dispose();this.emphasis=null;
    }
    if(row){
      this.emphasis=strokes([row],false,true);
      this.meshes.add(this.emphasis);this.applyOffsets();
    }
    this.draw();
  }
  applyOffsets(){for(const o of this.meshes.children)o.position.fromArray(o.userData.offset).multiplyScalar(this.explosion);}
  setExplosion(num){
    if(this.destination)this.destination.explosion=num;
    this.explosion=num;this.applyOffsets();this.draw();
  }
  select(id,point){
    const row=this.byId.get(id);if(!row||(row.context&&this.stage!==2))return;
    const p=row.p;
    const advance=(fn)=>{
      // A moving accent belongs only to the departing scene. The next
      // view uses the installed material and the normal profile strokes.
      this.mark(row);fn();
    };
    if(this.stage===1||this.zoneMap){
      let s=this.detail;
      const hit=s.match(p,point?local(this.building.zone,point):middle(p.localBounds));
      if(hit)s.activate(hit.family,hit.unit.id);
      else s=new SurfaceSelection(this.building,p,this.camera.position.clone().sub(this.controls.target).normalize().toArray());
      this.useSelection(s);
      advance(()=>this.events.zone());return;
    }
    if(this.stage===2){
      const before=this.selection;
      let s=before;
      if(row.context||p.scope==='zone'&&this.detail.owner.has(p.id))s=this.detail;
      const hit=s.match(p,point?local(this.building.zone,point):middle(p.localBounds));
      if(hit)s.activate(hit.family,hit.unit.id);
      else s=new SurfaceSelection(this.building,p,this.camera.position.clone().sub(this.controls.target).normalize().toArray());
      if(s!==before)this.parentArea=before;
      this.useSelection(s);
      advance(()=>this.events.joint());return;
    }
    if(this.stage===3&&row.owner){
      advance(()=>this.events.panel(row.owner));return;
    }
    this.selected=id;this.mark(row);this.events.pick?.(row);
  }
  pick(e){
    this.stopFlight();
    const r=this.renderer.domElement.getBoundingClientRect(),xy=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
    this.camera.updateMatrixWorld();this.ray.setFromCamera(xy,this.camera);this.meshes.updateMatrixWorld(true);
    const hits=this.ray.intersectObjects(this.meshes.children.filter(o=>o.isMesh&&!o.userData.context),false);
    // Faint context can be in front of the active wall. Prefer the solid
    // panel, then allow a visible panel outside the area if the ray missed it.
    if(!hits.length&&this.stage===2&&!this.zoneMap)
      this.ray.intersectObjects(this.meshes.children.filter(o=>o.isMesh&&o.userData.context&&o.userData.hits),false,hits);
    const hit=hits[0];if(hit)this.select(hit.object.userData.hits[hit.faceIndex],hit.point.toArray());
  }
  currentPose(){return this.destination||this.capturePose();}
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
    const frame=new T.Box3(),neighbor=new T.Box3();
    for(const r of this.rows){if(this.loadStep>=0&&!this.loadGroups.has(r.p.id))continue;if(r.context||this.stage===5&&!this.wide&&!this.isolated&&!r.owner)continue;const bounds=r.base;for(const factor of (allExploded&&this.stage>=3?[0,1]:[this.explosion])){
      const delta=vec(r.delta).multiplyScalar(factor);
      const box=this.stage===3&&r.owner!==this.selection.unit?neighbor:frame;
      box.expandByPoint(vec(bounds.lo).add(delta));box.expandByPoint(vec(bounds.hi).add(delta));
    }}
    if(!neighbor.isEmpty()){
      if(frame.isEmpty())frame.copy(neighbor);
      else {
        // Include the seam and the near side of the adjoining unit, without
        // pulling the camera back to the entire bay the visitor just left.
        const expanded=frame.clone().union(neighbor);
        frame.min.lerp(expanded.min,.48);frame.max.lerp(expanded.max,.48);
      }
    }
    return frame.isEmpty()?new T.Box3(vec(this.building.bounds.lo),vec(this.building.bounds.hi)):frame;
  }
  fit(direction,pose){
    if(this.flight)this.stopFlight();
    if(!this.rows?.length){this.finishSwap();return;}
    const from=this.ready?this.capturePose():null;
    const z=this.stage===4&&!this.selection.surface?panelAxes(this.selection):this.zone,angle=this.loadStep>=0?.37:this.stage<2||this.zoneMap?.68:this.stage===4?.72:this.stage===5?(this.wide?.68:1.12):this.stage===3?.68:.44,height=this.loadStep>=0?.28:this.stage<2?.55:.32;
    if(!direction&&this.viewType==='plan')direction=vec([0,1,.00001]);
    if(!direction&&this.viewType==='elevation')direction=vec(this.selection.basis?.[2]||[z.outward[0],0,z.outward[1]]);
    const side=1;
    if(this.selection.surface&&this.stage>=2&&!this.zoneMap&&!direction){
      const [u,v,n]=this.selection.basis;
      direction=vec(n).addScaledVector(vec(u),angle).addScaledVector(vec(v),height);
    }
    const dir=(direction||vec([side*z.outward[0]+z.along[0]*angle,height,side*z.outward[1]+z.along[1]*angle])).normalize();
    const frame=this.frame();
    if(this.stage===5&&!this.wide&&!this.isolated){
      // Aim at a contact on this unit, where it meets its actual support.
      const center=frame.getCenter(new T.Vector3()),own=new Set(this.rows.filter(r=>r.owner).map(r=>r.p.id));
      let contact=null,best=Infinity;
      for(const r of this.rows){
        if(!r.owner)continue;
        for(const id of [r.p.next,...r.p.near]){
          const other=this.byId.get(id);
          if(!other||own.has(id))continue;
          const a=vec(r.base.lo).max(vec(other.base.lo)),b=vec(r.base.hi).min(vec(other.base.hi));
          const point=a.add(b).multiplyScalar(.5);
          const score=point.distanceTo(center);
          if(score<best){best=score;contact=point;}
        }
      }
      if(contact){
        const half=frame.getSize(new T.Vector3()).multiplyScalar(.31);
        half.max(vec([.06,.06,.06]));center.lerp(contact,.72);
        frame.set(center.clone().sub(half),center.clone().add(half));
      }
    }
    const target=frame.getCenter(new T.Vector3()),size=frame.getSize(new T.Vector3()),d=Math.max(.05,size.length());
    const temp=new T.OrthographicCamera();temp.position.copy(target).addScaledVector(dir,d*2);temp.lookAt(target);temp.updateMatrixWorld();
    const b=new T.Box3();for(const x of [frame.min.x,frame.max.x])for(const y of [frame.min.y,frame.max.y])for(const zz of [frame.min.z,frame.max.z])b.expandByPoint(new T.Vector3(x,y,zz).applyMatrix4(temp.matrixWorldInverse));
    const s=b.getSize(new T.Vector3()),aspect=this.host.clientWidth/Math.max(this.host.clientHeight,1);
    this.baseSpan=Math.max(.035,s.y,s.x/Math.max(.2,aspect))*(this.stage===2&&!this.zoneMap?1.36:this.stage===5&&!this.wide?1.22:1.15);
    this.fitting=true;this.camera.zoom=1;this.controls.target.copy(target);
    const dist=this.camera.isPerspectiveCamera?this.baseSpan/(2*Math.tan(T.MathUtils.degToRad(this.camera.fov*.5)))+s.z*.38:d*1.65;
    this.camera.position.copy(target).addScaledVector(dir,dist);this.camera.near=Math.max(.001,dist*.004);this.camera.far=Math.max(1,dist+d*5);
    this.camera.lookAt(target);this.project();this.controls.update();this.fitting=false;
    if(pose?.projection===this.camera)this.restorePose(pose);
    this.focusScale=this.scale();this.ready=true;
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
    // Interruption by a pointer should leave the layers in their chosen state.
    if(this.destination&&this.stage===4){this.explosion=this.destination.explosion;this.applyOffsets();}
    cancelAnimationFrame(this.flight);this.flight=0;this.destination=null;
    this.finishSwap();
    if(this.renderer.moving){this.renderer.moving=false;}
    this.draw();
  }
  fly(a,b){
    this.destination=b;
    const spherical=p=>new T.Spherical().setFromVector3(p.position.clone().sub(p.target));
    const u=spherical(a),v=spherical(b),turn=v.theta-u.theta;
    const yaw=Math.atan2(Math.sin(turn),Math.cos(turn));
    const begin=performance.now(),duration=780;
    const ratio=this.camera.isPerspectiveCamera?v.radius/u.radius:(b.span/b.zoom)/(a.span/a.zoom);
    const travel=a.target.distanceTo(b.target);
    // Change the aim most when the field of view is wide. Crossing between
    // nearby details includes a small pull back to show their relationship.
    const switching=!!this.departure;
    const arc=switching?0:Math.max(0,.16-Math.abs(Math.log(ratio))*.12);
    const extra=switching?0:Math.min(travel*.55,Math.max(u.radius,v.radius)*10);
    const separate=switching&&this.stage===4&&b.explosion>0;
    if(separate){this.explosion=0;this.applyOffsets();}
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
      if(t>=(ratio<1?.49:.35))this.finishSwap();
      if(separate){
        const unfold=Math.max(0,(t-.5)*2);
        this.explosion=b.explosion*unfold*unfold*(3-2*unfold);this.applyOffsets();
      }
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
  scale(){
    return (this.camera.isPerspectiveCamera?this.camera.position.distanceTo(this.controls.target):this.baseSpan)/this.camera.zoom;
  }
  canReturn(){
    return this.stage>=2&&this.events.back&&this.scale()>=this.focusScale*.96;
  }
  wheel(e){
    if(!this.ready||!e.deltaY)return;
    const t=performance.now();
    if(e.deltaY<0){this.lastWheel=0;this.wheelLock=0;return;}
    const momentum=this.wheelLock&&(t<this.wheelLock||t-this.lastWheel<155);
    this.lastWheel=t;
    if(!momentum&&!this.canReturn()&&!(this.flight&&this.stage>=2))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(momentum)return;
    this.wheelLock=t+700;
    this.events.back();
  }
  zoom(f){
    if(f<1&&this.canReturn()){this.events.back();return;}
    this.stopFlight();if(this.camera.isPerspectiveCamera)this.camera.position.sub(this.controls.target).multiplyScalar(1/f).add(this.controls.target);else this.camera.zoom=T.MathUtils.clamp(this.camera.zoom*f,.05,80);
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
  destroy(){clearTimeout(this.settle);this.closed=true;this.stopFlight();cancelAnimationFrame(this.request);this.resizeObserver.disconnect();this.controls.dispose();release(this.meshes);this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove();this.marker?.remove();}
}
