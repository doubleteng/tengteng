import * as T from '../../lib/three.module.min.js';
import {v,steel,alu,glass,blue,seal,grey} from './fabric.js?v=trim8';

// One reusable face set per cell layout. The negative spaces in glass/glass
// laminates remain transparent through both plies.
const sets=new Map();
const stud=new T.CylinderGeometry(.5,.5,1,8);
// A vertical post needs a horizontal foot and an inclined head. Keep its
// transform centred on the two bearing points used in the load route.
const rackHeads=new Map();
function rackHead(post,a){
 const rise=post.m.elements[0]*Math.tan(a)/post.m.elements[5];
 const key=rise.toFixed(10);
 if(!rackHeads.has(key)){
  const g=post.g.clone(),p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,.5+p.getX(i)*rise);
  g.computeVertexNormals();
  rackHeads.set(key,g);
 }
 post.g=rackHeads.get(key);
}
function matrix(nx,nz,fill){
 const key=[nx,nz,fill].join('/');
 if(!sets.has(key)){
  const vertices=[];
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const x=(i+.5)/nx-.5,z=(j+.5)/nz-.5,a=fill/(2*nx),b=fill/(2*nz);
   vertices.push(x-a,0,z-b,x-a,0,z+b,x+a,0,z+b,x-a,0,z-b,x+a,0,z+b,x+a,0,z-b);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  sets.set(key,g);
 }
 return sets.get(key);
}
export function photovoltaic(f,u,id){
 const {B,L,W,a,at,title}=u;
 const blade=id===30,film=id===36,scale=id===26;
 const patio=title==='Terrace PV glazing';
 const clear=blade||id===25||patio;
 const clips=id===25||id===34,skin=film||scale;
 const margin=patio?.016:clips?.012:blade?.016:skin?.002:.035;
 const x=L-2*margin,z=W-2*margin;
 const ply=skin?5:3,q=new T.Quaternion().setFromAxisAngle(v(0,0,1),a);
 B(0,patio?-.004175:-.005,0,x,patio?.00635:.008,z,clear?glass:id===34?0x171a1c:film?seal:0x9ca8aa,ply,false);
 const cells=patio?matrix(11,6,.816):id===34?matrix(4,9,.955):id===29?matrix(12,8,.975):film?matrix(28,2,.965):scale?matrix(3,3,.988):blade?matrix(1,13,.91):clear?matrix(8,6,.76):matrix(10,6,.957);
 // The Dragonscale insert has a native 6 mm relief. Fit it in the same
 // two-millimetre encapsulant gap as the flat cells without piercing a ply.
 f.solid(cells,id===34?0x1b1d20:scale?0x436674:film?0x303948:blue,at(),v(x-.01,scale?1/3:1,z-.01),q,u,ply,false);
 B(0,patio?.004175:.004,0,x,patio?.00635:.006,z,glass,ply);
 u.pvFace=patio?.00735:.007;
 if(id===34){
  // OPUS west section. Face screws enter the rail in the open module joint.
  // Front plates and spacing follow the study grid where the section is silent.
  const wall=title==='Façade PV screen';
  for(const s of [-1,1])for(const t of [-1,1]){
   const inset=wall?.0355:.031,z=t*(W/2-inset),a=s*(L/2-.031);
   const pad=2*(inset-margin-.001);
   B(a,-.01,z,.032,.002,pad,seal,2);
   B(a,.008,z,.032,.002,pad,seal,4);
   B(s*(L/2-.022),.012,z,.055,.006,.058,0x242b2c,4);
   u.bolt(s*(L/2-.005),.015,z,.089,.008);
  }
  u.layers=wall?['Insulated timber wall and OSB','Membrane and Schletter rail','Opaque Ertex glass','Screw and retainer']:['Insulated rafters and sheathing','Bitumen and timber batten','Opaque Ertex glass','Screw and retainer'];
  return;
 }
 if(blade){
  for(const s of [-1,1]){
   B(s*(L-margin)/2,-.009,0,margin,.032,W,steel,3);
   B(0,-.009,s*(W-margin)/2,x,.032,margin,steel,3);
   // Recess the centre of the bearing under each blade end. The pivot
   // bridges the recess to the upright and leaves both bolt lands intact.
   const half=L*.34,land=half-.018;
   B(0,-.036,s*(W/2-.032),2*half,.022,.04,alu,3);
   for(const t of [-1,1])B(t*(half-land/2),-.036,s*(W/2-.006),land,.022,.012,alu,3);
   f.solid(stud,steel,at(0,-.036,s*(W/2-.006)),v(.021,.012,.021),
    new T.Quaternion().setFromAxisAngle(v(1,0,0),Math.PI/2),u,3);
   B(0,.012,s*(W-margin)/2,L*.64,.01,margin,alu,4);
   for(const t of [-1,1])u.bolt(t*.25*L,.017,s*(W-margin)/2,.064,.008);
  }
  // Bearings are horizontal in the installed roof, independent of blade angle.
  const {x:X,y:Y,z:Z}=u.origin;
  for(const s of [-1,1])f.box(X,Y-.157,Z+s*(W/2+.00855),.082,.366,.0171,steel,0,u,1);
  return;
 }
 // Fit the junction box and gland between the rails even at a fan tip.
 const back=skin?-.071:patio?-.00735:-.009;
 const width=Math.min(.21,L-.178),depth=Math.min(.135,(W-.02)/3);
 B(0,back-.036,0,width,.072,depth,seal,skin?2:3);
 B(Math.min(.084,width/2-.011),back-.064,-depth,.019,.016,depth,seal,skin?2:3);
 if(film)for(const t of [-1,1]){
  B(t*L/4,.0005,0,.008,.001,W-.02,seal,ply,false);
  // Butt the transverse separators into the two continuous strips.
  B(0,.0005,t*W/4,L/2-.008,.001,.008,seal,ply,false);
  const end=L/4-.014;
  for(const s of [-1,1])B(s*(L/4+.004+end/2),.0005,t*W/4,end,.001,.008,seal,ply,false);
 }
 if(skin){
  u.guideLayer=2.5;
  B(0,-.017,0,L,.016,W,seal,3);
  B(0,-.048,0,L-.168,.046,W,grey,2);
 }else if(!clips)for(const s of [-1,1]){
  const h=(u.pvFace-.043)/2,height=u.pvFace+.043;
  B(s*(L-margin)/2,h,0,margin,height,W,alu,3);
  B(0,h,s*(W-margin)/2,x,height,margin,alu,3);
 }
 for(const s of [-1,1]){
  const edge=s*(L/2-.042),top=skin?-.037:-.043;
  B(edge,(-.139+top)/2,0,.084,.139+top,W,alu,2);
  // Two separated seats transfer bearing to the transverse girts.
  for(const t of [-1,1]){
   const r=t*(W/2-.03);
   const depth=id===29&&u.origin.x>-16.2&&u.origin.x<24.3&&Math.abs(u.origin.z)<12.42?.239:id===23?.32*Math.cos(a):id===24?.29:.43*Math.cos(a)-.095;
   if(title==='Racked rooftop module'){
    const tip=at(edge,-.139,r);
    const base=u.origin.y-(u.rackOffset??0)-(id===32?.57:.565);
    const post=f.box(tip.x,(base+tip.y)/2,tip.z,.068,tip.y-base,.06,steel,0,u,1);
    rackHead(post,a);
   }else if(title==='Façade PV screen')B(edge,-.237,r,.077,.196,.06,steel,1);
   else if(title==='Entrance canopy')B(edge,-.234,r,.077,.19,.06,steel,1);
   else B(edge,-(depth+.139)/2,r,.077,depth-.139,.06,steel,1);
   if(clips){
    // The retaining fastener sits in the open joint. The two pads
    // isolate the frameless laminate from the aluminium on either side.
    const pad=s*(L/2-.036);
    B(s*(L/2-.032),-.029,r,.064,.028,.058,alu,2);
    B(pad,-.012,r,.042,.006,.034,seal,2);
    B(pad,.010,r,.042,.006,.034,seal,4);
    B(s*(L/2-.028),.019,r,.066,.012,.058,alu,4);
    u.bolt(s*(L/2-.005),.025,r,.127,.008);
   }else if(!skin){
    // The terrace laminate has only a 16 mm frame. Centre the shank on
    // the actual section so it misses the glazing and bears on the rail.
    const center=s*(L-margin)/2;
    B(center,u.pvFace+.006,r,margin,.012,.058,steel,4);
    u.bolt(center,u.pvFace+.012,r,.127,patio?.008:.012);
   }else{
    // Rear plates with captive studs occupy the 12 mm rebate above the
    // rail. Stop inside the rail, before the shoe. Withdraw the stud with
    // its plate, behind the seal and the unperforated solar skin.
    B(edge,-.031,r,.058,.012,.056,steel,u.guideLayer);
    f.solid(stud,steel,at(edge,-.082,r),v(.014,.09,.014),q,u,u.guideLayer,false);
    (u.guides??=[]).push([at(edge,-.127,r),at(edge,-.025,r)]);
   }
  }
 }
}
