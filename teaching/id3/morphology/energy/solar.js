import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,seal,grey} from './fabric.js?v=site5';
import {photovoltaic} from './photovoltaic.js?v=site5';

// Dimensions are in metres. Counts with published totals are conserved, while
// pitches, member sizes and unmeasured grid offsets are study reconstructions.
export function solar(f,id){
 const {box,span,strut,aperture}=f;
 const sides=[-1,1],bronze=0x473933,green=0x345f43;
 const metal=id===37?bronze:id===38?green:id===35?alu:white;
 const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
 function panel(x,y,z,L,W,a=0,title='Roof array'){
  const layers=title==='Façade PV screen'?['Wall bracket','Vertical rail','PV glass','Edge clips']:
   id===36?['Canopy truss','Substrate','Thin-film laminate','Retaining clips']:
   title==='Racked rooftop module'?['Support leg','Inclined rack','PV laminate','Clamps and bolts']:
   ['Bearing shoe','Secondary rails',title==='Terrace PV glazing'?'PV glass':'PV laminate','Clamps and bolts'];
  const u=aperture(title,x,y,z,L,W,a,{pv:true,base:y-.565,tilt:0,layers});
  photovoltaic(f,u,id);
  return u;
 }
 const tube=new T.CylinderGeometry(.5,.5,1,20);
 function post(x,z,base,top,w=.22,round=false){
  if(top<=base+.08)return;
  const foot=w+.21;
  if(!base)box(x,-.12,z,foot+.28,.24,foot+.28,stone);
  box(x,base+.02,z,foot,.04,foot,metal);
  for(const s of sides)for(const t of sides){
   const X=x+s*(w/2+.052),Z=z+t*(w/2+.052);
   box(X,base+.051,Z,.051,.022,.051,steel);
   box(X,base+.074,Z,.023,.024,.023,alu);
  }
  const mid=(top+base+.01)/2,h=top-base-.07;
  if(round)f.solid(tube,metal,v(x,mid,z),v(w,h,w));
  else box(x,mid,z,w,h,w,metal);
  box(x,top-.015,z,w+.11,.03,w+.11,metal);
 }
 // Longitudinal wide flange with the top flange seated under the purlins.
 function girder(x,y,z,d,h=.45,b=.23){
  for(const t of [.012,h-.012])box(x,y-t,z,b,.024,d,metal);
  box(x,y-h/2,z,.02,h-.048,d,metal);
 }
 function framing(xs,zs,z,d,y,base,h=.45,w=.22){
  for(const x of xs){
   const top=y(x);
   girder(x,top,z,d,h);
   for(const Z of zs)post(x,Z,base(x,Z),top-h,w,id===37||id===36);
  }
 }
 // Each row bears on the same two purlins as the module feet.
 function rack(x,y,z,n,m,dx,dz,a,omit=()=>false){
  const drop=id===32?.57:.565;
  for(let j=0;j<=m;j++){
   const Z=z+dz*(j-m/2);
   // Do not carry purlins across the central light well in Chicago.
   if(id===32&&j>14&&j<19){
    box(-9*dx,y-drop-.095,Z,16*dx,.19,.18,metal);
    box(14*dx,y-drop-.095,Z,6*dx,.19,.18,metal);
   }else if(id===35&&(j===0||j===m)){
    box(x,y-drop-.095,Z+(j===0?.04:-.04),n*dx,.19,.085,metal);
   }else box(x,y-drop-.095,Z,n*dx,.19,.18,metal);
   if(j===m)break;
   for(let i=0;i<n;i++)if(!omit(i,j))
    panel(x+dx*(i+.5-n/2),y,Z+dz/2,(dx-.105)/Math.cos(a),dz-.024,a,'Racked rooftop module');
  }
  return y-drop-.19;
 }
 // Each inclined face uses a single eave-to-ridge plane. Project the bearing
 // depth onto its normal, matching the shoe length in photovoltaic.js.
 function plane(x,X,y,Y,z,n,m,d,title,skip=()=>false){
  const a=Math.atan2(Y-y,X-x),L=Math.hypot(X-x,Y-y)/n,dz=d/m;
  for(let j=0;j<=m;j++){
   const Z=z+dz*(j-m/2);
   // Offset the whole purlin in the plane's normal direction. A world-Y
   // translation alone misses the outer shoe on a steep folded edge.
   const sx=.43*Math.sin(a)*Math.cos(a),sy=.43*Math.cos(a)**2;
   // At the restaurant the patio and the short return share one rail.
   if(id!==34&&!(id===33&&title==='Roof array'&&j===m&&x===7))
    span(x+sx,y-sy,X+sx,Y-sy,Z,.19,.18,metal);
   if(j===m)break;
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,px=x+(X-x)*u,py=y+(Y-y)*u;
    if(skip(i,j)){
     span(px-(X-x)/n/2,py-(Y-y)/n/2,px+(X-x)/n/2,py+(Y-y)/n/2,Z+dz/2,.018,dz-.01,glass);
     const shift=.164*Math.sin(a),rise=.164*Math.cos(a);
     span(px+shift-(X-x)/n/2,py-rise-(Y-y)/n/2,px+shift+(X-x)/n/2,py-rise+(Y-y)/n/2,Z,.31,.05,metal);
    }else panel(px,py,Z+dz/2,L-.036,dz-.02,a,title);
   }
  }
  return px=>y+(Y-y)*(px-x)/(X-x)-.43-.095/Math.cos(a);
 }
 // Glazing between the two end mullions. Along Z for the return elevations.
 function windowWall(x,z,len,bottom,top,side=false,c=steel){
  const bays=Math.ceil(len/1.64),pitch=(len-.07)/bays;
  for(let i=0;i<=bays;i++){
   const t=(i-bays/2)*pitch;
   function member(s,y,w,h,d,C){
    if(side)box(x,y,z+s,d,h,w,C);
    else box(x+s,y,z,w,h,d,C);
   }
   member(t,(bottom+top)/2,.07,top-bottom,.16,c);
   if(i===bays)continue;
   const s=t+pitch/2;
   member(s,(bottom+top)/2,pitch-.07,top-bottom,.026,glass);
   for(const level of [bottom+.035,top-.035,bottom+(top-bottom)*.67])
    member(s,level,pitch-.07,.07,.129,c);
  }
 }
 function level(x,z,w,d,b,t,c=steel){
  box(x,b+.1,z,w,.2,d,stone);
  for(const s of sides){
   windowWall(x,z+s*(d/2-.08),w-.32,b+.2,t,false,c);
   windowWall(x+s*(w/2-.08),z,d,b+.2,t,true,c);
  }
 }
 if(id===31){
  // Lower sorting hall, two-storey office strip and the covered outdoor room.
  box(-13,.1,0,54,.2,63,stone);
  for(const s of sides){
   box(-13,3.15,s*31.36,54,5.9,.28,white);
   box(-13,6.47,s*31.36,54,.74,.28,glass);
  }
  box(-39.85,3.52,0,.3,6.64,62.44,white);
  box(-13,6.99,0,54,.3,63,grey);
  for(const x of [-31,-22,-13,-4,5])for(const z of range(-26,26,5))
   box(x,3.52,z,.34,6.64,.34,steel);
  for(const b of [0,4.2])level(27,0,26,63,b,b+4.2,white);
  box(27,8.56,0,26,.32,63,white);
  for(const z of range(-31.3,31.3,25))box(40.12,4.2,z,.24,8.4,.24,white);
  const roof=rack(27,10.32,1,12,44,2.43,1.5,-.195);
  framing(range(15.2,38.8,3),range(-29,29,6),1,66.2,()=>roof,()=>8.72);
  const lower=rack(5,8.75,20.5,7,14,2.45,1.5,-.195);
  framing([-.8,5,10.8],[12.5,20.5,28.5],20.5,21.2,()=>lower,()=>7.14);
  for(let i=0;i<10;i++)box(31.4,2.15,-27+i*5.55,.14,3.9,5.4,stone);
  return;
 }
 if(id===32){
  // Seventeen white steel pergola strips around the planted roof opening.
  const hole=(i,j)=>i>=16&&i<28&&j>=14&&j<19;
  // Dining is north (+X) of the service block. The rack falls toward -X.
  const top=rack(0,9,0,34,33,1.68,1.07,.205,hole);
  const xs=[-27.5,-18.5,-9.5,-1.8,18.6,27.5];
  framing(xs,[-16.05,-5.35,5.35,16.05],0,35.56,()=>top,()=>0,.57,.255);
  for(const z of [-2.675,2.675])box(8.4,top-.27,z,20.17,.54,.28,metal);
  for(const s of sides){
   const z=s*10.21;
   girder(8.4,top,z,14.79,.57);
   for(const Z of [s*5.35,s*16.05])post(8.4,Z,0,top-.57,.255);
  }
  // Continuous glulam roof beams and two CLT fields split at the atrium.
  level(1,0,39,19,0,5.3,alu);
  box(-10,2.75,0,10,5.1,14,0x696761);
  for(const x of range(-17,19,12)){
   if(x<.9||x>15.9)box(x,5.56,0,.22,.52,19.2,wood);
   else for(const s of sides)box(x,5.56,s*6.3,.22,.52,6.6,wood);
  }
  for(const s of sides)box(8.4,5.56,s*2.9,15,.52,.2,wood);
  for(const x of [1.8,15])for(const z of [-2.86,2.86])
   box(x,4.9775,z,.052,.645,.052,steel);
  for(const s of sides){
   box(1,5.93,s*6.4,39.6,.22,6.8,wood);
   box(1,6.11,s*6.4,39.6,.14,6.8,0x778752);
   windowWall(8.4,s*3,15,.2,5.3);
  }
  for(const [x,w] of [[-9.45,18.7],[17.85,3.9]])box(x,5.93,0,w,.22,6,wood);
  box(8.4,4.53,0,14,.25,5.8,wood);
  box(8.4,4.74,0,13.7,.17,5.5,0x748653);
  return;
 }
 if(id===33){
  // The high edge covers the terrace. Opposing low roof falls to a common valley.
  const top=plane(-21,7,11.45,6.55,0,22,37,42.64,'Roof array');
  const back=plane(7,17.8,6.55,8.35,-13.644,12,21,15.352,'Roof array');
  framing([-19.8,-11,-2,6.75],range(-19.76,19.76,4),0,42.84,top,()=>0,.64,.275);
  framing([7.25,16.75],[-19.76,-13.64,-7.6],-13.644,15.352,back,()=>0);
  // The porch is on the short upturn beyond the valley. Clear panel sizes
  // are published. The split into rows follows the proportions of the plan.
  const run=8*2.093/Math.hypot(1,1/6),rise=run/6;
  const patio=plane(7,7+run,6.55,6.55+rise,7.676,8,24,27.288,'Terrace PV glazing');
  framing([7.25,6+run],[-4.9,3,12,20.2],7.676,27.288,patio,()=>0,.64,.245);
  level(-6,0,25,25,0,5.06,steel);
  level(12.1,-13.64,11.2,14.8,0,5.06,steel);
  box(-6,5.2,0,25,.28,25,wood);
  box(12.1,5.2,-13.64,11.2,.28,14.8,wood);
  for(const z of [-19.76,19.76])for(const x of [-19.8,-11]){
   strut(v(x,0,z),v(-30.8-x,top(-30.8-x)-.64,z),.105,metal);
  }
  for(let i=0;i<30;i++){
   box(17.84,.32+i*.16,-13.64,.28,.115,14.8,wood);
   box(-6,.32+i*.16,-12.65,25,.115,.28,wood);
  }
  for(const x of range(-20.8,6.8,92))box(x,top(x)-.7,0,.18,.12,42.6,wood,-.173);
  return;
 }
 if(id===34){
  // The plan and the long section both fold. The short returns admit daylight.
  // 6 bays, 2 x 24 roof panes and 2 x 6 wall panes per bay (split inferred).
  const wallPanel=new T.BoxGeometry();
  const run=Math.sqrt((2*(1.507+.036))**2-.9**2),pitch=run+1.45;
  const depth=24*(.637+.02),w=6*pitch,front=depth/2;
  level(0,0,w-1.5,depth-1.5,0,3.26,seal);
  box(0,3.4,0,w,.28,depth,stone);
  windowWall(0,-front+.12,w,3.54,7.25);
  box(0,3.605,front-.7,w,.13,.48,stone);
  for(const s of sides)windowWall(s*(w/2-.11),0,depth-.46,3.54,7.25,true);
  for(let k=0;k<6;k++){
   const x=(k-3)*pitch,X=x+run,end=x+pitch;
   plane(x,X,8.82,7.92,0,2,24,depth,'Roof array');
   // OPUS, Westfassade M 1:20 (BIPV BW, p. 4). Keep the roof
   // layers continuous across the two modules on each fall.
   const ang=Math.atan2(-.9,run),len=Math.hypot(.9,run);
   function roof(u,h,z,l,t,w,c){
    return box((x+X)/2+u*Math.cos(ang)+h*Math.sin(ang),8.37+u*Math.sin(ang)-h*Math.cos(ang),z,l,t,w,c,ang);
   }
   for(const u of [-(len-.08)/2,0,(len-.08)/2]){
    roof(u,.012,0,.08,.002,depth,seal);
    roof(u,.053,0,.08,.08,depth,wood);
   }
   let off=.093;
   const skin=(t,c)=>{roof(0,off+t/2,0,len,t,depth,c);off+=t};
   skin(.004,seal);skin(.021,wood);
   for(let j=0;j<24;j++){
    const z=-front+(j+.5)*.657;
    roof(0,off+.18,z,len,.36,.12,wood);
    for(const s of sides)roof(0,off+.18,z+s*.19425,len,.36,.2685,0xd8bb7c);
   }
   off+=.36;skin(.0002,seal);skin(.018,wood);skin(.028,0x504c47);
   for(let j=0;j<depth/.07;j++)roof(0,off+.01,-front+(j+.5)*.07,len,.02,.035,wood);
   span(X,7.27,end,8.17,0,.21,depth,wood);
   span(X,7.49,end,8.39,0,.22,depth,0x505254);
   for(const z of [-front+.95,0,front-.95]){
    box(X,5.355,z,.23,3.63,.23,stone);
    box(X,1.73,z,.23,3.06,.23,stone);
   }
   // Apply the same azimuth to the entire wall assembly, its bolts
   // and its local coordinates, so the explosion follows the real normal.
   const yaw=-Math.atan2(run,.9),q=new T.Quaternion().setFromAxisAngle(v(0,1,0),yaw);
   for(let j=0;j<2;j++){
    const s=(j+.5)/2,cx=x+run*s,cz=front+.9*(.5-s);
    for(let r=0;r<6;r++){
     const cy=3.54+(.637+.02)*(r+.5);
     const u=panel(cx,cy,cz,.637,1.507,-Math.PI/2,'Façade PV screen');
     const origin=u.origin;
     const M=new T.Matrix4().makeTranslation(...origin).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-cx,-cy,-cz));
     for(const p of u.parts)p.m.premultiply(M);
     for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(M);
     u.normal.applyQuaternion(q);
     const tangent=v(0,0,1).applyQuaternion(q);
     u.at=(a=0,b=0,c=0)=>origin.clone().addScaledVector(u.along,a).addScaledVector(u.normal,b).addScaledVector(tangent,c);
     if(r===0){
      // Schletter rails run behind the complete six-pane stack. The
      // cavity remains open between the rail webs.
      function backing(h,t,z,w,c){
       f.solid(wallPanel,c,u.at(-1.6425,-h,z),v(t,3.942,w),q);
      }
      for(const sign of sides){
       const off=sign*.718;
       backing(.015,.008,off,.067,alu);
       backing(.051,.064,off,.007,alu);
       backing(.087,.008,off,.067,alu);
       for(let ix=0;ix<6;ix++)strut(u.at(-.657*ix,-.083,off+.018),u.at(-.657*ix,-.197,off+.018),.009,steel);
      }
      const width=1.543;
      backing(.092,.002,0,width,seal);
      backing(.1005,.015,0,width,wood);
      for(const z of [-.718,0,.718])backing(.268,.32,z,.107,wood);
      for(const t of sides)backing(.268,.32,t*.359,.611,0xe2bc77);
      backing(.4281,.0002,0,width,seal);
      backing(.4357,.015,0,width,wood);
     }
    }
   }
   const az=-Math.atan2(.9,1.45);
   f.solid(new T.BoxGeometry(1,1,1),glass,v((X+end)/2,5.51,front),v(Math.hypot(1.45,.9),3.94,.06),new T.Quaternion().setFromAxisAngle(v(0,1,0),az));
   for(const b of [0,3.54])box(x+.6,b+1.58,-2,.15,2.76,5,wood);
  }
  return;
 }
 if(id===35){
  // Three occupied floors above the battery / loading level. Vertical
  // polycarbonate cassettes flank the two-storey glazed recesses.
  const h=12.8,roof=h+.32;
  box(0,-4.08,0,23,.32,48,stone);
  for(const s of sides)box(s*11.32,-1.96,0,.36,3.92,48,stone);
  for(let i=0;i<3;i++)level(0,0,23,48,h*i/3,h*(i+1)/3,alu);
  for(const x of [-9,0,9])for(const z of range(-21,21,6))
   box(x,h/2,z,.36,h,.36,steel);
  for(const s of sides){
   for(let i=0;i<12;i++){
    const z=4*i-22;
    if((i<3&&s<0)||(i>8&&s>0))continue;
    box(s*11.66,8.5,z,.31,8.6,3.98,0xc1c8c7);
    for(let j=0;j<16;j++)box(s*11.832,8.5,z-1.875+j/4,.034,8.6,.028,0xf4f3e9);
   }
   for(let j=0;j<12;j++){
    const x=23*(j-5.5)/12;
    if(s*x>5)continue;
    box(x,8.5,s*24.15,1.9,8.6,.3,0xc1c8c7);
    for(let i=0;i<8;i++)box(x+(i-3.5)*.237,8.5,s*24.318,.036,8.6,.036,white);
   }
   for(let i=0;i<19;i++)box(s*10.16,2.1,2.5*i-22.5,.26,4.2,2.48,stone);
  }
  box(0,h+.16,0,23,.32,48,grey);
  const top=roof+2.9+.56;
  // Staggered edges and an open service bay, 14 banks × 52 less 24.
  const offsets=[-2,-1,0,1,-1,0,1,2,0,1,2,1,0,-1];
  for(let i=0;i<14;i++){
   const z=(i-6.5)*4.12;
   rack(offsets[i]*1.1,top+.755,z,13,4,2.33,1.025,-.19,
    (k,j)=>i===0&&k>11||i===13&&k<1||i===6&&k>=4&&k<8);
  }
  framing([-9,0,9],range(-21,21,6),0,57.9,()=>top,()=>roof,.56,.3);
  for(const x of [-9,0,9])for(const z of range(-21,21,6))
   for(const s of sides)strut(v(x,roof+.58,z),v(x,top-.56,z+3.5*s),.093,alu);
  return;
 }
 if(id===36){
  // Two long wards, the operating block, a transverse gallery and canopy
  // maintenance spines. Each selectable film cassette represents four sheets.
  const d=49*2.36,run=3*(3301/588/(2.36-.02)+.036);
  for(const c of [-18,18]){
   const wall=0xae6742;
   box(c,.12,0,12.4,.24,d-5,stone);
   box(c,3.14,0,12.4,.28,d-5,stone);
   for(const s of sides){
    const x=c+s*6.02;
    for(const z of range(-50,50,10))box(x,2.9,z,.36,5.32,1.44,wall);
    for(let j=0;j<10;j++){
     const z=j*10-45;
     for(const b of [.24,3.28]){
      box(x,b+.43,z,.36,.86,8.56,wall);
      windowWall(x,z,8.56,b+.86,b+2.28,true,alu);
      if(b<1)box(x,2.76,z,.36,.48,8.56,wall);
     }
    }
    for(const t of sides)box(x,2.9,t*(d/2-4.79),.36,5.32,4.58,wall);
    for(const b of [.24,3.28])windowWall(c,s*(d/2-2.61),11.68,b,b+2.52,false,alu);
    span(c,6.58,x,5.68,0,.24,d-5,alu);
    for(const z of range(-52,52,13))span(c,6.39,x,5.49,z,.13,.137,seal);
    const x1=c+s*.94,x2=c+s*(.94+run);
    plane(Math.min(x1,x2),Math.max(x1,x2),8.2,8.2,0,3,49,d,'Roof array');
    // A longitudinal bearing strip picks up the canopy legs over the wall.
    box(x,5.67,0,.39,.22,d-5,alu);
    girder(x1,7.675,0,d+.22,.33);
    girder(x,7.675,0,d+.22,.33);
    for(const z of range(-52,52,13)){
     post(x,z,5.78,7.345,.145,true);
     post(x1,z,6.54,7.345,.127,true);
     strut(v(x1,6.56,z),v(c-s*.94,7.345,z),.061,alu);
    }
    for(const t of sides)post(x,t*(d/2-.45),0,7.345,.15,true);
   }
   box(c,6.69,0,1.73,.1,d,alu);
   for(const z of range(-52,52,13)){
    box(c,7.18,z,1.9,.08,.1,alu);
    f.solid(tube,alu,v(c,7.06,z),v(.76,.64,.76));
   }
  }
  level(0,-38,23.6,18,0,5,brick);
  box(0,5.15,-38,23.6,.3,18,stone);
  for(const z of [-22,20]){
   box(0,.12,z,23.6,.24,3.6,stone);
   box(0,3.34,z,23.6,.18,3.6,white);
   for(const x of [-8,-4,0,4,8])for(const s of sides)post(x,z+1.5*s,.24,3.25,.085,true);
  }
  return;
 }
 if(id===37){
  // Stanford operations pavilion, open stairs and rear tank yard.
  const roof=10.6,w=28*2.4;
  const top=rack(0,roof,0,56,10,1.2,1.91,-.145);
  const xs=range(-31.2,31.2,8);
  framing(xs,[-7.55,1.35,7.55],0,19.34,()=>top,()=>0,.53,.22);
  for(const x of range(-31.2,31.2,8)){
   for(const z of [-7.55,7.55])for(const s of sides)
    strut(v(x,top-1.79,z),v(x+s*1.75,top,z),.082,bronze);
  }
  for(let k=0;k<28;k++){
   const x=(k-13.5)*2.4;
   for(let j=0;j<10;j++)box(x+(j-4.5)*.203,top-.595,0,.173,.13,18.94,wood);
  }
  box(-7,4.14,-3.21,48,.32,10.92,stone);
  for(const z of [-8.4,1.98])windowWall(-7,z,48,4.3,8.49,false,bronze);
  for(const x of [-30.9,16.9])windowWall(x,-3.21,10.22,4.3,8.49,true,bronze);
  box(-7,8.64,-3.21,48,.3,10.92,wood);
  for(const x of [-28,-17,-6,5,16])box(x,6.32,-3.21,.12,4.04,9.87,wood);
  for(const x of [-21,3]){
   const rise=4.3,run=7.8;
   for(let k=0;k<26;k++)box(x,(k+1)*rise/26-.06,2.25+run-(k+.5)*.3,3.42,.12,.3,stone);
   for(const s of sides){
    const a=v(x+s*1.62,0,10.05),b=v(x+s*1.62,rise,2.25);
    strut(a,b,.187,bronze);
    for(let k=0;k<=9;k++)box(...a.clone().lerp(b,k/9).add(v(0,.55,0)),.05,1.1,.05,bronze);
    strut(a.add(v(0,1.1,0)),b.add(v(0,1.1,0)),.05,alu);
   }
  }
  level(0,-40,w,22,0,14,bronze);
  box(0,14.16,-40,w,.32,22,grey);
  for(const x of [-19,0,19]){
   f.solid(tube,0x4c5158,v(x,6.8,-19),v(17,13.6,17));
   f.solid(tube,x===19?0xc05f46:grey,v(x,13.7,-19),v(17,.2,17));
  }
  return;
 }
 if(id===38){
  // Surgical centre. Porous brick courts beneath an independent, green
  // steel canopy. The central tree branches and perimeter arms meet the
  // same longitudinal rails that carry the alternating clear and PV strips.
  const h=3.45,d=25*1.91;
  for(const s of sides){
   const x=s*7.38;
   box(x,.09,0,6.26,.18,d-1.6,stone);
   for(const t of sides){
    const edge=x+t*3.01;
    box(edge,.68,0,.24,1,d-1.6,brick);
    windowWall(edge,0,d-1.6,1.18,2.8,true,steel);
    box(edge,3.06,0,.24,.52,d-1.6,brick);
    box(x,1.75,t*(d/2-.93),5.78,3.14,.26,brick);
   }
   for(const z of range(-19,19,8))box(x,1.75,z,5.78,3.14,.16,brick);
   span(s*4.1,3.42,s*10.63,3.8,0,.17,d-1.3,grey);
   box(s*3.15,2.86,0,2.2,.09,d-1.4,0x328360);
   for(const z of range(-22,22,11))post(s*2.16,z,0,2.815,.06,true);
   const x1=s*.06,x2=s*10.76;
   const y=x=>5.12+.164*Math.abs(x);
   const left=Math.min(x1,x2),right=Math.max(x1,x2);
   const seat=plane(left,right,y(left),y(right),0,10,25,d,'Solar trellis',i=>s<0?i%2===0:i%2===1);
   for(const x of [s*.19,s*3.34,s*6.7,s*10.36])girder(x,seat(x),0,d+.18,.202,.116);
   for(const z of range(-22.92,22.92,6)){
    const fork=v(0,2.94,z),side=v(s*8.22,4.05,z);
    for(const t of sides){
     strut(fork,v(s*3.34,seat(s*3.34)-.202,z+t*2.4),.076,green);
     strut(v(0,4.39,z),v(s*3.34,seat(s*3.34)-.202,z+t*2.4),.043,green);
    }
    strut(fork,v(s*.19,seat(s*.19)-.202,z),.091,green);
    for(const a of [6.7,10.36])strut(side,v(s*a,seat(s*a)-.202,z),.08,green);
    post(s*8.22,z,0,4.07,.115,true);
    if(s>0)post(0,z,0,4.405,.147,true);
   }
  }
  box(0,.09,-17,8.5,.18,10,stone);
  box(0,3.41,-17,8.5,.18,10,grey);
  windowWall(0,-12,8.5,.18,3.32);
  for(let j=0;j<21;j++)for(let i=0;i<24;i++)
   box((i-11.5+(j%2-.5)*.5)*.344,.255+j*.15,-22,.235,.15,.19,brick);
 }
}
