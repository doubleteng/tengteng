import {site} from './sites.js?v=build6';
import * as T from '../../lib/three.module.min.js';
import {v,steel} from './fabric.js?v=trim8';

// Section follows the selected opening, including clerestories on return walls.
export function sectionPlane(u){
 const axis=Math.abs(u.normal.z)>.8?'x':'z';
 const offset=({'Reading carrel':.22,'Glass block panel':.125,'Timber roof clerestory':.103,'Channel glass lens':.08})[u.title]||.005;
 return {axis,z:u.origin[axis]+u.W*offset};
}
export function section(f,u){
 const {axis,z}=sectionPlane(u);
 const poche=[],outline=[];
 const point=(p,d)=>axis==='z'?[p.x,p.y,z+d]:[z+d,p.y,p.z];
 const points=[v(),v(),v()];
 for(const p of f.parts){
  if(!p.g.boundingBox)p.g.computeBoundingBox();
  const b=p.g.boundingBox.clone().applyMatrix4(p.m);
  if(b.max[axis]<z||b.min[axis]>z)continue;
  const a=p.g.attributes.position,ix=p.g.index,hits=[];
  for(let j=0;j<(ix?ix.count:a.count);j+=3){
   for(let k=0;k<3;k++)points[k].fromBufferAttribute(a,ix?ix.getX(j+k):j+k).applyMatrix4(p.m);
   const cut=[];
   for(let k=0;k<3;k++){
    const A=points[k],B=points[(k+1)%3];
    if((A[axis]>z)!==(B[axis]>z))cut.push(A.clone().lerp(B,(z-A[axis])/(B[axis]-A[axis])));
   }
   if(cut.length!==2||cut[0].distanceToSquared(cut[1])<1e-13)continue;
   const [A,B]=cut;
   if(!p.glazed){
    hits.push(A,B);
    outline.push(...point(A,.003),...point(B,.003));
   }
  }
  if(hits.length&&p.g.type==='BoxGeometry'){
   const c=hits.reduce((a,b)=>a.add(b),v()).multiplyScalar(1/hits.length);
   for(let j=0;j<hits.length;j+=2)poche.push(...point(c,.001),...point(hits[j],.001),...point(hits[j+1],.001));
  }
 }
 const group=new T.Group();
 function geom(pos){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));return g;
 }
 group.add(new T.Mesh(geom(poche),new T.MeshBasicMaterial({color:0x344748,side:T.DoubleSide})));
 group.add(new T.LineSegments(geom(outline),new T.LineBasicMaterial({color:0x202e32})));
 return {group,z,axis};
}
const amber=0xe18e05,teal=0x00857a,rad=Math.PI/180;
export function overlay(root,p,f){
 const add=(g,c,x,y,z)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);root.add(m)};
  function path(points,color,r=.025,arrow=true){
    const pts=points.map(a=>v(...a));
    const chain=new T.CurvePath();
    for(let i=1;i<pts.length;i++)chain.add(new T.LineCurve3(pts[i-1],pts[i]));
    const mat=new T.MeshBasicMaterial({color,depthTest:p.type!=='Photovoltaics'||root.name!=='analysis'});
    const track=new T.Mesh(new T.TubeGeometry(chain,Math.max(24,pts.length*3),r,6,false),mat);
    if(!mat.depthTest){mat.transparent=true;mat.depthWrite=false;track.renderOrder=3}
    root.add(track);
    if(arrow){
      const last=pts.at(-1),dir=last.clone().sub(pts.at(-2)).normalize();
      const tip=new T.Mesh(new T.ConeGeometry(3.2*r,8*r,12),mat);
      tip.quaternion.setFromUnitVectors(v(0,1,0),dir);
      tip.position.copy(last).addScaledVector(dir,-2*r);
      tip.renderOrder=4;root.add(tip);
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
    const {yaw,lat}=site(p.modelId),up=v(0,1,0);
    const pos=(x,y,z)=>v(x,y,z).applyAxisAngle(up,yaw).multiplyScalar(R).add(v(center.x,0,center.z)).toArray();
    path(Array.from({length:121},(_,j)=>pos(Math.sin(j*Math.PI/60),0,Math.cos(j*Math.PI/60))),steel,R*.002,false);
    for(const [letter,x,z] of [['N',0,-1],['E',1,0],['S',0,1],['W',-1,0]]){
      label(letter,...pos(x*1.08,0,z*1.08),R*.098);
    }
    const latitude=lat*rad;
    for(const [dec,c] of [[23.44,0xd75624],[0,0xb67b00],[-23.44,0x4786a7]]){
      const d=dec*rad,limit=Math.acos(-Math.tan(latitude)*Math.tan(d));
      const arc=Array.from({length:97},(_,i)=>{
        const h=limit*(i/48-1),a=Math.cos(d)*Math.cos(h);
        return pos(-Math.cos(d)*Math.sin(h),Math.sin(latitude)*Math.sin(d)+Math.cos(latitude)*a,Math.sin(latitude)*a-Math.cos(latitude)*Math.sin(d));
      });
      path(arc,c,R*.004,false);add(new T.SphereGeometry(R*.024,16,10),c,...arc[48],0,false);
    }
  }
 function rays(u,cut,sun=u.normal,exposure){
  if(!u.pv)return;
  const outer=exposure?.sample||u.at(0,u.pvFace),cos=sun.dot(u.normal);
  const normalEnd=outer.clone().addScaledVector(u.normal,2.4);
  path([outer.toArray(),normalEnd.toArray()],steel,.014,false);
  label('n',...normalEnd,.38);
  if(cos<=0||exposure?.fraction===0)return;
  const start=outer.clone().addScaledVector(sun,3.3);
  path([start.toArray(),outer.toArray()],amber,.034);
  if(cos<.99999){
   const arc=Array.from({length:17},(_,i)=>outer.clone().addScaledVector(u.normal.clone().lerp(sun,i/16).normalize(),1.55).toArray());
   path(arc,amber,.015,false);
  }
  const line=[u.at(0,-.08),u.at(0,-.21),u.at(u.L*.47,-.21),u.at(u.L*.47,-.21,u.W*.56),u.at(u.L*.47,.32,u.W*.56)];
  path(line.map(p=>p.toArray()),teal,.025);
  label('DC',...line.at(-1),.36);
 }
 function assembly(u,d){
  const pts=[];
  for(const pair of u.guides||[]){
   pts.push(pair[0],pair[1].clone().addScaledVector(u.normal,(u.guideLayer??5)*d));
  }
  if(!pts.length)for(const s of [-1,1])pts.push(u.at(.39*u.L*s,-.19),u.at(.39*u.L*s,(u.secondary?3:5)*d));
  const g=new T.BufferGeometry().setFromPoints(pts);
  const lines=new T.LineSegments(g,new T.LineDashedMaterial({color:0x394c50,dashSize:.059,gapSize:.039}));
  lines.computeLineDistances();root.add(lines);
  if(u.pv||u.secondary)return;
  const s=u.along.y<0?1:-1;
  const r=.29*u.W,t=u.L/2;
  path([u.at(s*t*.32,d*3+.114,r),u.at(s*(t+.12),d*3+.097,r),u.at(s*(t+.21),d*3-.17,r)].map(a=>a.toArray()),0x187aa8,.013);
 }
 return {globe,rays,assembly};
}
