import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,seal,grey,frame,room} from './fabric.js?v=site5';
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
function monitors(f){
 const {box,span}=f;
 const [nx,nz,w,d,h,l,t,rise]=[3,1,9,23,5.25,6.8,18,2.48];
 const W=nx*w,D=nz*d;
 room(f,0,0,W,D,h,1,0xc89862,true);
 {
  for(const s of [-1,1]){
   // Weathering-steel screen on a secondary frame in front of the masonry.
   const screen=s*(D/2+.09);
   for(let i=0;i<3;i++){
    const x=(i-1)*w;
    for(let k=0;k<24;k++){
     const p=(k+.5)/24;
     const H=h+.55+(1-p)*rise;
     box(x+(p-.5)*w,1.18+H/2,screen,.33,H-2.36,.06,k%3===0?0xa26136:0xbb7d40);
    }
    for(let k=0;k<4;k++)box(x-4.43+k*2.25,4.52,screen+s*.075,.10,4.08,.09,0x684631);
    for(let k=0;k<5;k++)box(x,2.55+k*.885,screen+s*.075,w,.075,.09,0x684631);
   }
   box(0,4,s*17,W+7,.28,11,0x714636);
   for(let i=0;i<5;i++){
    const x=(i-2)*7;
    box(x,3.68,s*17,.095,.36,10.95,steel);
    box(x,3.47,s*17,.25,.06,10.95,steel);
    for(const dir of [-1,1])f.strut(v(x,2.73,s*18),v(x,3.44,s*(18+dir*2.64)),.104,steel);
   }
   for(let j=0;j<26;j++)for(const off of [-.43,.43])
    box((j-12.5)*1.24+off,4.17,s*16.8,.057,.06,10,alu);
   for(let j=0;j<26;j++)for(let q=0;q<5;q++)box((j-12.5)*1.24,4.237,s*(12.8+q*2),1.19,.074,1.956,0x315671);
   for(let j=0;j<5;j++)box(-14+7*j,1.72,s*18,.24,3.44,.24,steel);
  }
  room(f,27,1,16,14,3.8,1,stone);
 }
 for(let j=0;j<nx;j++)for(let k=0;k<nz;k++){
  const x=(j+.5)*w-W/2,z=(k+.5)*d-D/2;
  for(const s of [-1,1]){
   box(x+s*(w+l)/4,h+.14,z,(w-l)/2,.28,d,grey);
   box(x,h+.14,z+s*(d+t)/4,l,.28,(d-t)/2,grey);
   box(x+s*(l/2+.11),h-.2,z,.22,.4,t+.24,steel);
   box(x,h+.43,z+s*(t/2+.066),l,.3,.132,alu);
  }
  const a=-1,high=x+a*l/2,low=x-a*l/2;
  const head=h+.61+rise;
  span(high,head,low,h+.61,z,.16,t+.24,grey);
  for(const s of [-1,1]){
   const shape=new T.Shape();
   shape.moveTo(high,h+.53);shape.lineTo(low,h+.53);shape.lineTo(high,head-.064);shape.closePath();
   f.solid(new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false}),white,v(0,0,z+s*(t/2+.06)-.06));
  }
  box(low,h+.46,z,.16,.36,t,steel);
  box(high,h+.44,z,.18,.32,t,steel);
  const panes=Math.ceil(t/2.6);
  for(let m=0;m<panes;m++){
   const zz=z+t*((m+.5)/panes-.5);
   const u=roofLight(f,high+a*.225,h+.6+rise/2,zz,rise,t/panes,-a*pi/2,
    'Roof monitor',{reach:l,layers:['Trimmer and cheek','Sill flashing','High glazing','Head and cap']});
   for(const sign of [-1,1]){
    const end=sign*rise/2;
    u.B(end,-.29,0,.125,.15,t/panes,steel);
    u.B(end,-.355,0,.095,.06,t/panes,alu);
   }
   u.B(a*(rise/2+.014),-.14,0,.028,.53,t/panes,alu,1);
   u.B(a*(rise/2+.046),.113,0,.036,.024,t/panes,alu,1);
   {
    u.B(-a*(rise*.5+.105),.384,0,.094,1.21,t/panes,0x8f5b33,4);
    u.B(-a*(rise*.5+.16),.384,0,.016,1.25,t/panes,alu,4);
    u.B(-a*(rise*.5+.091),1.005,0,.122,.026,t/panes,alu,4);
    u.layers=['Monitor trimmer','Folded sill','Clerestory glazing','Projecting metal hood'];
    for(const edge of [-1,1])u.B(-a*(rise*.5+.02),.378,edge*t/panes*.36,.076,.93,.069,steel,4);
   }
   span(low,h+.37,high,head-.2,zz-t/panes/2,.19,.1,steel);
  }
 }
}
const golden=0xc49949;
// Façade openings are voids between cast piers and spandrels.
function frontage(f,x,y,z,w,d,h,n,b,c,side=false){
 const pitch=w/n;
 function band(offset,elev,W,H,depth,color){
  if(side)f.box(x,y+elev,z+offset,depth,H,W,color);
  else f.box(x+offset,y+elev,z,W,H,depth,color);
 }
 const sill=y<.5?.26:.86,head=h-.51;
 band(0,sill/2,w,sill,d,c);
 band(0,h-.255,w,.51,d,c);
 for(let j=0;j<n;j++){
  const u=pitch*(j+.5-n/2),H=head-sill;
  for(const sign of [-1,1]){
   band(u+sign*(pitch+b)/4,sill+H/2,(pitch-b)/2,H,d,c);
   band(u+sign*(b-.09)/2,sill+H/2,.09,H,.143,steel);
   band(u,sill+H/2+sign*(H-.09)/2,b-.18,.09,.143,steel);
  }
  band(u,sill+H/2,b-.18,H-.18,.026,glass);
 }
}
function stair(f,x,y,z,len,H,width,n){
 for(let i=0;i<n;i++)f.box(x+len*(i+.5)/n,y+H*(i+.5)/n,z,len/n,H/n,width,0xbfb9a9);
 for(const s of [-1,1]){
  const q=z+s*(width/2-.045);
  f.span(x,y-.12,x+len,y+H-.12,q,.26,.09,steel);
  f.span(x,y+.96,x+len,y+H+.96,q,.062,.074,wood);
  for(let i=0;i<=n;i++)f.box(x+len*i/n,y+H*i/n+.43,q,.026,1.04,.026,steel);
 }
}
function gable(f,a,m,b,h,r,z,col){
 const face=new T.Shape([new T.Vector2(a,h),new T.Vector2(b,h),new T.Vector2(m,h+r)]);
 f.solid(new T.ExtrudeGeometry(face,{depth:.15,bevelEnabled:false}),col,v(0,0,z-.075));
}
function teeth(f,id){
 const {box,span}=f;
 const [widths,D,h,R]=({
  16:[Array(9).fill(5),35,10.2,2.4],
  17:[Array(4).fill(4.8768),20.7264,5.4864,2.38],
  18:[[7.8,6,6,6,8.4],16,6,3],
  19:[Array(4).fill(5),16,9,2.6]
 })[id];
 const n=widths.length,W=widths.reduce((a,b)=>a+b),timber=id===16||id===18;
 const finish=timber?wood:id===19?brick:white;
 if(id===17){
  // The clear-span gallery sits behind the five-storey concrete street wing.
  box(0,.10,0,W,.2,D,0xb2ada7);
  for(const s of [-1,1]){
   box(s*(W/2-.14),h/2+.1,0,.28,h-.2,D,white);
   box(0,h/2+.1,s*(D/2-.14),W-.56,h-.2,.28,white);
  }
  const X=W/2;
  for(let i=0;i<5;i++){
   const y=i*3.6;
   box(X+4,y+.1,0,8,.2,D,stone);
   for(const sign of [-1,1])box(X+3.82,y+1.9,sign*(D/2-.15),7.64,3.4,.3,0xb5afa4);
   if(i>0)box(X+.15,y+1.9,0,.3,3.4,D-.6,stone);
   frontage(f,X+7.82,y+.2,0,D,.36,3.4,i?5:3,i?1.58:4.12,0xb5afa4,true);
   for(let a=0;a<3;a++)box(X+4.26,y+1.9,(a-1)*4.14,4.9,3.4,.11,white);
  }
  box(X+4,18.11,0,8,.22,D,grey);
  room(f,4,-D/2-2.7,W+8,5.4,3.36,1,stone);
  for(const x of [-6,-2,3.8,10])box(x,1.74,-D/2-3,.16,3.08,4.22,white);
 }
 if(id===18){
  room(f,0,0,W,D,h,2,wood,true);
  let start=-W/2;
  for(let i=0;i<n;i++){
   const w=widths[i],cx=start+w/2;
   if(i)for(const s of [-1,1])box(start,1.5,s*4.6,.15,2.6,6.18,wood);
   for(const z of [-4,1.8]){
    box(cx,4.02,z,3.38,.08,1.32,0xddb985);
    for(const s of [-1,1])for(const r of [-1,1])box(cx+s*1.54,3.59,z+r*.56,.08,.78,.08,wood);
   }
   if(i>0&&i<4){
    box(cx,3.11,9.46,w,.22,2.92,wood);
    box(cx,4.23,10.87,w,.09,.12,wood);
    for(let k=0;k<29;k++)box(start+(k+.5)*w/29,3.7,10.87,.075,.96,.085,wood);
    for(const sign of [-1,1])box(cx+sign*(w/2-.1),3,10.7,.16,6,.16,wood);
   }
   start+=w;
  }
  room(f,W/2-4.2,11,8.4,6,h,2,wood,true);
 }
 if(id===16){
  room(f,0,0,W,D,h,1,white,true,true);
  // The galleries are open to a planted, three-storey atrium.
  for(const s of [-1,1]){
   for(let k=1;k<3;k++){
    const y=3.4*k;
    box(s*17.385,y,0,9.71,.32,D-.56,stone);
    for(const [a,b] of [[-17.22,.65],[2.95,17.22]]){
     box(s*12.61,y+1.19,(a+b)/2,.1,.08,b-a,wood);
     const bars=Math.ceil((b-a)/.185);
     for(let j=0;j<bars;j++)box(s*12.61,y+.655,a+(j+.5)*(b-a)/bars,.037,.99,.037,white);
    }
   }
   for(let k=-3;k<=3;k++){
    box(s*12.87,h/2+.1,k*5,.28,h-.2,.28,wood);
    box(s*17.55,h-.4,k*5,9.39,.8,.24,wood);
   }
  }
  for(let k=0;k<2;k++){
   const y=k*3.4+.16;
   stair(f,-12.53,y,1.8,4.4,1.7,2.3,10);
   stair(f,8.13,y+1.7,1.8,4.4,1.7,2.3,10);
   box(0,y+1.56,1.8,16.26,.28,2.3,stone);
   for(const s of [-1,1]){
    box(0,y+2.66,1.8+s*1.108,16.26,.065,.064,wood);
    for(let j=-54;j<=54;j++)box(j*.15,y+2.164,1.8+s*1.108,.034,.93,.034,white);
    box(0,y+1.31,1.8+s*1.108,16.26,.22,.115,steel);
   }
  }
  for(let j=-2;j<=2;j++)box(0,h-.47,j*6,25.45,.94,.21,wood);
  for(let i=0;i<3;i++)box(5.6,.43,-9+i*8,5,.46,3,0x7f8665);
  room(f,-W/2-41.25,0,82.5,90,9,1,0xa7a69f);
  for(let i=0;i<2;i++)room(f,0,(i?1:-1)*31,45,27,10.2,3,wood,false,true);
 }
 if(id===19){
  for(const y of [0,4.5]){
   box(0,y+.1,0,W,.2,D,0xc6c0b5);
   frontage(f,0,y+.2,D/2-.18,W,.36,4.3,4,y?1.97:3.05,brick);
   box(0,y+2.35,-D/2+.18,W,4.3,.36,brick);
   for(const s of [-1,1])box(s*(W/2-.17),y+2.35,0,.34,4.3,D-.72,white);
  }
  let left=W/2;
  // Three retained scenery workshops and the taller end block.
  for(const [w,H,roof] of [[13,9.12,1.43],[8.2,7.66,0],[10.6,9.12,2.17],[9.3,12.94,0]]){
   const X=left+w/2,count=H>12?4:2,step=H/count;
   for(let i=0;i<count;i++){
    const y=i*step;
    box(X,y+.1,0,w,.2,D,stone);
    frontage(f,X,y+.2,D/2-.2,w,.4,step-.2,3,1.22,0x97573c);
    box(X,y+step/2+.1,-D/2+.2,w,step-.2,.4,brick);
    for(const s of [-1,1])box(X+s*(w/2-.14),y+step/2+.1,0,.28,step-.2,D-.8,white);
   }
   if(roof){
    for(const s of [-1,1]){
     span(X,H+roof,X+s*w/2,H,0,.2,D,grey);
     gable(f,left,X,left+w,H,roof,s*(D/2-.1),brick);
    }
   }else box(X,H+.11,0,w,.22,D,grey);
   left+=w;
  }
 }
 let edge=-W/2;
 for(let j=0;j<n;j++){
  const w=widths[j],a=edge,b=edge+=w;
  const rake=id===19?.038+.065*j:id===18?.5:id===17?.22:.23;
  const rise=id===18?w*.5:R;
  const m=a+w*rake;
  const front=id===18?(j===4?14:j===0?8:11):D/2;
  const d=front+D/2,cz=front-d/2;
  // VELUX documents 250 modules. The split by row is reconstructed.
  const bays=id===16?(j===8?26:28):Math.ceil(d/2.4),dz=d/bays;
  const foot=id===17?b-w*.26:b;
  if(foot<b){
   box((foot+b)/2,h,cz,b-foot,.22,d,grey);
   for(const e of [foot,b])box(e,h-.45,cz,.095,.68,d,white);
  }
  const slope=(x,y,X,Y)=>{
   const ang=Math.atan2(Y-y,X-x),dx=-Math.sin(ang),dy=Math.cos(ang);
   for(const [offset,t,c] of [[0,.075,timber?wood:white],[.126,.177,insulation],[.231,.033,grey]])span(x+dx*offset,y+dy*offset,X+dx*offset,Y+dy*offset,cz,t,d,c);
   for(let q=0;q<d/.72;q++)span(x+dx*.266,y+dy*.266,X+dx*.266,Y+dy*.266,-D/2+.1+q*.72,.037,.032,alu);
  };
  const fraction=id===18?.56:1;
  const x=m-(m-a)*fraction,X=m,y=h+rise*(1-fraction),Y=h+rise;
  if(x>a)slope(a,h,x,y);
  slope(m,Y,foot,h);
  const recessed=id===18&&j>0&&j<4;
  gable(f,a,m,foot,h,rise,-D/2+.075,finish);
  gable(f,a,m,foot,h,rise,(recessed?8:front)-.075,finish);
  if(id===18&&!recessed)for(let k=0;k<30;k++){
   const p=(k+.5)/30,H=rise*(1-Math.abs(2*p-1));
   box(a+p*w,h+H/2,front+.043,w/30-.036,H,.086,k%2?0xb28257:0xa16f48);
  }
  for(let k=0;k<bays;k++){
   const z=(k+.5)*dz-D/2;
   const angle=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y);
   const u=roofLight(f,(x+X)/2-.25*Math.sin(angle),(y+Y)/2+.25*Math.cos(angle),z,len,dz,angle,'Glazed roof slope',{timber,layers:[timber?'Timber rafter':'Roof trimmer','Curb and flashing','Inclined glazing','Pressure cap']});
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
  box(a,h-.12,cz,.24,.24,d,steel);
  box(a,h+.02,cz,.34,.038,d,alu);
  for(const s of [-1,1])box(a+s*.16,h+.09,cz,.018,.12,d,alu);
 }
}
const insulation=0xe3c387;
export function roofs(f,id){
 if(id===20)clinic(f);
 else if(id===21)prayerHall(f);
 else if(id===15)monitors(f);
 else teeth(f,id);
}
// Keep the visible lining, weather layer and supporting seam in one coordinate
// system. Each sheet follows the actual corner points of a planar polygon.
function sheet(f,pts,t,color,offset=0){
 const a=pts[0],axis=pts[1].clone().sub(a).normalize();
 const normal=axis.clone().cross(pts[2].clone().sub(a)).normalize();
 if(normal.y<0)normal.negate();
 const across=normal.clone().cross(axis);
 const poly=new T.Shape(pts.map(p=>{
  const r=p.clone().sub(a);
  return new T.Vector2(axis.dot(r),across.dot(r));
 }));
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis,across,normal));
 return f.solid(new T.ExtrudeGeometry(poly,{depth:t,bevelEnabled:false}),color,a.clone().addScaledVector(normal,offset),undefined,q);
}
// BAarqs, planta alta and two cuts through Villa Constitución. The two
// consultation bays, centre stair and long rear conference room have different
// light wells. The left-hand court remains open to the drive below.
function clinic(f){
 const {box,strut}=f,skin=0xabadb1,oak=0x85543c;
 const L=-5.3,R=5.3,A=-1.18,B=.72,H=5.92;
 box(0,-.1,0,10.6,.2,16.6,stone);
 box(-5.19,1.55,0,.22,3.1,16.6,stone);
 box(-2.22,1.55,0,.2,3.1,16.6,white);
 box(5.19,1.55,0,.22,3.1,16.6,stone);
 for(const z of [-7.96,-4.3,-1.4,1.53,4.1]){
  box(-.78,1.55,z,2.68,3.1,.13,white);
  box(3.74,1.55,z,2.9,3.1,.13,white);
 }
 for(const z of [-6.5,-3.28,-.25,2.61]){
  for(const x of [.63,2.22])box(x,1.55,z,.14,3.1,1.93,white);
 }
 frontage(f,3.03,0,8.16,4.1,.28,3.1,2,1.8,stone);
 frontage(f,1.48,0,-8.15,7.18,.3,3.1,3,1.64,stone);
 for(const [x,X,z,Z] of [[L,A,-8.3,-1.51],[L,A,1,8.3],[B,R,-8.3,8.3],[A,B,-8.3,4.6]]){
  box((x+X)/2,3.22,(z+Z)/2,X-x,.24,Z-z,stone);
 }
 // Flight rises from the street entrance to the upper corridor.
 for(let i=0;i<19;i++){
  const z=8.2-(i+.5)*3.6/19;
  box(-.23,(i+.5)*3.34/19,z,1.66,3.34/19,3.6/19,oak);
 }
 for(const x of [A+.2,B-.2]){
  for(const y of [-.15,.93])strut(v(x,y,8.2),v(x,3.34+y,4.6),.085,steel);
 }
 for(const sign of [-1,1]){
  const x=sign*5.19;
  for(const [z,Z] of [[-8.3,-1.51],[1,8.3],...(sign>0?[[-1.51,1]]:[])]){
   box(x,4.63,(z+Z)/2,.22,2.58,Z-z,oak);
   box(x+sign*.123,4.63,(z+Z)/2,.026,2.58,Z-z,skin);
  }
  box(0,4.63,sign*8.2,10.16,2.58,.2,oak);
  box(0,4.63,sign*8.314,10.65,2.58,.028,skin);
 }
 for(const [x,X,ends] of [[L,A,[-8.3,-1.51,1,4.55,8.3]],[B,R,[-8.3,-1.51,1,4.55,8.3]]]){
  const inner=x===L?A:B;
  for(const z of ends.slice(1,-1))box((x+X)/2,4.63,z,X-x-.44,2.58,.15,oak);
  for(let k=1;k<ends.length;k++){
   const z=ends[k-1],Z=ends[k];
   if(k===1)continue;
   if(k===2&&x===L){
    box(inner,4.63,(z+Z)/2,.036,2.58,Z-z,glass);
    continue;
   }
   box(inner,4.63,(z+Z+.9)/2,.15,2.58,Z-z-.9,oak);
   box(inner,5.72,z+.45,.15,.40,.90,oak);
   box((x+X)/2,4.14,(z+Z)/2,.94,.08,1.72,wood);
   for(const s of [-1,1])box((x+X)/2,3.72,(z+Z)/2+s*.79,.89,.76,.063,steel);
  }
 }
 box(-.39,4.14,-4.83,4.92,.08,1.42,wood);
 for(const x of [-2.4,1.6])box(x,3.72,-4.83,.12,.76,1.26,steel);
 function hip(x,X,z,Z,xc,zc,width,depth,top){
  const corners=(a,b,c,d,y)=>[v(a,y,c),v(b,y,c),v(b,y,d),v(a,y,d)];
  const bottom=corners(x,X,z,Z,H);
  const head=corners(xc-width/2,xc+width/2,zc-depth/2,zc+depth/2,top);
  for(let i=0;i<4;i++){
   const j=(i+1)%4,p=[bottom[i],bottom[j],head[j],head[i]];
   sheet(f,p,.034,oak,-.034);
   sheet(f,p,.108,insulation);
   sheet(f,p,.025,skin,.108);
   const count=Math.ceil(bottom[i].distanceTo(bottom[j])/.64);
   for(let k=1;k<count;k++){
    const a=bottom[i].clone().lerp(bottom[j],k/count),b=head[i].clone().lerp(head[j],k/count);
    const N=b.clone().sub(a).cross(bottom[j].clone().sub(bottom[i])).normalize();
    if(N.y<0)N.negate();
    strut(a.addScaledVector(N,.144),b.addScaledVector(N,.144),.025,alu);
   }
  }
  const u=roofLight(f,xc,top+.23,zc,width,depth,0,'Truncated hip skylight',{timber:true,layers:['Timber reveal','Metal upstand','Insulated roof glass','Cap and drip']});
  for(const s of [-1,1]){
   u.B(0,-.154,s*(depth/2-.068),width-.2,.14,.136,wood);
   u.B(s*(width/2+.047),-.043,0,.094,.022,depth+.18,alu,4);
   u.B(s*(width/2+.084),-.11,0,.02,.112,depth+.18,alu,4);
   u.B(0,-.043,s*(depth/2+.045),width,.022,.09,alu,4);
   u.B(0,-.11,s*(depth/2+.08),width,.112,.02,alu,4);
  }
 }
 hip(L,R,-8.3,-1.51,-.25,-4.9,5.6,1.63,8.16);
 hip(A,R,-1.51,1,1.33,-.22,2.92,1.06,6.84);
 for(const [x,X] of [[L,A],[B,R]])for(const [z,Z] of [[1,4.55],[4.55,8.3]]){
  hip(x,X,z,Z,(x+X)/2+(x<0?-.69:.69),(z+Z)/2,1.79,1.33,8.11);
 }
 hip(A,B,1,4.55,-.23,2.84,.92,1.6,6.89);
 hip(A,B,4.55,8.3,-.23,6.45,.96,1.7,7.45);
 for(const x of [A,B]){
  box(x,H-.09,4.65,.22,.045,7.3,steel);
  for(const s of [-1,1])box(x+s*.1,H-.02,4.65,.02,.1,7.3,alu);
  box(x,4.63,8.36,.085,2.58,.075,alu);
 }
}
// Newport, Australia. The 24 column locations form a 5 by 3 grid of bays.
// Model each triangle once, then transform the glass, hinges, bolt guides,
// opaque hood, and the corresponding hole in the concrete ceiling together.
function prayerHall(f){
 const {box}=f,bay=7.5,w=5*bay,d=3*bay,h=6.5;
 box(0,.1,0,w,.2,d,0xb9b4a0);
 box(0,.211,0,w-.6,.022,d-.6,0xc4bdae);
 for(let i=0;i<=5;i++)for(let j=0;j<=3;j++){
  const x=(i-2.5)*bay,z=(j-1.5)*bay;
  for(const side of [-1,1])box(x+side*.108,h/2+.1,z,.111,h-.2,.29,white);
  box(x,h-.12,z,.41,.24,.46,white);
 }
 for(const sign of [-1,1]){
  const z=sign*(d/2+.22);
  box(0,1.77,z,w,3.14,.26,stone);
  box(0,4.93,z,w,3.18,.03,glass);
  for(let i=-80;i<=80;i++)box(i*.232,4.93,z+sign*.076,.049,3.18,.122,0x689387);
  box(0,h+.15,z,w,.3,.27,stone);
  const x=sign*(w/2+.23);
  for(let k=0;k<15;k++){
   const zz=(k-7)*1.5;
   box(x,3.35,zz,.036,6.3,1.438,glass);
   box(x,3.35,zz+.75,.121,6.3,.062,white);
  }
  box(x,3.34,0,.19,.27,d,white);
  box(x,h+.15,0,.27,.3,d,stone);
 }
 // Upper gallery and its screened edge above the glazed entrance.
 box(w/2-3.67,3.32,0,7.21,.24,d-.5,stone);
 box(w/2-7.16,4.02,0,.08,1.16,d-.6,glass);
 box(w/2-7.16,4.63,0,.084,.06,d-.6,steel);
 box(w/2+5,.035,0,10,.07,d+9,grey);
 room(f,-9.36,-d/2-2.86,18.72,5,6.35,2,stone);
 for(const z of [4.4,10.54])box(21.2,3.77,z,5.2,7.54,.32,stone);
 box(21.2,7.67,7.47,5.2,.26,6.46,stone);
 // Local -X is the glazed side. In plan the roof tapers back to a point.
 const deck=new T.Shape([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,z])=>new T.Vector2(x,z)));
 function lantern(x,z,k){
  const color=[0xca5140,0x447dcd,0xfad04a,0x88c967][k];
  const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),k*pi/2);
  const place=new T.Matrix4().makeRotationFromQuaternion(q).setPosition(x,0,z);
  const start=f.parts.length,side=1.08,depth=1.08,base=h+.28,top=base+2.18;
  const p=v(0,base,-side),r=v(0,base,side),apex=v(depth,base,0);
  const tip=v(depth,top-.48,0),P=v(0,top,-side),R=v(0,top,side);
  deck.holes.push(new T.Path([p,r,apex].map(a=>{
   const b=a.clone().applyMatrix4(place);
   return new T.Vector2(b.x,-b.z);
  })));
  sheet(f,[p,apex,tip,P],.089,golden,-.045);
  sheet(f,[r,apex,tip,R],.089,golden,-.045);
  sheet(f,[P,R,tip],.093,golden);
  const u=roofLight(f,0,(top+base)/2,0,top-base,side*2,pi/2,'Coloured triangular lantern',{
   color,reach:depth,layers:['Concrete cheek and trimmer','Drained sill','Coloured glass','Gold projecting hood']});
  u.B(-1.128,-.08,0,.076,.35,side*2,alu,1);
  u.B(-1.136,.11,0,.104,.03,side*2,alu,1);
  u.B(1.15,.194,0,.086,.485,side*2+.075,golden,4);
  u.B(1.016,.43,0,.19,.036,side*2+.075,golden,4);
  for(const s of [-1,1]){
   u.B(1.012,.171,s*.89,.19,.38,.052,steel,4);
   u.B(0,-.096,s*(side-.063),1.982,.149,.04,steel,1);
  }
  for(const part of f.parts.slice(start))part.m.premultiply(place);
  u.origin.applyMatrix4(place);u.normal.applyQuaternion(q);u.along.applyQuaternion(q);
  for(const pair of u.guides)for(const end of pair)end.applyMatrix4(place);
  const lateral=v(0,0,1).applyQuaternion(q);
  u.at=(s=0,t=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,t).addScaledVector(lateral,r);
 }
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const x=(i-2)*bay,z=(j-1)*bay;
  lantern(x-2.35,z,0);lantern(x+2.35,z,2);
  lantern(x,z+2.35,1);lantern(x,z-2.35,3);
  if(i<4){
   lantern(x+bay/2,z+1.64,1);
   lantern(x+bay/2,z-1.64,3);
  }
 }
 for(let j=-1;j<=1;j++)for(const s of [-1,1]){
  lantern(-w/2+.54,j*bay+s*1.81,0);
  lantern(w/2-.54,j*bay+s*1.81,2);
 }
 const slab=new T.ExtrudeGeometry(deck,{depth:.28,bevelEnabled:false});
 f.solid(slab.rotateX(-pi/2),stone,v(0,h,0));
}
