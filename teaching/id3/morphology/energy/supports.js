import * as T from '../../lib/three.module.min.js';
import {v} from './fabric.js?v=build6';

export function routeFrame(u){
 const bounds=new T.Box3().setFromPoints([u.origin,...u.load]);
 const size=bounds.getSize(v());
 const dir=v(size.x>size.z?-.38:-1,.34,size.x>size.z?1:.46).normalize();
 const span=Math.max(4.6,1.3*Math.hypot(size.x,size.y,size.z),u.L*2.2,u.W*2.2);
 return {src:bounds.getCenter(v()),dir,span};
}
// Draw the actual members which meet the chosen path. Its points and labels
// are supplied by the same routines that place beams, posts and panel rails.
export function supportView(root,f,u){
 const {span}=routeFrame(u);
 const box=new T.Box3().setFromPoints(u.load).expandByScalar(1.5);
 const segments=[];
 for(let i=1;i<u.load.length;i++){
  const a=u.load[i-1],b=u.load[i],length=a.distanceTo(b);
  if(length<1e-5)continue;
  segments.push({a,b,length,d:b.clone().sub(a).normalize()});
 }
 const ray=new T.Ray(),tmp=v(),inv=new T.Matrix4(),test=new T.Box3();
 const colors=new Map(),display=new Map();
 function ink(hex){
  if(!colors.has(hex))colors.set(hex,new T.MeshStandardMaterial({color:hex,roughness:.68,side:T.DoubleSide}));
  return colors.get(hex);
 }
 // Highlight structural profiles in their own local frames, including tilted
 // and skew members. Avoid tinting entire floor slabs over the path.
 for(const p of f.parts){
  if(p.glazed||p.u&&p.u!==u)continue;
  if(!p.g.boundingBox)p.g.computeBoundingBox();
  const bounds=test.copy(p.g.boundingBox).applyMatrix4(p.m);
  if(!box.intersectsBox(bounds))continue;
  if(!p.u){
   const s=bounds.getSize(tmp);
   if(s.x*s.z>Math.max(32,.45*span*span)&&Math.min(s.x,s.z)>1.3)continue;
   if(!segments.some(({a,b,length,d})=>{
    ray.set(a,d);
    if(!bounds.containsPoint(a)&&(!ray.intersectBox(bounds,tmp)||tmp.distanceTo(a)>length+.002))return false;
    inv.copy(p.m).invert();ray.applyMatrix4(inv);
    return p.g.boundingBox.containsPoint(ray.origin)||!!ray.intersectBox(p.g.boundingBox,tmp)&&tmp.applyMatrix4(p.m).distanceTo(a)<=length+.002;
   }))continue;
  }
  // Copies retain the installed matrices. Never dispose a geometry still
  // owned by the source model, which can be used by another selection.
  if(!display.has(p.g))display.set(p.g,p.g.clone());
  const obj=new T.Mesh(display.get(p.g),ink(p.u?(p.layer===3?0x255876:0x8b9fa3):0x486769));
  obj.matrixAutoUpdate=false;obj.matrix.copy(p.m);root.add(obj);
 }
 const r=Math.min(.16,span*.0048),gold=new T.MeshBasicMaterial({color:0xff971b,depthTest:false,depthWrite:false,transparent:true});
 const up=v(0,1,0);
 for(const {a,b,d,length} of segments){
  const path=new T.Mesh(new T.CylinderGeometry(r,r,length,10),gold);
  path.position.lerpVectors(a,b,.5);path.quaternion.setFromUnitVectors(up,d);path.renderOrder=7;
  root.add(path);
  if(length<r*13)continue;
  const tip=new T.Mesh(new T.ConeGeometry(3.25*r,r*8,16),gold);
  tip.position.lerpVectors(a,b,.65);tip.quaternion.copy(path.quaternion);tip.renderOrder=7;root.add(tip);
 }
 const bottom=u.load.at(-1);
 const ground=new T.Mesh(new T.CylinderGeometry(span*.11,span*.11,span*.009,64),new T.MeshBasicMaterial({color:0x9f9a83,transparent:true,opacity:.68}));
 ground.position.copy(bottom);ground.position.y-=span*.0045;root.add(ground);
 // Numbered callouts connect each leg in space to the matching sidebar row.
 let n=0;
 const labels=u.loadLabels,points=u.load;
 for(let i=0;i<labels.length;i++){
  if(i&&labels[i]===labels[i-1])continue;
  const anchor=points[i],cn=document.createElement('canvas');cn.width=cn.height=96;
  const c=cn.getContext('2d');c.beginPath();c.arc(48,48,43,0,Math.PI*2);
  c.fillStyle='#173f42';c.fill();c.lineWidth=6;c.strokeStyle='#f8fbf6';c.stroke();
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='bold 48px sans-serif';c.fillText(++n,48,51);
  const texture=new T.CanvasTexture(cn);texture.colorSpace=T.SRGBColorSpace;
  const badge=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));
  badge.renderOrder=9;badge.scale.setScalar(span*.047);
  const arm=new T.BufferGeometry().setFromPoints([anchor,anchor]);
  const link=new T.Line(arm,new T.LineBasicMaterial({color:0x154f53,transparent:true,depthTest:false,depthWrite:false}));
  link.frustumCulled=false;link.renderOrder=8;
  root.add(link,badge);
  badge.userData={anchor,link,index:n-1};
 }
}
export function alignNumbers(root,camera,height){
 const markers=root.children.filter(o=>o.userData.anchor);
 if(!markers.length)return;
 camera.updateMatrixWorld();
 const used=[];
 for(const obj of markers){
  const {anchor,link,index}=obj.userData;
  const p=anchor.clone().project(camera),pixel=2/height;
  const x=p.x+(index%2===0?1:-1)*pixel*41/camera.aspect;
  let y=p.y;
  for(let i=0;i<markers.length&&used.some(([X,Y])=>Math.abs(x-X)*camera.aspect<pixel*27&&Math.abs(y-Y)<pixel*27);i++)y-=pixel*28;
  used.push([x,y]);
  obj.position.set(x,y,p.z).unproject(camera);
  const scale=v(x,y+pixel*26,p.z).unproject(camera).distanceTo(obj.position);
  obj.scale.setScalar(scale);
  const attr=link.geometry.attributes.position;attr.setXYZ(1,...obj.position);attr.needsUpdate=true;
 }
}
