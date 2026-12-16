import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,glass} from './fabric.js?v=trim8';
import {photovoltaic} from './photovoltaic.js?v=trim8';

// All geometry is in metres. Drawings place north on different sheet axes.
// The same transform carries geometry, hardware, picking and each load route.
export function solarWest(f,id){
 const panel=(title,x,y,z,L,W,a,layers)=>{
  const u=f.aperture(title,x,y,z,L,W,a,{pv:true,base:0,layers});
  photovoltaic(f,u,id);
  return u;
 };
 if(id===27)grimm(f,panel);
 if(id===28)malibu(f,panel);
 if(id===29)kendeda(f,panel);
 if(id===30)pavilion(f,panel);
 if(id===28)return;
 const rot=new T.Matrix4().makeRotationY(Math.PI/2);
 for(const p of f.parts)p.m.premultiply(rot);
 for(const u of f.units){
  for(const pair of u.guides)for(const p of pair)p.applyMatrix4(rot);
  for(const p of u.load)p.applyMatrix4(rot);
  u.origin.applyMatrix4(rot);u.normal.applyMatrix4(rot);u.along.applyMatrix4(rot);
  u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).add(v(r,0,0));
 }
}
const nearest=(x,values)=>values.reduce((a,b)=>Math.abs(x-a)<=Math.abs(x-b)?a:b);
function route(u,...nodes){
 u.load=[];u.loadLabels=[];
 for(const [label,p] of nodes){
  if(u.load.length&&p.distanceToSquared(u.load.at(-1))<1e-10)continue;
  u.load.push(p.clone());u.loadLabels.push(label);
 }
}
function pad(f,x,z,w=.4){
 f.box(x,-.21,z,w*2.6,.42,w*2.6,stone);
 f.box(x,.026,z,w+.18,.052,w+.18,steel);
 for(const a of [-1,1])for(const b of [-1,1])f.box(x+a*(w/2+.04),.074,z+b*(w/2+.04),.032,.044,.032,alu);
}
// Plumb end cuts at a shared grid plane. A rotated box would extend
// beyond that plane at one corner and leave the other corner open.
export function plumbSpan(f,x,y,X,Y,z,h,d,c){
 const part=f.box((x+X)/2,(y+Y)/2,z,Math.abs(X-x),h,d,c);
 part.m.elements[1]=(Y-y)*Math.sign(X-x);
 return part;
}
// Intersect all four corners of a cleat with the two host faces.
// The endpoints A and B remain on the load route inside those hosts.
export function faceTie(f,A,a,B,b,w,c,u=null){
 const axis=B.clone().sub(A).normalize();
 const side=axis.clone().cross(Math.abs(axis.y)<.9?v(0,1,0):v(1,0,0)).normalize();
 const across=side.clone().cross(axis);
 const ends=[[a,A,B],[b,B,A]].map(([p,P,Q])=>{
  const inv=p.m.clone().invert();
  const origin=P.clone().applyMatrix4(inv);
  const delta=Q.clone().applyMatrix4(inv).sub(origin);
  let distance=Infinity,face;
  for(const k of ['x','y','z'])if(Math.abs(delta[k])>1e-9){
   const t=(Math.sign(delta[k])*.5-origin[k])/delta[k];
   if(t<distance){distance=t;face=k}
  }
  return {inv,origin,delta,distance,face,m:p.m};
 });
 if(ends[0].distance+ends[1].distance>=1)return;
 const pts=[];
 for(const {inv,origin,delta,distance,face,m} of ends){
  const linear=new T.Matrix3().setFromMatrix4(inv);
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const offset=side.clone().multiplyScalar(i*w/2).addScaledVector(across,j*w/2).applyMatrix3(linear);
   const t=distance-offset[face]/delta[face];
   pts.push(origin.clone().add(offset).addScaledVector(delta,t).applyMatrix4(m).sub(A));
  }
 }
 const g=new T.BufferGeometry().setFromPoints(pts);
 g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);
 f.solid(g,c,A,undefined,undefined,u,1);
}
// A short cleat between two bearing planes. Its end faces match the
// slopes of the channel and purlin, including the second roof fall.
// Reuse each profile across rows without baking world coordinates.
const cleats=new Map();
export function cleat(f,u,base,tip,c,width,lower,upper){
 const delta=tip.clone().sub(base);
 const key=[...delta,width,...lower,...upper].map(n=>Math.round(n*1e7)).join('/');
 if(!cleats.has(key)){
  const vertices=[];
  for(const [p,slope] of [[v(),lower],[delta,upper]]){
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const x=i*width/2,z=j*width/2;
    vertices.push(p.x+x,p.y+x*slope[0]+z*slope[1],p.z+z);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  const index=[0,1,2,0,2,3,4,6,5,4,7,6];
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   index.push(i,i+4,j+4,i,j+4,j);
  }
  g.setIndex(index);
  cleats.set(key,g);
 }
 f.solid(cleats.get(key),c,base,undefined,undefined,u,1);
}
// Terminate each rack on its own side of the purlin. Adjacent rows
// meet the same support without converging through its centreline.
function shoes(f,u,node,t,q,beamHeight,transverse=false,c=white){
 const depth=-v(0,-.5,0).applyMatrix4(u.parts.find(p=>p.layer===1).m).sub(u.origin).dot(u.normal);
 const sx=u.L/2-.042,rz=u.W/2-.03;
 let path;
 for(const b of [-1,1]){
  u.B(0,-depth-.032,b*rz,u.L,.064,.061,c,1);
  for(const a of [-1,1]){
   const tip=u.at(a*sx,-depth-.064,b*rz),axis=node(a,b);
   const base=transverse?v(tip.x,axis.y+beamHeight/2,axis.z-b*.026):
    v(axis.x-a*.03,axis.y+beamHeight/2,tip.z);
   cleat(f,u,base,tip,c,.044,[0,0],[Math.tan(u.a),0]);
   if(a===t&&b===q)path=[['Module frame',u.at(t*sx,-.083,q*rz)],['Bearing channel',tip],['Bearing seat',base],['Purlin',axis]];
  }
 }
 return path;
}

// SOM PS 62, second-floor plan and N–S section. Local X increases north.
// The two rises, the recess over the garden and the deep north projection
// share the classroom axes. The allocation of SOM’s 1,600 panels
// between roof and screen is inferred. Installation accounts differ.
function grimm(f,panel){
 const {box,span,strut}=f;
 const dz=1.35,Z=j=>(j-21)*dz,D=42*dz,H=4.32;
 const grid=[-31.3,-19,-3.8,16.4,23,32.1],col=[0,7,14,21,28,35,42];
 const cls=[0xcd4041,0x368576,0xd4a42e,0x335992],precast=0xd8d7d0;
 const bx=(x1,x2,y,z1,z2,h,c)=>box((x1+x2)/2,y,(z1+z2)/2,x2-x1,h,z2-z1,c);
 // Classroom bars, double-height gymatorium, two circulation bridges.
 const south=[[-31.3,-18.9,0,42],[-18.9,-3.8,0,13],[-18.9,-3.8,26,42]];
 const north=[[16.4,32.1,0,42]],sides=[[-3.8,16.4,0,6],[-3.8,16.4,36,42]];
 bx(-31.3,32.1,.08,Z(0),Z(42),.16,stone);
 for(const [a,b,j,k] of [...south,...north,...sides])bx(a,b,H-.12,Z(j),Z(k),.24,stone);
 for(const [a,b,j,k] of [[-31.3,-3.8,0,42],...north,...sides])bx(a,b,H*2-.12,Z(j),Z(k),.24,precast);
 bx(-3.8,13.8,H+.05,Z(6),Z(36),.1,0x99a06c);
 for(const x of grid){
  for(const j of col){
   const z=Z(j);
   box(x,H+.026,z,.29,2*H-.052,.29,steel);pad(f,x,z,.29);
   for(const y of [H,2*H])if(j<42)box(x,y-.48,z+3.5*dz,.24,.48,7*dz-.29,steel);
  }
 }
 for(const s of [-1,1]){
  const x=s<0?grid[0]:grid.at(-1),z=s*D/2;
  for(let k=0;k<2;k++){
   const y=k*H;
   for(let i=0;i<18;i++){
    const step=D/18,cz=(i-8.5)*step,fx=x+s*.28;
    for(const [base,h] of [[0,.94],[3.43,H-3.43]])box(fx,y+base+h/2,cz,.22,h,step-.012,precast);
    for(const [lo,hi] of [[.94,1.4965],[1.5635,3.43]])box(fx,y+(lo+hi)/2,cz,.03,hi-lo,1.98,glass);
    for(const sign of [-1,1]){
     box(fx,y+2.185,cz+sign*(step+1.98)/4,.22,2.49,(step-1.98)/2-.012,precast);
     const color=cls[(i+3*k)%4];
     box(fx+s*.295,y+2.185,cz+sign*.99,.37,2.411,.079,color);
     box(fx+s*.295,y+2.185+sign*1.245,cz,.37,.079,2.06,color);
    }
    box(fx,y+1.53,cz,.07,.067,1.98,alu);
   }
   for(let j=7;j<42;j+=7)box(x-3.5*s,y+H/2,Z(j),6.7,H-.24,.13,white);
   for(const j of [0,7,14,21,28,35]){
    const z=Z(j+3.5);
    box(x-7*s,y+H/2,z-.83,.13,H-.24,dz*7-1.66,white);
    box(x-7*s,y+H-.6,z+dz*3.5-.83,.13,.72,1.66,glass);
   }
  }
  // East and west precast returns and full-height courtyard glazing.
  for(let l=0;l<60;l++){
   const x=-31.3+(l+.5)*63.4/60;
   box(x,H,z+s*.28,1.043,H*2,.21,l%10===4?glass:precast);
   for(const q of [-1,1])box(x+.28*q,H,z+s*.41,.054,H*2,.05,precast);
  }
  const cz=s*15*dz;
  box(6.3,1.99,cz,20.2,3.66,.035,glass);
  box(6.3,6.35,cz,20.2,4,.035,glass);
  // The two jambs next to the inclined screen stay behind its end gap.
  for(let k=0;k<=10;k++)box(-3.8+2.02*k,H,cz+(k>=9?s*.04:0),.075,2*H,.1,alu);
 }
 for(const x of [-3.8,16.4]){
  for(let j=6;j<36;j++){
   box(x,H,Z(j+.5),.042,2*H-.48,dz-.075,glass);
   box(x,H,Z(j),.13,2*H,.075,alu);
  }
 }
 for(const j of [13,26])box(-11.35,H,Z(j),15.1,2*H-.48,.19,wood);
 for(let k=0;k<7;k++)box(-17.9+k*.62,.17*(k+1),Z(19.5),.62,.34*(k+1),15,wood);
 for(const z of [Z(8),Z(33)])for(let k=0;k<24;k++)box(-23+k*.29,(k+1)*H/24-.075,z,.29,.15,1.9,stone);
 // Long-span roof framing is supported on steel posts above the wall lines.
 const sections=[[-33.4,-19,8,10.28,11],[-19,-3,9,11,13.63],[-3,14.1,9,13.63,10.32],
  [14.1,20.4,4,10.32,13.5],[20.4,26.5,3,13.5,13.5],[26.5,40,7,13.5,14.36]];
 for(const [x0,x1,n,a,b] of sections){
  const dx=(x1-x0)/n,X=i=>x0+dx*i,Y=x=>a+(x-x0)*(b-a)/(x1-x0);
  const side=x0===-3,lines=side?[0,6,36,42]:col;
  const points=grid.filter(x=>x>=x0&&x<x1);
  const anchors=side?[-3,14.1]:grid.filter(x=>x>=x0&&x<=x1);
  for(const k of lines){
   const z=Z(k);
   for(const offset of [.82,1.38])plumbSpan(f,x0,a-offset,x1,b-offset,z,.08,.24,steel);
   for(let i=0;i<n;i++){
    const x=X(i);
    plumbSpan(f,x,Y(x)-1.1,x+dx,Y(x+dx)-1.1,z,.48,.068,steel);
   }
   if(x0===-33.4||side||x0===14.1)box(x0,a-1.1,z,.084,.48,.108,steel);
   box(x1,b-1.1,z,.084,.48,.108,steel);
   for(const x of points){
    const y=Y(x)-1.42;
    box(x,(y+H*2)/2,z,.235,y-H*2,.235,steel);
    box(x,H*2+.03,z,.425,.06,.42,alu);
   }
  }
  const ranges=side?[[0,6],[36,42]]:[[0,42]];
  for(const [j0,j1] of ranges){
   for(let i=0;i<=n;i++){
    const x=X(i);
    if(!i&&x0!==-33.4&&x0!==14.1)continue;
    if(side&&i===n)continue;
    box(x,Y(x)-.69,Z((j0+j1)/2),.119,.18,(j1-j0)*dz,steel);
   }
   for(let i=0;i<n;i++)for(let j=j0;j<j1;j++){
    const x=X(i+.5),z=Z(j+.5),a=Math.atan2(b-Y(x0),x1-x0);
    const u=panel('Roof array',x,Y(x),z,dx/Math.cos(a)-((i===0||i===n-1)?.221:.066),dz-.046,a,['Roof girder','Purlin and shoes','PV laminate','Clamps and bolts']);
    const anchor=nearest(x,anchors),k=nearest(j+.5,lines),t=anchor<x?-1:1,q=k<=j?-1:1;
    const node=(s,r)=>v(X(i+(s+1)/2),Y(X(i+(s+1)/2))-.69,Z(j+(r+1)/2));
    const end=node(t,q),cross=Z(k);
    const path=[...shoes(f,u,node,t,q,.18,false,alu),['Roof girder',v(end.x,end.y,cross)],['Roof girder',v(end.x,end.y-.13,cross)],['Roof girder',v(anchor,Y(anchor)-.82,cross)]];
    let support=anchor,zc=cross,top=Y(anchor)-1.38;
    if(side){
     support=anchor===-3?-3.8:16.4;
     zc=Z(nearest(k,col));
     const A=v(anchor,top,cross),B=v(support,top,cross),C=v(support,top,zc);
     path.push(['Roof girder',A],['Edge header',B],['Edge header',C]);
    }
    route(u,...path,['Steel post',v(support,2*H,zc)],['Foundation',v(support,.052,zc)],['Foundation',v(support,-.42,zc)]);
   }
  }
 }
 // End returns carry the two narrow side roofs to the nearest column.
 for(const [a,b,y] of [[-3,-3.8,12.25],[14.1,16.4,8.94]])for(const [k,t] of [[0,0],[6,7],[36,35],[42,42]]){
  box((a+b)/2,y,Z(k),Math.abs(a-b),.23,.21,steel);
  if(k!==t)box(b,y,Z((k+t)/2),.21,.23,dz,steel);
  if(y>8.98)box(b,(8.64+y)/2,Z(t),.21,y-8.64,.21,steel);
 }
 // Two distinct 70° screens in the published section. Horizontal ties
 // connect the low and high rails to the steel perimeter, clear of the glass.
 const a=70*Math.PI/180;
 for(const [x,start,end] of [[-31.3,0,42],[16.4,6,36]]){
  for(const y of [1.03,7.37]){
   box(x-.77,y,0,.15,.2,(end-start)*dz,steel);
   for(const k of col.filter(k=>k>=start&&k<=end))box(x-.42,y,Z(k),.55,.16,.17,steel);
  }
  for(let j=start;j<end;j++){
   const z=Z(j+.5),mount=(r,b=0)=>v(x-2.61+r*Math.cos(a)+b*Math.sin(a),4.2+r*Math.sin(a)-b*Math.cos(a),z);
   box(...mount(0,.475),7.57,.13,.13,steel,a);
   for(const y of [1.03,7.37]){
    const p=mount((y-4.2+.475*Math.cos(a))/Math.sin(a),.475);
    strut(p,v(x-.77,y,z),.116,steel);
   }
   for(let i=0;i<4;i++){
    // The opaque returns at the ends of the courtyard screen close
    // the two rows otherwise omitted in front of classroom glazing.
    const endReturn=start===6&&(j===start||j===end-2);
    if((i===1||i===3)&&j%7>1&&!endReturn)continue;
    const r=(i-1.5)*1.87,u=panel('Façade PV screen',...mount(r),1.83,dz-.04,a,['Wall tie','Inclined rail','PV screen','Clamps and bolts']);
    const y=i<2?1.03:7.37,k=nearest(j+.5,col.filter(k=>k>=start&&k<=end));
    const b=r+(i<2?-1:1)*(u.L/2-.042);
    for(const t of [-1,1])box(...mount(r+t*(u.L/2-.042),.3725),.084,.075,dz,alu,a);
    const neck=mount((y-4.2+.475*Math.cos(a))/Math.sin(a),.475);
    route(u,['Module shoe',u.at(b-r,-.14,-u.W/2+.03)],['Cross rail',u.at(b-r,-.3725,-u.W/2+.03)],
     ['Cross rail',mount(b,.3725)],['Inclined rail',mount(b,.475)],['Stand-off',neck],
     ['Perimeter rail',v(x-.77,y,z)],['Perimeter rail',v(x-.77,y,Z(k))],['Steel column',v(x,y,Z(k))],['Foundation',v(x,-.42,Z(k))]);
   }
  }
 }
}

// Malibu, A/B campus addition. The steel is level and the individual
// panel racks tilt above it. The stair rises through the open walk, not
// through the trellis columns. Mast positions and tilt estimated from photos.
function malibu(f,panel){
 const {box,strut}=f;
 const H=4.1,dx=2.04,dz=1.91,X=i=>(i-6)*dx,Z=j=>(j-6)*dz;
 const color=0xc6a783,screen=0x904b3e;
 function block(x,z,w,d,across){
  function b(u,y,t,len,h,th,c){
   if(across)box(x+u,y,z+t,len,h,th,c);
   else box(x+t,y,z+u,th,h,len,c);
  }
  for(const y of [.16,H,H*2])b(0,y-.08,0,w,.16,d,stone);
  b(0,H,(d/2-.11)*(across?-1:1),w,2*H,.22,color);
  const step=w/6;
  // Sand-toned panel returns, inset vertical reveals and end glazing.
  for(const s of [-1,1]){
   const end=s*w/2;
   for(let n=0;n<6;n++){
    const z=(n-2.5)*d/6;
    b(end+s*.18,H,z,.19,H*2,d/6-.03,n===1?glass:color);
    if(n===1)for(const y of [H*.48,H,H*1.52])b(end+s*.25,y,z,.148,.104,d/6,steel);
   }
  }
  for(let i=0;i<=6;i++){
   const u=(i-3)*step,front=(across?1:-1)*(d/2-.09);
   for(const t of [-1,1])b(u,H,t*(d/2-.73),.24,H*2,.24,steel);
   if(i>0&&i<6)b(u,H,0,.16,H*2,d-1.6,white);
   if(i===6)continue;
   for(let k=0;k<2;k++){
    const y=H*(k+.5);
    if((i===0||i===5)&&across)b(u+step/2,y,front,step-.02,H-.19,.24,color);
    else{
     b(u+step/2,y,front,step-.02,H-.24,.046,glass);
     for(let n=0;n<5;n++)b(u+n*step/5,y,front,.085,H-.16,.14,steel);
     for(const a of [-1,1])b(u+step/2,y+1.52*a,front,step-.05,.08,.19,alu);
     if(k&&i%2===1)for(let m=0;m<29;m++)b(u+(m+.5)*step/29,y,front+(across?.5:-.5),.084,H-.12,.25,screen);
    }
   }
  }
 }
 block(-1,-18.2,39,12,true);
 block(24.5,4.5,33,12,false);
 // Set the screen off the landing and connect it at the floor and eave.
 // Return the screen to the wall below the primary steel.
 const bottom=H+.084,head=7.09;
 for(const y of [bottom,head])box(-1,y,-9.51,6.19,.128,.2,steel);
 for(const x of [-4.04,2.04]){
  box(x,(bottom+head)/2,-9.51,.104,head-bottom-.128,.104,steel);
  for(const y of [bottom,head])box(x,y,-10.905,.111,.128,2.59,steel);
 }
 for(let i=0;i<44;i++)box(-3.95+i*5.90/43,(bottom+head)/2,-9.51,.036,head-bottom-.128,.106,screen);

 // Upper gallery and canopy entry with the open stair stringers.
 const x=4.08;
 box(x,H-.13,-6.31,3.54,.26,11.78,stone);
 box(-5.36,H-.13,-11.21,15.34,.26,1.98,stone);
 for(const s of [-1,1]){
  const sx=x+1.55*s;
  const a=v(sx,0,7.55),b=v(sx,H,-.42);
  strut(a,b,.185,alu);
  strut(a.clone().add(v(0,1.01,0)),b.clone().add(v(0,1.01,0)),.052,alu);
  for(let i=0;i<=24;i++)box(...a.clone().lerp(b,i/24).add(v(0,.48,0)),.038,1.06,.038,steel);
  box(sx,H-.43,-6.31,.165,.34,11.78,white);
  for(const z of [-.65,-6.3,-11.76])box(sx,(H-.6)/2,z,.15,H-.6,.15,white);
  for(let i=1;i<11;i++)box(sx,H+.51,-.42-i*.95,.038,1.02,.038,steel);
  for(let i=1;i<=9;i++)box(sx+.032,H+.113*i,-5.17,.026,.029,9.5,alu);
 }
 for(let i=0;i<25;i++)box(x,H*(i+1)/25-.068,7.55-7.97*(i+.5)/25,3.1,.136,7.97/25,stone);
 // Pick up the outer end of the balcony on the concrete wall and a
 // return beam, with a rail continuing round the side of the landing.
 box(-5.36,H-.429,-10.29,15.34,.338,.17,white);
 for(const x of [-12.91,-5.3,2.18])box(x,(H-.598)/2,-10.29,.156,H-.598,.154,white);
 for(let n=0;n<16;n++)box(-12.91+n,H+.51,-10.29,.04,1.02,.04,steel);
 for(let n=1;n<=9;n++)box(-5.36,H+.113*n,-10.323,15.34,.026,.026,alu);
 const cols=[1,5,7,9,11],rows=[1,6,11],top=7.83;
 // Ensure that no primary crosses the stair void. Two exposed flange
 // plates and a recessed web connect the white columns at each frame.
 for(const r of rows){
  const z=Z(r),start=r===11?5:0,w=(12-start)*dx;
  for(const y of [top-.15,top-.6])box(start*dx/2,y,z,w,.06,.285,white);
  box(start*dx/2,top-.375,z,w,.39,.048,white);
  for(const c of cols){
   if(c<start)continue;
   const x=X(c);
   pad(f,x,z,.235);
   box(x,(top-.652+.052)/2,z,.235,top-.652-.052,.235,white);
   box(x,top-.641,z,.366,.022,.28,alu);
   for(const t of [-1,1])box(x+t*.126,top-.76,z,.017,.216,.203,white);
  }
 }
 for(let i=0;i<=12;i++){
  const end=i<5?8:12;
  box(X(i),top,Z(end/2),.132,.24,end*dz,white);
 }
 for(const [i,j,k] of [[0,5,8],[5,12,12],[0,12,0]])box(X((i+j)/2),top-.22,Z(k),dx*(j-i),.2,.15,white);
 const angle=-13*Math.PI/180;
 for(let i=0;i<12;i++)for(let j=0;j<12;j++){
  // Partial roof over the stair continues beyond the main walkway.
  if(j>7&&i<5)continue;
  const x=X(i+.5),z=Z(j+.5);
  const u=panel('Solar trellis',x,top+.79,z,1.69,1.095,angle,['Steel portal','Inclined rack','PV laminate','Clamps and bolts']);
  const ci=nearest(i+.5,cols),r=nearest(j+.5,rows),t=ci>i?1:-1,q=r>j?1:-1;
  const node=(a,b)=>v(X(i+(a+1)/2),top,z+b*.521);
  const base=node(t,q);
  route(u,...shoes(f,u,node,t,q,.24),
   ['Cross girder',v(base.x,top,Z(r))],['Cross girder',v(base.x,top-.15,Z(r))],
   ['Cross girder',v(X(ci),top-.15,Z(r))],['Column head plate',v(X(ci),top-.641,Z(r))],
   ['Steel column',v(X(ci),.052,Z(r))],['Foundation',v(X(ci),-.42,Z(r))]);
 }
}

// Georgia Tech. The 5° value is the south tilt of each panel, not a
// continuous west-facing pitch of the building. The steel porch stands on
// tapered open posts. Interior supports stack over glulam and concrete.
function kendeda(f,panel){
 const {box,strut}=f;
 const dx=1.63,dz=1.135,X=i=>(i-16)*dx,Z=j=>(j-14.5)*dz,H=4.46;
 const frames=[2,8,14,20,26,30],lines=[3,10,17,26],top=11.3;
 const grey=0x545657,cedar=0xc78e51;
 const bay=(i,k,j,l,y,h,c)=>box(X((i+k)/2),y,Z((j+l)/2),dx*(k-i),h,dz*(l-j),c);
 // East service bar, two-storey teaching rooms and a high central commons.
 bay(1,31,9,28,.095,.19,stone);
 for(const [i,k,j,l] of [[1,10,9,28],[10,22,9,14],[10,22,21,28],[22,31,9,28]]){
  bay(i,k,j,l,H-.106,.212,wood);
 }
 for(const [i,k,j,l,y] of [[1,9,9,28,8.86],[9,24,9,28,9.51],[24,31,9,28,8.86]]){
  bay(i,k,j,l,y-.103,.206,wood);
  bay(i,k,j,l,y+.048,.096,grey);
 }
 for(const i of [9,24])box(X(i),9.225,Z(18.5),.062,.65,19*dz,glass);
 for(const i of [1,31]){
  for(let j=9;j<28;j++){
   const z=Z(j+.5);
   box(X(i),4.445,z,.056,8.51,dz-.054,j>=20?grey:glass);
   box(X(i),4.44,Z(j),.138,8.51,.054,steel);
  }
 }
 for(let i=1;i<31;i++){
  const x=X(i+.5),y=i<9||i>=24?8.86:9.51;
  box(x,y/2,Z(28),dx-.01,y,.15,i%6===4?glass:grey);
  box(x,H/2,Z(9),dx-.018,H-.41,.048,i>22?grey:glass);
  box(x,(y+H)/2,Z(9),dx-.018,y-H-.24,.048,i>23?grey:glass);
  box(X(i),y/2,Z(9),.09,y,.145,steel);
  box(x,H,Z(9),dx,.398,.134,grey);
  box(x,y-.095,Z(9),dx,.19,.154,grey);
  if(i<10||i>=22){
   for(const h of [H+.23,y-.33])box(x,h,Z(9)-.275,dx,.45,.62,cedar);
   if(i%5===1)box(x,(H+y)/2,Z(9)-.275,dx,y-H-.65,.62,cedar);
  }
 }
 for(const i of [9,24])box(X(i),H,Z(22.5),.168,2*H,10.4*dz,white);
 for(let k=0;k<26;k++)box(X(11)+k*.391,H*(k+1)/26-.082,Z(16),.391,.164,2.73,wood);
 for(const i of frames){
  const x=X(i),roof=i<9||i>=24?8.86:9.51;
  box(x,roof-.44,Z(18.5),.29,.468,19*dz,wood);
  if(i===14||i===20){
   for(const [j,l] of [[9,14],[21,28]])box(x,H-.448,Z((j+l)/2),.29,.472,(l-j)*dz,wood);
  }else box(x,H-.448,Z(18.5),.29,.472,19*dz,wood);
  // Primary steel frame spans from the independent porch posts to the
  // interior. Parallel chords and diagonal webs stop at the same nodes.
  for(const y of [top-.22,top-1])box(x,y,0,.164,.14,29*dz,white);
  for(let j=0;j<29;j++){
   // Seat diagonals against the inner chord faces. At a post line
   // leave the full web width clear for the vertical stiffener.
   for(const i of [j,j+1]){
    const sign=i===j?1:-1;
    const a=Z(i)+sign*(lines.includes(i)?.091:.056),b=Z(j+.5)-sign*.056;
    const web=box(x,top-.61,(a+b)/2,.066,.64,.077,white);
    web.m.elements[6]=b-a;
   }
  }
  for(const j of lines){
   const z=Z(j),y=top-1.07;
   box(x,y-.026,z,.34,.052,.33,steel);
   if(j===3){
    pad(f,x,z,.385);
    box(x,.34,z,.38,.576,.38,stone);
    for(const t of [-1,1])for(const s of [-1,1]){
     const a=v(x+t*.065,.628,z+s*.065),b=v(x+t*.465,5.27,z+s*.465),c=v(x+t*.065,y-.052,z+s*.065);
     strut(a,b,.061,white);strut(b,c,.061,white);
     if(t===1)strut(b,v(x-.465,5.27,z+s*.465),.047,white);
     if(s===1)strut(b,v(x+t*.465,5.27,z-.465),.047,white);
    }
   }else{
    pad(f,x,z,.31);
    const stack=(i===14||i===20)&&j===17?H:H-.684;
    box(x,(stack+.19)/2,z,.31,stack-.19,.31,wood);
    box(x,(roof-.674+H)/2,z,.31,roof-.674-H,.31,wood);
    box(x,roof+.125,z,.39,.058,.39,steel);
    box(x,(y-.052+roof+.154)/2,z,.162,y-.052-roof-.154,.162,white);
   }
  }
 }
 // The approach lands at the glazed porch. A U-shaped collector runs
 // below the low edges, with outlets beside the front glulam stubs.
 for(let i=0;i<8;i++)box(X(13),-.053*(i+1),Z(8.8)-i*.38,13,.106,.38,stone);
 for(let i=1;i<=32;i++){
  const x=X(i-1)+.34;
  box(x,top+.155,0,.167,.01,29*dz,alu);
  box(x,top-.606,Z(9.53),.074,1.512,.074,alu);
  for(const s of [-1,1])box(x+s*.075,top+.168,0,.017,.016,29*dz,alu);
 }
 box(X(16),top-1.39,Z(9.53),32*dx,.056,.252,alu);
 for(const s of [-1,1])box(X(16),top-1.28,Z(9.53)+s*.114,32*dx,.164,.024,alu);
 for(const i of [2,26]){
  box(X(i)+.24,(top-1.418)/2,Z(9.53),.12,top-1.418,.12,alu);
  for(const y of [1,4.2,8.2])box(X(i)+.24,y,Z(9.26),.069,.044,.059+.54*dz,steel);
 }
 for(let j=0;j<=29;j++)box(0,top,Z(j),dx*32,.3,.106,white);
 const tilt=5*Math.PI/180;
 for(let i=0;i<32;i++)for(let j=0;j<29;j++){
  if(i>=10&&i<21&&j===16)continue;
  const u=panel('Roof array',X(i+.5),top+.65,Z(j+.5),1.558,1.046,tilt,['Steel truss','Mounting rails','SunPower module','Clamps and bolts']);
  const k=nearest(i+.5,frames),l=nearest(j+.5,lines),t=k>i?1:-1,q=l>j?1:-1;
  const node=(a,b)=>v(X(i+(a+1)/2),top,Z(j+(b+1)/2));
  const x=X(k),z=Z(l),s=Z(j+(q+1)/2),path=[...shoes(f,u,node,t,q,.3,true),
   ['Primary truss',v(x,top,s)],['Primary truss',v(x,top-.22,s)],['Primary truss',v(x,top-.22,z)]];
  const y=top-1.07;
  // Vertical web at the column centreline is shared by adjoining bays.
  if(l===3)path.push(['Pinned head',v(x,y-.052,z)],['Pinned head',v(x+.065,y-.052,z+.065)],['Tapered steel post',v(x+.465,5.27,z+.465)],['Porch pedestal',v(x+.065,.628,z+.065)],['Porch pedestal',v(x,.628,z)]);
  else path.push(['Steel stub',v(x,y-.052,z)],['Steel stub',v(x,k<9||k>=24?8.86:9.51,z)],['Glulam column',v(x,H,z)]);
  route(u,...path,['Foundation',v(x,.052,z)],['Foundation',v(x,-.42,z)]);
 }
 for(const i of frames)for(const j of lines)box(X(i),top-.61,Z(j),.101,.64,.097,white);
}

// Piano Pavilion. KAM floor plan and section, coupled Douglas fir beams,
// 10 ft structural rhythm. The plan runs north to the right. Local X is
// west and Z north before rotating it onto the published site bearing.
function pavilion(f,panel){
 const {box,span,strut}=f;
 const dx=3.048,dz=31.6992/14,h=5.22,ya=h+2.08;
 const X=i=>(i-5)*dx,wall=0xd0cec5;
 const gallery=[-32.2,0,32.2];
 let slot=0;
 for(const centre of gallery){
  const Z=j=>centre+(j-7)*dz,service=centre>0;
  const max=service?8:10;
  // The museum records 29 pairs in all. The plan shows the lobby inset
  // on the east and the north gallery shortened by the service block.
  // The edge rails cantilever past the last load-bearing line.
  const first=centre===0?1:0,last=service?7:10;
  // Each pair spans between its own two bearing lines across ONE hall.
  // There is no continuous concrete beam beneath the timber at the eaves.
  for(let i=first;i<=last;i++){
   const x=X(i);
   for(const t of [-1,1]){
    const a=x+t*.178;
    box(a,h+.6096,centre,.18,1.2192,14*dz,wood);
    box(a,h+1.2404,centre,.175,.042,14*dz,steel);
    box(a,h+1.2675,centre,.164,.0122,14*dz,alu);
   }
   for(const s of [-1,1]){
    const z=centre+s*15.24;
    pad(f,x,z,.58);
    box(x,h/2-.07,z,.58,h-.244,.56,wall);
    box(x,h-.15,z,.35,.084,.36,steel);
    box(x,h-.054,z,.604,.108,.467,alu);
    box(x,h+.261,z,.098,.522,.318,steel);
    for(const t of [-1,1]){
     box(x+t*.067,h+.185,z,.036,.37,.321,alu);
     for(const y of [.12,.31,.47])strut(v(x-.293,h+y,z+t*.109),v(x+.293,h+y,z+t*.109),.03,steel);
    }
   }
   // Central suspended gutter, weather caps, and fabric tension fittings.
   for(const s of [-1,1]){
    plumbSpan(f,x+s*.051,h+1.319,x+s*.126,h+1.437,centre,.014,14*dz,alu);
    box(x+s*.13,h+1.462,centre,.062,.036,14*dz,steel);
   }
   box(x,h+1.319,centre,.102,.018,14*dz,alu);
   for(let j=0;j<=14;j++){
    const z=Z(j);
    for(const s of [-1,1]){
     box(x+s*.205,h+1.3768,z,.084,.2064,.072,steel);
     box(x+s*.287,h+.392,z,.038,.041,.04,alu);
    }
    box(x,h+1.492,z,.494,.024,.074,steel);
   }
  }
  // 387 rotating assemblies. The north service notch follows the plan.
  // 81 holders take a seventh blade. Exact holder-by-holder order unknown.
  for(let i=0;i<max;i++){
   const x=X(i);
   for(let j=0;j<=14;j++){
    box(x+dx/2,ya-.385,Z(j),dx,.09,.094,steel);
    box(x+dx/2,ya-.503,Z(j),dx,.146,.082,alu);
   }
   for(let j=0;j<14;j++){
    const z=Z(j+.5);
    for(const side of [-1,1]){
     plumbSpan(f,x+dx/2,ya-.46,x+dx/2+side*(dx/2-.162),ya-.543,z,.034,dz-.094,glass);
     plumbSpan(f,x+dx/2,h+.23,x+dx/2+side*(dx/2-.307),h+.39,z,.018,dz-.04,white);
     box(x+dx/2+side*(dx/2-.287),h+.39,z,.038,.022,dz-.04,alu);
    }
    if(service&&i===max-1&&j>=9)continue;
    const count=6+((slot++*197)%387<81?1:0);
    for(let q=0;q<count;q++){
     const a=x+dx*(q+.5)/count;
     const u=panel('Photovoltaic louver',a,ya,z,.18,2.23,.39,['Glulam and fritted glass','Pivot bearing','PV louver','Edge retainer']);
     const s=i<first?-1:i>=last?1:q<count/2?1:-1,axis=s===1?x:x+dx,seat=axis+s*.178;
     const t=j<7?-1:1,bearing=Z(j+(t+1)/2),pin=centre+t*15.24;
     const shoe=z+t*(u.W/2+.00855);
     route(u,['Louver pivot',v(a,ya-.036,shoe)],['Louver pivot',v(a,ya-.385,shoe)],
      ['Transverse rail',v(a,ya-.385,bearing)],['Steel bearer',v(seat,ya-.385,bearing)],
      ['Glulam pair',v(seat,h+1.2192,bearing)],['Bearing axis',v(seat,h+1.2192,pin)],
      ['Bearing shoe',v(seat,h-.054,pin)],['Bearing shoe',v(axis,h-.054,pin)],
      ['Concrete column',v(axis,.052,pin)],['Foundation',v(axis,-.42,pin)]);
    }
   }
  }
  // Tie the outboard ends of the rail and the short glazing return.
  if(first>0||last<max){
   const x=first>0?X(0):X(max);
   box(x,ya-.51,centre,.093,.132,14*dz,alu);
   const side=first>0?1:-1;
   box(x+side*.151,ya-.563,centre,.082,.037,14*dz,steel);
   for(let j=0;j<=14;j++)box(x+side*.089,ya-.555,Z(j),.18,.037,.073,steel);
  }
  // Perimeter glazed eave extends beyond the first line of columns.
  for(const i of centre===0?[10]:service?[0]:[0,max]){
   const x=X(i),e=i?1:-1;
   for(let j=0;j<=14;j++)span(x,ya-.504,x+e*3.65,ya-.568,Z(j),.081,.082,alu);
   for(let j=0;j<14;j++)span(x+e*.15,ya-.443,x+e*3.65,ya-.504,Z(j+.5),.034,dz-.083,glass);
   box(x+e*3.65,ya-.565,centre,.082,.17,14*dz,alu);
  }
 }
 // East galleries flank a transparent lobby. The north gallery is shorter
 // in depth, with a solid back-of-house bar occupying the missing bays.
 box(0,.102,0,25.05,.204,90.4,stone);
 for(const s of [-1,1]){
  const z=s*46.05;
  for(let i=0;i<8;i++){
   box((i-3.5)*3.048,h/2,z,3.02,h,.043,glass);
   box((i-4)*3.048,h/2,z,.062,h,.098,alu);
  }
  for(const t of [-1,1]){
   const x=t*12.19;
   for(let j=0;j<9;j++){
    const z=s*(17.65+3.14*(j+.5));
    const opaque=s===1&&t===1;
    box(x,h/2,z,opaque?.29:.041,h,3.11,opaque?wall:glass);
    box(x,h/2,z-s*1.57,.101,h,.051,alu);
   }
   box(x,h/2,s*7.58,.047,h,14.9,glass);
   for(let j=0;j<6;j++)box(x,h/2,s*j*2.48,.105,h,.052,alu);
   box(t*7.4,h/2,s*16.1,9.6,h,.248,wall);
  }
  for(const x of [-7.5,0,7.5])box(x,2.22,s*34,.18,4.04,14,wall);
 }
 box(9.63,h/2,31.3,.272,h,27.5,wall);
 box(11.75,h-.11,31.3,4.1,.22,27.5,wall);
 // West gallery, central raked auditorium, education rooms and two links.
 const west=34;
 box(west,.094,-6.2,24,.188,69.6,stone);
 box(west,h-.1,-6.2,24,.26,69.6,wall);
 box(west,h+.16,-6.2,24,.26,69.6,0x81966a);
 for(const x of [22,46]){
  for(let j=0;j<24;j++){
   const z=-41+(j+.5)*2.9;
   box(x,h/2,z,.089,h-.22,2.84,x===22||Math.abs(z)<8?glass:wall);
   box(x,h/2,z-1.45,.16,h-.22,.056,steel);
  }
 }
 for(const z of [-41,-15,-8.33,8.33,28.6])box(west,h/2,z,23.88,h-.22,.29,wall);
 for(let k=0;k<13;k++)box(28+k*.86,.26+k*.093,0,.86,.15+k*.186,15.6,wood);
 for(const z of [0,-26.3]){
  box(17.09,.105,z,9.82,.21,3.18,stone);
  box(17.09,h-.2,z,9.82,.058,3.18,glass);
  for(const s of [-1,1])box(17.09,h/2,z+s*1.58,9.82,h-.41,.043,glass);
 }
}
