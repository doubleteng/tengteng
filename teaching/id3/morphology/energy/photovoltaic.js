import * as T from '../../lib/three.module.min.js';
import {v,steel,alu,glass,blue,seal,grey} from './fabric.js?v=build6';

// One reusable face set per cell layout. The negative spaces in glass/glass
// laminates remain transparent through both plies.
const sets=new Map();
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
 const clips=id===25||id===34;
 const margin=patio?.016:clips?.012:blade?.016:film||scale?.002:.035;
 const x=L-2*margin,z=W-2*margin;
 B(0,patio?-.004175:-.005,0,x,patio?.00635:.008,z,clear?glass:id===34?0x171a1c:film?seal:0x9ca8aa,3,false);
 const cells=patio?matrix(11,6,.816):id===34?matrix(4,9,.955):id===29?matrix(12,8,.975):film?matrix(28,2,.965):scale?matrix(3,3,.988):blade?matrix(1,13,.91):clear?matrix(8,6,.76):matrix(10,6,.957);
 f.solid(cells,id===34?0x1b1d20:scale?0x436674:film?0x303948:blue,at(),v(x-.01,1,z-.01),new T.Quaternion().setFromAxisAngle(v(0,0,1),a),u,3,false);
 B(0,patio?.004175:.004,0,x,patio?.00635:.006,z,glass,3);
 u.pvFace=patio?.00735:.007;
 if(id===34){
  // OPUS west section. Face screws enter the rail in the open module joint.
  // Front plates and spacing follow the study grid where the section is silent.
  const wall=title==='Façade PV screen';
  for(const s of [-1,1])for(const t of [-1,1]){
   const z=t*(W/2-(wall?.0355:.031)),a=s*(L/2-.031);
   B(a,-.01,z,.032,.002,.056,seal,2);
   B(a,.008,z,.032,.002,.056,seal,4);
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
   B(0,-.036,s*(W/2-.026),L*.68,.022,.052,alu,3);
   B(0,.012,s*(W-margin)/2,L*.64,.01,margin,alu,4);
   for(const t of [-1,1])u.bolt(t*.25*L,.017,s*(W-margin)/2,.064,.009);
  }
  // Bearings are horizontal in the installed roof, independent of blade angle.
  const {x:X,y:Y,z:Z}=u.origin;
  for(const t of [-1,1]){
   const a=at(0,-.036,t*W/2);
   f.strut(a,a.clone().add(v(0,0,t*.012)),.021,steel,u,3);
  }
  for(const s of [-1,1])f.box(X,Y-.157,Z+s*(W/2+.00855),.082,.366,.0171,steel,0,u,1);
  return;
 }
 const back=scale||film?-.071:-.009;
 B(0,back-.036,0,.21,.072,.135,seal,scale||film?2:3);
 B(.084,back-.064,-.135,.019,.016,.135,seal,scale||film?2:3);
 if(film)for(const t of [-1,1]){
  B(t*L/4,.0005,0,.008,.001,W-.02,seal,3,false);
  B(0,.0005,t*W/4,L-.02,.001,.008,seal,3,false);
 }
 if(scale||film){
  B(0,-.017,0,L,.016,W,seal,3);
  B(0,-.048,0,L-.168,.046,W,grey,2);
 }else if(!clips)for(const s of [-1,1]){
  B(s*(L-margin)/2,-.018,0,margin,.05,W,alu,3);
  B(0,-.018,s*(W-margin)/2,x,.05,margin,alu,3);
 }
 for(const s of [-1,1]){
  const edge=s*(L/2-.042),top=film||scale?-.037:-.043;
  B(edge,(-.139+top)/2,0,.084,.139+top,W,alu,2);
  // Two separated seats transfer bearing to the transverse girts.
  for(const t of [-1,1]){
   const r=t*(W/2-.03);
   const depth=id===29&&u.origin.x>-16.2&&u.origin.x<24.3&&Math.abs(u.origin.z)<12.42?.239:id===23?.32*Math.cos(a):id===24?.29:.43*Math.cos(a)-.095;
   if(title==='Racked rooftop module'){
    const tip=at(edge,-.139,r);
    const base=u.origin.y-(id===32?.57:.565);
    f.box(tip.x,(base+tip.y)/2,tip.z,.068,tip.y-base,.06,steel,0,u,1);
   }else if(title==='Façade PV screen')B(edge,-.237,r,.077,.196,.06,steel,1);
   else if(title==='Entrance canopy')B(edge,-.234,r,.077,.19,.06,steel,1);
   else B(edge,-(depth+.139)/2,r,.077,depth-.139,.06,steel,1);
   if(clips){
    // The retaining fastener sits in the open joint. The two pads
    // isolate the frameless laminate from the aluminium on either side.
    const pad=s*(L/2-.036);
    B(s*(L/2-.032),-.029,r,.064,.028,.058,alu,2);
    B(pad,-.012,r,.042,.006,.056,seal,2);
    B(pad,.010,r,.042,.006,.056,seal,4);
    B(s*(L/2-.028),.019,r,.066,.012,.058,alu,4);
    u.bolt(s*(L/2-.005),.025,r,.127,.008);
   }else if(!film&&!scale){
    B(s*(L/2-.019),.013,r,.038,.012,.058,steel,4);
    u.bolt(s*(L/2-.016),.019,r,.127,.012);
   }else{
    B(edge,-.031,r,.058,.012,.056,steel,4);
    u.bolt(edge,-.025,r,.135,.014);
   }
  }
 }
}
