import * as T from '../../../lib/three.module.min.js';
import {OrbitControls} from '../../../lib/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
import {BuildingModel,LAYERS,world,worldBox} from './integrated-model.js';
import {split} from './solid-section.js';
import {GeometryBuilder} from './geometry.js';

const vec=p=>new T.Vector3(...p);
const box=b=>new T.Box3(vec(b.lo),vec(b.hi));
const white=0xecefe9, ink=0x35474a;
function transmission(p){
  const name=p.name.toLowerCase();
  if(/etfe/.test(name)&&!/clamp|rail|frame|fix|support|outrigger|bar|trim|profile|seat/.test(name))return 'film';
  if(/glass|glazing|glazed|glassy/.test(name)&&!/opaque|frit|seal|gasket|cap|edge|clamp|spacer|frame|rail|sill|bracket|socket|carrier|support|retainer|perimeter|insulation/.test(name))return 'glass';
  return '';
}
function geometry(data,normals=false){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));if(normals)g.computeVertexNormals();return g;
}
function clean(group){group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});group.clear();}
function indices(objects,edge=false){
  const idx=[],hits=[];
  for(const p of objects){
    const a=(edge?p.edgeStart:p.start)/3,b=(edge?p.edgeEnd:p.end)/3;
    for(let j=a;j<b;j++){idx.push(j);if(!edge&&(j-a)%3===0)hits.push(p.id);}
  }
  return {idx,hits};
}
function writeIndex(geo,values){
  if(!geo.index || geo.index.count<values.length){
    // The first population usually spans a complete material batch; subsequent views reuse its index.
    const capacity=Math.max(values.length,geo.index?.count*2||0);
    const Index=geo.attributes.position.count>65535?Uint32Array:Uint16Array;
    geo.setIndex(new T.BufferAttribute(new Index(capacity),1).setUsage(T.DynamicDrawUsage));
  }
  geo.index.array.set(values);geo.setDrawRange(0,values.length);
  geo.index.clearUpdateRanges();if(values.length)geo.index.addUpdateRange(0,values.length);geo.index.needsUpdate=true;
}
function orientation(zone,angle=.34,elev=.26,inside=1){
  return [zone.outward[0]*inside+zone.along[0]*angle,elev,zone.outward[1]*inside+zone.along[1]*angle];
}
function cuboidLine(group,b,zone,color,opacity=1){
  const arr=[];
  for(let a=0;a<3;a++){
    const q=(a+1)%3,r=(a+2)%3;
    for(const j of [0,1])for(const k of [0,1]){
      const p=[0,0,0],s=[0,0,0];p[q]=s[q]=j?b.hi[q]:b.lo[q];p[r]=s[r]=k?b.hi[r]:b.lo[r];
      p[a]=b.lo[a];s[a]=b.hi[a];arr.push(...world(zone,p),...world(zone,s));
    }
  }
  const m=new T.LineBasicMaterial({color,transparent:true,opacity,depthTest:false});
  const lines=new T.LineSegments(geometry(arr),m);lines.renderOrder=8;lines.userData.locator=true;group.add(lines);
}
const peelFraction={finish:-.29,panel:-.15,joint:-.08,fixing:.16,support:.27,backing:.04,secondary:.44,primary:.52};
export class ModelViewport{
  constructor(host,onPick,onFocus){
    this.host=host;this.onPick=onPick;this.onFocus=onFocus;
    this.scene=new T.Scene();this.model=new T.Group();this.annotations=new T.Group();this.caps=new T.Group();this.scene.add(this.model,this.annotations,this.caps);
    let r;try{r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{r=new SoftwareRenderer();}
    this.ruler=host.querySelector('.hb-scale');
    this.renderer=r;r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.localClippingEnabled=true;
    const canvas=r.domElement;canvas.setAttribute('aria-label','Orbit the building model or select an installed component');canvas.tabIndex=0;host.prepend(canvas);
    this.camera=new T.OrthographicCamera(-1,1,1,-1,.001,1e5);this.controls=new OrbitControls(this.camera,canvas);this.controls.screenSpacePanning=true;
    this.controls.addEventListener('change',()=>this.render());
    this.scene.add(new T.HemisphereLight(0xffffff,0xe4e5dc,1.9));
    const sun=new T.DirectionalLight(0xfffbf0,1.55);sun.position.set(4,8,5);this.scene.add(sun);
    this.ray=new T.Raycaster();this.groups=new Map();this.layerOff=new Set();
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);
    canvas.addEventListener('pointerdown',e=>{this.down=[e.clientX,e.clientY];this.cancelMotion();});
    canvas.addEventListener('wheel',()=>this.cancelMotion(),{passive:true});
    canvas.addEventListener('pointerup',e=>{if(e.button===0&&this.down&&Math.hypot(e.clientX-this.down[0],e.clientY-this.down[1])<4)this.pick(e);});
    canvas.addEventListener('keydown',e=>{
      if(e.key==='Home')this.fit();else if(e.key==='+'||e.key==='=')this.zoom(1.2);else if(e.key==='-')this.zoom(1/1.2);
      else if(e.key==='Escape')this.select(null);
      else if(/^Arrow/.test(e.key)){
        const polar=new T.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
        polar.theta+=(e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0);
        polar.phi+=(e.key==='ArrowDown'?.1:e.key==='ArrowUp'?-.1:0);
        polar.makeSafe();this.camera.position.copy(this.controls.target).add(new T.Vector3().setFromSpherical(polar));this.controls.update();
      }else return;
      e.preventDefault();
    });
  }
  open(data,zone,key){
    if(this.key===key)return false;
    this.cancelMotion();this.key=key;clean(this.model);clean(this.annotations);clean(this.caps);this.dropHighlight();
    this.groups.clear();this.building=new BuildingModel(data,zone);this.builder=this.building.geometry;
    this.zone=zone;this.unit=this.building.defaultUnit;this.pinned=false;this.selected=null;this.isolated=false;this.confirmedOnly=false;this.layerOff.clear();
    for(const [key,b] of this.builder.batches){
      const members=this.building.parts.filter(p=>p.key===key);if(!b.pos.length||!members.length)continue;
      const baseColor=new T.Color(b.color);
      const mat=new T.MeshStandardMaterial({color:baseColor,side:T.DoubleSide,roughness:.81,metalness:0,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
      const mesh=new T.Mesh(geometry(b.pos,true),mat);const line=new T.LineSegments(geometry(b.edges),new T.LineBasicMaterial({color:ink,transparent:true,opacity:.31}));
      this.model.add(mesh,line);this.groups.set(key,{mesh,line,baseColor,members,pool:[]});
    }
    this.stage=-1;this.section=100;this.overview=true;
    return true;
  }
  setStage(stage,animate=true){
    const previous=this.stage;this.stage=stage;this.section=100;this.sectioned=stage===4||stage===5;
    this.showContext=stage<3;this.globalMap=false;this.locate=stage<3;this.isolated=false;
    this.refresh();this.fit(null,animate&&previous>=0&&previous!==stage);
  }
  visible(p){
    if(this.isolated)return this.selected===p.id;
    if(this.layerOff.has(p.layer))return false;
    if(this.confirmedOnly&&!p.verified)return false;
    if(p.scope==='zone')return this.stage!==0||['primary','secondary','support'].includes(p.layer);
    if(this.stage===0)return p.scope==='structure';
    if(this.stage===2&&this.globalMap)return true;
    return this.showContext;
  }
  focus(){
    const b=this.building.unitBounds(this.unit);
    return this.pinned?[(b.lo[0]+b.hi[0])/2,(b.lo[1]+b.hi[1])/2]:this.zone.focus;
  }
  sectionAt(p){
    const b=this.building.zoneBox,unitBox=this.building.unitBounds(this.unit);
    const center=(unitBox.lo[0]+unitBox.hi[0])/2;
    const [anchor]=this.focus(),uw=Math.max(.001,unitBox.hi[0]-unitBox.lo[0]);
    const u=T.MathUtils.clamp(anchor,center-uw*.15,center+uw*.15),w=Math.min(this.zone.detail[0],uw*1.1),span=b.hi[0]-b.lo[0];
    if(this.isolated)return null;
    if(this.section<99.99)return b.lo[0]+span*this.section/100;
    if(!this.sectioned||p.scope!=='zone')return null;
    if(this.stage===5){
      if(['fixing','support','primary','secondary'].includes(p.layer))return null;
      return u+(p.layer==='backing'?.16:p.layer==='joint'?.02:-.20)*w;
    }
    const weight=peelFraction[p.layer]||0;
    // Stagger the section between thin skins and bound material layers while preserving installed depth.
    const d=(p.localBounds.hi[2]+p.localBounds.lo[2])/2;
    const unit=this.building.unitBounds(p.unit);
    const skinT=Math.max(.0001,unit.hi[2]-unit.lo[2]);
    const rank=Math.round(12*T.MathUtils.clamp((d-unit.lo[2])/skinT,0,1))/12;
    return u+w*(weight-(p.layer==='panel'||p.layer==='backing'||p.layer==='finish'?rank*.42:0));
  }
  refresh(){
    clean(this.caps);clean(this.annotations);this.dropHighlight();this.visibleIds=new Set();
    const z=this.zone,capBuilder=new GeometryBuilder(),capIds=[];
    const axis=vec([-z.along[0],0,-z.along[1]]);
    for(const {mesh,line,members,baseColor,pool} of this.groups.values()){
      const first=members[0],isZone=first.scope==='zone';
      let visible=members.filter(p=>this.visible(p));
      const useCuts=this.section<100||this.sectioned;
      if(useCuts)visible=visible.filter(p=>{const t=this.sectionAt(p);return t===null||p.localBounds.lo[0]<=t;});
      for(const p of visible)this.visibleIds.add(p.id);
      const cutGroups=new Map();
      // A small fixed number of physically separate sheet levels can share one GPU clipping plane.
      for(const p of visible){
        let t=useCuts?this.sectionAt(p):null;
        if(t!==null&&p.localBounds.hi[0]<=t)t=null;
        if(t!==null)t=Math.round(t*10000)/10000;
        const selected=this.stage>=2&&p.scope==='zone'&&p.unit===this.unit;
        const diagram=this.globalMap&&this.stage===2?p.zoneTag?.color:null;
        const material=transmission(p),key=[t??'',material,selected,diagram||''].join('|');
        if(!cutGroups.has(key))cutGroups.set(key,{cut:t,material,selected,diagram,parts:[]});cutGroups.get(key).parts.push(p);
      }
      mesh.visible=line.visible=false;
      for(const pair of pool){pair[0].visible=false;pair[1].visible=false;}
      if(!visible.length)continue;
      mesh.visible=line.visible=true;
      const selectedZone=this.stage===2 && isZone,context=this.stage>=2&&!isZone&&!this.globalMap;
      mesh.material.color.copy(baseColor);
      if(selectedZone && (first.layer==='panel'||first.layer==='finish'))mesh.material.color.lerp(new T.Color(0xe4a044),.30);
      if(context)mesh.material.color.lerp(new T.Color(white),.68);
      mesh.material.transparent=context;mesh.material.opacity=context?.18:1;mesh.material.depthWrite=!context;
      line.material.opacity=context?.075:.29;
      let n=0;
      for(const {cut,parts,material,selected,diagram} of cutGroups.values()){
        const plane=cut===null?[]:[new T.Plane(axis,-axis.dot(vec(world(z,[cut,0,0]))))];
        const faces=indices(parts),lines=indices(parts,true);
        let target=mesh,strokes=line;
        if(n>0){
          if(!pool[n-1]){
            const gm=new T.BufferGeometry(),gl=new T.BufferGeometry();
            for(const a of ['position','normal'])gm.setAttribute(a,mesh.geometry.attributes[a]);
            gl.setAttribute('position',line.geometry.attributes.position);
            const m=new T.Mesh(gm,mesh.material.clone()),l=new T.LineSegments(gl,line.material.clone());
            mesh.add(m);line.add(l);pool.push([m,l]);
          }
          [target,strokes]=pool[n-1];target.visible=strokes.visible=true;
        }
        n++;
        target.material.color.copy(baseColor);strokes.material.color.set(ink);
        if(context)target.material.color.lerp(new T.Color(white),.66);
        else if(selectedZone&&(first.layer==='panel'||first.layer==='finish'))target.material.color.lerp(new T.Color(0xe4a044),.18);
        if(diagram)target.material.color.set(diagram);
        if(selected&&!this.isolated){target.material.color.lerp(new T.Color(0xe1a340),.33);strokes.material.color.set(0xa35516);}
        const seeThrough=!this.globalMap&&(material==='film'||(material==='glass'&&this.stage>=2));
        target.material.transparent=context||seeThrough;target.material.opacity=context?.15:seeThrough?(material==='film'?.20:.32):1;
        target.material.depthWrite=!target.material.transparent;
        strokes.material.opacity=context?.075:material&&!selected?.23:selected?.74:.32;
        writeIndex(target.geometry,faces.idx);writeIndex(strokes.geometry,lines.idx);target.userData.hits=faces.hits;
        target.material.clippingPlanes=strokes.material.clippingPlanes=plane;
        target.material.needsUpdate=true;strokes.material.needsUpdate=true;
        if(cut!==null&&isZone){
          for(const p of parts){
            const {verts,faces:polygons}=p.localSolid;
            const [left]=split(polygons.map(f=>f.map(i=>verts[i])),0,cut);
            const cap=left.filter(poly=>poly.length>=3&&poly.every(q=>Math.abs(q[0]-cut)<1e-7));
            for(const ring of cap){const i=capBuilder.parts.length;capBuilder.mesh(p.name,ring.map(q=>world(z,q)),[ring.map((_,k)=>k)],p.color);if(capBuilder.parts.length>i)capIds[i]=p.id;}
          }
        }
      }

    }
    for(const b of capBuilder.batches.values())if(b.pos.length){
      const m=new T.MeshBasicMaterial({color:b.color,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
      const mesh=new T.Mesh(geometry(b.pos),m);mesh.userData.hits=b.ids.map(i=>capIds[i]);this.caps.add(mesh);
    }
    if(this.locate&&!this.isolated)cuboidLine(this.annotations,this.building.zoneBox,z,0xa9550b,.96);
    if(this.selected!=null&&this.visibleIds.has(this.selected))this.highlightPart();
    this.render();
  }
  zoom(factor){this.cancelMotion();this.camera.zoom=T.MathUtils.clamp(this.camera.zoom*factor,.1,70);this.camera.updateProjectionMatrix();this.render();}
  frame(){
    const building=this.building,z=this.zone,b=building.zoneBox;
    let f=this.focus();const [w,h]=z.detail;
    if(this.stage===5){
      const matching=building.zoneParts.filter(p=>(p.layer==='fixing'||p.layer==='support')&&(p.unit===this.unit||p.unit.startsWith(this.unit+' /')));
      const nearby=matching.length?matching:building.zoneParts.filter(p=>p.layer==='fixing'||p.layer==='support');
      let best=Infinity,location=f;
      for(const p of nearby){const bb=p.localBounds,q=[T.MathUtils.clamp(f[0],bb.lo[0],bb.hi[0]),T.MathUtils.clamp(f[1],bb.lo[1],bb.hi[1])];
        const dist=Math.hypot((q[0]-f[0])/w,(q[1]-f[1])/h)+(p.layer==='support'?.12:0);
        if(dist<best){best=dist;location=q;}
      }
      f=location;
    }
    if(this.isolated&&this.selected!=null)return box(building.parts[this.selected].bb);
    if(this.stage<=1||this.globalMap)return box(building.bounds);
    if(this.stage===2)return box(building.worldZone);
    const m=this.stage===3?1.6:this.stage===5?1.03:.86;
    const face=this.building.unitBounds(this.unit);
    const uw=face.hi[0]-face.lo[0],uh=face.hi[1]-face.lo[1];
    let width=Math.min((b.hi[0]-b.lo[0])*1.06,Math.max(.12,w*m)),height=Math.min((b.hi[1]-b.lo[1])*1.06,Math.max(.12,h*m));
    if(this.stage===3){width=Math.min(b.hi[0]-b.lo[0],Math.max(width,uw*2.4));height=Math.min(b.hi[1]-b.lo[1],Math.max(height,uh*1.65));}
    if(this.stage===4){const mid=(face.lo[0]+face.hi[0])/2;f[0]=T.MathUtils.clamp(f[0],mid-uw*.15,mid+uw*.15);}
    const midDepth=(face.lo[2]+face.hi[2])/2;
    const near=this.stage===5?Math.max(b.lo[2],midDepth-w*.60):Math.max(b.lo[2],midDepth-w*.33);
    const far=Math.min(b.hi[2],midDepth+w*.32);
    return box(worldBox(z,{lo:[f[0]-width/2,f[1]-height/2,near],hi:[f[0]+width/2,f[1]+height/2,far]}));
  }
  direction(){
    if(this.stage<=1)return orientation(this.zone,.67,.52);
    if(this.stage===2)return orientation(this.zone,.33,.24);
    if(this.stage===3)return orientation(this.zone,.26,.14);
    if(this.stage===4)return orientation(this.zone,1.55,.46);
    return orientation(this.zone,.88,.44);
  }
  fit(direction=null,animate=false){
    if(!this.building)return;
    this.cancelMotion();const frame=this.frame();this.bounds=frame;
    const target=frame.getCenter(new T.Vector3()),dir=vec(direction||this.direction()).normalize();
    const diag=Math.max(.001,frame.getSize(new T.Vector3()).length());
    const total=box(this.building.bounds).getSize(new T.Vector3()).length();
    const distance=total*1.55+diag;
    const up=Math.abs(dir.y)>.999?new T.Vector3(0,0,-1):new T.Vector3(0,1,0);
    const c=new T.OrthographicCamera();c.up.copy(up);c.position.copy(target).addScaledVector(dir,distance);c.lookAt(target);c.updateMatrixWorld();
    const view=new T.Box3();for(const x of [frame.min.x,frame.max.x])for(const y of [frame.min.y,frame.max.y])for(const w of [frame.min.z,frame.max.z])view.expandByPoint(new T.Vector3(x,y,w).applyMatrix4(c.matrixWorldInverse));
    const size=view.getSize(new T.Vector3()),aspect=this.host.clientWidth/Math.max(1,this.host.clientHeight);
    const span=1.11*Math.max(size.y,size.x/Math.max(.1,aspect),diag*.03);
    const startSpan=(this.frameSpan||span)/this.camera.zoom,fromTarget=this.controls.target.clone(),fromOffset=this.camera.position.clone().sub(fromTarget),goal=dir.multiplyScalar(distance);
    this.camera.up.copy(up);this.camera.near=.001;this.camera.far=distance+total*3;this.camera.zoom=1;
    const renderAt=(t)=>{
      this.controls.target.lerpVectors(fromTarget,target,t);
      this.camera.position.copy(fromOffset).lerp(goal,t).add(this.controls.target);
      this.camera.lookAt(this.controls.target);this.frameSpan=startSpan*Math.pow(span/startSpan,t);
      this.project();this.controls.update();this.render();
    };
    if(!animate||typeof matchMedia==='undefined'||matchMedia('(prefers-reduced-motion: reduce)').matches){renderAt(1);return;}
    const start=performance.now(),tick=now=>{const p=Math.min(1,(now-start)/460);renderAt(p*p*(3-2*p));if(p<1)this.motion=requestAnimationFrame(tick);};
    this.motion=requestAnimationFrame(tick);
  }
  project(){
    const a=this.host.clientWidth/Math.max(1,this.host.clientHeight),s=(this.frameSpan||1)/2;
    Object.assign(this.camera,{top:s,bottom:-s,left:-s*a,right:s*a});this.camera.updateProjectionMatrix();
  }
  resize(){if(this.host.clientWidth&&this.host.clientHeight){this.renderer.setSize(this.host.clientWidth,this.host.clientHeight,false);this.project();this.render();}}
  cancelMotion(){if(this.motion)cancelAnimationFrame(this.motion);this.motion=null;}
  pick(e){
    const r=this.host.getBoundingClientRect(),mouse=new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    this.ray.setFromCamera(mouse,this.camera);const candidates=[];
    this.model.traverseVisible(o=>{if(o.isMesh&&(!o.material.transparent||o.material.opacity>=.19))candidates.push(o);});
    for(const cap of this.caps.children)candidates.push(cap);
    const hit=this.ray.intersectObjects(candidates,false).find(h=>(h.object.material.clippingPlanes||[]).every(p=>p.distanceToPoint(h.point)>-1e-7));
    if(hit){const id=hit.object.userData.hits?.[hit.faceIndex];if(id!==undefined)this.select(id);}
    else this.select(null);
  }
  dropHighlight(){if(this.highlight){this.scene.remove(this.highlight);clean(this.highlight);this.highlight=null;}}
  highlightPart(){
    const p=this.building.parts[this.selected],batch=this.builder.batches.get(p.key);
    this.highlight=new T.Group();this.scene.add(this.highlight);
    const t=this.sectionAt(p),axis=vec([-this.zone.along[0],0,-this.zone.along[1]]);
    const clippingPlanes=t===null?[]:[new T.Plane(axis,-axis.dot(vec(world(this.zone,[t,0,0]))))];
    const m=new T.MeshBasicMaterial({color:0xf2a82d,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,clippingPlanes});
    this.highlight.add(new T.Mesh(geometry(batch.pos.slice(p.start,p.end)),m));
  }
  select(id){
    this.dropHighlight();if(this.isolated){this.isolated=false;this.refresh();this.fit();}
    this.selected=id;const p=id==null?null:this.building.parts[id];
    if(p&&this.building.panelUnits.includes(p.unit)){this.unit=p.unit;this.pinned=true;}
    if(p&&this.visibleIds.has(id))this.highlightPart();this.onPick?.(p);this.render();
  }
  focusUnit(id){
    if(!this.building.units.has(id))return;
    this.unit=id;this.pinned=true;this.selected=null;this.isolated=false;this.onPick?.(null);
    this.refresh();this.fit(null,true);
  }
  isolate(){
    if(this.selected==null)return;
    this.isolated=!this.isolated;this.refresh();this.fit(null,true);
  }
  render(){if(this.closed||this.request)return;this.request=requestAnimationFrame(()=>{this.request=null;if(!this.closed)this.renderer.render(this.scene,this.camera);this.updateRuler();});}
  updateRuler(){
    if(!this.ruler||!this.frameSpan)return;
    const pixelsPerMeter=this.host.clientHeight*this.camera.zoom/this.frameSpan;
    const feet=75/(pixelsPerMeter*.3048),pow=10**Math.floor(Math.log10(feet));
    const length=(feet/pow>=5?5:feet/pow>=2?2:1)*pow;
    const meters=length*.3048;
    this.ruler.style.setProperty('--scale-width',(meters*pixelsPerMeter)+'px');
    this.ruler.textContent=(length<1?+(length*12).toFixed(2)+' in':length+' ft')+' / '+(meters<1?Math.round(meters*1000)+' mm':+meters.toFixed(2)+' m');
  }
  destroy(){this.closed=true;cancelAnimationFrame(this.request);this.cancelMotion();this.resizeObserver.disconnect();this.controls.dispose();clean(this.model);clean(this.caps);clean(this.annotations);this.dropHighlight();this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove();}
}
