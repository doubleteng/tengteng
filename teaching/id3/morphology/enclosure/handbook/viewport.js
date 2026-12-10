import * as T from '../../../lib/three.module.min.js';
import {OrbitControls} from '../../../lib/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
import {GeometryBuilder} from './geometry.js';

const ISO = new T.Vector3(1,.64,1.45).normalize();
function geometry(vertices, normals=false) {
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  if(normals)g.computeVertexNormals();return g;
}
function dispose(object) {
  object.traverse(child=>{child.geometry?.dispose();child.material?.dispose();});
}
export class Viewport {
  constructor(host,onPick) {
    this.host=host;this.onPick=onPick;this.scene=new T.Scene();
    let renderer;
    try {renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}
    catch {renderer=new SoftwareRenderer();}
    this.renderer=renderer;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
    this.renderer.localClippingEnabled=true;
    this.renderer.domElement.setAttribute('aria-label','Interactive 3D model. Drag to orbit. Select a component to inspect it.');
    this.renderer.domElement.tabIndex=0;this.host.prepend(this.renderer.domElement);
    this.camera=new T.OrthographicCamera(-1,1,1,-1,.001,1e5);
    this.controls=new OrbitControls(this.camera,this.renderer.domElement);
    this.controls.enableDamping=false;this.controls.screenSpacePanning=true;
    this.controls.addEventListener('change',()=>this.render());
    const hemi=new T.HemisphereLight(0xffffff,0xe2ddd6,1.85);this.scene.add(hemi);
    const sun=new T.DirectionalLight(0xffffff,1.75);sun.position.set(4,7,5);this.scene.add(sun);
    this.plane=new T.Plane(new T.Vector3(-1,0,0),0);this.clips=[];
    this.model=new T.Group();this.scene.add(this.model);this.ray=new T.Raycaster();
    this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(host);
    const canvas=this.renderer.domElement;
    canvas.addEventListener('pointerdown',e=>{this.down=[e.clientX,e.clientY]});
    canvas.addEventListener('pointerup',e=>{
      if(!this.down || e.button!==0 || Math.hypot(e.clientX-this.down[0],e.clientY-this.down[1])>4)return;
      this.pick(e);
    });
    canvas.addEventListener('keydown',e=>{
      const a=this.camera.position.clone().sub(this.controls.target);
      if(e.key==='Home')this.fit(this.modelDirection);
      else if(e.key==='+'||e.key==='=')this.zoom(1.2);
      else if(e.key==='-')this.zoom(1/1.2);
      else if(e.key==='Escape')this.select(null);
      else if(/^Arrow/.test(e.key)) {
        const s=new T.Spherical().setFromVector3(a);
        if(e.key==='ArrowLeft')s.theta-=.12;if(e.key==='ArrowRight')s.theta+=.12;
        if(e.key==='ArrowDown')s.phi+=.1;if(e.key==='ArrowUp')s.phi-=.1;
        s.makeSafe();this.camera.position.copy(this.controls.target).add(new T.Vector3().setFromSpherical(s));this.controls.update();
      } else return;
      e.preventDefault();
    });
  }
  setModel(data,stage,overlay=false) {
    this.clear();
    this.builder=new GeometryBuilder();
    this.builder.role=overlay?'envelope':'component';data.build(this.builder,stage);
    if(overlay){this.builder.role='structure';data.build(this.builder,0);}
    for(const [key,batch] of this.builder.batches){
      if(!batch.pos.length)continue;
      const mat=new T.MeshStandardMaterial({color:batch.color,side:T.DoubleSide,roughness:.92,metalness:0,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
      // Two-sided flat faces tolerate both orientations of published drawing traces.
      if(batch.role==='envelope'){mat.transparent=true;mat.opacity=.16;mat.depthWrite=false;}
      const obj=new T.Mesh(geometry(batch.pos,true),mat);
      obj.userData.batch=batch;obj.userData.key=key;this.model.add(obj);
      if(batch.edges.length){
        const edgeMat=new T.LineBasicMaterial({color:0x283536,transparent:true,opacity:batch.role==='envelope'?.085:.33});
        const lines=new T.LineSegments(geometry(batch.edges),edgeMat);this.model.add(lines);
      }
    }
    this.bounds=new T.Box3().setFromObject(this.model);
    if(this.bounds.isEmpty())throw Error('This view has no geometry.');
    this.modelDirection=data.views[stage].direction || (stage===5?[2.05,.70,-1.15]:stage===4?[1.75,.55,1.05]:null);
    this.fit(this.modelDirection);this.clip(100);
  }
  resize() {
    const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;
    this.renderer.setSize(w,h,false);
    if(this.bounds)this.projection();
    this.render();
  }
  projection(){
    const aspect=this.host.clientWidth/Math.max(1,this.host.clientHeight);
    const span=this.frameSpan||1;this.camera.top=span/2;this.camera.bottom=-span/2;this.camera.left=-span*aspect/2;this.camera.right=span*aspect/2;
    this.camera.updateProjectionMatrix();
  }
  fit(direction) {
    if(!this.bounds)return;
    this.activeDirection=direction || null;
    const c=this.bounds.getCenter(new T.Vector3()), size=this.bounds.getSize(new T.Vector3()),diag=Math.max(size.length(),.001);
    const dir=Array.isArray(direction)?new T.Vector3(...direction).normalize():ISO.clone();
    this.camera.up.set(0,1,0);if(Math.abs(dir.y)>.999)this.camera.up.set(0,0,-1);
    this.camera.position.copy(c).addScaledVector(dir,diag*2.3);this.controls.target.copy(c);
    this.camera.near=diag*.001;this.camera.far=diag*9;this.camera.zoom=1;
    this.camera.lookAt(c);this.camera.updateMatrixWorld();
    const corners=[];
    for(const x of [this.bounds.min.x,this.bounds.max.x])for(const y of [this.bounds.min.y,this.bounds.max.y])for(const z of [this.bounds.min.z,this.bounds.max.z]) corners.push(new T.Vector3(x,y,z).applyMatrix4(this.camera.matrixWorldInverse));
    const extent=new T.Box3().setFromPoints(corners).getSize(new T.Vector3()), aspect=this.host.clientWidth/Math.max(1,this.host.clientHeight);
    this.frameSpan=1.14*Math.max(extent.y,extent.x/Math.max(.1,aspect),diag*.04);
    this.projection();this.controls.minZoom=.25;this.controls.maxZoom=40;this.controls.update();this.render();
  }
  zoom(factor) {this.camera.zoom=T.MathUtils.clamp(this.camera.zoom*factor,.25,40);this.camera.updateProjectionMatrix();this.render();}
  clip(v){
    if(!this.bounds)return;
    this.clips=v>=100?[]:[this.plane];
    this.plane.constant=T.MathUtils.lerp(this.bounds.min.x,this.bounds.max.x,Math.max(.001,v/100));
    for(const child of this.model.children){child.material.clippingPlanes=this.clips;child.material.needsUpdate=true;}
    if(this.highlight)this.highlight.material.clippingPlanes=this.clips;
    this.render();
  }
  pick(e){
    if(!this.builder||this.isolated)return;const rect=this.host.getBoundingClientRect();
    this.ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),this.camera);
    const hit=this.ray.intersectObjects(this.model.children.filter(c=>c.isMesh),false).find(h=>(h.object.userData.batch.role!=='envelope')&&(!this.clips.length||this.plane.distanceToPoint(h.point)>=0));
    this.select(hit?hit.object.userData.batch.ids[hit.faceIndex]:null);
  }
  select(id){
    if(this.highlight){this.scene.remove(this.highlight);dispose(this.highlight);this.highlight=null;}
    if(this.isolated){this.model.visible=true;this.isolated=false;this.bounds=new T.Box3().setFromObject(this.model);this.fit(this.modelDirection);}
    this.selected=id;this.selectedZone=null;
    if(id!==null&&id!==undefined){
      const p=this.builder.parts[id],batch=this.builder.batches.get(p.key);
      const m=new T.MeshBasicMaterial({color:0xffac28,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,clippingPlanes:this.clips});
      this.highlight=new T.Mesh(geometry(batch.pos.slice(p.start,p.end)),m);
      this.scene.add(this.highlight);
    }
    this.onPick?.(this.builder?.parts[id]||null);this.render();
  }
  zone(color) {
    const key=this.selectedZone===color?null:color;
    this.select(null);this.selectedZone=key;
    if(!key)return;
    const batches=[...this.builder.batches.values()].filter(b=>b.color===color&&b.role!=='structure');
    const vertices=[];for(const batch of batches)for(const v of batch.pos)vertices.push(v);
    const m=new T.MeshBasicMaterial({color:0xffb119,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,clippingPlanes:this.clips});
    this.highlight=new T.Mesh(geometry(vertices),m);this.scene.add(this.highlight);this.render();
  }
  isolate(){
    if(this.selected==null||!this.highlight)return;
    this.isolated=!this.isolated;this.model.visible=!this.isolated;
    this.bounds=new T.Box3().setFromObject(this.isolated?this.highlight:this.model);
    this.fit(this.activeDirection);
    if(this.isolated)this.highlight.material.color.set(this.builder.parts[this.selected].color);
    else this.highlight.material.color.set(0xffac28);
    this.render();
  }
  clear(){
    this.model.visible=true;this.isolated=false;this.selectedZone=null;
    if(this.highlight){this.scene.remove(this.highlight);dispose(this.highlight);this.highlight=null;}
    dispose(this.model);this.model.clear();this.bounds=null;this.builder=null;this.selected=null;this.onPick?.(null);
  }
  render(){
    if(this.closed||this.request)return;
    this.request=requestAnimationFrame(()=>{this.request=null;if(!this.closed)this.renderer.render(this.scene,this.camera);});
  }
  destroy(){
    this.closed=true;cancelAnimationFrame(this.request);this.ro.disconnect();this.controls.dispose();this.clear();this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove();
  }
}
