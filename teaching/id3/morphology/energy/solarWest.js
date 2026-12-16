import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,glass,blue,room} from './fabric.js?v=site5';

import {photovoltaic} from './photovoltaic.js?v=site5';

// The module grid indexes both the bearing lines and the roof facets.
export function solarWest(f,id){
 const {box,span,strut,aperture}=f;
 const [n,m,dx,dz,h,rise]=[
  [57,45,2.2,1.25,16,5.486],[40,18,3.5,1.54,0,12],null,
  [10,22,2,1.16,13,3.288],[28,28,37.8/14,37.8/14,10,2.5],[27,24,2,2,8,1.4],
  [10,12,2.3,1.6,0,7.8],[32,29,1.62,1.08,9,2.8],[28,14,3.048,31.6992/14,5,2.08]
 ][id-22];
 const w=n*dx,d=m*dz,X=i=>(i-n/2)*dx,Z=j=>(j-m/2)*dz;
 const is=(...ids)=>ids.includes(id),metal=is(26,28,29)?white:steel;
 const footprints=[];
 function host(x,z,width,depth,levels=1,c=stone,height=h){
  footprints.push({x,z,width,depth,roof:height+.24});
  room(f,x,z,width,depth,height,levels,c,false,is(25,27));
 }
 if(id===22){
  // Roof-plan grid follows the north-east cantilever. The bronze cladding
  // forms horizontal bands with an interrupted glazed atrium between them.
  const bronze=0x97844f;
  host(-27,-8,49,24,4,bronze);host(21,-12,45,16,4,bronze);
  host(-.5,-11,4,14,4,steel);
  for(const [cx,z,L] of [[-27,4,49],[21,-4,45],[-27,-20,49],[21,-20,45]]){
   for(let i=0;i<L;i++){
    const x=cx-L/2+i+.5;
    for(let k=1;k<4;k++){
     const c=[0xb09a61,0x8c8055,0x9e8a57,0xb4a374][(i+3*k)%4];
     const up=z< -5?-1:1;
     box(x,4*k+.52,z+up*.065,.994,2.24,.11,c);
     if((i+3*k)%4===0)box(x,4*k+2.78,z+up*.065,.994,2.26,.11,c);
    }
   }
  }
  // Inclined screen towards the plaza and its two slab-edge supports.
  for(let k=0;k<3;k++){
   const pts=[v(-42,4*k,4),v(-20,4*k,19),v(6,4*k,4)];
   const g=new T.BufferGeometry().setFromPoints(pts);g.setIndex([0,1,2]);f.solid(g,stone,v());
   for(let i=0;i<2;i++){
    const A=pts[i],B=pts[i+1];
    for(let q=0;q<12;q++){
     const a=A.clone().lerp(B,q/12),b=A.clone().lerp(B,(q+1)/12);
     const g=new T.BufferGeometry().setFromPoints([a,b,b.clone().add(v(0,4,0)),a.clone().add(v(0,4,0))]);
     g.setIndex([0,1,2,0,2,3]);f.solid(g,k===0?glass:bronze,v());
     strut(a,a.clone().add(v(0,4,0)),.12,steel);
    }
   }
  }
  for(const i of [8,12,16,20,24,28,32,36,40,44,48]){
   for(let j=0;j<m;j++){
    if(!occupied(i,j))continue;
    const y=h+rise;
    const a=v(X(i),y-.64,Z(j)),b=v(X(i),y-.64,Z(j+1));
    strut(a,b,.23,steel);
    strut(a.clone().add(v(0,.115,0)),b,.091,steel);
   }
  }
  for(const x of [-41,-9,21])for(const z of [-15,-7])box(x,8,z,.38,16,.38,stone);
 }else if(id===23){
  // HB Engineering: the cable loads return to end diaphragms and RC cores.
  for(const s of [-1,1]){
   const H=s===1?89:42,levels=s===1?21:10;
   const width=s===1?40:34,core=s*(w/2+width*.62);
   const tower=s*(w/2+width/2);
   const ht=H/levels;
   box(core,(H-1.12)/2,0,8,H-1.12,12,stone);
   box(core,-.55,0,12,1.1,16,stone);
   for(let l=0;l<levels;l++){
    const step=width*(s===1?.44:.19)*(l/levels)**2;
    const cx=tower+s*step/2,W=width-step;
    const zf=d*(.69-l/levels*.17),y=l*ht;
    box(cx,y+.16,0,W,.32,zf*2,stone);
    for(const t of [-1,1]){
     box(cx,y+ht/2+.16,t*zf,W,ht-.32,.045,glass);
     box(cx+t*(W/2-.026),y+ht/2+.16,0,.052,ht-.32,zf*2,glass);
     for(let j=0;j<=18;j++){
      box(cx+(j/18-.5)*W,y+ht/2,t*zf,.12,ht,.23,alu);
      box(cx+t*W/2,y+ht/2,(j/9-1)*zf,.23,ht,.12,alu);
     }
    }
   }
   box(tower+s*.60,H-.56,0,width-1.2,1.12,d+1.1,stone);
   for(let j=0;j<=m;j++){
    const seat=v(s*w/2,H-1.2,Z(j));
    strut(seat,v(core,H-1.2,Z(j)*.38),.21,steel);
    box(seat.x,H-1.2,seat.z,.6,.61,.57,steel);
    box(seat.x-s*.33,H-1.2,seat.z,.06,.43,.43,alu);
   }
  }
 }else if(id===25){
  host(0,0,w-1.2192,d-1.2192,4,0x464f52);
  for(const t of [-1,1]){
   for(let k=0;k<4;k++){
    const y=(k+.5)*h/4;
    box(t*2.1,y,0,.12,h/4,d-1,white);
    for(let j=0;j<4;j++)box(t*5.8,y,(j-1.5)*6,7.3,h/4,.12,white);
   }
   for(let i=0;i<5;i++)box(t*5.55,h+.335,(i-2)*4.72,7.2,.19,3.59,0x728951);
   for(const j of [2,8,14,20]){
    const H=height(0,j)-h-.765;
    box(t*5,h+.24+H/2,Z(j),6.1,H,.17,0xef8322);
    box(t*5,height(0,j)-.64,Z(j),6.3,.23,.18,0xe1791d);
    for(const q of [-1,1])box(t*5+q*3.05,h+.24+H/2,Z(j),.14,H,.19,0xb65721);
   }
  }
 }else if(id===26){
  // A continuous office plate sits below the four representative roof bays.
  box(0,.11,0,w-.4,.22,d-.4,stone);
  for(const t of [-1,1]){
   box(t*w*.30,5,0,w*.39,.32,d-.65,stone);
   box(0,5,t*d*.30,w*.21,.32,d*.39,stone);
   for(let i=0;i<n;i++){
    const z=Z(i+.5);
    for(const direction of [0,1]){
     const pt=(u,y)=>direction?v(u,y,t*(d/2-.16)):v(t*(w/2-.16),y,u);
     const g=new T.BufferGeometry().setFromPoints([pt(Z(i),0),pt(Z(i+1),0),pt(Z(i+1),height(0,i+1)-.53),pt(Z(i),height(0,i)-.53)]);
     g.setIndex([0,1,2,0,2,3]);f.solid(g,glass,v());
    }
    for(const q of [-.5,0]){
     const x=z+dx*q,H=height(0,i)+(.5+q)*(height(0,i+1)-height(0,i))-.53;
     box(t*(w/2-.16),H/2,x,.17,H,.14,white);
     box(x,H/2,t*(d/2-.16),.14,H,.17,white);
    }
   }
  }
  // Paired primary trusses at the 124 ft bay lines. Each bottom chord
  // returns directly to the column, with a diagonal to each upper node.
  for(const index of [7,21])for(let k=0;k<n;k++)for(const orientation of [0,1]){
   const at=(j,offset)=>orientation?v(X(j),height(j,index)-offset,Z(index)):v(X(index),height(index,j)-offset,Z(j));
   strut(at(k,2.28),at(k+1,2.28),.29,white);
   strut(at(k,.80),at(k+1,.80),.24,white);
   strut(at(k,k%2?.8:2.28),at(k+1,k%2?2.28:.8),.145,white);
   strut(at(k,2.28),at(k,.80),.132,white);
  }
  for(const i of [7,21])for(const j of [7,21]){
   for(const side of [-1,1])for(const end of [-1,1])
    box(X(i)+side*7,2.5,Z(j)+end*7,.39,5,.39,stone);
  }
 }else if(id===27){
  school(f,w,d,h);
  footprints.push({x:0,z:0,width:w-4,depth:d-2,roof:h});
 }else if(id===28){
  for(const t of [-1,1])host(t*(w/2+6),0,12,d*1.6,2,0xb5987e,8);
  const H=3.9;
  box(0,H-.12,-d*.26,w,.24,d*.48,stone);
  for(const t of [-1,1]){
   box(t*w*.32,(H-.24)/2,-d*.05,.25,H-.24,.25,white);
   const entry=v(t*1.55,0,7.2),end=v(t*1.55,H,-d*.02);
   strut(entry,end,.22,white);
   strut(entry.clone().add(v(0,1,0)),end.clone().add(v(0,1,0)),.057,alu);
   for(let i=0;i<=18;i++)box(...entry.clone().lerp(end,i/18).add(v(0,.5,0)),.033,1,.033,steel);
   for(let i=1;i<=12;i++){
    const x=t*(1.55+i*(w/2-1.55)/12);
    box(x,H+.52,-d*.02,.038,1.04,.038,steel);
   }
   for(let i=1;i<9;i++)box(t*(1.55+w/2)/2,H+.12*i,-d*.02,w/2-1.55,.022,.022,alu);
  }
  for(let i=0;i<25;i++)box(0,H*(i+1)/25-.05,7.2-(7.2+d*.02)*(i+.5)/25,3.1,.1,(7.2+d*.02)/25,stone);
 }else if(id===29){
  const start=f.parts.length;
  host(4,0,w-12,d-6,2,wood);
  for(const p of f.parts.slice(start))if(p.c===wood&&p.m.elements[12]<-15.65){p.c=glass;p.glazed=true}
  box(-16.07,5.05,0,.12,1.12,d-6,wood);
  box(-16.07,8.47,0,.12,1.06,d-6,wood);
  // Nail-laminated deck over the conditioned space, open trellis outside.
  for(let j=3;j<m-3;j++)for(let i=6;i<31;i++){
   if(i===14&&j>8&&j<20)continue;
   const drop=.287*Math.hypot(1,2.1/w);
   span(X(i),height(i,0)-drop,X(i+1),height(i+1,0)-drop,Z(j+.5),.096,dz-.003,wood);
  }
  for(let i=0;i<6;i++)for(const z of [-9.8,9.8]){
   const x=X(8+4*i);
   for(const level of [0,4.5])box(x,level+2.145,z,.31,3.89,.31,wood);
   if(z>0)for(const y of [4.295,8.795])box(x,y,0,.31,.41,24.6,wood);
  }
  // Connect the west porch to the upper field without terminating
  // individual secondary trusses in mid-air.
  for(const line of [1,8,12,16,20,24,28]){
   const H=height(line,0);
   box(X(line),H-1.17,0,.13,.116,d,white);
   box(X(line),H-.43,0,.12,.122,d,white);
   for(let j=0;j<m;j++){
    strut(v(X(line),H-1.17,Z(j)),v(X(line),H-.43,Z(j+.5)),.074,white);
    strut(v(X(line),H-.43,Z(j+.5)),v(X(line),H-1.17,Z(j+1)),.074,white);
   }
  }
  for(let i=0;i<10;i++)box(-w/2+3+i*.34,.08*(i+1),0,.34,.16*(i+1),d*.62,stone);
  for(let j=-6;j<=6;j++){
   const z=j*1.8;
   box(-15.96,2.32,z,.22,4.24,.12,alu);
   box(-16.08,6.75,z,.10,3.84,.12,alu);
  }
 }else if(id===30){
  piano(f,n,X,w,d,h);
 }
 function height(i,j){
  const a=i/n,b=j/m;
  let y=h+rise;
  if(id===23)y+=.95*Math.sin(a*Math.PI)*((2*b-1)**2-.5)+(a<.38?30:77)*((a-.38)/(a<.38 ? .38:.62))**2;

  if(id===26){
   const tent=t=>1-Math.pow(Math.abs((t*2)%1-.5)*2,.72);
   y+=13.4*(tent(a)+tent(b))*.5;
  }
  if(id===27)y+=.6*a+1.14*Math.max(0,1-Math.abs(a-.335)*3);
  if(id===25)y-=Z(j)*Math.tan(Math.PI/36);
  if(id===28)y+=.075*X(i);
  if(id===29)y+=2.1*a;
  return y;
 }
 function occupied(i,j){
  if(id===22){
   // Coordinates traced against the published roof plan. The nine vents,
   // dogleg services strip and detached roof light remain unobstructed.
   const u=98+516*(i+.5)/n,r=170+231*(j+.5)/m;
   if(!inside(u,r,[[98,239],[104,220],[170,176],[192,170],[279,192],[310,179],[614,179],[614,229],[528,229],[446,313],[406,313],[273,401],[104,254]]))return false;
   for(let k=0;k<9;k++)if(Math.abs(u-165-41.5*k)<11&&Math.abs(r-232)<7)return false;
   if((u>162&&u<186&&r>243&&r<283)||(u>213&&u<231&&r>249&&r<284))return false;
   if((u>223&&u<439&&r>266&&r<276)||(u>313&&u<339&&r>249&&r<271))return false;
   if(u>280&&u<308&&r>318&&r<335)return false;
  }
  if(i<0||i>=n||j<0||j>=m)return false;
  if(id===25&&i===5&&j>=8&&j<15)return false;
  if(id===27&&i>8&&i<18&&j>3&&j<20)return false;
  if(id===26&&j%14===7&&i%14>1&&i%14<12)return false;

  return true;
 }
 // The grid describes the top laminate. Keep girder flanges below
 // the seats. The bridging channels on the slotted and folded roofs
 // have a separate bearing elevation from the flush-mounted arrays.
 const girderDrop=is(25,26,27,28)?.64:.43;
 function truss(i,j){
  const x=X(i),z=Z(j),a=height(i,j)-girderDrop,b=height(i+1,j)-girderDrop;
  if(id===23){
   // The 19 cable runs and the saddles follow the same vertices as the
   // timber deck. Adjacent roof patches share the edge cable.
   const start=v(x,a-.77,z),end=v(x+dx,b-.77,z);
   strut(start,end,.19,steel);
   const tangent=Math.atan2(b-a,dx);
   box(x+dx/2,(a+b)/2-.625,z,.19,.17,.245,alu,tangent);
   return;
  }
  span(x,a,X(i+1),b,z,.19,.176,metal);
  if(id===28&&j%6===0){
   // White flanges flanking a recessed web at the open walk.
   span(x,a-.63,X(i+1),b-.63,z,.12,.32,white);
   span(x,a-.94,X(i+1),b-.94,z,.50,.085,white);
   span(x,a-1.19,X(i+1),b-1.19,z,.071,.32,white);
   span(x,a-.33,X(i+1),b-.33,z,.48,.078,white);
  }
  if(id===29){
   span(x,a-.74,X(i+1),b-.74,z,.1,.1,white);
   span(x,a-.72,x+dx/2,(a+b)/2,z,.068,.068,white);
   span(x+dx/2,(a+b)/2,X(i+1),b-.72,z,.068,.068,white);
  }
 }
 function module(x,y,z,L,W,a,title,tilt=0){
  const u=aperture(title,x,y,z,L,W,a,{pv:true,base:h,tilt,layers:['Primary support','Mounting rails','PV laminate','Clamps and bolts']});
  photovoltaic(f,u,id);
  if(id===23){
   // Standing seams bear against all four feet. Use the same installed
   // plane for the metal and timber layers, including transverse fall.
   const seat=.32*Math.cos(a);
   for(let k=0;k<5;k++){
    const r=(k-2)*(W-.06)/4;
    u.B(0,-seat-.035,r,L,.07,k===0||k===4?.063:.025,alu,0);
   }
   u.B(0,-seat-.081,0,L,.022,W,alu,0);
   u.B(0,-seat-.292,0,L,.40,W,wood,0);
  }else if(is(25,26,27,28)&&title!=='Façade PV screen'){
   const seat=.43*Math.cos(a)-.095;
   for(const t of [-1,1]){
    const r=t*(W/2-.03);
    u.B(0,-seat-.042,r,L,.084,.064,id===28?white:alu,1);
   }
  }
  u.layers=id===23?['Suspended span','Purlin','PV tile','Edge clamps']:

   id===26?['Curved roof','Standing seam support','Solar skin','Edge clips']:
   id===29?['Canopy truss','Secondary rail','PV module','Clamp and bolt']:
   title==='Façade PV screen'?['Stand-off bracket','Vertical rail','PV screen','Clamps']:
   ['Beam','Mounting rails','PV laminate','Clamps and bolts'];
  if(tilt){
   // Preserve the grid line in plan. A double-curved roof patch is a
   // parallelogram, so the transverse direction need not be square to X.
   const cross=v(0,Math.sin(tilt),Math.cos(tilt)),normal=cross.clone().cross(u.along).normalize();
   const mat=new T.Matrix4().makeBasis(u.along,normal,cross)
    .multiply(new T.Matrix4().makeRotationZ(-a));
   mat.setPosition(u.origin.clone().sub(u.origin.clone().applyMatrix4(mat)));
   for(const p of u.parts)p.m.premultiply(mat);
   for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(mat);
   u.normal.copy(normal);
   u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(cross,r);
  }
  return u;
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(!occupied(i,j)){
   if(id===26){
    truss(i,j);
    // The inset clerestory curbs must clear the inward cant of each
    // adjacent PV leg. Return the curb feet to the shared edge girder.
    for(const side of [0,1]){
     const offset=side?-.232:.232;
     const at=k=>height(k,j+side)+(height(k,j+1)-height(k,j))*offset/dz;
     span(X(i),at(i)-.121,X(i+1),at(i+1)-.121,Z(j+side)+offset,.212,.076,steel);
     for(const ratio of [.16,.84]){
      const k=i+ratio;
      const head=at(i)+(at(i+1)-at(i))*ratio;
      const base=height(i,j+side)+(height(i+1,j+side)-height(i,j+side))*ratio;
      strut(v(X(k),head-.21,Z(j+side)+offset),v(X(k),base-girderDrop,Z(j+side)),.073,steel);
     }
    }
    const left=v(X(i),height(i,j),Z(j)),right=v(X(i+1),height(i+1,j),Z(j));
    const dzY=height(i,j+1)-height(i,j);
    const g=new T.BufferGeometry().setFromPoints([v(),right.clone().sub(left),v(dx,dzY+right.y-left.y,dz),v(0,dzY,dz)]);
    g.setIndex([0,2,1,0,3,2]);f.solid(g,glass,left);
   }
   continue;
  }
  const x=X(i),z=Z(j),mid=z+dz/2,ya=(height(i,j)+height(i,j+1))/2,yb=(height(i+1,j)+height(i+1,j+1))/2;
  const tilt=Math.atan2(height(i+.5,j+1)-height(i+.5,j),dz);
  // Resolve the longitudinal fall and the transverse fall independently.
  const fall=yb-ya;
  const angle=Math.atan2(fall,dx),len=Math.hypot(dx,fall);
  if(id===30){
   // Blade counts and laminate sizes are documented. The local distribution is inferred.
   const blocked=i===n-1&&j<5,slot=i*m+j-(i===n-1?5:0);
   const count=blocked?0:6+(((slot*197)%387)<81?1:0);
   for(let q=0;q<count;q++){
    const u=module(x+dx*(q+.5)/count,ya,mid,.18,2.23,.39,'Photovoltaic louver');
    u.layers=['Glulam and fabric','Bearing support','PV blade and pivot','Edge restraint'];
   }
   for(const t of [0,1])if(!t||j===m-1){
    box(x+dx/2,ya-.385,z+t*dz,dx,.09,.094,steel);
    box(x+dx/2,ya-.51,z+t*dz,dx,.16,.082,alu);
   }
   for(const side of [-1,1]){
    span(x+dx/2,ya-.446,x+dx*(.5+side*.5),ya-.57,mid,.034,dz-.082,glass);
    span(x+dx/2,h+.23,x+dx/2+side*(dx/2-.275),h+.39,mid,.018,dz,white);
   }
   for(const X of i===n-1?[x,x+dx]:[x]){
    // Sloping weather gutters, central hanger and retained glazing edges.
    for(const side of [-1,1]){
     span(X+side*.055,ya-.746,X+side*.149,ya-.563,mid,.014,dz,alu);
     box(X+side*.149,ya-.554,mid,.082,.037,dz,steel);
     box(X+side*.178,h+.39,mid,.194,.022,.042,alu);
    }
    box(X,ya-.751,mid,.127,.019,dz,alu);
    box(X,ya-.78,mid,.046,.055,.046,steel);
    box(X,ya-.819,mid,.48,.084,dz,steel);
   }
   continue;
  }
  if(id!==23){
   const drop=girderDrop+.144;
   strut(v(x,height(i,j)-drop,z),v(x,height(i,j+1)-drop,z+dz),.098,metal);
   if(!occupied(i+1,j)||i===n-1)strut(v(x+dx,height(i+1,j)-drop,z),v(x+dx,height(i+1,j+1)-drop,z+dz),.098,metal);
  }
  truss(i,j);
  if(j===m-1||!occupied(i,j+1))truss(i,j+1);
  if(id===29&&i===14&&j>8&&j<20)continue;
  // At each Dragonscale crest the two arrays fall away in opposite
  // directions. Leave clearance for their inward-inclined supports.
  const crest=k=>id===26&&(k%14===6||k%14===7);
  const setback=id===25?.01905:crest(i)?.455:.046;
  const gap=id===28?.52:id===26?crest(j)?.455:.046:setback;
  const u=module(x+dx/2,(ya+yb)/2,mid,len-setback,dz/Math.cos(tilt)-gap,angle,
   id===26?'Dragonscale roof facet':is(25,28)?'Solar trellis':'Roof array',tilt);
  if(id===26){
   // Folded weather closures bridge the wider gaps at the four crowns.
   if(crest(i))for(const t of [-1,1]){
    const A=v(x+dx*(1+t)/2,height(i+(1+t)/2,j)-.07,z),B=v(A.x,height(i+(1+t)/2,j+1)-.07,z+dz);
    const C=u.at(t*(u.L/2+.004),-.066,-u.W/2),D=u.at(t*(u.L/2+.004),-.066,u.W/2);
    const g=new T.BufferGeometry().setFromPoints([A,B,D,C]);g.setIndex([0,1,2,0,2,3]);f.solid(g,alu,v());
   }
   if(crest(j))for(const t of [-1,1]){
    const A=v(x,height(i,j+(1+t)/2)-.07,mid+t*dz/2),B=v(x+dx,height(i+1,j+(1+t)/2)-.07,A.z);
    const C=u.at(-u.L/2,-.066,t*(u.W/2+.004)),D=u.at(u.L/2,-.066,t*(u.W/2+.004));
    const g=new T.BufferGeometry().setFromPoints([A,B,D,C]);g.setIndex([0,1,2,0,2,3]);f.solid(g,alu,v());
   }
  }
  if(id===23){
   for(const t of [-1,1]){
    const seat=.32*Math.cos(angle);
    const toe=u.at(0,-seat-.486,t*(u.W/2-.055));
    const shoe=v(x+dx/2,(height(i,j+(1+t)/2)+height(i+1,j+(1+t)/2))/2-1.055,mid+t*dz/2);
    strut(toe,shoe,.11,steel);
   }
  }
  if(is(25,26,27,28)){
   // Return the offset of each seat to its own purlin, including the
   // deliberate open strip of sky between canopy rows at Malibu.
   for(const t of [-1,1])for(const q of [-1,1]){
    const foot=u.at(t*(u.L/2-.042),-.43*Math.cos(angle)+.016,q*(u.W/2-.03));
    const node=v(x+(t+1)*dx/2,height(i+(t+1)/2,j+(q+1)/2)-girderDrop,mid+q*dz/2);
    strut(foot,node,.076,id===28?white:alu,u,1);
   }
  }
  if(id===22)for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1]]){
   if(!occupied(i+a,j+b))box(x+(a+1)*dx/2+a*.06,ya-.405,mid+b*(dz/2+.06),a?.12:dx,.68,b?.12:dz,0x99834d);
  }
 }
 // Continuous support back to the roof or the open-court foundations.
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  const x=X(i),z=Z(j);
  if(is(23,30))continue;
  if(id===26&&(i%14!==7||j%14!==7))continue;
  if(id!==26&&!occupied(Math.min(i,n-1),Math.min(j,m-1)))continue;
  if(id===28){
   if(![0,10].includes(i)||![0,6,12].includes(j))continue;
  }else if(id===29){
   if(![1,8,12,16,20,24,28].includes(i)||![4,14,25].includes(j))continue;
  }else if(id!==26&&(i%4&&i!==n||j%4&&j!==m))continue;
  const support=footprints.find(r=>Math.abs(x-r.x)<=r.width/2-.25&&Math.abs(z-r.z)<=r.depth/2-.25);
  if(id===22&&!support)continue;
  if(!support&&is(25,27)&&i>0&&i<n&&j>0&&j<m)continue;
  const bottom=support?.roof??0,top=height(i,j)-(id===28?girderDrop+1.225:id===29?1.22:girderDrop+.095);
  const ax=x,az=z;
  if(!support&&is(25,27)){
   const r=footprints[0],px=Math.max(r.x-r.width/2+.42,Math.min(x,r.x+r.width/2-.42)),pz=Math.max(r.z-r.depth/2+.42,Math.min(z,r.z+r.depth/2-.42));
   if(top>r.roof+.18){
    strut(v(px,r.roof,pz),v(px,top,pz),.18,steel);
    strut(v(px,top,pz),v(x,top,z),.17,steel);
    box(px,r.roof+.03,pz,.42,.06,.42,alu);
   }
   continue;
  }
  if(top<=bottom)continue;
  const size=id===26?.89:.23;
  if(id===29&&i===1){
   // West porch: the pin-ended, tapered steel columns shown in section.
   for(const t of [-1,1])for(const q of [-1,1]){
    const lo=v(ax+t*.075,.45,az+q*.075),mid=v(ax+t*.52,top*.5,az+q*.52),hi=v(ax+t*.075,top-.19,az+q*.075);
    strut(lo,mid,.066,white);strut(mid,hi,.066,white);
    if(t===1)strut(mid,v(ax-t*.52,top*.5,az+q*.52),.045,white);
    if(q===1)strut(mid,v(ax+t*.52,top*.5,az-q*.52),.045,white);
   }
   box(ax,.23,az,.4,.46,.4,stone);
   box(ax,top-.095,az,.26,.19,.26,white);
  }else box(ax,(top+bottom)/2,az,size,top-bottom,size,is(28,29,26)?white:metal);
  if(id!==26){
   box(ax,top-.016,az,.393,.032,.37,steel);
   for(const side of [-1,1]){
    box(ax+side*.125,top-.115,az,.02,.166,.18,alu);
    for(const dir of [-1,1]){
     const x=ax+side*.179,z=az+dir*.179;
     box(x,bottom+.079,z,.054,.026,.054,alu);
     box(x,bottom+.102,z,.026,.02,.026,steel);
    }
   }
   if(id===29&&i!==1){
    for(const s of [-1,1])if(i+s>=0&&i+s<=n)
     span(ax,top-.7,X(i+s),height(i+s,j)-1.22,az,.085,.09,steel);
   }
  }
  if(id===26){
   box(ax,-.4,az,2.44,.8,2.44,stone);
   box(ax,.105,az,1.35,.21,1.35,steel);
   for(const t of [-1,1])for(const r of [-1,1]){
    box(ax+t*.55,.24,az+r*.55,.093,.12,.093,alu);
    box(ax+t*.55,.175,az+r*.55,.14,.072,.14,steel);
   }
  }
  if(id===26)for(const t of [-1,1])for(const r of [-1,1])
   strut(v(ax,top-6,az),v(X(i+t),height(i+t,j+r)-girderDrop,Z(j+r)),.24,steel);
  box(ax,bottom+.033,az,.48,.066,.48,steel);
  if(!support&&id!==26)box(ax,-.11,az,.67,.22,.67,stone);

 }
 if(id===27){
  const slope=70*Math.PI/180;
  for(let j=0;j<m;j++){
   const z=Z(j+.5),x=-w/2+.25,y=5;
   const mount=(k,back=0)=>v(x+k*Math.cos(slope)+back*Math.sin(slope),y+k*Math.sin(slope)-back*Math.cos(slope),z);
   for(const t of [-1,1]){
    const v1=mount(t*2.15,.475);
    strut(v1,v(-w/2+2,v1.y,z),.13,steel);
    box(-w/2+2,v1.y,z,.11,.34,.28,alu);
   }
   box(...mount(0,.475),4.44,.13,.13,steel,slope);
   for(let i=-1;i<=1;i++){
    if(j%4!==0&&i===0)continue;
    const pos=mount(i*1.5);
    module(...pos,1.46,dz-.036,slope,'Façade PV screen');
    for(const side of [-1,1]){
     const at=mount(i*1.5+side*.688,.3725);
     box(...at,.084,.075,dz,alu,slope);
    }
   }
  }
  // Local +X is true north in the plan, -X is the 70° PV elevation.
  const rot=new T.Matrix4().makeRotationY(Math.PI/2);
  for(const p of f.parts)p.m.premultiply(rot);
  for(const u of f.units){
   for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(rot);
   u.origin.applyMatrix4(rot);u.normal.applyMatrix4(rot);u.along.applyMatrix4(rot);
   u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).add(v(r,0,0));
  }
 }
 if(id===25){
  // The south return uses the same module detail, rotated to the adjoining elevation.
  const turn=new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.PI/2);
  for(let i=0;i<n;i++){
   const x=X(i+.5),z=d/2;
   box(x,8,z-.46,.108,10,.096,alu);
   for(let y=h-1;y>3;y-=2){
    const u=module(x,y,z,1.95,dx-.036,-Math.PI/2,'Façade PV screen');
    const rotation=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationFromQuaternion(turn)).multiply(new T.Matrix4().makeTranslation(-x,-y,-z));
    for(const p of u.parts)p.m.premultiply(rotation);
    for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(rotation);
    u.normal.applyQuaternion(turn);u.along.applyQuaternion(turn);
    u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(v(-1,0,0),r);
    box(x,y,z-.5488,.1,.13,.0816,alu);
    box(x,y,z-.5996,.25,.3,.02,steel);
    for(const t of [-1,1])box(x,y+t*.933,z-.3735,dx,.084,.077,alu);
   }
  }
 }
 if(id===23){
  // The edge fins hang off the suspended deck. Their lower sliders stop
  // above grade, distinct from the gravity supports at the tower cores.
  for(const j of [0,m])for(let i=4;i<n-3;i+=3){
   const y=height(i,j)-.82,x=X(i),z=Z(j);
   box(x,(y+.18)/2,z,.27,y-.18,.29,alu);
   box(x,.045,z,.56,.09,.52,steel);
   box(x,.135,z,.14,.09,.18,steel);
   box(x,y-.08,z,.51,.23,.47,alu);
  }
  for(const p of f.parts)if(p.u&&p.c===blue)p.c=0x747f85;
 }
 if(id===23)for(const s of [-1,1])for(let j=0;j<m;j++){
  box(s*(w/2+.63),height(s===1?n:0,j)-1.32,Z(j+.5),1.26,.46,dz,steel);
 }
 if(id===25){
  for(const sign of [-1,1]){
   const x=sign*w/2;
   for(let j=0;j<m;j++){
    const z=Z(j+.5);
    box(x-sign*.462,(h+3)/2,z,.1,h-3,.11,alu);
    for(let y=h-1;y>3;y-=2){
     if((y===10||y===6)&&j%5!==0)continue;
     module(x,y,z,1.95,dz-.036,-sign*Math.PI/2,'Façade PV screen');
     box(x-sign*.5508,y,z,.0776,.12,.092,alu);
     box(x-sign*.5996,y,z,.02,.3,.22,steel);
     for(const dir of [-1,1])box(x-sign*.3735,y+dir*.933,z,.077,.084,dz,alu);
    }
   }
  }
 }
}

function inside(x,y,poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j];
  if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))hit=!hit;
 }
 return hit;
}

// Kimbell Art Museum, Piano Pavilion, plan and KAM_DW_312 section.
// The eastern wing is on the +Z side and the galleries flank the entry.
function piano(f,n,X,w,d,h){
 const {box,strut}=f;
 const wall=0xd1d0c9;
 box(0,.08,0,w-.5,.16,d-.5,stone);
 for(let i=0;i<=n;i++){
  for(const t of [-1,1])box(X(i)+t*.178,h+.6096,0,.18,1.2192,d,wood);
  for(const side of [-1,1]){
   const z=side*(d/2-2.7);
   // Beam shoes and the central knife plate in each pair.
   box(X(i),h-.04,z,.61,.08,.48,steel);
   box(X(i),h+.24,z,.11,.48,.31,steel);
   for(const t of [-1,1]){
    box(X(i)+t*.145,h+.125,z,.07,.25,.36,alu);
    strut(v(X(i)-.282,h+.3,z+t*.11),v(X(i)+.282,h+.3,z+t*.11),.038,steel);
   }
   if(i%3===2||i===0||i===n||i===9||i===19)
    box(X(i),(h-.56)/2,z,.59,h-.56,.53,wall);
  }
 }
 for(const side of [-1,1]){
  const z=side*(d/2-2.7);
  box(0,h-.32,z,w+.54,.48,.5,wall);
  for(const xc of [-28,28]){
   for(let j=0;j<10;j++){
    const x=xc+(j-4.5)*2.45;
    box(x,h/2,z-side*.72,2.41,h,.031,glass);
    box(x-1.225,h/2,z-side*.72,.04,h,.125,alu);
   }
  }
  // Concrete display walls stop short of the taller timber canopy.
  for(const z of [-8,7])box(side*14,h/2,z,.42,h,8,wall);
  for(const x of [-12,12])box(x,h/2,side*9,.33,h,5.8,wall);
  box(side*40.35,h/2,0,.27,h,24.9,wall);
  box(side*29,h*.41,-4,.17,h*.82,11,wall);
  box(side*34,h*.41,5,9,h*.82,.17,wall);
  box(0,h/2,side*9.8,23.75,h,.033,glass);
  for(let i=-5;i<=5;i++)box(i*2.375,h/2,side*9.8,.055,h,.1,alu);
 }
 // Roof garden over the western gallery, auditorium and service block.
 const west=-32;
 room(f,0,west,67,23,h,1,wall);
 box(0,h+.36,west,67,.24,23,0x879c6c);
 for(const x of [-12,12])box(x,h/2,west,.47,h,20,wall);
 for(let i=0;i<12;i++)box(0,.23+i*.085,west+2-i*.88,13,.46+i*.17,.88,wood);
 box(0,.09,-15.15,8,.18,10.7,stone);
 box(0,h,-15.15,8,.045,10.7,glass);
 for(const x of [-4,4])box(x,h/2,-15.15,.045,h,10.7,glass);
}

// PS 62. The long building axis is initially X and turned to north on installation.
function school(f,w,d,h){
 const {box}=f,precast=0xd8d7d0;
 const colors=[0xcd4041,0x368576,0xd4a42e,0x335992];
 const W=w-4,D=d-2;
 box(0,.1,0,W,.2,D,stone);
 // Open commons, classroom bars and narrow side wings.
 for(const sign of [-1,1]){
  for(const y of [4,8]){
   box(sign*17,y-.12,0,16,.24,D,stone);
   box(0,y-.12,sign*19,18,.24,8,stone);
  }
  for(const end of [-1,1]){
   for(let i=0;i<=6;i++){
    const z=(i-3)*D/6;
    if(end===1)box(sign*17,h/2,z,.26,h,.26,stone);
    if(i<6&&end===1)box(sign*21,h/2,z,7.6,h,.13,white);
   }
   for(const y of [2,6])box(sign*13,y,end*8,.16,3.8,13,glass);
  }
  box(0,h/2,sign*15,18,h,.055,glass);
  // The projecting frame and sill surround a real glazing opening.
  for(let k=0;k<2;k++)for(let i=0;i<16;i++){
   const y=k*4,z=(i-7.5)*D/16,x=sign*W/2,step=D/16;
   box(x,y+.53,z,.24,1.06,step,precast);
   box(x,y+3.58,z,.24,.84,step,precast);
   box(x,y+2.11,z,.03,2.1,1.8,glass);
   for(const t of [-1,1]){
    box(x,y+2.11,z+t*(step+1.8)/4,.24,2.1,(step-1.8)/2,precast);
    box(x+sign*.18,y+2.11,z+t*.9,.37,2.1,.079,colors[(i+3*k)%4]);
    box(x+sign*.18,y+2.11+t*1.05,z,.37,.079,1.88,colors[(i+3*k)%4]);
   }
  }
  for(let i=0;i<50;i++){
   const x=i-24.5;
   box(x,h/2,sign*D/2,.984,h,.21,i%8===3?glass:precast);
  }
 }
}
