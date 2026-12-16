// Building coordinates in metres, y up. Every part keeps its installed transform.
// The same vertex intervals are picked, sectioned and displaced at all scales.
import * as T from '../../lib/three.module.min.js';
export const v=(...a)=>new T.Vector3(...a);
export const stone=0xd7d0bf,white=0xf4f1e7,steel=0x42565b,alu=0x9aabad,
 wood=0xbb8755,brick=0xa86349,glass=0x84bfc9,blue=0x2d516c,seal=0x263435,
 gold=0xe4a737,ins=0xe2bc77,grey=0x9b9f97;
const cube=new T.BoxGeometry(),pin=new T.CylinderGeometry(.5,.5,1,6),unitScale=v(1,1,1);
const templates=new WeakMap();
function shape(g){
 if(!templates.has(g)){
  const edge=new T.EdgesGeometry(g,28);
  templates.set(g,[g.index?g.toNonIndexed():g,edge]);
 }
 return templates.get(g);
}
export function fabric(){
 const parts=[],units=[],building=new T.Group(),batches=[],bounds=new T.Box3();
 function solid(g,c,center,scale=unitScale,rotation=new T.Quaternion(),u=null,layer=0,edge=true){
  const m=new T.Matrix4().compose(center,rotation,scale);
  const item={g,c,m,u,layer,edge,glazed:c===glass||!!(u?.color===c&&layer===3)};
  parts.push(item);
  if(u)u.parts.push(item);
  return item;
 }
 function box(x,y,z,w,h,d,c=stone,a=0,u=null,l=0,edge=true){
  if(Math.min(w,h,d)<.0001)return;
  return solid(cube,c,v(x,y,z),v(w,h,d),new T.Quaternion().setFromAxisAngle(v(0,0,1),a),u,l,edge);
 }
 function span(x,y,X,Y,z,t,d,c,u,l,edge=true){
  return box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),t,d,c,Math.atan2(Y-y,X-x),u,l,edge);
 }
 function strut(a,b,w,c=steel,u,l){
  const dir=b.clone().sub(a);
  return solid(cube,c,a.clone().lerp(b,.5),v(w,dir.length(),w),new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()),u,l);
 }
 function aperture(title,x,y,z,L,W,a,options={}){
  const normal=v(-Math.sin(a),Math.cos(a),0),along=v(Math.cos(a),Math.sin(a),0);
  const origin=v(x,y,z),at=(s=0,h=0,r=0)=>origin.clone().addScaledVector(along,s).addScaledVector(normal,h).add(v(0,0,r));
  const u={title,origin,normal,along,L,W,a,at,parts:[],id:units.length,...options};
  units.push(u);
  u.B=(s,h,r,len,t,d,c,l=0,edge=true)=>box(...at(s,h,r),len,t,d,c,a,u,l,edge);
  u.bolt=(s,h,r,len=.15,d=.024,layer=5)=>{
   const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),normal);
   solid(pin,steel,at(s,h-len/2,r),v(d,len,d),q,u,layer,false);
   solid(pin,alu,at(s,h+.012,r),v(d*2,.024,d*2),q,u,layer);
   (u.guides??=[]).push([at(s,h-len,r),at(s,h+.024,r)]);
  };
  return u;
 }
 function bake(){
  for(const transparent of [false,true]){
   const list=parts.filter(p=>p.glazed===transparent);
   if(!list.length)continue;
   for(const lines of [false,true]){
    let n=0;
    for(const p of list){
     if(lines&&!p.edge)continue;
     n+=shape(p.g)[+lines].attributes.position.count;
    }
    const pos=new Float32Array(n*3),colors=lines?null:new Float32Array(n*3);
    const ids=lines?null:new Int32Array(n/3).fill(-1);
    const pt=v(),col=new T.Color();
    let cursor=0;
    for(const p of list){
     if(lines&&!p.edge)continue;
     const attr=shape(p.g)[+lines].attributes.position,start=cursor;
     col.set(p.c);
     for(let j=0;j<attr.count;j++){
      pt.fromBufferAttribute(attr,j).applyMatrix4(p.m);
      pt.toArray(pos,cursor);
      if(!lines){bounds.expandByPoint(pt);col.toArray(colors,cursor)}
      cursor+=3;
     }
     if(p.u){
      if(ids)ids.fill(p.u.id,start/9,cursor/9);
      (p.ranges??=[]).push({start,end:cursor,pos,colors});
     }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos,3));
    if(colors)g.setAttribute('color',new T.BufferAttribute(colors,3));
    if(!lines)g.computeVertexNormals();
    const o=lines?new T.LineSegments(g,new T.LineBasicMaterial({color:0x243b41,transparent:true,opacity:transparent ? .4:.52,depthWrite:false})):
     new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,transparent,depthWrite:!transparent,opacity:transparent ? .44:1,roughness:.78,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
    o.frustumCulled=false;o.userData.ids=ids;
    batches.push(o);building.add(o);
   }
  }
  for(const u of units)for(const p of u.parts)for(const r of p.ranges||[])if(p.layer)r.home=r.pos.slice(r.start,r.end);
 }
 function shift(u,d){
  if(!u)return;
  for(const p of u.parts){
   if(!p.layer)continue;
   const offset=u.normal.clone().multiplyScalar(p.layer*d);
   for(const {start,end,pos,home} of p.ranges){
    for(let j=start;j<end;j+=3){
     pos[j]=home[j-start]+offset.x;pos[j+1]=home[j-start+1]+offset.y;pos[j+2]=home[j-start+2]+offset.z;
    }
   }
  }
  for(const m of batches){
   const attr=m.geometry.attributes.position;
   attr.needsUpdate=true;
   if(m.isMesh&&m.geometry.boundingSphere)m.geometry.boundingSphere.radius=Math.max(m.geometry.boundingSphere.radius,bounds.getSize(v()).length()+5);
  }
 }
 function highlight(u,on){
  const col=new T.Color(),accent=new T.Color(gold);
  for(const p of u.parts){
   if(!p.layer)continue;
   col.set(p.c);
   if(on)col.lerp(accent,p.layer===3?1:.53);
   for(const {colors,start,end} of p.ranges)if(colors)for(let j=start;j<end;j+=3)col.toArray(colors,j);
  }
  for(const m of batches)if(m.geometry.attributes.color)m.geometry.attributes.color.needsUpdate=true;
 }
 return {parts,units,batches,building,bounds,solid,box,span,strut,aperture,bake,shift,highlight};
}
// The glazing overlaps the bearing strips. The outboard cap screw passes
// through the central race, outside the glass bite on all four sides.
export function frame(u,material=glass,sub=steel){
 const {L,W,B,bolt}=u;
 const b=Math.min(.072,L*.112,W*.108),bite=.24*b;
 const clearance=b-bite,ply=material===glass?glass:material;
 const rim=(width,offset,height,depth,c,layer)=>{
  for(const s of [-1,1]){
   B(s*(L/2-offset-width/2),height,0,width,depth,W-offset*2,c,layer);
   B(0,height,s*(W/2-offset-width/2),L-2*(offset+width),depth,width,c,layer);
  }
 };
 rim(b,0,-.13825,.1725,sub,1);
 rim(bite,clearance,-.046,.012,seal,2);
 rim(.31*b,.19*b,-.0055,.093,sub,1);
 // A continuous sealed spacer closes the cavity between the lites.
 B(0,-.035,0,L-2*clearance,.010,W-2*clearance,glass,3);
 rim(.012,clearance,-.012,.036,seal,3);
 B(0,.012,0,L-2*clearance,.012,W-2*clearance,ply,3);
 rim(bite,clearance,.0285,.021,seal,4);
 rim(b,0,.046,.014,alu,4);
 rim(b*.86,b*.07,.060,.014,sub,4);
 for(const side of [-1,1])for(const d of [-1,1]){
  bolt(side*(L/2-.346*b),.067,d*(W*.31),.196,Math.min(.016,b*.27));
 }
 u.bite=bite;
}
export function room(f,x,z,w,d,h,levels=1,c=stone,open=false,sideWindows=false){
 const {box}=f;
 const ht=h/levels;
 for(let k=0;k<levels;k++){
  const y=k*ht;
  box(x,y+.1,z,w,.2,d,stone);
  for(const s of [-1,1]){
   const edge=z+s*(d/2-.125),width=w-.52;
   const count=Math.ceil(width/2),pitch=(width-.072)/count;
   const clear=ht-.8;
   for(let j=0;j<=count;j++){
    const cx=x+pitch*(j-count/2);
    box(cx,y+.2+clear/2,edge,.072,clear,.214,steel);
    if(j===count)continue;
    box(cx+pitch/2,y+.2+clear/2,edge,pitch-.072,clear,.028,glass);
    box(cx+pitch/2,y+.2+clear*.72,edge+s*.052,pitch-.072,.056,.076,steel);
   }
   box(x,y+ht-.3,edge,width,.6,.25,c);
   const side=x+s*(w/2-.13);
   if(!sideWindows)box(side,y+.1+ht/2,z,.26,ht-.2,d,c);
   else{
    const bays=Math.ceil(d/2.25),pitch=(d-.24)/bays;
    box(side,y+.55,z,.26,.7,d,c);
    box(side,y+ht-.34,z,.26,.68,d,c);
    for(let i=0;i<=bays;i++){
     const Z=z+pitch*(i-bays/2);
     box(side,y+.11+ht/2,Z,.26,ht-1.58,.24,c);
     if(i<bays)box(side,y+.11+ht/2,Z+pitch/2,.032,ht-1.58,pitch-.24,glass);
    }
   }
  }
 }
 if(!open)box(x,h+.12,z,w,.24,d,grey);
}
