import * as T from '../../../lib/three.module.min.js';
import {OrbitControls} from '../../../lib/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
import {BuildingModel,local} from './integrated-model.js';
import {StudySelection,middle} from './study-selection.js';
import {studyParts,makeLegend} from './display-parts.js';

const vec=p=>new T.Vector3(...p);
function release(group){
  for(const obj of [...group.children]){obj.geometry.dispose();obj.material.dispose();group.remove(obj);}
}
function makeGeometry(data,normals){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));if(normals)g.computeVertexNormals();return g;
}
function transmission(p){
  if(/clip|spacer|bracket|gasket|frame|backpan|pressure plate|edge rail|retainer|insulat|opaque|outrigger|socket|clamp/i.test(p.name))return 1;
  if(/\bETFE\b/i.test(p.name))return .22;
  if(/glass|glazed|glazing|\blite\b/i.test(p.name))return .52;
  return 1;
}
function pushSlice(out,source,start,end){for(let i=start;i<end;i++)out.push(source[i]);}
export class StudyViewport{
  constructor(host,events){
    this.host=host;this.events=events;this.scene=new T.Scene();this.meshes=new T.Group();this.scene.add(this.meshes);
    try{this.renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{this.renderer=new SoftwareRenderer();}
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    const canvas=this.renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive 3D model. Click a façade to study its panel family.');host.prepend(canvas);
    this.ortho=new T.OrthographicCamera(-1,1,1,-1,.005,5000);this.perspective=new T.PerspectiveCamera(39,1,.005,5000);
    this.camera=this.ortho;this.controls=new OrbitControls(this.camera,canvas);this.controls.screenSpacePanning=true;
    this.controls.addEventListener('change',()=>{this.draw();if(!this.fitting)this.checkDistance();});
    this.scene.add(new T.HemisphereLight(0xffffff,0xe0e3d8,1.8));const sun=new T.DirectionalLight(0xfffbf0,1.65);sun.position.set(5,9,5);this.scene.add(sun);
    this.ray=new T.Raycaster();this.layerOff=new Set();this.glyphs=host.querySelector('.hb-glyphs');
    canvas.addEventListener('pointerdown',e=>{this.down=[e.clientX,e.clientY];});
    canvas.addEventListener('pointerup',e=>{if(e.button===0&&this.down&&Math.hypot(e.clientX-this.down[0],e.clientY-this.down[1])<5)this.pick(e);});
    canvas.addEventListener('keydown',e=>{if(e.key==='Home')this.fit();else if(e.key==='+'||e.key==='=')this.zoom(1.3);else if(e.key==='-')this.zoom(1/1.3);else return;e.preventDefault();});
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);
  }
  open(data,zone,study){
    this.building=new BuildingModel(data,zone);this.zone=zone;this.selection=new StudySelection(this.building,study);
    this.layerOff.clear();this.confirmedOnly=false;this.selected=null;this.prepared=null;this.wide=false;
  }
  setStage(stage){
    this.stage=stage;this.selected=null;this.isolated=false;this.wide=false;this.explosion=stage===4?1:0;
    this.prepare();
    if(stage===4&&!this.rows.some(r=>r.delta.some(v=>Math.abs(v)>1e-5))){this.explosion=0;this.applyOffsets();}
    this.fit();
  }
  activate(family,unit,point){this.selection.activate(family,unit,point);this.prepared=null;}
  prepare(){
    const id=[this.stage,this.selection.family.index,this.selection.unit.id,this.wide].join('|');
    if(this.prepared!==id){this.original=studyParts(this.selection,this.stage,this.wide);this.prepared=id;}
    this.rows=this.original.filter(r=>(!this.confirmedOnly||r.p.verified)&&!this.layerOff.has(r.p.layer)&&(!this.isolated||r.p.id===this.selected));
    this.byId=new Map(this.rows.map(r=>[r.p.id,r]));
    this.legend=this.stage>=3?makeLegend(this.rows):[];
    this.rebuild();this.events.change?.();
  }
  rebuild(){
    release(this.meshes);const batches=new Map();
    for(const row of this.rows){
      const p=row.p,opacity=transmission(p),tint=this.selected===p.id?'#df9938':p.color;
      const k=[tint,opacity,...row.delta].join('|');
      if(!batches.has(k))batches.set(k,{pos:[],edges:[],hits:[],tint,opacity,delta:row.delta});
      const b=batches.get(k),source=row.clipped||this.building.geometry.batches.get(p.key);
      const start=row.clipped?0:p.start,end=row.clipped?source.pos.length:p.end;
      pushSlice(b.pos,source.pos,start,end);
      pushSlice(b.edges,source.edges,row.clipped?0:p.edgeStart,row.clipped?source.edges.length:p.edgeEnd);
      for(let i=start;i<end;i+=9)b.hits.push(p.id);
    }
    for(const b of batches.values()){
      const m=new T.Mesh(makeGeometry(b.pos,true),new T.MeshStandardMaterial({color:b.tint,side:T.DoubleSide,roughness:.79,transparent:b.opacity<1,opacity:b.opacity,depthWrite:b.opacity===1,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
      m.userData.hits=b.hits;const line=new T.LineSegments(makeGeometry(b.edges,false),new T.LineBasicMaterial({color:0x243538,transparent:true,opacity:b.opacity<1?.45:.52,depthWrite:false}));
      m.userData.offset=line.userData.offset=b.delta;this.meshes.add(m,line);
    }
    this.applyOffsets();this.updateLabels();this.draw();
  }
  applyOffsets(){for(const o of this.meshes.children)o.position.fromArray(o.userData.offset).multiplyScalar(this.explosion);}
  setExplosion(num){this.explosion=num;this.applyOffsets();this.draw();}
  updateLabels(){
    this.glyphs?.replaceChildren();this.markers=[];this.zonePins=[];if(!this.glyphs)return;
    if(this.stage===1){
      const ns='http://www.w3.org/2000/svg',wires=document.createElementNS(ns,'svg');wires.setAttribute('aria-hidden','true');this.glyphs.append(wires);
      for(const family of this.selection.families){
        const m=family.modules[Math.floor(family.modules.length/2)],p=m.pieces.find(p=>p.layer==='finish')||m.pieces.find(p=>p.layer==='panel')||m.pieces[0];
        const tag=document.createElement('button');tag.type='button';tag.className='hb-zone-pin';tag.textContent=family.label;tag.title=family.material;tag.setAttribute('aria-label','Study '+family.label+' · '+family.material);
        const line=document.createElementNS(ns,'line'),dot=document.createElementNS(ns,'circle');dot.setAttribute('r','2.4');wires.append(line,dot);
        tag.onclick=()=>this.events.zone({family,unit:m});this.glyphs.append(tag);this.zonePins.push({tag,line,dot,anchor:vec(middle(p.bb))});
      }
    }
    for(const entry of this.legend){
      const tag=document.createElement('button');tag.type='button';tag.className='hb-dot';tag.textContent=entry.number;
      tag.title=entry.name+' · '+entry.material+' · '+entry.job;tag.setAttribute('aria-label',tag.title);
      const row=entry.rows.find(r=>r.p.id===this.selected)||entry.rows[Math.floor(entry.rows.length/2)];
      tag.onclick=()=>this.select(row.p.id);this.glyphs.append(tag);this.markers.push({tag,row});
    }
  }
  positionLabels(){
    const w=this.host.clientWidth,h=this.host.clientHeight,occupied=[];
    const pins=(this.zonePins||[]).map(p=>{const q=p.anchor.clone().project(this.camera);return {...p,x:(q.x+1)*w/2,y:(1-q.y)*h/2,z:q.z};}).sort((a,b)=>a.y-b.y);
    const gap=Math.min(31,(h-18)/Math.max(1,pins.length)),start=Math.max(7,Math.min(h-gap*pins.length-7,pins.length?pins.reduce((n,p)=>n+p.y,0)/pins.length-gap*pins.length/2:0));
    pins.forEach(({tag,line,dot,x,y,z},i)=>{
      const edge=x<w*.5?Math.max(6,x-38-tag.offsetWidth):Math.min(w-tag.offsetWidth-6,x+38),left=Math.max(6,edge),top=start+i*gap;
      tag.hidden=Math.abs(z)>1||x<0||x>w||y<0||y>h;
      line.style.display=dot.style.display=tag.hidden?'none':'';
      tag.style.left=left+'px';tag.style.top=top+'px';
      line.setAttribute('x1',x);line.setAttribute('y1',y);line.setAttribute('x2',Math.min(left+tag.offsetWidth,Math.max(left,x)));line.setAttribute('y2',top+tag.offsetHeight/2);
      dot.setAttribute('cx',x);dot.setAttribute('cy',y);
    });
    if(!this.markers?.length)return;
    // Keep drawings readable. A collapsed, overlapping key remains available in the linked parts list.
    const items=[...this.markers].sort((a,b)=>Number(b.row.p.id===this.selected)-Number(a.row.p.id===this.selected));
    for(const {tag,row} of items){
      const q=vec(middle(row.base)).addScaledVector(vec(row.delta),this.explosion).project(this.camera);
      const x=(q.x+1)*w/2,y=(1-q.y)*h/2;
      const hide=Math.abs(q.z)>1||x<12||x>w-14||y<12||y>h-15||occupied.some(v=>Math.hypot(x-v[0],y-v[1])<26);
      tag.hidden=hide;if(!hide){tag.style.left=x+'px';tag.style.top=y+'px';occupied.push([x,y]);}
    }
  }
  select(id){
    const row=this.byId.get(id);if(!row)return;
    if(this.stage===1){const matched=this.selection.match(row.p,this.at||middle(row.p.localBounds));if(matched){this.events.zone(matched);return;}}
    if(this.stage===2){const mod=this.selection.owner.get(id)?.find(m=>m.family===this.selection.family);if(mod){this.selection.activate(mod.family,mod.id);this.prepared=null;}}
    this.selected=id;this.rebuild();this.events.pick?.(row);
  }
  pick(e){
    const r=this.host.getBoundingClientRect(),xy=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
    this.ray.setFromCamera(xy,this.camera);this.meshes.updateMatrixWorld(true);
    const hits=this.ray.intersectObjects(this.meshes.children.filter(o=>o.isMesh),false);
    if(!hits.length)return;
    let hit=hits[0];
    if(this.stage===1){
      // A ray can hit an outer translucent screen before the wall behind it; honor a mapped outer screen first.
      const mapped=hits.find(h=>{const p=this.building.parts[h.object.userData.hits[h.faceIndex]];return this.selection.match(p,local(this.zone,h.point.toArray()));});
      if(mapped)hit=mapped;
    }
    this.at=local(this.zone,hit.point.toArray());this.select(hit.object.userData.hits[hit.faceIndex]);this.at=null;
  }
  frame(allExploded=true){
    const frame=new T.Box3();
    for(const r of this.rows){for(const factor of (allExploded&&this.stage>=3?[0,1]:[this.explosion])){
      const delta=vec(r.delta).multiplyScalar(factor);
      frame.expandByPoint(vec(r.base.lo).add(delta));frame.expandByPoint(vec(r.base.hi).add(delta));
    }}
    return frame.isEmpty()?new T.Box3(vec(this.building.bounds.lo),vec(this.building.bounds.hi)):frame;
  }
  fit(direction){
    if(!this.rows?.length)return;
    const z=this.zone,angle=this.stage<2?.68:this.stage===4?1.2:this.stage===5?.85:this.stage===3?.68:.44,height=this.stage<2?.55:.32;
    const side=this.stage===5?-1:1;
    const dir=(direction||vec([side*z.outward[0]+z.along[0]*angle,height,side*z.outward[1]+z.along[1]*angle])).normalize();
    const frame=this.frame(),target=frame.getCenter(new T.Vector3()),size=frame.getSize(new T.Vector3()),d=Math.max(.05,size.length());
    const temp=new T.OrthographicCamera();temp.position.copy(target).addScaledVector(dir,d*2);temp.lookAt(target);temp.updateMatrixWorld();
    const b=new T.Box3();for(const x of [frame.min.x,frame.max.x])for(const y of [frame.min.y,frame.max.y])for(const zz of [frame.min.z,frame.max.z])b.expandByPoint(new T.Vector3(x,y,zz).applyMatrix4(temp.matrixWorldInverse));
    const s=b.getSize(new T.Vector3()),aspect=this.host.clientWidth/Math.max(this.host.clientHeight,1);
    this.baseSpan=Math.max(.035,s.y,s.x/Math.max(.2,aspect))*1.17;
    this.fitting=true;this.camera.zoom=1;this.controls.target.copy(target);
    const dist=this.camera.isPerspectiveCamera?this.baseSpan/(2*Math.tan(T.MathUtils.degToRad(this.camera.fov*.5)))+s.z*.38:d*1.65;
    this.camera.position.copy(target).addScaledVector(dir,dist);this.camera.near=Math.max(.001,dist*.002);this.camera.far=Math.max(2000,dist+d*5);
    this.camera.lookAt(target);this.project();this.controls.update();this.fitting=false;this.fittedSpan=this.screenSpan();this.draw();
  }
  project(){
    const a=Math.max(.2,this.host.clientWidth/Math.max(1,this.host.clientHeight)),s=(this.baseSpan||1)/2;
    if(this.camera.isPerspectiveCamera)this.camera.aspect=a;else Object.assign(this.camera,{left:-s*a,right:s*a,top:s,bottom:-s});
    this.camera.updateProjectionMatrix();
  }
  projection(type){const goal=type==='perspective'?this.perspective:this.ortho;if(goal===this.camera)return;
    const dir=this.camera.position.clone().sub(this.controls.target).normalize();this.camera=goal;this.controls.object=goal;this.fit(dir);}
  screenSpan(){return this.camera.isPerspectiveCamera?2*this.camera.position.distanceTo(this.controls.target)*Math.tan(T.MathUtils.degToRad(this.camera.fov/2))/this.camera.zoom:this.baseSpan/this.camera.zoom;}
  checkDistance(){
    if(this.stage!==5||this.switching||!this.baseSpan)return;
    const actual=this.screenSpan(),threshold=this.wide?this.fittedSpan*.67:this.fittedSpan*1.5;
    if((this.wide&&actual<threshold)||(!this.wide&&actual>threshold))this.attachmentScale(!this.wide);
  }
  attachmentScale(wide){if(this.stage!==5||wide===this.wide)return;
    this.switching=true;this.wide=wide;this.selected=null;this.isolated=false;
    const direction=this.camera.position.clone().sub(this.controls.target).normalize();
    this.prepare();this.fit(direction);this.switching=false;
  }
  zoom(f){if(this.camera.isPerspectiveCamera)this.camera.position.sub(this.controls.target).multiplyScalar(1/f).add(this.controls.target);else this.camera.zoom=T.MathUtils.clamp(this.camera.zoom*f,.05,80);
    this.camera.updateProjectionMatrix();this.controls.update();this.checkDistance();this.draw();}
  resize(){if(!this.host.clientWidth||!this.host.clientHeight)return;this.renderer.setSize(this.host.clientWidth,this.host.clientHeight,false);this.project();this.draw();}
  draw(){if(this.request||this.closed)return;this.request=requestAnimationFrame(()=>{this.request=0;if(this.closed)return;
    this.renderer.render(this.scene,this.camera);this.positionLabels();});}
  destroy(){this.closed=true;cancelAnimationFrame(this.request);this.resizeObserver.disconnect();this.controls.dispose();release(this.meshes);this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove();}
}
