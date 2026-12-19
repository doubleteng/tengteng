import {ranges} from './motion-render.js';
import {siteGround,groundAlpha} from './ground.js';
import {cameraPath,ease,transitionPlan,panelFraming} from './camera-move.js';
import {loadGroups} from './load-paths.js';
import * as T from '../../../lib/three.module.min.js';
import {OrbitControls} from '../../../lib/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
import {InstalledModel} from './installed-model.js';
import {local} from './integrated-model.js';
import {StudySelection,middle} from './study-selection.js';
import {profiles} from './profile-lines.js';
import {fastenerGuides} from './fastener-guides.js';
import {panelAt} from './panel-index.js';
import {SurfaceSelection} from './surface-selection.js';
import {studyParts} from './display-parts.js';
import {sectionRows} from './wall-depth.js';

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
  line.userData={context,accent,offset:rows[0].delta,blocks:ranges(rows,true)};
  line.renderOrder=accent?5:context?2:3;
  return line;
}
export class StudyViewport{
  constructor(host,events){
    this.host=host;this.events=events;this.scene=new T.Scene();this.meshes=new T.Group();this.scene.add(this.meshes);
    try{this.renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch{this.renderer=new SoftwareRenderer();}
    this.renderer.setPixelRatio(Math.min(2,Math.max(1.4,devicePixelRatio)));
    const canvas=this.renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive 3D building. Drag to turn it and select a part to learn what it does.');host.prepend(canvas);
    this.marker=document.createElement('button');
    this.marker.type='button';this.marker.className='hb-pin';this.marker.textContent='Selected panel';
    this.marker.setAttribute('aria-label','Zoom to the selected panel');
    this.marker.hidden=true;this.marker.onclick=()=>{if(this.wide)this.attachmentScale(false);else this.fit();};
    host.append(this.marker);
    this.ortho=new T.OrthographicCamera(-1,1,1,-1,.005,5000);this.perspective=new T.PerspectiveCamera(39,1,.005,5000);
    this.camera=this.perspective;this.controls=new OrbitControls(this.camera,canvas);this.controls.screenSpacePanning=true;
    this.controls.addEventListener('change',()=>{this.dragged=true;this.draw();});
    this.controls.addEventListener('start',()=>{
      clearTimeout(this.settle);
      if(this.flight||this.dolly)this.stopFlight();
      this.renderer.moving=true;this.dragged=false;
    });
    this.controls.addEventListener('end',()=>{
      if(!this.dragged){this.renderer.moving=false;return;}
      this.settle=setTimeout(()=>{if(!this.flight){this.renderer.moving=false;this.draw();}},110);
    });
    this.scene.add(new T.HemisphereLight(0xffffff,0xe0e3d8,1.8));const sun=new T.DirectionalLight(0xfffbf0,1.65);sun.position.set(5,9,5);this.scene.add(sun);
    this.ray=new T.Raycaster();this.layerOff=new Set();
    canvas.addEventListener('pointerdown',e=>{this.down=[e.clientX,e.clientY];});
    canvas.addEventListener('pointerup',e=>{if(e.button===0&&this.down&&Math.hypot(e.clientX-this.down[0],e.clientY-this.down[1])<5)this.pick(e);});
    host.addEventListener('wheel',e=>this.wheel(e),{capture:true,passive:false});
    canvas.addEventListener('keydown',e=>{if(e.key==='Home')this.fit();else if(e.key==='+'||e.key==='=')this.zoom(1.3);else if(e.key==='-')this.zoom(1/1.3);else return;e.preventDefault();});
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);
  }
  open(data,zone,study,packed){
    this.stopFlight();this.ready=false;
    this.building=new InstalledModel(data,zone,packed);this.zone=zone;
    this.disposeGround();this.ground=siteGround(this.building);
    this.ground.visible=this.groundVisible!==false;this.scene.add(this.ground);
    const bounds=new T.Box3(vec(this.building.bounds.lo),vec(this.building.bounds.hi));
    this.sphere=bounds.getBoundingSphere(new T.Sphere());
    this.detail=this.selection=new StudySelection(this.building,study);
    this.focusScale=null;this.pickPoint=null;
    this.layerOff.clear();this.selected=null;this.prepared=null;this.wide=false;
  }
  showGround(visible){
    this.groundVisible=visible;
    if(this.ground)this.ground.visible=visible;
    this.draw();
  }
  disposeGround(){
    if(!this.ground)return;
    this.ground.removeFromParent();this.ground.geometry.dispose();
    this.ground.material.map.dispose();this.ground.material.dispose();this.ground=null;
  }
  track(path,step){
    if(this.stage!==0)return;
    const refit=this.loadStep<0||step<0||path!==this.path;
    this.path=path;this.loadStep=step;this.loadGroups=loadGroups(this.building.parts,path);
    this.selected=null;this.noDecks=false;this.layerOff.clear();this.prepare();
    if(refit)this.fit();
  }
  setStage(stage,pose){
    const retarget=!!this.departure;
    this.stopFlight(retarget);
    const previous=this.stage,changedPanel=stage>=3&&this.displayedUnit!==this.selection.unit;
    clearTimeout(this.settle);
    const focus=this.selection.unit.pieces.find(p=>p.layer==='panel'||p.layer==='finish')||this.selection.unit.pieces[0];
    if(this.ready&&!retarget&&!this.emphasis&&previous!==stage&&(previous===1||previous===3)&&stage>=3&&focus)
      this.mark(this.byId.get(focus.id),this.selection.unit);
    if(this.ready&&(previous!==stage||changedPanel||this.pickPoint||retarget))this.startTravel();
    this.displayedUnit=this.selection.unit;
    this.zone=stage<3?this.building.zone:this.selection.zone||this.building.zone;
    this.loadStep=-1;this.stage=stage;this.wall=false;this.noDecks=false;
    this.layerOff.clear();this.selected=null;this.isolated=false;this.wide=false;this.explosion=stage===4?1:0;
    if(pose?.projection===this.camera)this.explosion=pose.explosion;
    this.prepare();
    if(stage===4&&!this.rows.some(r=>r.delta.some(v=>Math.abs(v)>1e-5))){this.explosion=0;this.applyOffsets();}
    this.fit(null,pose);this.pickPoint=null;
  }
  useSelection(selection){
    this.selection=selection;this.zone=selection.zone||this.building.zone;this.prepared=null;
  }
  restoreArea(address){
    if(!address)return;
    const [id,...eye]=address.split(',').map(Number),seed=this.building.parts[id];
    if(seed&&eye.length===3&&eye.every(Number.isFinite)&&Math.abs(Math.hypot(...eye)-1)<.001){
      const panel=panelAt(this.building,seed);
      if(panel)this.useSelection(new SurfaceSelection(this.building,panel,eye));
    }
  }
  activate(family,unit,point){this.selection.activatePanel(family,unit,point);this.prepared=null;}
  prepare(){
    const id=[this.stage,this.selection.family.index,this.selection.unit.id,this.wide,this.wall].join('|');
    if(this.prepared!==id){
      const stage=this.stage,s=this.selection;
      this.original=stage===5&&this.wide&&(this.building.project.retrofit||this.building.project.stackedPrecast||this.building.project.evergreen||this.building.project.yale||this.building.project.vanBuren||this.building.project.tortosa||this.building.project.barnes||this.building.project.taubman||this.building.project.mountain||this.building.project.osu||this.building.project.pavillon||this.building.project.napf||this.building.project.hsib||this.building.project.jumex)?
        (s.surface?s.rows(5,false):studyParts(s,5,true)):stage>=3?sectionRows(s,stage):studyParts(s,stage,this.wide);
      if(stage===5&&!this.wide){
        // The receiving part stays solid. Retain all other floors and
        // members in the same position as a faint structural reference.
        for(const r of this.original)if(r.frameContext&&!r.receiver)r.context=true;
      }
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
    if(this.building.project.pavillon&&/^(Gallery cassette|Terrace cassette|Cassette rib|Terrace surface)$/.test(p.name))return true;
    if(this.building.project.evergreen&&p.name==='Rubber acoustic underlayment')return true;
    if(this.building.project.jumex&&p.name==='Box floor soffit')return true;
    if(!p.frame)return false;
    // The three layers and shear keys form one composite floor. Hide
    // them together while retaining the beams, bearings and outriggers.
    if(this.building.zone.singleSource){
      if(/ · (concrete topping|five-ply CLT|acoustic layer)$|^Embedded steel shear connector$/.test(p.name))return true;
      if(p.name==='Gallery outrigger')return false;
    }
    if(/^(Timber rib|Box rim|Timber box skin)$/.test(p.name))return true;
    if(/girder|beam|truss|joist|chord|column|brac|web |purlin|rib|upright|rafter|strut/i.test(p.name))return false;
    if(/cover flange|deck|slab|floor|topping|roof|timber box skin|terrace|plate at|canopy|plank|gallery|pergola panel|saddle|waffle|landing/i.test(p.name)){
      const [x,y,z]=p.bb.hi.map((v,i)=>v-p.bb.lo[i]);
      return y<1||y<Math.max(x,z)*.35;
    }
    return false;
  }
  rebuild(){
    release(this.meshes);
    this.drawParts(this.meshes,this.rows);
    const guides=fastenerGuides(this.rows);
    if(guides)this.meshes.add(guides);
    this.emphasis=null;
    if(this.selected!=null)this.mark(this.byId.get(this.selected));
    this.applyOffsets();this.draw();
  }
  drawParts(group,rows){
    const batches=new Map(),lines=new Map();
    const enclosed=this.building.zone.singleSource&&!this.isolated&&!this.layerOff.size&&!this.noDecks;
    const library=this.building.project.denseCurtain;
    for(const row of rows){
      const p=row.p;
      // The intact Calgary wall uses its actual exterior skins. Keep the
      // second and third lites, spacers and hangers for the exposed detail.
      if(library&&enclosed&&(row.context||this.stage===1||group===this.travellingWall)){
        if(!p.frame&&/^(Starphire center|Solarban 60|IGU peripheral|Opaque insulated|Opaque unit inner|Adjustable hanger|Slab edge|CNC backing|Parapet backing|Parapet upstand|Corner return clip)/.test(p.name))continue;
        if(row.context&&this.stage>=3&&group!==this.travellingWall&&!row.receiver){
          if(p.frame&&!/floor|deck|core|truss|girder/i.test(p.name))continue;
          if(!p.frame&&p.layer==='support')continue;
        }
      }
      // In an intact wall the sealed cavity hides thousands of fasteners
      // and their holes. Keep every pick ID and the full solids in memory.
      // Draw those parts when exposed by a section or a layer switch.
      if(enclosed&&(row.context||this.stage===1||group===this.travellingWall)&&!p.frame&&
        (/^(Cold-formed steel C-stud|Batt insulation between studs|Air and water barrier|Glass-mat gypsum sheathing|Mineral wool|Furring |Clip |Top track|Window sill channel|Concealed fixing upstand|Folded hook|Hooked tip|Lower inward turn|Cassette head return|Steel track seat|Track angle against deck)/.test(p.name)||p.layer==='fixing'))continue;
      let opacity=row.context?(row.frameContext?.25:.13):transmission(p),tint=p.color;
      if(!row.context&&this.building.project.barnes&&p.name.startsWith('Translucent glass · '))
        opacity=p.name.endsWith(' · glass')?.87:1;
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
      const pos=new Float32Array(b.length),hits=b.context?null:new Int32Array(b.length/9);
      let start=0;
      for(const {p,clipped} of b.rows){
        const slice=clipped?clipped.pos:this.building.geometry.batches.get(p.key).pos.subarray(p.start,p.end);
        pos.set(slice,start);hits?.fill(p.id,start/9,(start+slice.length)/9);start+=slice.length;
      }
      const options={color:b.tint,side:T.DoubleSide,transparent:b.opacity<1,opacity:b.opacity,depthWrite:b.opacity===1||b.context};
      const mat=b.context?new T.MeshBasicMaterial(options):new T.MeshStandardMaterial({...options,roughness:.79});
      const m=new T.Mesh(makeGeometry(pos,!b.context),mat);
      m.userData={hits,context:b.context,offset:b.delta,blocks:ranges(b.rows,false)};m.renderOrder=b.context?1:0;
      if(b.context&&!(this.renderer instanceof SoftwareRenderer)){
        // Resolve the nearest context surface once before drawing the wash.
        // Otherwise many transparent storeys would add up to an opaque wall.
        const depth=new T.Mesh(m.geometry,new T.MeshBasicMaterial({...options,colorWrite:false}));
        depth.material.forceSinglePass=true;depth.userData={context:true,offset:b.delta};
        depth.renderOrder=.5;group.add(depth);
        mat.forceSinglePass=true;mat.depthFunc=T.EqualDepth;mat.depthWrite=false;
      }
      if(!b.context&&b.opacity<1&&!(this.renderer instanceof SoftwareRenderer)){
        // Keep the colour through glass. Just before drawing profiles,
        // let the nearest pane occlude edges at the back of that pane
        // and the cut ends of members behind it. No second colour pass.
        const mask=new T.Mesh(m.geometry,new T.MeshBasicMaterial({
          side:T.DoubleSide,transparent:true,colorWrite:false,depthWrite:true
        }));
        mask.material.forceSinglePass=true;
        mask.renderOrder=1.5;mask.userData={context:true,offset:b.delta,edgeDepth:true};
        mask.raycast=()=>{};
        group.add(mask);
      }
      group.add(m);
    }
    for(const b of lines.values())group.add(strokes(b.rows,b.context,false,b.light));
  }
  // A direct jump between Structure and a panel passes its installed
  // facade. Draw the enclosure once, on the frame, for the moving camera.
  addWallForTravel(){
    const rows=this.building.parts.filter(p=>!p.frame).map(p=>({p,base:p.bb,delta:[0,0,0]}));
    const wall=this.travellingWall=new T.Group();
    this.drawParts(wall,rows);
    this.scene.add(wall);wall.visible=false;
    const unit=this.stage===0?this.outgoing.unit:this.displayedUnit;
    const body=new Set(unit.body||unit.pieces);
    const picked=rows.filter(r=>body.has(r.p));
    if(picked.length)wall.add(strokes(picked,false,true));
  }
  mark(row,panel){
    if(this.emphasis){
      const o=this.emphasis;o.removeFromParent();o.geometry.dispose();o.material.dispose();this.emphasis=null;
    }
    if(row){
      // Highlight the whole unit in the departing scene. Leave shared
      // continuous framing and neighbouring panels in their own colours.
      const group=panel&&!this.explosion?this.stage===1?
        (panel.body||panel.pieces).map(p=>this.byId.get(p.id)).filter(r=>r&&!r.context):
        this.stage===3?this.rows.filter(r=>r.owner===panel):null:null;
      this.emphasis=strokes(group?.length?group:[row],false,true);
      this.meshes.add(this.emphasis);this.applyOffsets();
    }
    this.draw();
  }
  applyOffsets(group=this.meshes,amount=this.explosion){
    for(const o of group.children){
      if(o.userData.update)o.userData.update(amount);
      else o.position.fromArray(o.userData.offset).multiplyScalar(amount);
    }
  }
  animateExplosion(goal){
    if(this.flight||this.reduced()){
      this.setExplosion(goal);this.events.explosion?.(goal);return;
    }
    cancelAnimationFrame(this.spreading);
    const start=this.explosion,duration=180+350*Math.abs(goal-start);
    let last=performance.now(),elapsed=0;
    const tick=now=>{
      elapsed+=Math.max(0,Math.min(80,now-last));last=now;
      const t=Math.min(1,elapsed/duration);
      this.explosion=start+(goal-start)*ease(t);
      this.applyOffsets();this.events.explosion?.(this.explosion);
      this.spreading=t<1?requestAnimationFrame(tick):0;
      this.draw();
    };
    this.spreading=requestAnimationFrame(tick);
  }
  setExplosion(num){
    cancelAnimationFrame(this.spreading);this.spreading=0;
    if(this.destination)this.destination.explosion=num;
    this.explosion=num;this.applyOffsets();this.draw();
  }
  select(id,point){
    const row=this.byId.get(id);if(!row||row.context)return;
    const p=row.p;
    const advance=(panel,fn)=>{
      this.pickPoint=point?vec(point):vec(middle(row.base));
      this.mark(row,panel);fn();
    };
    if(this.stage===1){
      const hit=this.detail.match(p,point?local(this.building.zone,point):middle(p.localBounds));
      const bay=hit?null:panelAt(this.building,p,point);
      if(hit||bay){
        if(hit){
          this.detail.activatePanel(hit.family,hit.unit.id);
          this.useSelection(this.detail);
        }else{
          const eye=this.camera.position.clone().sub(this.controls.target).normalize().toArray();
          this.useSelection(new SurfaceSelection(this.building,bay,eye));
        }
        advance(this.selection.unit,()=>this.events.joint());return;
      }
    }
    if(this.stage===3&&row.owner){
      advance(row.owner,()=>this.events.panel(row.owner));return;
    }
    this.selected=id;this.mark(row);this.events.pick?.(row);
  }
  pick(e){
    this.stopFlight();
    const r=this.renderer.domElement.getBoundingClientRect(),xy=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
    this.camera.updateMatrixWorld();this.ray.setFromCamera(xy,this.camera);this.meshes.updateMatrixWorld(true);
    const hits=this.ray.intersectObjects(this.meshes.children.filter(o=>o.isMesh&&!o.userData.context),false);
    const hit=hits[0];if(hit)this.select(hit.object.userData.hits[hit.faceIndex],hit.point.toArray());
  }
  currentPose(){return this.destination||this.capturePose();}
  capturePose(){
    return {projection:this.camera,position:this.camera.position.clone(),target:this.controls.target.clone(),
      zoom:this.camera.zoom,span:this.baseSpan,near:this.camera.near,far:this.camera.far,explosion:this.explosion,wall:this.wall};
  }
  restorePose(pose){
    if(this.camera!==pose.projection)return;
    this.camera.position.copy(pose.position);this.controls.target.copy(pose.target);
    this.camera.zoom=pose.zoom;this.camera.near=pose.near;this.camera.far=pose.far;this.baseSpan=pose.span;
    this.project();this.controls.update();this.draw();
  }
  frame(allExploded=true){
    const frame=new T.Box3(),neighbor=new T.Box3();
    for(const r of this.rows){if(this.loadStep>=0&&!this.loadGroups.has(r.p.id))continue;if(r.context||this.stage===5&&!this.wide&&!this.isolated&&!r.owner)continue;const bounds=r.focusBox||r.base;for(const factor of (allExploded&&this.stage>=3?[0,1]:[this.explosion])){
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
    if(this.flight||this.dolly)this.stopFlight();
    if(!this.rows?.length){this.finishSwap();return;}
    const from=this.ready?this.capturePose():null;
    const z=this.zone;
    const freeView=!direction&&!pose&&this.viewType!=='plan'&&this.viewType!=='elevation';
    const lookFromSide=from&&this.stage===5&&!this.wide&&freeView;
    const rearFixing=this.stage===4&&this.rows.some(r=>!r.context&&/undercut stud/i.test(r.p.name));
    // Look down through the frame, then lower and turn toward its skin.
    // At the joint face the wall. Turn along it to expose the brackets.
    const depthAngle=rearFixing?3.6:1.25;
    const angle=this.loadStep>=0?.37:this.stage===0?1.04:this.stage===3?.52:
      this.stage===4?depthAngle:this.stage===5&&!this.wide?2.2:.68;
    const height=this.loadStep>=0?.28:this.stage===0?.94:this.stage===1?.48:
      this.stage===4?.46:this.stage===5&&!this.wide?.51:.32;
    if(!direction&&this.viewType==='plan')direction=vec([0,1,.00001]);
    if(!direction&&this.viewType==='elevation')direction=vec(this.selection.basis?.[2]||[z.outward[0],0,z.outward[1]]);
    if(this.selection.surface&&this.stage>=3&&!direction){
      const [u,v,n]=this.selection.basis;
      direction=vec(n).addScaledVector(vec(u),angle).addScaledVector(vec(v),height);
    }
    const dir=(direction||vec([z.outward[0]+z.along[0]*angle,height,z.outward[1]+z.along[1]*angle])).normalize();
    if(lookFromSide){
      const along=vec(this.selection.basis?.[0]||[z.along[0],0,z.along[1]]).normalize();
      if(from.position.clone().sub(from.target).dot(along)<0)dir.reflect(along);
    }
    if(from&&this.pickPoint&&!pose&&this.viewType!=='plan'&&this.viewType!=='elevation'){
      // A click is a dolly move. Keep the side the visitor is looking
      // from instead of orbiting to the preset view on the opposite side.
      const eye=from.position.clone().sub(from.target).normalize();
      // In the layer view look along the short side of the stack.
      // Choose the closer of the two oblique views so no half-turn occurs.
      if(this.stage===4){
        const u=vec(this.selection.basis?.[0]||[z.along[0],0,z.along[1]]);
        if(eye.dot(u)<0)dir.reflect(u.normalize());
      }
      const turn=eye.angleTo(dir);
      if(turn>=Math.PI*.62)dir.copy(eye);
      else if(this.stage!==4)dir.lerp(eye,1-Math.min(.38,.12/Math.max(.001,turn))).normalize();
    }
    const center=this.stage===3&&!this.isolated&&this.explosion===0?this.panelCenter():null;
    // For a picked panel, keep the eye on the visitor's sight line.
    // For a button jump to a wall facing away, use its outside direction.
    if(center&&from&&this.outgoing?.stage<=1&&freeView){
      const axis=from.position.clone().sub(this.camera.isPerspectiveCamera?center:from.target).normalize();
      const normal=vec(this.selection.basis?.[2]||[z.outward[0],0,z.outward[1]]);
      if((this.pickPoint||axis.dot(normal)>.13)&&Math.abs(axis.y)<.99999)dir.copy(axis);
    }
    if((this.building.project.retrofit||this.building.project.stackedPrecast||this.building.project.evergreen||this.building.project.yale||this.building.project.vanBuren||this.building.project.tortosa||this.building.project.barnes||this.building.project.taubman||this.building.project.mountain||this.building.project.osu||this.building.project.pavillon||this.building.project.napf||this.building.project.hsib||this.building.project.jumex)&&this.stage===5&&!this.wide&&freeView){
      const [along,up,out]=this.selection.basis||[[z.along[0],0,z.along[1]],[0,1,0],[z.outward[0],0,z.outward[1]]];
      dir.copy(vec(out)).negate().addScaledVector(vec(along),.78).addScaledVector(vec(up),.32).normalize();
    }
    const frame=this.frame();
    if(this.stage===5&&!this.wide&&!this.isolated){
      // Keep the whole panel in shot at both ends of its travel. Include
      // the local bearing on the frame without fitting an entire storey.
      const reach=T.MathUtils.clamp(frame.getSize(new T.Vector3()).length()*.24,.32,1.15);
      const region=frame.clone().expandByScalar(reach);
      for(const r of this.rows){
        if(r.owner||r.context||r.continuation||r.frameContext&&!r.receiver)continue;
        const contact=new T.Box3(vec(r.base.lo),vec(r.base.hi));
        if(!(this.building.project.retrofit||this.building.project.stackedPrecast||this.building.project.evergreen||this.building.project.yale||this.building.project.vanBuren||this.building.project.tortosa||this.building.project.barnes||this.building.project.taubman||this.building.project.mountain||this.building.project.osu||this.building.project.pavillon||this.building.project.napf||this.building.project.hsib||this.building.project.jumex))contact.intersect(region);
        if(!contact.isEmpty())frame.union(contact);
      }
    }
    const target=center||frame.getCenter(new T.Vector3()),size=frame.getSize(new T.Vector3()),d=Math.max(.05,size.length());
    // Neighbouring planks share the same rails. Keep the chosen sheet in focus.
    if((this.building.project.yale||this.building.project.vanBuren||this.building.project.tortosa||this.building.project.barnes||this.building.project.taubman||this.building.project.mountain)&&this.stage===5&&!this.wide&&!this.isolated){
      const sheet=this.panelCenter();
      if(sheet)target.lerp(sheet,.14);
    }
    const temp=new T.OrthographicCamera();temp.position.copy(target).addScaledVector(dir,d*2);temp.lookAt(target);temp.updateMatrixWorld();
    const b=new T.Box3();for(const x of [frame.min.x,frame.max.x])for(const y of [frame.min.y,frame.max.y])for(const zz of [frame.min.z,frame.max.z])b.expandByPoint(new T.Vector3(x,y,zz).applyMatrix4(temp.matrixWorldInverse));
    const s=b.getSize(new T.Vector3()),aspect=this.host.clientWidth/Math.max(this.host.clientHeight,1);
    this.baseSpan=Math.max(.035,s.y,s.x/Math.max(.2,aspect))*(this.stage===0&&this.loadStep<0?1.23:this.stage===5&&!this.wide?1.19:1.15);
    const framing=center&&panelFraming(this.rows,this.displayedUnit,this.building.geometry,center,dir,aspect,this.camera.fov||39);
    if(framing)this.baseSpan=framing.span;
    this.fitting=true;this.camera.zoom=1;this.controls.target.copy(target);
    // Fit the visible frame or enclosure. A tapered court leaves much
    // of the enclosing box empty. Project the actual member corners.
    if(this.building.zone.singleSource&&this.stage<2&&this.loadStep<0&&!this.isolated){
      const half=Math.tan(T.MathUtils.degToRad(this.camera.fov||39)*.5);
      let need=0;
      const v=new T.Vector3(),right=v.clone().setFromMatrixColumn(temp.matrixWorld,0),up=v.clone().setFromMatrixColumn(temp.matrixWorld,1);
      for(const p of this.stage===0?this.building.frame:this.building.parts){
        const {lo,hi}=p.bb;
        for(const x of [lo[0],hi[0]])for(const y of [lo[1],hi[1]])for(const z of [lo[2],hi[2]]){
          v.set(x,y,z).sub(target);
          const span=2*Math.max(Math.abs(v.dot(up)),Math.abs(v.dot(right))/aspect);
          need=Math.max(need,span*1.12+(this.camera.isPerspectiveCamera?2*half*v.dot(dir):0));
        }
      }
      this.baseSpan=Math.min(this.baseSpan,need-(this.camera.isPerspectiveCamera?s.z*.76*half:0));
    }
    const dist=this.camera.isPerspectiveCamera?
      framing?.distance??(this.baseSpan/(2*Math.tan(T.MathUtils.degToRad(this.camera.fov*.5)))+s.z*.38):d*1.65;
    this.camera.position.copy(target).addScaledVector(dir,dist);this.camera.near=Math.max(.001,dist*.004);this.camera.far=Math.max(1,dist+d*5);
    this.camera.lookAt(target);this.project();this.controls.update();this.fitting=false;
    if(pose?.projection===this.camera)this.restorePose(pose);
    this.focusScale=this.scale();this.ready=true;
    if(from&&(this.departure||!this.reduced()))this.fly(from,this.capturePose());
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
  panelCenter(){
    if(this.stage<3||!this.rows)return null;
    const box=new T.Box3();
    for(const r of this.rows)if(r.owner===this.displayedUnit){
      const focus=r.focusBox||r.base;box.expandByPoint(vec(focus.lo));box.expandByPoint(vec(focus.hi));
    }
    return box.isEmpty()?null:box.getCenter(new T.Vector3());
  }
  startTravel(){
    this.departure=this.meshes;
    this.host.setAttribute?.('aria-busy','true');
    this.outgoing={stage:this.stage,explosion:this.explosion,visibleExplosion:this.explosion,
      focus:this.panelCenter(),unit:this.displayedUnit,rows:this.rows};
    this.meshes=new T.Group();this.meshes.visible=false;this.scene.add(this.meshes);
  }
  finishSwap(){
    if(this.ground)this.ground.material.opacity=groundAlpha(this.stage);
    if(!this.departure)return;
    this.host.setAttribute?.('aria-busy','false');
    this.scene.remove(this.departure);release(this.departure);
    if(this.travellingWall){
      this.scene.remove(this.travellingWall);release(this.travellingWall);this.travellingWall=null;
    }
    this.departure=null;this.outgoing=null;this.meshes.visible=true;
  }
  stopFlight(retarget=false){
    cancelAnimationFrame(this.spreading);this.spreading=0;
    if(retarget&&this.departure){
      // Turn again from the current camera and visible assembly, even if
      // another button was pressed before the first rendered frame.
      if(this.departure.visible){
        [this.meshes,this.departure]=[this.departure,this.meshes];
        this.explosion=this.outgoing.visibleExplosion;
        this.stage=this.outgoing.stage;
        this.displayedUnit=this.outgoing.unit;this.rows=this.outgoing.rows;
        this.prepared=null;
      }
    }else if(this.destination){this.explosion=this.destination.explosion;this.applyOffsets();}
    cancelAnimationFrame(this.flight);this.flight=0;this.destination=null;
    cancelAnimationFrame(this.dolly);this.dolly=0;this.zoomLeft=0;
    this.finishSwap();
    this.renderer.moving=false;this.draw();
  }
  fly(a,b){
    this.destination=b;
    const source=this.outgoing;
    const crossing=source&&((source.stage<=1)!==(this.stage<=1));
    const center=source&&(this.panelCenter()||source.focus);
    const anchor=crossing?center||this.pickPoint:this.pickPoint||center;
    const path=cameraPath(a,b,anchor,crossing);
    const plan=transitionPlan(source,this.stage,b.explosion,path,this.reduced());
    if(crossing&&(source.stage===0||this.stage===0))this.addWallForTravel();
    this.restorePose(a);
    if(plan.open){this.explosion=0;this.applyOffsets();}
    let last=performance.now(),elapsed=0;
    const step=now=>{
      if(this.closed)return;
      // A shader compilation or heavy assembly cannot eat the whole shot.
      const budget=this.building.project.denseCurtain&&elapsed>0?245:this.renderer instanceof SoftwareRenderer?78:50;
      elapsed+=Math.max(0,Math.min(budget,now-last));last=now;
      const t=Math.min(1,elapsed/plan.duration);
      this.baseSpan=path.at(plan.move(t),this.camera,this.controls.target);
      if(source){
        const arrived=plan.showDestination(t);
        this.departure.visible=!arrived;
        this.meshes.visible=arrived;
        if(this.travellingWall){
          const progress=plan.move(t);
          this.travellingWall.visible=this.stage===0?arrived&&progress<.89:!arrived&&progress>.11;
        }
        this.ground.material.opacity=groundAlpha(arrived?this.stage:source.stage);
        if(plan.close)this.applyOffsets(this.departure,source.visibleExplosion=plan.close(t));
        if(plan.open){this.explosion=plan.open(t);this.applyOffsets();}
      }
      this.project();this.controls.update();
      if(t<1)this.flight=requestAnimationFrame(step);
      else {
        const queued=this.zoomLeft;
        this.stopFlight();this.restorePose(b);
        if(queued)this.zoom(Math.exp(queued));
      }
      cancelAnimationFrame(this.request);this.request=0;
      if(t===1&&this.renderer instanceof SoftwareRenderer){
        // Present the last small frame first. A full resolution repaint must
        // not hold the last moving frame on screen while sharpening the view.
        this.renderer.moving=true;this.paint();this.renderer.moving=false;this.draw();
      }else this.paint();
    };
    this.renderer.moving=true;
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
  // Wheel input never navigates. Only explicit panel picks and named
  // controls change the teaching step. Accumulate high-rate trackpad deltas.
  wheel(e){
    if(!this.ready||!e.deltaY)return;
    e.preventDefault();e.stopImmediatePropagation();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?this.host.clientHeight:1);
    this.zoom(Math.exp(-T.MathUtils.clamp(delta*.00135,-.32,.32)));
  }
  zoom(factor){
    if(!this.ready)return;
    clearTimeout(this.settle);
    this.zoomLeft=T.MathUtils.clamp((this.zoomLeft||0)+Math.log(factor),-1.8,1.8);
    if(this.flight||this.dolly)return;
    let last=performance.now();
    const instant=this.reduced();
    const step=now=>{
      if(this.closed)return;
      const dt=T.MathUtils.clamp(now-last,5,90);last=now;
      const done=instant||Math.abs(this.zoomLeft)<.004;
      const d=this.zoomLeft*(done?1:1-Math.exp(-dt/47));
      this.zoomLeft-=d;
      const cam=this.camera;
      if(cam.isPerspectiveCamera){
        const v=cam.position.clone().sub(this.controls.target);
        v.setLength(T.MathUtils.clamp(v.length()*Math.exp(-d),.015,Math.max(20,this.sphere.radius*20)));
        cam.position.copy(this.controls.target).add(v);
      }else cam.zoom=T.MathUtils.clamp(cam.zoom*Math.exp(d),.0125,150);
      this.renderer.moving=!done;
      this.dolly=done?0:requestAnimationFrame(step);
      this.project();this.controls.update();
      // A dolly step already runs at display cadence. Present this pose now.
      if(!this.flight&&!instant){
        cancelAnimationFrame(this.request);this.request=0;this.paint();
      }else this.draw();
    };
    if(instant)step(last);else this.dolly=requestAnimationFrame(step);
  }
  resize(){if(!this.host.clientWidth||!this.host.clientHeight)return;if(!(this.renderer instanceof SoftwareRenderer))this.renderer.setSize(this.host.clientWidth,this.host.clientHeight,false);this.project();this.draw();}
  draw(){if(this.request||this.closed||this.flight)return;this.request=requestAnimationFrame(()=>{this.request=0;this.paint();});}
  paint(){
    if(this.closed||!this.building)return;
    if(this.renderer instanceof SoftwareRenderer)this.renderer.setSize(this.host.clientWidth,this.host.clientHeight);
    else if(this.building.project.denseCurtain&&this.renderer.getPixelRatio){
      const ratio=this.renderer.moving?.8:Math.min(2,Math.max(1.4,devicePixelRatio));
      if(this.renderer.getPixelRatio()!==ratio)this.renderer.setPixelRatio(ratio);
    }
    // Keep usable depth precision both at a fastener and far outside a block.
    if(this.sphere){
      const cam=this.camera,d=cam.position.distanceTo(this.controls.target);
      const offset=cam.position.distanceTo(this.sphere.center),radius=this.sphere.radius+4;
      this.renderer.contextDistance=cam.isPerspectiveCamera?d*1.35:Infinity;
      cam.near=Math.max(.00025,d*.045,offset-radius);
      cam.far=Math.max(cam.near+1,offset+radius,d*1.3);
      cam.updateProjectionMatrix();
    }
    // One projection and one draw, including when WebGL is unavailable.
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
  destroy(){clearTimeout(this.settle);this.closed=true;this.stopFlight();cancelAnimationFrame(this.request);this.resizeObserver.disconnect();this.controls.dispose();this.disposeGround();release(this.meshes);this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove();this.marker?.remove();}
}
