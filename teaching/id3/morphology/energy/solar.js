import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,blue,seal,grey,room} from './fabric.js?v=light4';

import {photovoltaic} from './photovoltaic.js?v=light4';

// The module grid indexes both the bearing lines and the roof facets.
export function solar(f,id){
 const {box,span,strut,aperture}=f;
 const [n,m,dx,dz,h,rise]=[
  [30,18,2.1,1.26,16,5.486],[40,12,3.5,2.1,0,12],[20,24,2.2,1.75,10,1.3],
  [10,18,2,1.16,13,3],[28,28,38.1/14,38.1/14,10,2.5],[24,18,2,1.32,8,1.4],
  [10,12,2.3,1.6,0,7.8],[32,29,1.62,1.08,9,2.8],[13,14,3.048,31.6992/14,5,2.08],
  [30,24,2.1,1.48,6.8,.99],[36,36,1.14,1.08,5.5,3],[50,26,1,1.59,5,2.2],
  [12,12,1.85,1.42,6.2,1.3],[30,24,1.05,1.92,12.6,3.14],[24,34,2,2.8,4.4,2.9],
  [14,12,2.2,1.68,0,8.2],[15,25,1.86,.93,3.4,2.6]
 ][id-22];
 const w=n*dx,d=m*dz,X=i=>(i-n/2)*dx,Z=j=>(j-m/2)*dz;
 const is=(...ids)=>ids.includes(id),timber=is(29,30),metal=timber?wood:steel;
 const footprints=[];
 function host(x,z,width,depth,levels=1,c=stone,height=h){
  footprints.push({x,z,width,depth,roof:height+.24});
  room(f,x,z,width,depth,height,levels,c,id===30&&x===0,is(25,27,34));
 }
 if(id===22){
  host(-10,0,34,d*.82,4,0xb39b69);host(14,-3,14,d*.49,4,0xb39b69);
  for(let j=0;j<16;j++)box(-27.28,h/2,Z(j+1.4),.24,h,.077,alu);
 }else if(id===23){
  for(const s of [-1,1]){
   const H=s===1?89:42;
   host(s*(w/2+10.2),0,20,d,Math.round(H/4),steel,H);
   for(let j=0;j<=18;j++)box(s*(w/2+.1),H/2,Z(j*m/18),.16,H,.09,alu);
  }
 }else if(is(25,27,34))host(0,0,w-.96,d-.96,id===25?4:2,id===34?wood:white);
 else if(id===26){
  for(const a of [-1,1])for(const b of [-1,1])host(a*w*.246,b*d*.246,w*.437,d*.433,2,white);
 }else if(is(28,37)){
  for(const s of [-1,1])host(s*(w/2+6),0,12,d*1.6,id===28?2:1,brick,id===28?8:7);
  const H=id===28?3.9:4.4;
  box(0,H-.12,-d*.26,w,.24,d*.48,stone);
  for(const sign of [-1,1]){
   box(sign*w*.32,(H-.24)/2,-d*.05,.25,H-.24,.25,steel);
   const entry=v(sign*1.55,0,7.2),end=v(sign*1.55,H,-d*.02);
   strut(entry,end,.16,steel);
   strut(entry.clone().add(v(0,1,0)),end.clone().add(v(0,1,0)),.057,alu);
   for(let i=0;i<=6;i++)box(...entry.clone().lerp(end,i/6).add(v(0,.5,0)),.045,1,.045,steel);
  }
  for(let i=0;i<25;i++)box(0,H*(i+1)/25-.05,7.2-(7.2+d*.02)*(i+.5)/25,3.1,.1,(7.2+d*.02)/25,stone);
  if(id===37){
   host(0,-d/2-10,w,20,1,steel,13);
   for(let j=0;j<3;j++)f.solid(new T.CylinderGeometry(3,3,15,36),alu,v(w/2+11+j*7,7.5,-d/2-8));
  }
 }else if(id===29){
  host(4,0,w-12,d-6,2,wood);
  // Nail-laminated deck over the conditioned space, open trellis outside.
  for(let j=3;j<m-3;j++)for(let i=6;i<31;i++){
   if(i===14&&j>8&&j<20)continue;
   span(X(i)+.05,height(i+.05/dx,0)-.287,X(i+1)-.05,height(i+1-.05/dx,0)-.287,Z(j+.5),.096,dz-.003,wood);
  }
  for(let i=0;i<6;i++)for(const z of [-9.8,9.8]){
   const x=X(8+4*i);
   for(const level of [0,4.5])box(x,level+2.145,z,.31,3.89,.31,wood);
   if(z>0)for(const y of [4.295,8.795])box(x,y,0,.31,.41,24.6,wood);
  }
  for(let i=0;i<10;i++)box(-w/2+3+i*.34,.08*(i+1),0,.34,.16*(i+1),d*.62,stone);
 }else if(id===30){
  for(const t of [-1,1]){
   const z=t*d*.326;
   host(0,z,w-4,d*.348,1,white);
   for(const x of [-.29,.29])box(x*w,h*.41,z,.18,h*.82,d*.26,stone);
  }
  for(const sign of [-1,1])box(sign*(w/2-3.2),h/2,0,.029,h,d*.304,glass);
  box(0,.1,0,w-4,.2,d*.304,stone);
  for(let i=0;i<=n;i++){
   for(const t of [-1,1])box(X(i)+t*.178,h+.6095,0,.18,1.2192,d,wood);
   for(const side of [-1,1]){
    const z=side*(d/2-2.7);
    for(const t of [-1,1])box(X(i)+t*.27,h+1.26,z,.06,.082,.52,steel);
    if(i%3===0||i===n)box(X(i),(h-.56)/2,z,.54,h-.56,.5,stone);
   }
  }
  for(const side of [-1,1])box(0,h-.28,side*(d/2-2.7),w+.54,.56,.5,stone);
  host(w*.75,0,14,d-5,1,stone);
  box(w*.75,h+.36,0,14,.24,d-5,0x8b9a67);
 }else if(id===31){host(0,-3,w+3,d-3,1,white);box(0,4,Z(m),w,.2,4,steel)}
 else if(id===32){host(3,0,24,22,1,wood);host(-12,6,6,9,1,glass,4)}
 else if(id===33){host(4.5,0,w-13,d-5,1,wood);box(0,.09,0,w+3,.18,d+4,stone)}
 else if(id===35){
  host(0,0,w-6,d-5,3,white);
  for(const s of [-1,1])for(let k=0;k<65;k++)box(-w/2+3+k*(w-6)/64,h/2,s*(d/2-2.36),.035,h,.21,alu);
 }else if(id===36){
  for(const s of [-1,1])host(s*16,0,11,d-6,1,0xb97e55);
  host(0,-d/2+7,21,6,1,brick);
 }else if(id===38){
  for(const x of [-7,7])for(const z of [-5,5])host(x,z,9,8,1,brick);
 }
 function height(i,j){
  const a=i/n,b=j/m;
  let y=h+rise;
  if(id===23)y+=(a<.38?30:77)*((a-.38)/(a<.38 ? .38:.62))**2;

  if(id===26){
   const tent=t=>1-Math.pow(Math.abs((t*2)%1-.5)*2,.72);
   y+=13.4*(tent(a)+tent(b))*.5;
  }
  if(id===27)y+=1.4*(1-a);
  if(id===29)y+=2.1*a;
  if(id===33)y+=6*(1-a);
  if(id===34)y+=i%2?1.55:0;
  if(id===36)y+=Math.abs(Math.abs(a-.5)-.16)*4.6;
  if(id===38)y+=Math.abs(a-.5)*4;
  return y;
 }
 function occupied(i,j){
  if(id===22){
   if(j===4&&i>=3&&i<21&&i%3===0||j===7&&i>5&&i<20||j===11&&i===10)return false;
   return j>=Math.max(0,3-i)&&j<Math.max(4,Math.min(6+i,28-i));
  }
  if(id===26&&j%14===7&&i%14>1&&i%14<12)return false;

  if(id===36)return i<8||i>=16||j<=8&&j>3||j===9&&i>=10&&i<14;
  return true;
 }
 function truss(i,j){
  const x=X(i),z=Z(j),a=height(i,j)-.43,b=height(i+1,j)-.43;
  if(id===23){
   if(j<m){
    span(x,a+.124,X(i+1),b+.124,z+dz/2,.028,dz-.008,alu);
    for(let seam=0;seam<5;seam++)span(x,a+.167,X(i+1),b+.167,z+(seam+.5)*dz/5,.061,.022,steel);
   }
   strut(v(x,a-.39,z),v(x+dx,b-.39,z),.19,steel);
   if(j<m)span(x,a-.09,X(i+1),b-.09,z+dz/2,.4,dz,wood);
   return;
  }
  span(x,a,X(i+1),b,z,.19,.15,metal);
  if(is(28,29,35,36,37,38)){
   span(x,a-.74,X(i+1),b-.74,z,.1,.1,steel);
   span(x,a-.72,x+dx/2,(a+b)/2,z,.068,.068,steel);
   span(x+dx/2,(a+b)/2,X(i+1),b-.72,z,.068,.068,steel);
  }
 }
 function module(x,y,z,L,W,a,title,tilt=0){
  const u=aperture(title,x,y,z,L,W,a,{pv:true,base:h,tilt,layers:['Primary support','Mounting rails','PV laminate','Clamps and bolts']});
  photovoltaic(f,u,id);
  u.layers=is(23)?['Suspended span','Purlin','PV tile','Edge clamps']:

   is(26)?['Curved roof','Standing seam support','Solar skin','Edge clips']:
   is(34)?['Folded roof frame','Mounting rails','Laminated PV glass','Edge flashing']:
   is(36)?['Canopy truss','Substrate','Thin-film laminate','Retaining clips']:
   is(29,38)?['Canopy truss','Secondary rail','PV module','Clamp and bolt']:
   is(31)?['Roof support','Inclined rack','PV module','Clamp and bolt']:
   title==='Façade PV screen'?['Stand-off bracket','Vertical rail','PV screen','Clamps']:
   ['Beam','Mounting rails','PV laminate','Clamps and bolts'];
  if(tilt){
   // Change the tangent plane of this module at the same installed origin.
   const q=new T.Quaternion().setFromAxisAngle(v(1,0,0),-tilt);
   const r=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-x,-y,-z));
   for(const p of u.parts)p.m.premultiply(r);
   for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(r);
   u.normal.applyQuaternion(q);u.along.applyQuaternion(q);
   const cross=v(0,0,1).applyQuaternion(q);
   u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(cross,r);
  }
  return u;
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(!occupied(i,j)){
   if(id===26){
    truss(i,j);
    for(const t of [0,1])span(X(i),height(i,j+t)-.09,X(i+1),height(i+1,j+t)-.09,Z(j+t),.19,.076,steel);
    const left=v(X(i),height(i,j),Z(j)),right=v(X(i+1),height(i+1,j),Z(j));
    const dzY=height(i,j+1)-height(i,j);
    const g=new T.BufferGeometry().setFromPoints([v(),right.clone().sub(left),v(dx,dzY+right.y-left.y,dz),v(0,dzY,dz)]);
    g.setIndex([0,2,1,0,3,2]);f.solid(g,glass,left);
   }
   continue;
  }
  const x=X(i),z=Z(j),mid=z+dz/2,ya=height(i,j+.5),yb=height(i+1,j+.5);
  const tilt=Math.atan2(height(i+.5,j+1)-height(i+.5,j),dz);
  // Rotate first in the roof section, then around X. Preserve the
  // x slope in the resulting plane even when its cross fall is nonzero.
  const fall=(yb-ya)*Math.cos(tilt);
  const angle=Math.atan2(fall,dx),len=Math.hypot(dx,fall);
  if(id===30){
   // Blade counts and laminate sizes are documented. The local distribution is inferred.
   const count=13+(i*m+j<37?1:0);
   for(let q=0;q<count;q++){
    const u=module(x+dx*(q+.5)/count,ya,mid,.18,2.23,.39,'Photovoltaic louver');
    u.layers=['Glulam and fabric','Bearing support','PV blade and pivot','Edge restraint'];
   }
   for(const t of [0,1])if(!t||j===m-1){
    box(x+dx/2,ya-.385,z+t*dz,dx,.09,.094,steel);
    box(x+dx/2,ya-.528,z+t*dz,dx,.119,.082,alu);
   }
   for(const side of [-1,1]){
    span(x+dx/2,ya-.446,x+dx*(.5+side*.5),ya-.57,mid,.034,dz-.082,glass);
    span(x+dx/2,h+.23,x+dx/2+side*(dx/2-.275),h+.39,mid,.018,dz,white);
   }
   for(const X of i===n-1?[x,x+dx]:[x]){
    box(X,ya-.682,mid,.174,.19,dz,alu);
    box(X,ya-.819,mid,.48,.084,dz,steel);
   }
   continue;
  }
  const a=v(x,height(i,j)-.32,z),b=v(x,height(i,j+1)-.32,z+dz);
  strut(a,b,.098,steel);
  if(!occupied(i+1,j)||i===n-1)strut(v(x+dx,height(i+1,j)-.32,z),v(x+dx,height(i+1,j+1)-.32,z+dz),.098,steel);
  truss(i,j);
  if(j===m-1||!occupied(i,j+1))truss(i,j+1);
  if(id===34&&i%2===0){
   span(x,ya,x+dx,yb,mid,.105,dz,grey);
   continue;
  }
  if(id===32){
   if(i%6===5||i>=14&&i<17&&j>=15&&j<21)continue;
   const a=-.255;
   module(x+dx/2,ya+.235,mid,(dx-.06)/Math.cos(a),dz-.03,a,'Racked rooftop module');
   continue;
  }
  if(id===35&&i>=13&&i<17&&j>=10&&j<14)continue;
  if(id===31&&j%6===0||id===29&&i===14&&j>8&&j<20)continue;
  if(id===38&&i%3===1){
   span(x,ya,x+dx,yb,mid,.026,dz,glass);
   for(const side of [0,1])box(x+side*dx,side?yb-.17:ya-.17,mid,.06,.32,dz,alu);
   continue;
  }
  if(id===31){
   module(x+dx/2,ya+.23,mid,dx-.06,dz-.028,-.193,'Racked rooftop module');
  }else{
   module(x+dx/2,(ya+yb)/2,mid,len-.046,dz/Math.cos(tilt)-.042,angle,
    is(26)?'Dragonscale roof facet':is(33)&&i<9?'Terrace PV glazing':is(25,28,32,37,38)?'Solar trellis':'Roof array',tilt);
  }
 }
 // Continuous support back to the roof or the open-court foundations.
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  const x=X(i),z=Z(j);
  if(is(23,30))continue;
  if(id===26&&(i%14!==7||j%14!==7))continue;
  if(id!==26&&!occupied(Math.min(i,n-1),Math.min(j,m-1)))continue;
  if(id!==26&&(i%4&&i!==n||j%4&&j!==m))continue;
  const support=footprints.find(r=>Math.abs(x-r.x)<=r.width/2-.25&&Math.abs(z-r.z)<=r.depth/2-.25);
  if(!support&&is(25,27,30,31,34,35)&&i>0&&i<n&&j>0&&j<m)continue;
  const bottom=support?.roof??0,top=height(i,j)-(is(28,29,35,36,37,38)?1.22:.525);
  const ax=x,az=z;
  if(!support&&is(25,27,30,31,34,35)){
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
  box(ax,(top+bottom)/2,az,size,top-bottom,size,metal);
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
   if(is(28,29,37,38)){
    for(const s of [-1,1])if(i+s>=0&&i+s<=n)
     span(ax,top-.7,X(i+s),height(i+s,j)-1.22,az,.085,.09,steel);
   }
  }
  if(id===26)for(const t of [-1,1])for(const r of [-1,1])
   strut(v(ax,top-6,az),v(X(i+t),height(i+t,j+r)-.43,Z(j+r)),.24,steel);
  box(ax,bottom+.033,az,.48,.066,.48,steel);
  if(!support)box(ax,-.11,az,.67,.22,.67,stone);

 }
 if(id===31){
  for(let i=0;i<10;i++){
   const x=X(i+5)+dx*.5;
   for(let k=0;k<3;k++)module(x,4.99,Z(m)+k*1.19,dx-.04,1.16,-.18,'Entrance canopy');
   for(const s of [-1,1]){
    box(x+s*(dx/2-.08),4.55-s*.18,Z(m)+1.1,.105,.22,3.76,steel);
    for(const k of [0,2])box(x+s*(dx/2-.08),4.27-s*.09,Z(m)+k,.09,.34-s*.18,.09,steel);
   }
  }
  for(const t of [-1,1]){
   box(X(10),3.8,Z(m)+t*1.6,10*dx,.2,.21,steel);
   for(const i of [5,10,15])box(X(i),1.85,Z(m)+t*1.6,.18,3.7,.18,steel);
  }
 }
 if(id===35)for(const t of [-1,1])for(let k=0;k<21;k++){
  const pitch=(w-6)/21;
  box((k-10)*pitch,h/2,t*(d/2-2.23),pitch-.018,h,.043,k%7<3?glass:white);
 }
 if(id===32){
  box(3,h+.31,0,24,.14,22,0x75955b);
  for(let i=1;i<n;i+=3)box(X(i),h+rise-.68,0,.18,.39,d,wood);
 }
 if(id===33)for(let j=0;j<=m;j+=2){
  span(X(0),5.3,X(9),6.2,Z(j),.18,.21,wood);
  if(j%4===2)for(const i of [0,9])box(X(i),2.605+i*.05,Z(j),.17,5.21+i*.1,.17,wood);
 }
 if(id===33)for(let i=0;i<40;i++)box(X((i+.5)*9/40),5.419+.9*(i+.5)/40,0,.099,.054,d,wood);
 if(id===25){
  // The south return uses the same module detail, rotated to the adjoining elevation.
  const turn=new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.PI/2);
  for(let i=0;i<n;i++){
   const x=X(i+.5),z=d/2;
   box(x,8,z-.32,.108,10,.096,steel);
   for(let y=h-1;y>3;y-=2){
    const u=module(x,y,z,1.95,dx-.036,-Math.PI/2,'Façade PV screen');
    const rotation=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationFromQuaternion(turn)).multiply(new T.Matrix4().makeTranslation(-x,-y,-z));
    for(const p of u.parts)p.m.premultiply(rotation);
    for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(rotation);
    u.normal.applyQuaternion(turn);u.along.applyQuaternion(turn);
    u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(v(-1,0,0),r);
    box(x,y,z-.4,.1,.13,.16,steel);
    for(const t of [-1,1])box(x,y+t*.918,z-.33,dx,.071,.077,alu);
   }
  }
 }
 if(id===23)for(const s of [-1,1])for(let j=0;j<m;j++){
  box(s*w/2,height(s===1?n:0,j)-1,Z(j+.5),.51,2,dz,steel);
 }
 if(is(25,27,34)){
  for(const sign of (id===25?[-1,1]:[-1])){
   const x=sign*w/2;
   for(let j=0;j<m;j++){
    const z=Z(j+.5);
    box(x-sign*.32,(h+3)/2,z,.1,h-3,.11,steel);
    for(let y=h-1;y>3;y-=2){
     if(id===27&&j%4!==0&&y<6)continue;
     module(x,y,z,1.95,dz-.036,-sign*Math.PI/2,'Façade PV screen');
     box(x-sign*.4,y,z,.16,.12,.092,steel);
     for(const dir of [-1,1])box(x-sign*.328,y+dir*.918,z,.075,.065,dz,alu);
    }
   }
  }
 }
}
