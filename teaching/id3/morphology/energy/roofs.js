import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,seal,grey,frame,room} from './fabric.js?v=light4';
const pi=Math.PI;
function roofLight(f,x,y,z,l,w,a,title,extra={}){
 const u=f.aperture(title,x,y,z,l,w,a,extra);
 frame(u,extra.color||glass,extra.timber?wood:steel);
 for(const s of [-1,1]){
  u.B(s*(l/2-.05),-.28,0,.10,.111,w,steel);
  u.B(s*(l/2-.042),-.358,0,.084,.045,w,alu);
  for(const t of [-1,1]){
   u.B(s*(l/2-.049),-.404,t*w*.37,.10,.047,.15,steel);
   u.B(s*(l/2-.117),-.4505,t*w*.37,.234,.046,.15,steel);
  }
 }
 return u;
}
function kahn(f){
 const {box,span}=f;
 const w=6.096,d=30.48,h=4.52,channel=1.8288,pitch=w+channel;
 for(const [i,count] of [6,4,6].entries()){
  const z=(i-1)*(d+1.2),start=(6-count)*pitch,width=count*pitch-channel;
  box(start+width/2,-.24,z,width,.48,d+1.2,stone);
  for(let j=0;j<count;j++){
   const x=start+j*pitch+w/2;
   if(j<count-1){
    const cx=x+pitch/2;
    box(cx,h-.122,z,channel,.244,d,stone);
    box(cx,h+.047,z,channel,.094,d,0xc49e68);
    box(cx,h+.106,z,channel,.024,d,grey);
    for(const sign of [-1,1]){
     box(cx,h+.16,z+sign*(d/2-.1),channel,.084,.2,alu);
     box(cx,(h-.244)/2,z+sign*(d/2-.05),channel,h-.244,.10,glass);
     box(cx+sign*(channel/2-.043),h+.18,z,.086,.125,d,alu);
    }
   }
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
   // Travertine infill between exposed concrete jambs. Keep the crown unobstructed.
   if(i!==1&&j%2===1){
    for(const side of [-1,1]){
     box(x-.78,1.61,z+side*7.35,.16,3.22,8.8,0xe5ddd2);
     box(x+1.21,.205,z+side*7.35,.62,.41,2.65,wood);
    }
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
      box(x+s*.207,h+1.60,zz+r*1.16,.024,.994,.028,steel,0,u,-1);
      box(x+s*.207,h+2.098,zz+r*1.16,.104,.046,.108,steel,0,u,-1);
     }
    }
   }
  }
  box(6*pitch-channel-.1,h/2,z,.2,h,d,stone);
  if(i!==1)box((6*pitch-channel)/2,h+.07,z-Math.sign(z)*(d/2+.6),6*pitch-channel,.14,1.2,grey);
 }
}
function menil(f){
 const {box,span}=f;
 room(f,0,0,46,52,5.6,1,grey,true);
 for(const side of [-1,1]){
  for(const z of [-17,-6,6,17]){
   box(side*13.25,2.53,z,17.8,4.66,.18,white);
   box(side*4.44,2.53,z+2.55,.18,4.66,4.92,white);
   box(side*12.5,.405,z-2.88,2.81,.41,.62,wood);
  }
  for(let k=0;k<46;k++)box((k-22.5),3.09,side*26.05,.095,5.78,.1,grey);
 }
 for(let j=0;j<25;j++){
  const x=(j-12)*2;
  for(let k=0;k<10;k++){
   const z=(k-4.5)*5.6;
   const u=roofLight(f,x,6.55,z,2,5.6,0,'Glass roof and leaf',{layers:['Steel truss','Ferrocement leaf','Roof glass','Clamping rail']});
   for(let a=0;a<12;a++){
    const pt=t=>[x-.84+1.66*t,5.12+.77*t*t];
    span(...pt(a/12),...pt((a+1)/12),z,.025,5.59,white,u,-1,false);
   }
   for(const s of [-1,1]){
    const y=z+2.36*s;
    span(x-.86,6.17,x+.77,5.77,y,.054,.064,steel,u,-1);
    span(x+.77,5.77,x+.95,6.17,y,.054,.064,steel,u,-1);
    span(x-.86,6.17,x-.81,5.14,y,.043,.052,steel,u,-1);
   }
   for(const side of [-1,1]){
    box(x+side*.89,6.16,z,.06,.069,5.6,steel);
    for(const r of [-1,1])box(x+side*.89,6.125,z+r*2.36,.112,.054,.112,alu,0,u,-1);
   }
   box(x,6.09,z-2.76,2,.16,.08,steel);
   box(x+.95,6.08,z,.1,.16,5.6,steel);
  }
 }
 for(const s of [-1,1])for(let j=0;j<=10;j++)box(s*24.95,3.045,(j-5)*5.6,.1,6.09,.12,steel);
}
function viipuri(f){
 const {box,solid}=f;
 room(f,0,0,18,36,6,1,white,true);room(f,13.5,-11,9,34,4.4,1,white);
 // The lecture room has a continuous undulating timber soffit.
 for(let i=0;i<120;i++){
  const z=-27.68+i*.198;
  const y=3.76+.205*Math.sin((z+27)*.89)+.13*Math.sin(z*1.37);
  box(13.5,y,z,8.42,.055,.196,wood);
 }
 for(const sign of [-1,1]){
  box(sign*4.7,.61,-4,.96,.82,11,wood);
  for(let i=0;i<8;i++)box(sign*3.77,.45,-8.9+i*1.41,.48,.5,.5,wood);
 }
 for(let i=0;i<28;i++){
  const a=(i+.5)*pi/28;
  box(3.35*Math.cos(a),.73,4.38+3.35*Math.sin(a),.33,1.06,.15,wood);
 }
 const shape=new T.Shape();
 shape.moveTo(-1.5,-1.5);shape.lineTo(1.5,-1.5);shape.lineTo(1.5,1.5);shape.lineTo(-1.5,1.5);shape.closePath();
 const hole=new T.Path();hole.absarc(0,0,1.19,0,pi*2,true);shape.holes.push(hole);
 const slab=new T.ExtrudeGeometry(shape,{depth:1.54,bevelEnabled:false}).rotateX(-pi/2);
 const liner=new T.CylinderGeometry(.9,1.19,1.54,48,1,true),cap=new T.CylinderGeometry(.935,.935,.033,48);
 function ring(a,b,h){
  const disk=new T.Shape(),cut=new T.Path();disk.absarc(0,0,b,0,2*pi,false);cut.absarc(0,0,a,0,2*pi,true);disk.holes.push(cut);
  return new T.ExtrudeGeometry(disk,{depth:h,bevelEnabled:false,curveSegments:24}).rotateX(-pi/2);
 }
 const flange=ring(.9,1.19,.08),collar=ring(.9,.962,.21),rim=ring(.88,.975,.065),gasket=ring(.902,.934,.0035);
 for(let i=0;i<6;i++)for(let j=0;j<12;j++){
  const x=3*i-7.5,z=3*j-16.5;
  if(j>=10||j===9&&i>=3){box(x,6.77,z,3,1.54,3,white);continue}
  const u=f.aperture('Conical light well',x,7.85,z,1.87,1.87,0,{layers:['Splayed well','Flashed upstand','Circular glazing','Retaining ring']});
  solid(slab,stone,v(x,6,z));solid(liner,white,v(x,6.77,z));
  for(const [g,y,c,l] of [[flange,7.54,grey,1],[collar,7.62,steel,2],[gasket,7.83,seal,2],[cap,7.85,glass,3],[rim,7.8665,alu,4]])solid(g,c,v(x,y,z),undefined,undefined,u,l);
  for(let a=0;a<8;a++)u.bolt(.943*Math.cos(a*pi/4),.082,.943*Math.sin(a*pi/4),.14,.014);
 }
 for(let j=0;j<6;j++)box(0,.2+.11*(j+1),10+.3*j,14,.22*(j+1),.3,wood);
 for(const sign of [-1,1])for(let j=0;j<7;j++){
  const x=sign*7.67,z=j*3.7-14.3;
  box(x,1.18,z,.72,1.96,3.3,wood);
  for(let k=0;k<5;k++)box(x-sign*.475,.35+k*.42,z,.23,.034,3.3,wood);
 }
 box(0,.86,14.9,17.5,1.32,5.8,wood);
}
function monitors(f,id){
 const {box,span}=f;
 const [nx,nz,w,d,h,l,t,rise]=({
  12:[4,4,6.25,6.25,3.45,3.14,3.1,3],13:[4,1,9.6,36.3,4.7,6,19,1.65],
  15:[3,1,9,23,5.25,6.8,18,2.48],21:[12,8,3,3,6.5,2.365,1.997,2.809]
 })[id];
 const W=nx*w,D=nz*d,lantern=id===21;
 room(f,0,0,W,D,h,1,id===12?white:wood,true);
 if(id===12){
  for(const side of [-1,1]){
   for(const a of [-1,1])box(side*6.25,h/2,a*8.125,.13,h,8.75,white);
   box(0,h/2,side*6.25,11.8,h,.14,wood);
  }
 }
 if(id===13){
  for(const x of [-12,-8,-4,4,8,12])for(const z of [-10,0,10]){
   box(x,.95,z,.62,1.5,6.2,wood);
   for(let q=0;q<5;q++)box(x,.31+.32*q,z,.79,.042,6.2,wood);
  }
  for(let k=0;k<12;k++){
   const zz=(k-5.5)*d/12;
   for(let j=0;j<nx;j++){
    const x=(j+.5)*w-W/2;
    box(x,h-.58,zz,w,.36,.145,wood);
    if(k%3===1)box(x-w*.47,(h-.76)/2,zz,.19,h-.76,.19,wood);
   }
  }
  for(let j=0;j<95;j++)box(-W/2-.04,h*.5,(j-47)*d/95,.08,h,.32,wood);
 }
 if(id===15){
  for(const s of [-1,1]){
   box(0,4,s*17,W+7,.28,11,wood);
   for(let j=0;j<26;j++)for(let q=0;q<5;q++)box((j-12.5)*1.24,4.237,s*(12.8+q*2),1.19,.074,1.956,0x315671);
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
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   const x=(j-1.5)*(W-.48)/3,z=(k-1.5)*(D-.48)/3;
   if(j===0||j===3||k===0||k===3){
    for(const sign of [-1,1])box(x+sign*.092,h/2,z,.092,h,.136,steel);
   }
  }
  for(let k=0;k<=8;k++)box(0,h-.45,Z(k),W-.4,.45,.16,steel);
  function Z(k){return (k-4)*2.94}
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
  const panes=id===12||lantern?1:Math.ceil(t/2.6);
  for(let m=0;m<panes;m++){
   const zz=z+t*((m+.5)/panes-.5);
   const u=roofLight(f,high+a*.225,h+.6+rise/2,zz,rise,t/panes,-a*pi/2,
    lantern?'Coloured lantern':'Roof monitor',{color:lantern?[0xe1ac37,0xa1c875,0xcc6851,glass][(j+2*k)%4]:glass,timber:id===13,reach:l,layers:['Trimmer and cheek','Sill flashing','High glazing','Head and cap']});
   for(const sign of [-1,1]){
    const end=sign*rise/2;
    u.B(end,-.29,0,.125,.15,t/panes,steel);
    u.B(end,-.355,0,.095,.06,t/panes,id===13?wood:alu);
   }
   u.B(a*(rise/2+.014),-.14,0,.028,.53,t/panes,alu,1);
   u.B(a*(rise/2+.046),.113,0,.036,.024,t/panes,alu,1);
   if(lantern){
    span(high+a*.225,head+.08,high+a*.467,head-.565,zz,.04,t/panes,golden,u,4);
    u.B(-a*(rise*.5+.075),-.14,0,.042,.4,t/panes,golden,4);
    u.layers=['Steel lantern curb','Sill flashing','Coloured pane','Projecting hood'];
   }
   if(id===12||id===13){
    const hand=-a;
    u.B(hand*(rise*.5-.12),.092,0,.043,.05,t/panes-.06,alu,4);
    for(const edge of [-1,1])u.B(hand*(rise*.5-.12),.135,edge*t/panes*.38,.081,.036,.12,steel,4);
    u.layers=['Roof trimmer','Weather sill','Venting sash','Hinge rail and cover'];
   }
   if(id===15){
    u.B(-a*(rise*.5+.105),.384,0,.094,1.21,t/panes,wood,4);
    for(const edge of [-1,1])u.B(-a*(rise*.5+.02),.378,edge*t/panes*.36,.076,.93,.069,steel,4);
   }
   if(id===13||id===15)span(low,h+.37,high,head-.2,zz-t/panes/2,.19,.1,id===13?wood:steel);
  }
 }
}
const golden=0xc49949;
function teeth(f,id){
 const {box,span}=f;
 const [n,w,d,h,rise,rake]=({16:[9,5,35,6,2.4,.23],17:[4,4.8768,20.7264,5.4864,2.38,.22],18:[5,6,20,6,3,.5],19:[4,5,16,9,2.6,.27],20:[2,4.6,22.3,4.6,1.85,.5]})[id];
 const timber=id===16||id===18,W=n*w,finish=timber?wood:id===19?brick:white;
 room(f,0,0,W,d,h,id===18||id===19?2:1,finish,true);
 if(id===17){
  for(const x of [-W/2+1.2,W/2-1.2])box(x,2.48,0,.16,4.56,d-4.2,white);
  box(-1,2.48,-d/2+.84,W-4.5,4.56,.14,white);
  box(0,.216,0,W-.54,.032,d-.54,0xb2ada7);
  room(f,W/2+4,0,8,d,18,5,stone);
  for(let j=0;j<5;j++)for(let k=0;k<5;k++){
   const z=(k-2)*3.32;
   box(W/2+8.02,1.9+j*3.59,z,.04,2.07,1.48,steel);
   box(W/2+8.056,1.9+j*3.59,z,.033,1.91,1.32,glass);
  }
 }
 if(id===20){
  for(const s of [-1,1]){
   for(const z of [-6.6,-2.2,2.2,6.6])box(s*2.91,h/2,z,2.86,h,.15,white);
   for(let j=0;j<5;j++){
    const z=(j-2)*4.4;
    box(s*1.46,h/2,z-.47,.14,h,3.31,0xa87357);
    box(s*1.46,3.54,z+1.655,.14,2.12,.94,0xa87357);
    box(s*.29,.211,z,.055,.022,4.396,wood);
   }
  }
 }
 if(id===18){
  for(let i=1;i<n;i++)for(const s of [-1,1]){
   box(-W/2+i*w,1.49,s*5.5,.15,2.58,8.35,wood);
   box(-W/2+i*w,4.59,s*5.5,.15,2.78,8.35,wood);
  }
  for(let j=0;j<n;j++)for(let k=0;k<22;k++){
   const x=-W/2+j*w+(k+.5)*w/22;
   const r=rise*(1-Math.abs((k+.5)/11-1));
   box(x,h+r/2,d/2+.055,.185,r,.11,wood);
  }
 }
 if(id===16)room(f,-W/2-41.25,0,82.5,90,9,1,steel);
 if(id===19){
  room(f,W/2+11,0,22,d,9,2,brick);room(f,W/2+27,0,10,d,12,3,brick);
  for(let j=0;j<2;j++)for(const s of [-1,1])span(W/2+5.5+j*11,11,W/2+5.5+j*11+s*5.5,9.2,0,.14,d,grey);
 }
 const bays=Math.ceil(d/2.4),dz=d/bays;
 for(let j=0;j<n;j++){
  const a=-W/2+j*w,m=a+w*rake,b=a+w;
  const foot=id===17?b-w*.26:b;
  if(foot<b){
   box((foot+b)/2,h,0,b-foot,.22,d,grey);
   for(const e of [foot,b])box(e,h-.45,0,.095,.88,d,white);
  }
  if(!(m>a&&m<foot))throw Error('Ridge outside roof bay');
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
   if(X<foot)slope(X,Y,foot,h);
  }
  for(const sign of [-1,1]){
   const face=new T.Shape();face.moveTo(a,h);face.lineTo(foot,h);face.lineTo(m,h+rise);face.closePath();
   f.solid(new T.ExtrudeGeometry(face,{depth:.15,bevelEnabled:false}),finish,v(0,0,sign*(d/2-.075)-.075));
  }
  for(let k=0;k<bays;k++){
   const z=(k+.5)*dz-d/2;
   const angle=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y);
   const u=roofLight(f,(x+X)/2-.25*Math.sin(angle),(y+Y)/2+.25*Math.cos(angle),z,len,dz,angle,id===20?'Central valley light':'Glazed roof slope',{timber,layers:[timber?'Timber rafter':'Roof trimmer','Curb and flashing','Inclined glazing','Pressure cap']});
   const offset=angle>0?1:-1;
   if(id===17||id===19){
    u.B(0,-.56,0,len-.08,.018,dz-.045,glass,-1);
    for(const side of [-1,1])u.B(side*(len*.5-.09),-.487,0,.076,.128,dz-.04,alu,-1);
    u.layers=['Roof trimmer','Light diffuser','Insulated roof light','Ridge cap'];
   }
   if(id===16||id===18){
    for(const side of [-1,1]){
     u.B(0,-.261,side*(dz/2-.05),len-.2,.073,.1,timber?wood:alu,1);
     u.B(offset*(len*.5-.097),.088,side*dz*.37,.061,.042,.14,steel,4);
    }
   }
   u.B(offset*(len/2+.021),-.09,0,.042,.34,dz,alu,1);
   for(const [xx,yy,XX,YY] of [[a,h,m,h+rise],[m,h+rise,foot,h]])span(xx,yy-.184,XX,YY-.184,z-dz/2,.28,.14,timber?wood:steel);
   if(timber)box((a+b)/2,h-.29,z-dz/2,w,.21,.13,wood);
  }
  if(id===20&&j===1){
   box(a,h-.2,0,.43,.085,d,steel);
   for(const sign of [-1,1])box(a+sign*.195,h-.064,0,.04,.188,d,alu);
   box(a,h-.64,d/2-.127,.147,.792,.17,alu);
  }else box(a,h-.12,0,.24,.24,d,steel);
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
