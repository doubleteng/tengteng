import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,blue,seal,grey,frame,room} from './fabric.js';

// The module grid indexes both the bearing lines and the roof facets.
export function solar(f,id){
 const {box,span,strut,aperture}=f;
 const [n,m,dx,dz,h,rise]=[
  [30,18,2.1,1.26,16,3.1],[40,12,3.5,2.1,0,12],[20,24,2.2,1.75,10,1.3],
  [10,18,2,1.16,13,3],[32,32,3.4,3.4,10,2.5],[24,18,2,1.32,8,1.4],
  [10,12,2.3,1.6,0,7.8],[22,20,2.3,1.54,9,2.8],[18,18,2.4,1.66,5,1.92],
  [28,22,2.25,1.6,6.8,.99],[20,22,2,1.7,5.5,3],[22,16,2.1,1.53,5,2.2],
  [12,12,1.85,1.42,6.2,1.3],[15,12,2.1,1.75,12.6,3],[24,32,2,1.44,4.4,2.9],
  [14,12,2.2,1.68,0,8.2],[14,14,2,1.65,3.4,2.6]
 ][id-22];
 const w=n*dx,d=m*dz,X=i=>(i-n/2)*dx,Z=j=>(j-m/2)*dz;
 const is=(...ids)=>ids.includes(id),timber=is(29,30),metal=timber?wood:steel;
 const footprints=[];
 function host(x,z,width,depth,levels=1,c=stone,height=h){
  footprints.push({x,z,width,depth,roof:height+.24});
  room(f,x,z,width,depth,height,levels,c);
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
 }else if(id===24){
  host(0,0,w*.72,d*.95,3,wood);
  for(const s of [-1,1])host(s*w*.412,0,w*.102,d*.7,3,wood);
 }else if(is(25,27,34))host(0,0,w-.96,d-.96,id===25?4:2,id===34?wood:white);
 else if(id===26){
  for(const a of [-1,1])for(const b of [-1,1])host(a*w*.246,b*d*.246,w*.437,d*.433,2,white);
 }else if(is(28,37)){
  for(const s of [-1,1])host(s*(w/2+6),0,12,d*1.6,id===28?2:1,brick,id===28?8:7);
  if(id===37){
   host(0,-d/2-10,w,20,1,steel,13);
   for(let j=0;j<3;j++)f.solid(new T.CylinderGeometry(3,3,15,36),alu,v(w/2+11+j*7,7.5,-d/2-8));
  }
 }else if(id===29){
  host(4,0,w-12,d-6,2,wood);
  for(let i=0;i<10;i++)box(-w/2+3+i*.34,.08*(i+1),0,.34,.16*(i+1),d*.62,stone);
 }else if(id===30){
  host(0,0,w-4,d-5,1,white);
  host(w*.75,0,14,d-5,1,stone);
  box(w*.75,h+.36,0,14,.24,d-5,0x8b9a67);
 }else if(id===31){host(0,-3,w+3,d-3,1,white);box(0,4,Z(m),w,.2,4,steel)}
 else if(id===32){host(3,0,24,22,1,wood);host(-12,6,6,9,1,glass,4)}
 else if(id===33){host(4,0,w-13,d-5,1,wood);box(0,.09,0,w+3,.18,d+4,stone)}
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
  if(id===24)y+=(1-a)*10;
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
  if(id===22)return i<6||j>=Math.max(0,Math.round((i-15)*.69))&&j<=m-1-Math.max(0,Math.round((i-16)*.48));
  if(id===24)return Math.abs(i+.5-n/2)+.48*Math.abs(j+.5-m/2)<n*.61;
  if(id===36)return i<8||i>=16||j<8&&j>3;
  return true;
 }
 function truss(i,j){
  const x=X(i),z=Z(j),a=height(i,j)-.43,b=height(i+1,j)-.43;
  span(x,a,X(i+1),b,z,.19,.15,metal);
  if(is(23,28,29,35,36,37,38)){
   span(x,a-.74,X(i+1),b-.74,z,.1,.1,steel);
   span(x,a-.72,x+dx/2,(a+b)/2,z,.068,.068,steel);
   span(x+dx/2,(a+b)/2,X(i+1),b-.72,z,.068,.068,steel);
  }
 }
 function module(x,y,z,L,W,a,title,tilt=0){
  const u=aperture(title,x,y,z,L,W,a,{pv:true,base:h,tilt,layers:['Primary support','Mounting rails','PV laminate','Clamps and bolts']});
  frame(u,title==='Terrace PV glazing'?glass:blue);
  if(title==='Terrace PV glazing'){
   for(let j=0;j<5;j++)for(let k=0;k<4;k++)u.B(L*(j-2)*.174,.034,W*(k-1.5)*.215,L*.127,.009,W*.158,blue,3,false);
  }
  u.layers=is(23)?['Suspended span','Purlin','PV tile','Edge clamps']:
   is(24)?['Roof prism','Inclined rails','PV glass','Edge cap']:
   is(26)?['Curved roof','Standing seam support','Solar skin','Edge clips']:
   is(34)?['Folded roof frame','Mounting rails','Laminated PV glass','Edge flashing']:
   is(29,36,38)?['Canopy truss','Secondary rail','PV module','Clamp and bolt']:
   is(31)?['Roof support','Inclined rack','PV module','Clamp and bolt']:
   title==='Façade PV screen'?['Stand-off bracket','Vertical rail','PV screen','Clamps']:
   ['Beam','Mounting rails','PV laminate','Clamps and bolts'];
  for(const sign of [-1,1]){
   u.B(sign*(L/2-.04),-.267,0,.082,.086,W,alu,1);
   for(const s of [-1,1]){
    const edge=sign*(L/2-.04);
    u.B(edge,-.323,s*W*.36,.14,.026,.118,steel);
    u.B(edge,-.167,s*W*.36,.14,.24,.04,steel,2);
   }
  }
  u.B(0,-.092,0,Math.min(.24,L*.65),.088,.2,seal,2);
  u.B(0,-.215,-.087,.03,.16,.025,seal,2);
  if(id===26){
   u.B(0,-.385,0,L,.074,W,grey);
   for(const s of [-1,1])u.B(s*(L/2-.063),-.334,0,.039,.10,W,alu,1);
  }
  if(tilt){
   // Change the tangent plane of this module at the same installed origin.
   const q=new T.Quaternion().setFromAxisAngle(v(1,0,0),-tilt);
   const r=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-x,-y,-z));
   for(const p of u.parts)p.m.premultiply(r);
   for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(r);
   u.normal.applyQuaternion(q);u.along.applyQuaternion(q);
  }
  return u;
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(!occupied(i,j))continue;
  const x=X(i),z=Z(j),mid=z+dz/2,ya=height(i,j+.5),yb=height(i+1,j+.5);
  const tilt=Math.atan2(height(i+.5,j+1)-height(i+.5,j),dz);
  const angle=Math.atan2(yb-ya,dx),len=Math.hypot(dx,yb-ya);
  const a=v(x,height(i,j)-.32,z),b=v(x,height(i,j+1)-.32,z+dz);
  strut(a,b,.098,steel);
  if(!occupied(i+1,j)||i===n-1)strut(v(x+dx,height(i+1,j)-.32,z),v(x+dx,height(i+1,j+1)-.32,z+dz),.098,steel);
  truss(i,j);
  if(j===m-1||!occupied(i,j+1))truss(i,j+1);
  if(id===34&&i%2===0){
   span(x,ya,x+dx,yb,mid,.105,dz,grey);
   continue;
  }
  if(id===32&&((i>=8&&i<12&&j>3&&j<12)||i%6===5))continue;
  if(id===35&&i===7&&j>3&&j<9)continue;
  if(id===31&&j%6===0)continue;
  if(id===24){
   const peak=ya+1.03;
   span(x,ya,x+dx*.37,peak,mid,.048,dz-.02,glass);
   module(x+dx*.685,(peak+yb)/2,mid,Math.hypot(dx*.63,peak-yb)-.025,dz-.024,Math.atan2(yb-peak,dx*.63),'PV and daylight prism');
   span(x,ya-.31,x+dx*.37,peak-.31,z,.09,.113,steel);
   span(x+dx*.37,peak-.31,x+dx,yb-.31,z,.09,.113,steel);
   box(x+dx*.37,peak-.31,mid,.113,.08,dz,steel);
  }else if(id===30){
   for(let q=0;q<4;q++){
    const X=x+dx*(q+.5)/4;
    const u=module(X,ya,mid,.55,dz-.02,.39,'Photovoltaic louver');
    u.layers=['Glulam and diffuser','Glazed roof','Pivoting PV blade','Drive rail'];
    box(X,ya-.59,mid,.6,.036,dz,glass);
    box(X,ya-.77,z,.065,.355,.09,steel);
   }
   if(i%2===0)box(x,ya-1.18,mid,.28,1.16,dz,wood);
   box(x+dx/2,ya-1.38,mid,dx,.023,dz,white);
  }else if(id===31){
   module(x+dx/2,ya+.23,mid,dx-.06,dz-.028,-.193,'Racked rooftop module');
   box(x+.04,ya-.098,mid,.08,.45,.09,steel);
  }else{
   module(x+dx/2,(ya+yb)/2,mid,len-.046,dz/Math.cos(tilt)-.042,angle,
    is(26)?'Dragonscale roof facet':is(33)&&i<5?'Terrace PV glazing':is(25,28,32,37,38)?'Solar trellis':'Roof array',tilt);
  }
 }
 // Continuous support back to the roof or the open-court foundations.
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  const x=X(i),z=Z(j);
  if(id===23)continue;
  if(!occupied(Math.min(i,n-1),Math.min(j,m-1)))continue;
  if(i%4&&i!==n||j%4&&j!==m)continue;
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
  box(ax,(top+bottom)/2,az,.23,top-bottom,.23,metal);
  box(ax,bottom+.033,az,.48,.066,.48,steel);
  if(!support)box(ax,-.11,az,.67,.22,.67,stone);
  if(id===38)for(const s of [-1,1])span(ax,top-.85,ax+s*.92,top,az,.078,.08,steel);
 }
 if(id===31){
  for(let i=0;i<10;i++){
   const x=X(i+5)+dx*.5;
   for(let k=0;k<3;k++)module(x,4.99,Z(m)+k*1.19,dx-.04,1.16,-.18,'Entrance canopy');
   for(const s of [-1,1])box(x+s*(dx/2-.08),4.56,Z(m)+1.1,.105,.17,3.76,steel);
  }
  for(const i of [5,10,15])box(X(i),2.21,Z(m)+2,.18,4.42,.18,steel);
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
     module(x,y,z,1.95,dz-.036,-sign*Math.PI/2,'Façade PV screen');
     box(x-sign*.4,y,z,.16,.12,.092,steel);
     for(const dir of [-1,1])box(x-sign*.328,y+dir*.918,z,.075,.065,dz,alu);
    }
   }
  }
 }
}
