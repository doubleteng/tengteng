import * as T from '../../lib/three.module.min.js';
import {v,steel} from './fabric.js?v=precision3';

// Intersect the installed solids with z=z0. Clipped outlines are also the
// boundaries used to terminate ray segments in the section drawing.
export function section(f,u){
 const offset=({'Reading carrel':.22,'Glass block panel':.125,'Timber roof clerestory':.103,'Channel glass lens':.08})[u.title]||.005;
 const z=u.origin.z+u.W*offset;
 const segments=[],poche=[],outline=[];
 const points=[v(),v(),v()];
 for(const p of f.parts){
  if(!p.g.boundingBox)p.g.computeBoundingBox();
  const b=p.g.boundingBox.clone().applyMatrix4(p.m);
  if(b.max.z<z||b.min.z>z)continue;
  const a=p.g.attributes.position,ix=p.g.index,hits=[];
  for(let j=0;j<(ix?ix.count:a.count);j+=3){
   for(let k=0;k<3;k++)points[k].fromBufferAttribute(a,ix?ix.getX(j+k):j+k).applyMatrix4(p.m);
   const cut=[];
   for(let k=0;k<3;k++){
    const A=points[k],B=points[(k+1)%3];
    if((A.z>z)!==(B.z>z))cut.push(A.clone().lerp(B,(z-A.z)/(B.z-A.z)));
   }
   if(cut.length!==2||cut[0].distanceToSquared(cut[1])<1e-13)continue;
   const [A,B]=cut;
   if(!p.glazed){
    segments.push([A,B,p]);hits.push(A,B);
    outline.push(A.x,A.y,z+.003,B.x,B.y,z+.003);
   }
  }
  if(hits.length&&p.g.type==='BoxGeometry'){
   const c=hits.reduce((a,b)=>a.add(b),v()).multiplyScalar(1/hits.length);
   for(let j=0;j<hits.length;j+=2)poche.push(c.x,c.y,z+.001,hits[j].x,hits[j].y,z+.001,hits[j+1].x,hits[j+1].y,z+.001);
  }
 }
 const group=new T.Group();
 function geom(pos){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));return g;
 }
 group.add(new T.Mesh(geom(poche),new T.MeshBasicMaterial({color:0x344748,side:T.DoubleSide})));
 group.add(new T.LineSegments(geom(outline),new T.LineBasicMaterial({color:0x202e32})));
 function stop(A,B){
  let t=1;
  const dx=B.x-A.x,dy=B.y-A.y;
  for(const [P,Q] of segments){
   const ex=Q.x-P.x,ey=Q.y-P.y,det=dx*ey-dy*ex;
   if(Math.abs(det)<1e-8)continue;
   const x=P.x-A.x,y=P.y-A.y,s=(x*ey-y*ex)/det,r=(x*dy-y*dx)/det;
   if(s>.0005&&s<t&&r>=0&&r<=1)t=s;
  }
  return A.clone().lerp(B,t);
 }
 return {group,z,stop};
}
const amber=0xe18e05,teal=0x00857a,rad=Math.PI/180;
export function overlay(root,p,f){
 const add=(g,c,x,y,z)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);root.add(m)};
  function path(points,color,r=.025,arrow=true){
    const pts=points.map(a=>v(...a));
    const chain=new T.CurvePath();
    for(let i=1;i<pts.length;i++)chain.add(new T.LineCurve3(pts[i-1],pts[i]));
    const mat=new T.MeshBasicMaterial({color});
    root.add(new T.Mesh(new T.TubeGeometry(chain,Math.max(24,pts.length*3),r,6,false),mat));
    if(arrow){
      const last=pts.at(-1),dir=last.clone().sub(pts.at(-2)).normalize();
      const tip=new T.Mesh(new T.ConeGeometry(3.2*r,8*r,12),mat);
      tip.quaternion.setFromUnitVectors(v(0,1,0),dir);
      tip.position.copy(last).addScaledVector(dir,-2*r);
      root.add(tip);
    }
  }
  function label(txt,x,y,z,size){
    if(typeof document==="undefined")return;
    const cn=document.createElement('canvas');cn.width=cn.height=100;
    const ctx=cn.getContext('2d');ctx.font='bold 74px sans-serif';ctx.fillStyle='#253e42';
    ctx.textAlign='center';ctx.fillText(txt,50,77);
    const o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cn),depthTest:false}));
    o.position.set(x,y,z);o.scale.setScalar(size);o.renderOrder=5;root.add(o);
  }
  function globe(){
    const bounds=f.bounds,sz=bounds.getSize(v()),center=bounds.getCenter(v());
    const R=Math.max(Math.hypot(sz.x,sz.z)*.62,sz.y*1.24);
    const pos=(x,y,z)=>[center.x+x*R,y*R,center.z+z*R];
    path(Array.from({length:121},(_,j)=>pos(Math.sin(j*Math.PI/60),0,Math.cos(j*Math.PI/60))),steel,R*.002,false);
    for(const [letter,x,z] of [['N',0,-1],['E',1,0],['S',0,1],['W',-1,0]]){
      label(letter,...pos(x*1.08,0,z*1.08),R*.098);
    }
    const latitude=p.lat*rad;
    for(const [dec,c] of [[23.44,0xd75624],[0,0xb67b00],[-23.44,0x4786a7]]){
      const d=dec*rad,limit=Math.acos(-Math.tan(latitude)*Math.tan(d));
      const arc=Array.from({length:97},(_,i)=>{
        const h=limit*(i/48-1),a=Math.cos(d)*Math.cos(h);
        return pos(-Math.cos(d)*Math.sin(h),Math.sin(latitude)*Math.sin(d)+Math.cos(latitude)*a,Math.sin(latitude)*a-Math.cos(latitude)*Math.sin(d));
      });
      path(arc,c,R*.004,false);add(new T.SphereGeometry(R*.024,16,10),c,...arc[48],0,false);
    }
  }
 function rays(u,cut){
  const {origin:o,along,normal,L,W}=u;
  const h=o.y,base=u.floor??(p.form==='lens'?-6:0);
  const at=(x,y)=>v(x,y,cut.z+.04),display=a=>[a.x,a.y,cut.z+.045];
  const size=Math.max(3.5,Math.min(12,h-base));
  function ray(a,b,c=teal,check=true){
   const end=check?cut.stop(a,b):b;
   if(a.distanceTo(end)>.093)path([display(a),display(end)],c,size*.0042);
   return end;
  }
  if(u.pv){
   const outer=u.origin.clone().addScaledVector(normal,u.pvFace);
   const start=outer.clone().addScaledVector(normal,2.9);start.y+=.97;
   ray(start,outer,amber);
   const under=u.at(0,-.091),rail=u.at(0,-.44),out=u.at(L*.47,-.44);
   path([under,rail,out].map(display),teal,.03);
   const tag=u.at(.29*L,-.88);
   label('DC',tag.x,tag.y,cut.z+.08,.46);
   return;
  }
  for(const q of (p.form==='grid'?[-.153,.05,.239]:p.form==='vault'?[-.21,-.09,.19]:[-.21,0,.21])){
   const hit=o.clone().addScaledVector(along,L*q);
   const source=hit.clone().addScaledVector(normal,1.75+size*.15);
   source.y+=size*(p.form==='eave' ? .055:.155);source.x-=.32;
   if(p.form==='grid')source.x=hit.x;
   if(p.form==='lantern'){source.x=hit.x+normal.x*.57;source.y=h+3.5}
   const visible=cut.stop(hit,source);
   if(visible.distanceTo(source)>.06){
    source.copy(hit).addScaledVector(normal,.67);source.y+=.24;
    if(cut.stop(hit,source).distanceTo(source)>.06)continue;
   }
   ray(source,hit,amber,false);
   const inner=hit.clone().addScaledVector(normal,p.form==='lantern'?-.075:-.04);
   const side=normal.x>0?-1:1;
   if(p.form==='vault'){
    const sign=q<0?-1:1;
    const mirror=ray(inner,at(o.x+sign*(.18+.16*Math.abs(q)),h-1.7));
    const reflected=ray(mirror,at(o.x+sign*(2.47+q),h-.14));
    ray(reflected,at(o.x+sign*(2.15+q*2.6),base));
   }else if(p.form==='plenum'){
    const b=ray(inner,at(o.x+2.3+q*4,h+.15));
    ray(b,at(b.x+1.7+q*5,base));
   }else if(p.form==='leaf'){
    const a=ray(inner,at(o.x-.18+q,h-2));
    const b=ray(a,at(o.x+.652+q*.038,h-.07));
    ray(b,at(o.x+2.82+q*.15,base));
   }else if(['wave','hall','fold','monitor','lantern','shaft'].includes(p.form)){
    const b=ray(inner,at(o.x+side*(u.reach||4)*1.08,h+.8));
    const run=['hall','wave'].includes(p.form)?2.43+q*4.8:-.69-q*2.1;
    ray(b,at(b.x+side*run,base));
   }else if(p.form==='ridge'){
    const inside=ray(inner,hit.clone().addScaledVector(normal,-.52));
    if(inside.distanceTo(inner)>.42)ray(inside,at(inside.x+q*3,base));
   }else if(p.form==='reveal'){
    ray(inner,at(o.x+.83+q,h-L*.46));
   }else{
    const run=(Math.abs(normal.x)>.9?5:1.55)+q*4;
    ray(inner,at(o.x+side*run,base));
   }
  }
 }
 function assembly(u,d){
  const pts=[];
  for(const pair of u.guides||[]){
   pts.push(pair[0],pair[1].clone().addScaledVector(u.normal,5*d));
  }
  if(!pts.length)for(const s of [-1,1])pts.push(u.at(.39*u.L*s,-.19),u.at(.39*u.L*s,5*d));
  const g=new T.BufferGeometry().setFromPoints(pts);
  const lines=new T.LineSegments(g,new T.LineDashedMaterial({color:0x394c50,dashSize:.059,gapSize:.039}));
  lines.computeLineDistances();root.add(lines);
  const s=u.along.y<0?1:-1;
  const r=.29*u.W,t=u.L/2;
  path([u.at(s*t*.32,d*3+.114,r),u.at(s*(t+.12),d*3+.097,r),u.at(s*(t+.21),d*3-.17,r)].map(a=>a.toArray()),0x187aa8,.013);
 }
 return {globe,rays,assembly};
}
