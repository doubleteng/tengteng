import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,seal,grey,frame,room} from './fabric.js';
const pi=Math.PI;
function roofLight(f,x,y,z,l,w,a,title,extra={}){
 const u=f.aperture(title,x,y,z,l,w,a,extra);
 frame(u,extra.color||glass,extra.timber?wood:steel);
 for(const s of [-1,1]){
  u.B(s*(l/2-.05),-.28,0,.10,.111,w,steel);
  u.B(s*(l/2-.042),-.358,0,.084,.045,w,alu);
  for(const t of [-1,1]){
   u.B(s*(l/2-.049),-.405,t*w*.37,.11,.055,.15,steel);
   u.B(s*(l/2-.117),-.455,t*w*.37,.245,.046,.15,steel);
  }
 }
 return u;
}
function kahn(f){
 const {box,span}=f;
 const w=6.096,d=30.48,h=4.52;
 for(const [i,count] of [6,4,6].entries()){
  const z=(i-1)*(d+1.2),start=(6-count)*w;
  box(start+count*w/2,-.24,z,count*w,.48,d+1.2,stone);
  for(let j=0;j<count;j++){
   const x=start+(j+.5)*w;
   const arc=t=>[x+w*((t-Math.sin(t))/(2*pi)-.5),h+.97*(1-Math.cos(t))];
   const end=pi-.146,slot=w*(pi-end+Math.sin(end))/pi;
   const portico=j===0;
   for(const side of [-1,1]){
    const pt=t=>arc(side<0?t:2*pi-t);
    const len=portico?pi:end;
    for(let k=0;k<24;k++){
     const A=pt(k*len/24),B=pt((k+1)*len/24);
     span(...A,...B,z,.128,d,stone,null,0,false);
     span(A[0],A[1]+.093,B[0],B[1]+.093,z,.042,d,grey,null,0,false);
    }
    box(x+side*(w/2-.09),h-.13,z,.18,.27,d,stone);
    if(!portico)box(x+side*(slot/2+.015),h+2.15,z,.105,.36,d,alu);
    for(const sign of [-1,1]){
     box(x+side*(w/2-.24),(h-.25)/2,z+sign*(d/2-.24),.46,h-.25,.46,stone);
     if(side<0&&!portico){
      box(x,h/2,z+sign*(d/2-.14),w-.96,h,.26,j%3?stone:glass);
      const arch=new T.Shape();
      arch.moveTo(-w/2+.14,0);
      for(let k=1;k<48;k++){
       const [a,b]=arc(pi*k/24);
       arch.lineTo((a-x)*.95,Math.max(0,b-h-.18));
      }
      arch.lineTo(w/2-.14,0);arch.closePath();
      f.solid(new T.ExtrudeGeometry(arch,{depth:.14,bevelEnabled:false}),stone,v(x,h,z+sign*(d/2-.14)-.07));
     }
    }
   }
   if(portico){
    box(x+w/2+.04,h/2,z,.08,h,d-1,glass);
    continue;
   }
   for(let k=0;k<10;k++){
    const zz=z+(k-4.5)*d/10;
    const u=roofLight(f,x,h+2.55,zz,slot+.055,d/10,0,'Crown slot',{base:0,reach:6,layers:['Cycloid shell and curb','Suspended reflector','Crown glazing','Gasket and cap']});
    for(const s of [-1,1]){
     for(let a=0;a<7;a++){
      const pt=t=>[x+s*.97*t,h+1.08+.3*t*t];
      span(...pt(a/7),...pt((a+1)/7),zz,.026,d/10,alu,u,-1);
     }
     for(const r of [-1,1]){
      box(x+s*.207,h+1.602,zz+r*1.16,.024,1.015,.028,steel,0,u,-1);
      box(x+s*.207,h+2.105,zz+r*1.16,.104,.043,.108,steel,0,u,-1);
     }
    }
   }
  }
  box(6*w-.1,h/2,z,.2,h,d,stone);
  if(i!==1)box(3*w,h+.07,z-Math.sign(z)*(d/2+.6),6*w,.14,1.2,grey);
 }
}
function menil(f){
 const {box,span}=f;
 room(f,0,0,46,52,5.6,1,grey,true);
 for(let j=0;j<25;j++){
  const x=(j-12)*2;
  for(let k=0;k<10;k++){
   const z=(k-4.5)*5.6;
   const u=roofLight(f,x,6.55,z,2,5.6,0,'Glass roof and leaf',{layers:['Steel truss','Ferrocement leaf','Roof glass','Clamping rail']});
   for(let a=0;a<12;a++){
    const pt=t=>[x-.84+1.66*t,5.12+.77*t*t];
    span(...pt(a/12),...pt((a+1)/12),z,.041,5.59,white,u,-1);
   }
   for(const s of [-1,1]){
    const y=z+2.36*s;
    span(x-.86,6.17,x+.77,5.77,y,.054,.064,steel,u,-1);
    span(x+.77,5.77,x+.95,6.17,y,.054,.064,steel,u,-1);
    span(x-.86,6.17,x-.81,5.14,y,.043,.052,steel,u,-1);
   }
   box(x,6.09,z-2.76,2,.16,.08,steel);
   box(x+.95,6.08,z,.1,.16,5.6,steel);
  }
 }
 for(const s of [-1,1])for(let j=0;j<=10;j++)box(s*24.95,3.045,(j-5)*5.6,.1,6.09,.12,steel);
}
function viipuri(f){
 const {box,solid}=f;
 room(f,0,0,18,36,6,1,white,true);room(f,13.5,-6,9,23,4.4,1,white);
 const shape=new T.Shape();
 shape.moveTo(-1.5,-1.5);shape.lineTo(1.5,-1.5);shape.lineTo(1.5,1.5);shape.lineTo(-1.5,1.5);shape.closePath();
 const hole=new T.Path();hole.absarc(0,0,1.19,0,pi*2,true);shape.holes.push(hole);
 const slab=new T.ExtrudeGeometry(shape,{depth:1.54,bevelEnabled:false}).rotateX(-pi/2);
 const liner=new T.CylinderGeometry(.9,1.19,1.54,48,1,true),cap=new T.CylinderGeometry(.935,.935,.033,48);
 function ring(a,b,h){
  const disk=new T.Shape(),cut=new T.Path();disk.absarc(0,0,b,0,2*pi,false);cut.absarc(0,0,a,0,2*pi,true);disk.holes.push(cut);
  return new T.ExtrudeGeometry(disk,{depth:h,bevelEnabled:false,curveSegments:24}).rotateX(-pi/2);
 }
 const flange=ring(.9,1.19,.08),collar=ring(.9,.962,.21),rim=ring(.88,.975,.065);
 for(let i=0;i<6;i++)for(let j=0;j<12;j++){
  const x=3*i-7.5,z=3*j-16.5;
  if(j>=10||j===9&&i>=3){box(x,6.77,z,3,1.54,3,white);continue}
  const u=f.aperture('Conical light well',x,7.85,z,1.87,1.87,0,{layers:['Splayed well','Flashed upstand','Circular glazing','Retaining ring']});
  solid(slab,stone,v(x,6,z));solid(liner,white,v(x,6.77,z));
  for(const [g,y,c,l] of [[flange,7.54,grey,1],[collar,7.62,steel,2],[cap,7.85,glass,3],[rim,7.867,alu,4]])solid(g,c,v(x,y,z),undefined,undefined,u,l);
  for(let a=0;a<8;a++)u.bolt(.943*Math.cos(a*pi/4),.082,.943*Math.sin(a*pi/4),.14,.014);
 }
 for(let j=0;j<6;j++)box(0,.11*j,10+.3*j,14,.22*j+.02,.3,wood);
 box(0,.66,14.9,17.5,1.32,5.8,wood);
}
function monitors(f,id){
 const {box,span}=f;
 const [nx,nz,w,d,h,l,t,rise]=({
  12:[4,4,6,6,3.45,3.14,3.1,3],13:[4,1,9,34,4.7,6,19,1.65],
  15:[3,1,9,23,5.25,6.8,18,2.48],21:[12,8,3,3,6.5,2.4,2.4,2.9]
 })[id];
 const W=nx*w,D=nz*d,lantern=id===21;
 room(f,0,0,W,D,h,1,id===12?white:wood,true);
 if(id===15){
  for(const s of [-1,1]){
   box(0,4,s*17,W+7,.28,11,wood);
   for(let j=0;j<5;j++)box(-14+7*j,1.93,s*18,.24,3.86,.24,steel);
  }
  room(f,27,1,16,14,3.8,1,stone);
 }
 if(lantern){
  for(const sx of [-1,1])for(let k=0;k<12;k++){
   const xx=-W/2+(k+.5)*w;
   box(xx,h-.26,sx*(D/2-.36),w,.52,.24,steel);
   for(const off of [-.83,0,.83])box(xx+off,h/2,sx*(D/2+.14),.116,h,.32,golden);
  }
  box(0,-.13,D/2+4,W,.26,8,grey);
  for(let j=0;j<=8;j++)box(-W/2+j*W/8,3.3,D/2+1,.15,6.6,.15,steel);
 }
 for(let j=0;j<nx;j++)for(let k=0;k<nz;k++){
  const x=(j+.5)*w-W/2,z=(k+.5)*d-D/2;
  if(id===12&&![5,6,9,10].includes(j*nz+k)){box(x,h+.14,z,w,.28,d,white);continue}
  for(const s of [-1,1]){
   box(x+s*(w+l)/4,h+.14,z,(w-l)/2,.28,d,grey);
   box(x,h+.14,z+s*(d+t)/4,l,.28,(d-t)/2,grey);
   box(x+s*(l/2+.11),h-.2,z,.22,.4,t+.24,id===13?wood:steel);
   box(x,h+.43,z+s*(t/2+.066),l,.3,.132,alu);
  }
  const flip=lantern?k%2===0:id===12?j===2:false;
  const a=flip?1:-1,high=x+a*l/2,low=x-a*l/2;
  const head=h+.61+rise;
  span(high,head,low,h+.61,z,.16,t+.24,lantern?golden:grey);
  for(const s of [-1,1]){
   const shape=new T.Shape();
   shape.moveTo(high,h+.53);shape.lineTo(low,h+.53);shape.lineTo(high,head-.064);shape.closePath();
   f.solid(new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false}),lantern?golden:white,v(0,0,z+s*(t/2+.06)-.06));
  }
  box(low,h+.46,z,.16,.36,t,steel);
  box(high,h+.44,z,.18,.32,t,steel);
  const panes=Math.ceil(t/2.6);
  for(let m=0;m<panes;m++){
   const zz=z+t*((m+.5)/panes-.5);
   const u=roofLight(f,high+a*.225,h+.6+rise/2,zz,rise,t/panes,-a*pi/2,
    lantern?'Coloured lantern':'Roof monitor',{color:lantern?[0xe1ac37,0xa1c875,0xcc6851,glass][(j+2*k)%4]:glass,timber:id===13,reach:l,layers:['Trimmer and cheek','Sill flashing','High glazing','Head and cap']});
   for(const sign of [-1,1]){
    const end=sign*rise/2;
    u.B(end,-.29,0,.125,.15,t/panes,steel);
    u.B(end,-.355,0,.095,.06,t/panes,id===13?wood:alu);
   }
   u.B(-a*(rise/2+.014),-.14,0,.028,.53,t/panes,alu,1);
   if(id===13||id===15)span(low,h+.37,high,head-.2,zz-t/panes/2,.19,.1,id===13?wood:steel);
  }
 }
}
const golden=0xc49949;
function teeth(f,id){
 const {box,span}=f;
 const [n,w,d,h,rise,rake]=({16:[6,5,25,6,2.4,.23],17:[4,5,17,6,2.6,1.4],18:[5,6,20,6,3,.5],19:[4,5,16,9,2.6,.27],20:[2,4,19,4.6,1.85,.5]})[id];
 const timber=id===16||id===18,W=n*w,finish=timber?wood:id===19?brick:white;
 room(f,0,0,W,d,h,id===18||id===19?2:1,finish,true);
 if(id===17){
  room(f,W/2+4,0,8,d,18,5,stone);
  for(let j=0;j<5;j++)for(let k=0;k<5;k++){
   const z=(k-2)*3.32;
   box(W/2+8.02,1.9+j*3.59,z,.04,2.07,1.48,steel);
   box(W/2+8.056,1.9+j*3.59,z,.033,1.91,1.32,glass);
  }
 }
 if(id===18){
  for(let j=0;j<n;j++)for(let k=0;k<22;k++){
   const x=-W/2+j*w+(k+.5)*w/22;
   const r=rise*(1-Math.abs((k+.5)/11-1));
   box(x,h+r/2,d/2+.055,.185,r,.11,wood);
  }
 }
 if(id===16)room(f,-W/2-15,0,30,d+10,9,1,steel);
 if(id===19){
  room(f,W/2+11,0,22,d,9,2,brick);room(f,W/2+27,0,10,d,12,3,brick);
  for(let j=0;j<2;j++)for(const s of [-1,1])span(W/2+5.5+j*11,11,W/2+5.5+j*11+s*5.5,9.2,0,.14,d,grey);
 }
 const bays=Math.ceil(d/2.4),dz=d/bays;
 for(let j=0;j<n;j++){
  const a=-W/2+j*w,m=a+w*rake,b=a+w;
  const slope=(x,y,X,Y)=>{
   const ang=Math.atan2(Y-y,X-x),dx=-Math.sin(ang),dy=Math.cos(ang);
   for(const [offset,t,c] of [[0,.075,wood],[.126,.177,insulation],[.231,.033,grey]])span(x+dx*offset,y+dy*offset,X+dx*offset,Y+dy*offset,0,t,d,c);
  };
  const up=id===20&&j===0;
  const s=id===20 ? .31:id===18 ? .56:1;
  const x=id===20?(up?b-(b-m)*s:a):m-(m-a)*s,X=id===20?(up?b:a+(m-a)*s):m;
  const y=id===20?(up?h+rise*s:h):h+rise*(1-s),Y=id===20?(up?h:h+rise*s):h+rise;
  if(id===20){
   if(up){slope(a,h,m,h+rise);slope(m,h+rise,x,y)}
   else{slope(X,Y,m,h+rise);slope(m,h+rise,b,h)}
  }else{
   if(x>a)slope(a,h,x,y);
   if(X<b)slope(X,Y,b,h);
  }
  for(const sign of [-1,1]){
   const face=new T.Shape();face.moveTo(a,h);face.lineTo(b,h);face.lineTo(m,h+rise);face.closePath();
   f.solid(new T.ExtrudeGeometry(face,{depth:.15,bevelEnabled:false}),finish,v(0,0,sign*(d/2-.075)-.075));
  }
  for(let k=0;k<bays;k++){
   const z=(k+.5)*dz-d/2;
   const angle=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y);
   const u=roofLight(f,(x+X)/2-.25*Math.sin(angle),(y+Y)/2+.25*Math.cos(angle),z,len,dz,angle,id===20?'Central valley light':'Glazed roof slope',{timber,layers:[timber?'Timber rafter':'Roof trimmer','Curb and flashing','Inclined glazing','Pressure cap']});
   const offset=angle>0?1:-1;
   u.B(offset*(len/2+.021),-.09,0,.042,.34,dz,alu,1);
   for(const [xx,yy,XX,YY] of [[a,h,m,h+rise],[m,h+rise,b,h]])span(xx,yy-.184,XX,YY-.184,z-dz/2,.28,.14,timber?wood:steel);
   if(timber)box((a+b)/2,h-.29,z-dz/2,w,.21,.13,wood);
  }
  box(a,h-.12,0,.24,.24,d,steel);
  box(a,h+.02,0,.34,.038,d,alu);
  for(const s of [-1,1])box(a+s*.16,h+.09,0,.018,.12,d,alu);
 }
}
const insulation=0xe3c387;
export function roofs(f,id){
 if(id===8)kahn(f);
 else if(id===9)menil(f);
 else if(id===10)viipuri(f);
 else if([12,13,15,21].includes(id))monitors(f,id);
 else teeth(f,id);
}
