import * as T from '../../lib/three.module.min.js';
import {capGeometry} from './caps.js?v=cut7';

// The six inward-facing planes define the same kept volume for the section
// skins and the installed model. Only the opening layers move on pull-apart.
export function assemblySection(p,u,gap){
 const x=u.along,y=u.normal,z=x.clone().cross(y).normalize();
 const end=u.title==='Photovoltaic louver'?.085:p.form==='vault'?1.16:p.form==='louver'?.19:.42;
 const inside=p.form==='vault'?2.27:p.form==='leaf'?1.88:p.form==='cone'?1.96:u.pv?1.22:1.12;
 const size=[u.L/2+end,u.L/2+end,gap*5+(u.pv?.24:u.secondary?.48:.98),inside,u.W/2+.16,u.W/2+.16];
 return [x,x,y,y,z,z].map((a,i)=>{
  const n=a.clone().multiplyScalar(i%2?1:-1);
  return new T.Plane(n,size[i]-n.dot(u.origin));
 });
}

const bounds=new WeakMap();
function installedBox(p){
 if(!bounds.has(p)){
  if(!p.g.boundingBox)p.g.computeBoundingBox();
  bounds.set(p,p.g.boundingBox.clone().applyMatrix4(p.m));
 }
 return bounds.get(p);
}

// Clip a cap triangle to its neighbours. A beam running through two faces of
// the detail box must end at their common edge, including for skew roof cuts.
export function trim(poly,plane){
 const result=[];
 let a=poly.at(-1),da=plane.distanceToPoint(a);
 for(const b of poly){
  const db=plane.distanceToPoint(b);
  if((da<0)!==(db<0))result.push(a.clone().lerp(b,da/(da-db)));
  if(db>=0)result.push(b);
  a=b;da=db;
 }
 return result;
}

export function cutSolids(f,u,planes){
 const root=new T.Group();
 const fill=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
 const stroke=new T.LineBasicMaterial({color:0x263737,opacity:.8,transparent:true,depthWrite:false});
 const inverse=new T.Matrix4(),mat=new T.Matrix4(),local=new T.Plane(),box=new T.Box3();
 const center=new T.Vector3(),half=new T.Vector3(),color=new T.Color();
 const moving=u?u.parts.filter(p=>p.layer):[];
 const discard=objects=>{for(const obj of objects){obj.geometry.dispose();root.remove(obj)}};
 function draw(parts,spacing,isMoving=false){
  const vertices=[],colors=[],outline=[],cuts=[];
  for(const p of parts){
   const shift=spacing*p.layer;
   if(!isMoving&&u&&p.u===u&&p.layer)continue;
   box.copy(installedBox(p));
   if(shift){center.copy(u.normal).multiplyScalar(shift);box.translate(center)}
   box.getCenter(center);box.getSize(half).multiplyScalar(.5);
   cuts.length=0;
   for(const q of planes){
    const n=q.normal,r=Math.abs(n.x)*half.x+Math.abs(n.y)*half.y+Math.abs(n.z)*half.z;
    const d=q.distanceToPoint(center);
    if(d<=-r+1e-8){cuts.length=0;break}
    if(d<r-1e-8)cuts.push(q);
   }
   if(!cuts.length)continue;
   mat.copy(p.m);
   if(shift){
    const e=mat.elements;
    e[12]+=shift*u.normal.x;e[13]+=shift*u.normal.y;e[14]+=shift*u.normal.z;
   }
   inverse.copy(mat).invert();
   for(const q of cuts){
    local.copy(q).applyMatrix4(inverse);
    const tris=capGeometry(p.g,local);
    if(!tris.length)continue;
    // Poché is opaque even for the thin cut edge of a transparent pane.
    color.set(p.glazed?0x60939c:p.c).multiplyScalar(.54+.23*Math.abs(q.normal.y));
    const edges=new Map(),key=v=>Math.round(v.x*1e5)+','+Math.round(v.y*1e5)+','+Math.round(v.z*1e5);
    for(let j=0;j<tris.length;j+=9){
     let poly=[0,3,6].map(i=>new T.Vector3().fromArray(tris,j+i).applyMatrix4(mat));
     for(const other of cuts)if(other!==q&&poly.length)poly=trim(poly,other);
     if(poly.length<3)continue;
     for(let k=2;k<poly.length;k++){
      for(const pt of [poly[0],poly[k-1],poly[k]]){
       vertices.push(pt.x,pt.y,pt.z);colors.push(color.r,color.g,color.b);
      }
     }
     let a=poly.at(-1),ka=key(a);
     for(const b of poly){
      const kb=key(b),id=ka<kb?ka+';'+kb:kb+';'+ka;
      if(ka!==kb&&!edges.delete(id))edges.set(id,[a,b]);
      a=b;ka=kb;
     }
    }
    for(const [a,b] of edges.values())outline.push(a.x,a.y,a.z,b.x,b.y,b.z);
   }
  }
  if(!vertices.length)return [];
  const geom=new T.BufferGeometry(),edge=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  edge.setAttribute('position',new T.Float32BufferAttribute(outline,3));
  const solid=new T.Mesh(geom,fill),line=new T.LineSegments(edge,stroke);
  solid.renderOrder=-1;line.renderOrder=1;
  root.add(solid,line);
  return [solid,line];
 }
 draw(f.parts,0);
 let dynamic=[],distance;
 root.userData.spread=d=>{
  if(d===distance||!moving.length)return;
  discard(dynamic);distance=d;dynamic=draw(moving,d,true);
 };
 root.userData.spread(0);
 root.userData.dispose=()=>{discard([...root.children]);fill.dispose();stroke.dispose();root.removeFromParent()};
 return root;
}
