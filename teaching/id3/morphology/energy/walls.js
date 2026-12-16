import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,seal,grey,ins,frame,room} from './fabric.js?v=site5';

export function walls(f,id){
 const {box,aperture,span,strut}=f;
 // Depth, façade length, floor heights, bays, sill ratio, wall build-up, finish.
 const [D,W,floors,N,sill,recess,finish]=[
  [33.83,33.83,[3.7,5.64,5.64,5.64,4.38],8,.26,.73,brick],
  [11.25,45,Array(11).fill(4.05),25,0,.28,steel],
  [26,26,[5.6,6.3,6.3,6.3],10,.68,.87,grey],
  [10,24,[8.5],12,.035,.42,white],
  [17.6,17.6,[10],8,.705,.33,white],
  [54.864,64.008,[6.25,6.35],28,.53,.42,wood],
  [19,32,[4.5,5.4,6.75],12,.78,.52,grey],
  [21,31,[4,8],12,.71,.42,brick]
 ][id];
 const H=floors.reduce((a,b)=>a+b);
 const hermes=id===1,church=id===4,lib=id===5;
 function window(x,b,z,w,h,k){
  const yy=b+h/2;
  const names=['Reading carrel','Glass block panel','Ceiling light inlet','Channel glass lens','Sanctuary clerestory','Timber roof clerestory','Concrete reveal','Auditorium clerestory'];
  const u=aperture(names[id],x,yy,z,h,w,Math.PI/2,{floor:k,reach:D*.74,base:b,head:b+h});
  const {B}=u;
  if(hermes){
   const nw=4,nh=9;
   B(0,-.17,0,h-.124,.11,.065,steel,1);
   for(const s of [-1,1]){
    B(s*(h*.5-.072),-.089,0,.02,.043,w-.06,alu,2);
    B(s*(h*.5-.012),.005,0,.018,.11,w-.06,seal,4);
   }
   for(const s of [-1,1]){
    B(s*(h/2-.031),-.12,0,.062,.17,w,steel,1);
    B(0,-.063,s*(w/2-.014),h-.124,.098,.028,seal,2);
    for(const r of [-1,1])u.bolt(s*(h/2-.031),.082,r*w*.34,.23);
   }
   for(let i=0;i<nh;i++)for(let j=0;j<nw;j++){
    const a=(i+.5)*h/nh-h/2,c=(j+.5)*w/nw-w/2;
    B(a,0,c,h/nh-.02,.135,w/nw-.02,glass,3,false);
    B(a,.071,c,h/nh-.062,.007,w/nw-.062,glass,3,false);
   }
   for(let i=1;i<nh;i++)B(i*h/nh-h/2,-.015,0,.014,.08,w,alu,2,false);
   for(let j=1;j<nw;j++)B(0,-.015,j*w/nw-w/2,h,.08,.012,alu,2,false);
   u.layers=['Floor-edge steel','Joint reinforcement','Pressed glass blocks','Edge fixings'];
  }else if(id===3){
   // Bendheim's 16 inch U channels. Intermediate transom for spans beyond 23 ft.
   const rows=Math.ceil(h/7),pitch=w/5;
   for(let row=0;row<rows;row++){
    const height=h/rows,dy=(row+.5)*height-h/2;
    for(const s of [-1,1]){
     B(dy+s*(height/2-.035),-.16,0,.07,.42,w,steel,1);
     B(dy+s*(height/2-.084),.016,0,.028,.018,w,alu,4);
     for(const t of [-1,1])u.bolt(dy+s*(height/2-.035),.072,t*w*.39,.32);
    }
    for(let i=-2;i<=2;i++){
     B(dy,0,i*pitch,height-.14,.007,pitch-.005,glass,3);
     for(const t of [-1,1])B(dy,-.034,i*pitch+t*(pitch/2-.006),height-.14,.061,.007,glass,3,false);
    }
    B(dy,-.128,0,height-.14,.102,w,glass,2,false);
    B(dy,-.305,0,height-.14,.016,w,glass,2);
   }
   u.layers=['Steel transoms','Insulating infill and liner','U-profile glass','Cap strips and bolts'];
  }else{
   frame(u,glass,id===0?wood:steel);
   for(const s of [-1,1]){
    B(s*(h/2-.043),-.26,0,.086,.071,w,steel);
    for(const dir of [-1,1]){
     B(s*(h/2-.043),-.39,dir*w*.36,.086,.19,.125,steel);
     B(s*(h/2-.043),-.49,dir*w*.36,.19,.02,.19,steel);
    }
   }
   B(-h/2-.014,-.11,0,.028,.44,w,alu,1);
   B(-h/2-.046,.098,0,.038,.024,w,alu,1);
   if(id===0){
    B(0,.054,0,h-.14,.09,.087,wood,4);
    B(-h*.19,.053,0,.085,.084,w-.14,wood,4);
    B(-h*.33,-.106,-w*.235,h*.25,.055,w*.435,wood,1);
    B(-h*.44,-.693,0,.085,.8,w-.16,wood);
    for(const s of [-1,1])B(-h*.41,-.67,s*(w/2-.105),1.02,.75,.05,wood);
    B(-h*.5-.12,-.705,0,.5,.6,.72,wood);
    for(const s of [-1,1]){
     B(-h*.353,.073,s*w*.25,.263*h,.04,w*.45,0x9e703e,4);
     for(let j=-2;j<=2;j++)B(-h*.353,.097,s*w*.25+j*w*.079,.263*h,.009,.01,wood,4,false);
    }
    u.layers=['Brick reveal and desk','Oak shutter and frame','Glazing','Divided sash'];
   }
   if(lib){
    for(let j=-2;j<=2;j++){
     B(0,.544,j*w*.184,h,.356,.056,wood,5);
     for(const s of [-1,1])B(s*(h/2-.11),.394,j*w*.184+.040,.088,.056,.024,steel,5);
    }
    for(const s of [-1,1])B(s*(h/2-.11),.2165,0,.061,.299,w,steel,4);
    u.layers=['Glulam edge','Sill and jamb','Insulating glass','Screen rails and fins'];
   }
  }
  return u;
 }
 function elevation(x,z0,w,height,base,k,count=N){
  const pitch=w/count;
  const ratio=id===0 ? .56-.052*k:hermes||id===3?0:.09;
  const edge=hermes?0:.22;
  const top=base+height-edge;
  const y=base+sill*height;
  for(let j=0;j<count;j++){
   const z=z0+(j+.5)*pitch;
   const clear=pitch*(1-ratio);
   if(id===0&&(k===0||k===4)){
    const band=k===4?1.15:.0,head=k===4?.39:.54;
    for(const sign of [-1,1])box(.36,base+height/2,z+sign*pitch*.39,.72,height,pitch*.22,brick);
    box(.36,base+height-head/2,z,.72,head,pitch*.56,brick);
    if(band)box(.36,base+band/2,z,.72,band,pitch*.56,brick);
    if(!k)box(2.76,base+height/2,z,.065,height,pitch,glass);
    continue;
   }
   const lower=k===0&&[5,7].includes(id);
   if(lower){
    box(x+recess/2,base+height/2,z,recess,height,pitch*.17,finish);
    box(x+.86,base+height/2,z,.05,height,pitch,glass);
    continue;
   }
   const surface=x+(id===0 ? .36:hermes?0:.035);
   for(const s of [-1,1])box(x+recess/2,base+height/2,z+s*(pitch+clear)/4,recess,height,(pitch-clear)/2,finish);
   if(!hermes){
    box(x+.055,(base+y)/2,z,.11,y-base,clear,lib?glass:finish);
    if(!lib){
     box(x+.16,(base+y)/2,z,.1,y-base,clear,ins);
     box(x+.21+(recess-.21)/2,(base+y)/2,z,recess-.21,y-base,clear,finish);
    }
    box(x+recess/2,top+edge/2,z,recess,edge,clear,finish);
   }
   const h=top-y;
   window(surface,y,z,clear,h,base);
  }
 }
 function lens(x,z,width,depth,h){
  const count=Math.round(depth/2.032);
  depth=count*2.032;
  elevation(x,z-depth/2,depth,h,0,1,count);
  box(x+width/2,h+.11,z,width,.22,depth,white);
  box(x+width-.14,h/2,z,.28,h,depth,glass);
  for(const s of [-1,1])box(x+width/2,h/2,z+s*(depth/2-.07),width-.84,h,.14,glass);
  for(let a=-depth/2+1;a<depth/2;a+=4){
   const rise=Math.min(5,h*.56),center=x+width*.55;
   box(center,(h-rise-6)/2,z+a,.46,h-rise+6,.5,white);
   for(const sign of [-1,1]){
    const q=t=>[center+sign*width*.39*(1-Math.cos(t)),h-rise+rise*Math.sin(t)];
    for(let j=0;j<10;j++)span(...q(Math.PI*j/20),...q(Math.PI*(j+1)/20),z+a,.44-j*.019,.5,white);
   }
  }
 }
 if(id===3){
  // Elongated north-south gallery and stepped eastern perimeter, scaled by the 200 ft bar.
  const lenses=[[0,0,13,22*2.032,8.5],[1,85,12,13*2.032,6],[12,131,11,10*2.032,5],[25,163,12,9*2.032,5.5],[32,206,15,15*2.032,4.5]];
  let prev=-26;
  for(const item of lenses){
   lens(...item);
   const [x,z,w,d]=item,end=z+d/2,begin=z-d/2,lo=x-4,hi=x+18;
   const mid=(prev+end)/2;
   box((lo+hi)/2,-6.12,mid,hi-lo,.24,end-prev,stone);
   box((lo+hi)/2,-.19,(prev+begin)/2,hi-lo,.38,begin-prev,grey);
   for(const [a,b] of [[lo,x],[x+w,hi]])box((a+b)/2,-.19,z,b-a,.38,d,grey);
   for(const side of [lo+.17,hi-.17])box(side,-3.19,mid,.34,5.62,end-prev,grey);
   if(prev===-26)box(x+7,-3.19,prev,22,5.62,.34,stone);
   else{
    const prior=lenses[lenses.indexOf(item)-1][0];
    for(const edge of [lo,hi])box(edge+(prior-x)/2,-3.19,prev,Math.abs(prior-x),5.62,.34,stone);
   }
   for(let Z=prev+4;Z<end;Z+=8){
    for(const X of [lo+1,hi-1])box(X,-3.19,Z,.42,5.62,.42,stone);
    if(Z<begin)box(x+2,-3.7,Z,9.8,4.6,.16,white);
   }
   prev=end;
  }
  box(39,-3.19,prev,22,5.62,.34,stone);
  return;
 }
 if(hermes){
  // 45 m frontage, two unequal volumes separated by the street court.
  // Continuous basement plinth under the two wings and court.
  for(let i=1;i<=3;i++){
   const floor=-i*4.05;
   box(5.625,floor-.13,0,11.25,.26,45,stone);
   for(const sign of [-1,1]){
    box(5.625+sign*5.475,floor+1.91,0,.3,3.82,45,stone);
    box(5.625,floor+1.91,sign*22.35,10.65,3.82,.3,stone);
   }
   for(let j=-6;j<=6;j++)for(const x of [2.2,9])box(x,floor+1.91,j*3.4,.29,3.82,.29,steel);
  }
  for(const side of [-1,1]){
   const n=side<0?9:10,zc=side*12.6;
   for(let k=0;k<n;k++){
    const b=k*4.05;
    elevation(0,zc-9.9,19.8,4.05,b,k,11);
    if(k===0)box(5.69,b-.115,zc,10.88,.23,19.8,stone);
    else{
     box(4.34,b-.115,zc,8.18,.23,19.8,stone);
     box(9.78,b-.115,zc-side*3.93,2.7,.23,11.94,stone);
     box(9.78,b-.115,zc+side*8.76,2.7,.23,2.28,stone);
    }
    box(.255,b+3.92,zc,.23,.26,19.8,steel);
    for(let j=-5;j<=5;j+=2)for(const x of [.5,9.45])box(x,b+1.91,zc+1.8*j,.24,3.82,.24,steel);
    for(const sign of [-1,1]){
     const edge=zc+sign*9.83;
     box(5.625,b+1.91,edge,10.9,3.82,.12,glass);
     for(let j=0;j<25;j++)box(.225+j*.45,b+1.91,edge,.014,3.82,.145,alu);
     for(let j=1;j<9;j++)box(5.625,b+.45*j,edge,10.9,.016,.145,alu);
    }
    box(11.14,b+1.91,zc,.22,3.82,19.52,stone);
    box(8.36,b+1.91,zc+side*6,.18,3.82,6,white);
    for(let j=0;j<24;j++){
     const leg=j<12?1:-1;
     box(9.67+leg*.62,b+(j+1)*4.05/24-.05,zc+side*6+leg*((j%12)-5.5)*.27,1.2,.1,.27,steel);
    }
    box(9.67,b+1.975,zc+side*6+2.22,2.44,.1,1.2,steel);
    if(k<4)for(let j=-2;j<=2;j++)box(4,b+.43,zc+j*2.9,2.3,.86,.7,wood);
   }
   box(5.625,n*4.05-.115,zc,11.25,.23,19.8,stone);
  }
  for(let k=0;k<10;k++)box(10,k*4.05-.115,0,2.5,.23,5.4,stone);
  box(4.5,-.115,0,8.5,.23,5.4,stone);
  box(5.625,36.54,0,11.25,.18,5.4,glass);
  return;
 }
 if(id===6){
  // RW Church section. The chapel occupies the third floor, above a two-storey base.
  const plans=[[0,-9.5],[0,12.6],[7,16],[19,16],[19,-11],[11,-16],[0,-16]];
  const perimeter=new T.Shape(plans.map(([x,z])=>new T.Vector2(x,-z)));
  const floor=new T.ExtrudeGeometry(perimeter,{depth:.26,bevelEnabled:false});
  const spin=new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2);
  for(const b of [-3.6,0,4.5,9.9,16.65,20.25])f.solid(floor,grey,v(0,b-.26,0),undefined,spin);
  for(let i=1;i<plans.length;i++){
   const [x,z]=plans[i],[a,b]=plans[(i+1)%plans.length];
   if(i===6){
    box(.12,3.02,-12.75,.24,13.24,6.5,grey);
    box(.12,16.08,-12.75,.24,.62,6.5,grey);
    continue;
   }
   f.solid(new T.BoxGeometry(),grey,v((x+a)/2,8.195,(z+b)/2),v(Math.hypot(x-a,z-b),23.59,.28),
    new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.atan2(z-b,a-x)));
  }
  for(const [b,h] of [[-3.6,3.6],[0,4.5],[4.5,5.4]]){
   box(.12,b+(h-.26)/2,1.55,.24,h-.26,22.1,b===0?glass:grey);
   for(const x of [1,9.7,17.4])for(let j=-2;j<=2;j++)box(x,b+(h-.26)/2,j*5,.4,h-.26,.4,grey);
  }
  box(.12,13.145,1.55,.24,6.49,22.1,grey);
  box(.12,18.32,-12.75,.24,3.34,6.5,grey);
  for(let j=0;j<20;j++){
   const z=-9.5+(j+.5)*1.105;
   box(.13,18.32,z,.09,3.34,1.105,glass);
   box(.045,18.32,z-.526,.08,3.34,.053,alu);
   box(.045,18.32,z,.08,.053,1.105,alu);
  }
  box(-6.305,13.145,-12.75,.29,.16,6.02,steel);
  for(const y of [9.865,16.425])box(-6.305,y,-12.75,.29,.07,6.02,steel);
  for(let j=0;j<4;j++){
   const z=-15.76+(j+.5)*1.505;
   for(let r=0;r<2;r++)window(-6.675,9.9+r*3.245,z,1.505,3.245,9.9);
  }
  for(const b of [9.77,16.52])box(-3.375,b,-12.75,6.75,.26,6.5,grey);
  for(const z of [-15.88,-9.62])box(-3.375,13.145,z,6.75,6.49,.24,grey);
  for(const s of [-1,1]){
   box(4.5,24.825,-10+s*4.36,9,9.15,.28,grey);
   box(4.5+s*4.36,24.825,-10,.28,9.15,8.44,grey);
  }
  // Roof screen is open to the sky in section.
  for(const x of [2.4,6.6])box(x,21.65,-10,.18,2.8,4,alu);
  box(4.5,23.11,-10,4.38,.12,4,alu);
  for(let j=0;j<19;j++)for(const x of [3.1,7.35,11.6,15.85]){
   const z=-7.8+j*.91;
   box(x,10.21,z,3.5,.12,.44,wood);
   box(x,10.48,z-.25,3.5,.66,.06,wood);
   for(const s of [-1,1])box(x+s*1.43,10.025,z,.08,.25,.44,steel);
  }
  box(11.5,10.12,12.42,10,.44,4.82,wood);
  for(let j=0;j<16;j++)box(9.75,16.08,-9+j*1.4,18.46,.62,.24,grey);
  // With north along -X, the projecting end of the chapel is to the west.
  const mirror=new T.Matrix4().makeScale(1,1,-1);
  for(const item of f.parts)item.m.premultiply(mirror);
  for(const u of f.units){
   u.origin.z*=-1;
   for(const pair of u.guides||[])for(const end of pair)end.z*=-1;
  }
  return;
 }
 if(church){
  // Utzon archive, Bagsværd section. The skylight and folded roof
  // sit outside the independent hooked soffit shells.
  const p=([x,y])=>[(365-x)*D/254,(249-y)*D/254];
  function profile(coords,thickness,c,rounded){
   const raw=coords.map(a=>new T.Vector2(...p(a)));
   const pts=rounded?new T.SplineCurve(raw).getPoints(raw.length*6):raw;
   for(let j=1;j<pts.length;j++)span(...pts[j-1],...pts[j],0,thickness,W-.34,c);
  }
  const roof=[[365,214],[294,201],[271,182],[267,107],[255,94],[199,98],[165,171],[111,185]];
  profile(roof.slice(0,3),.16,grey);
  profile(roof.slice(3),.16,grey);
  profile([[264,134],[261,128],[254,126],[248,132],[248,157],[255,181],[263,192],[273,192],[278,196]],.12,white,true);
  profile([[262,126],[261,112],[255,105],[242,101],[221,101],[207,106],[198,117],[192,149],[184,183],[179,190],[170,188],[166,180],[160,179],[155,185],[150,193],[139,196],[129,191],[121,188],[115,191],[115,201]],.12,white,true);
  profile([[277,198],[270,197],[267,202],[273,210],[293,220],[306,219],[306,214],[301,213]],.12,white,true);
  profile([[299,210],[307,209],[318,219],[338,223],[355,221],[362,214]],.12,white,true);
  const end=new T.Shape([[365,249],...roof,[111,249]].map(a=>new T.Vector2(...p(a))));
  const g=new T.ExtrudeGeometry(end,{depth:.17,bevelEnabled:false});
  for(const s of [-1,1])f.solid(g,white,v(0,0,s*(W/2-.085)-.085));
  box(D/2,-.1,0,D,.2,W,stone);
  for(const [x,y] of [[.09,2.43],[D-.09,4.43]])box(x,y/2,0,.18,y,W-.34,white);
  for(let j=0;j<8;j++){
   const z=(j-3.5)*2.2;
   window(6.65,4.65,z,2.2,5.18,0);
   span(...p([271,182]),...p([267,107]),z-1.07,.11,.06,alu);
   for(const y of [4.618,9.862])box(6.785,y,z,.67,.064,2.2,alu);
  }
  for(let j=0;j<12;j++)for(const s of [-1,1]){
   const x=3+j*.87,z=s*3.72;
   box(x,.41,z,.46,.07,5.8,wood);
   box(x-.205,.67,z,.05,.45,5.8,wood);
   for(const dz of [-2.7,0,2.7])box(x,.19,z+dz,.33,.38,.056,wood);
  }
  box(15.4,.155,0,4,.31,15.2,white);
  box(15.5,1,0,1.2,1.38,2.2,white);
  for(const s of [-1,1])room(f,39.6,s*9.9,79.2,2.2,3.8,1,white);
  for(const [x,width,ht] of [[23.1,11,5.75],[41.8,8.8,4.2],[59.4,8.8,6.2],[75.9,6.6,4.1]])room(f,x,0,width,17.6,ht,1,white);
  for(const x of [33,50.6,68.2])box(x,-.1,0,8.8,.2,17.6,grey);
  for(let j=0;j<=36;j++)for(const sign of [-1,1])box(2.2*j,1.94,sign*11.072,.135,3.88,.144,white);
  return;
 }
 const block=new T.BoxGeometry(),yaw=a=>new T.Quaternion().setFromAxisAngle(v(0,1,0),a);
 function exeter(base,ht,k){
  const c=3.75,side=W-2*c,pitch=side/8,mid=D/2,t=mid-c;
  elevation(0,-t,side,ht,base,k);
  const corners=[[-t,-mid],[t,-mid],[mid,-t],[mid,t],[t,mid],[-t,mid],[-mid,t],[-mid,-t]];
  const shape=new T.Shape(corners.map(a=>new T.Vector2(...a)));
  if(k>1)shape.holes.push(new T.Path([[-6,-6],[-6,6],[6,6],[6,-6]].map(a=>new T.Vector2(...a))));
  f.solid(new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false}),stone,v(mid,base-.24,0),undefined,
   new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2));
  for(let r=0;r<4;r++){
   const rot=yaw(r*Math.PI/2);
   function at(x,y,z){return v(x-mid,y+base,z).applyQuaternion(rot).add(v(mid,0,0))}
   function piece(x,y,z,a,b,d,m){if(b>0)f.solid(block,m,at(x,y,z),v(a,b,d),rot)}
   const len=c*Math.SQRT2;
   const angle=yaw(r*Math.PI/2+Math.PI/4);
   if(k>0){
    const parapet=k===4?1.15:ht*.26;
    f.solid(block,brick,at(c/2,parapet/2,t+c/2),v(.34,parapet,len),angle);
    if(k<4)f.solid(block,glass,at(c/2+.42,(ht+parapet)/2,t+c/2-.42),v(.05,ht-parapet,len),angle);
   }
   for(let j=0;j<=4;j++)piece(c*j/4,ht/2,t+c*j/4,.083,ht,.083,steel);
   // Stair and services occupy the corners of the middle ring.
   piece(6.3,ht/2,9,.28,ht,5.4,stone);
   piece(8.9,ht/2,11.56,4.92,ht,.28,stone);
   if(!r)continue;
   const frac=k===0||k===4?.44:.56-.052*k,clear=pitch*(1-frac);
   for(let j=0;j<N;j++){
    const z=(j+.5)*pitch-t,sill=k===4?1.15:k===0?0:ht*.26,head=k===0?.54:k===4?.39:.22;
    for(const sign of [-1,1])piece(.36,ht/2,z+sign*pitch*(.5-frac/4),.72,ht,pitch*frac/2,brick);
    piece(.36,sill/2,z,.72,sill,clear,brick);
    piece(.36,ht-head/2,z,.72,head,clear,brick);
    if(k===4)continue;
    const L=ht-head-sill;
    piece(k===0?2.76:.36,sill+L/2,z,.035,L,clear,glass);
    if(k===0)continue;
    piece(.31,sill+L/2,z,.065,L,.09,wood);
    piece(.31,sill+L*.31,z,.065,.085,clear,wood);
    piece(1.053,sill+.06*L,z,.8,.085,clear-.16,wood);
   }
  }
 }
 let y=0;
 for(let k=0;k<floors.length;k++){
  const ht=floors[k],h=y+ht;
  if(id===0)exeter(y,ht,k);
  else{
   elevation(0,-W/2,W,ht,y,k);
   if(lib&&k){
    const a=9.144;
    for(const side of [-1,1]){
     box(D/2+side*2*a,y-.12,0,2*a,.24,W,stone);
     box(D/2,y-.12,side*2.25*a,2*a,.24,2.5*a,stone);
    }
   }else box((D+recess)/2,y-.12,0,D-recess,.24,W,stone);
   for(const s of [-1,1]){
    const count=Math.round(D/2.35);
    for(let j=0;j<count;j++){
     const dx=(D-recess)/count,xx=recess+dx*(j+.5),cx=s*(W/2-.125);
     box(xx,y+ht/2,cx,dx-.06,ht,.19,lib?glass:finish);
     box(xx-dx/2+.03,y+ht/2,cx,.06,ht,.23,lib?alu:finish);
    }
   }
   box(D-.14,y+ht/2,0,.28,ht,W-.5,lib?glass:finish);
  }
  if(id===0){
   if(k>0&&k<4){
    for(const sign of [-1,1]){
     // The stacks occupy an intermediate ring with a mezzanine between reading floors.
     for(const x of [D/2+sign*9.07]){
      box(x,y+ht/2,0,5.6,.185,12,stone);
      box(D/2,y+ht/2,sign*9.07,12,.185,5.6,stone);
      for(let row=0;row<8;row++){
       const z=(row-3.5)*1.47;
       for(const level of [y,y+ht/2+.093]){
        box(x,level+1.015,z,4.22,2.03,.09,wood);
        box(D/2+z,level+1.015,sign*9.07,.09,2.03,4.22,wood);
        for(let q=0;q<6;q++){
         box(x,level+.14+q*.37,z,4.22,.034,.55,wood);
         box(D/2+z,level+.14+q*.37,sign*9.07,.55,.034,4.22,wood);
        }
       }
      }
     }
    }
   }
  }
  y=h;
 }
 if(id===7){
  // Aalto auditorium. Separate curved acoustic baffles step away from the inlet.
  for(let j=0;j<7;j++){
   const z=(j-3)*4.22;
   const curve=t=>10.94-.07*Math.abs(j-3)+.74*Math.sin(Math.PI*t)-.85*t;
   for(let n=0;n<24;n++){
    const a=n/24,b=(n+1)/24;
    span(1+19*a,curve(a),1+19*b,curve(b),z,.13,3.79,white);
    if(n%4===1){
     for(const side of [-1,1]){
      const t=(a+b)/2,drop=12-curve(t);
      box(1+19*t,12-drop/2,z+side*1.69,.019,drop,.019,steel);
     }
     box(1+19*a,curve(a)-.12,z,.09,.17,.09,steel);
     box(1+19*a,curve(a)-.24,z,.34,.07,.34,white);
    }
   }
   for(const d of [-1,1])box(10.5,11.78,z+d*1.94,19,.44,.07,white);
  }
  const seat=(x,y,z,w,h,d,c,a)=>f.solid(block,c,v(x,y,z),v(w,h,d),yaw(a));
  for(let i=0;i<13;i++){
   const R=17+i*.93,rise=.155*(i+1);
   for(let j=-17;j<=17;j++){
    const a=j*.025,x=R*Math.cos(a)-10.2,z=R*Math.sin(a);
    seat(x,4+rise/2,z,.94,rise,R*.0252,wood,-a);
    if([0,9].includes(Math.abs(j)))continue;
    seat(x,4.21+rise,z,.075,.42,.12,steel,-a);
    seat(x,4.45+rise,z,.43,.06,R*.024,0x294a66,-a);
    seat(x+.19*Math.cos(a),4.67+rise,z+.19*Math.sin(a),.055,.38,R*.024,0x243e5d,-a);
   }
  }
  box(3.05,4.32,0,4.8,.64,15.4,wood);
  box(1.1,7,0,.08,4.25,10.1,white);
  room(f,D+7,-10,14,34,11.5,3,brick);
 }
 if(id===0){
  // Circular openings are voids through the four atrium shear walls.
  const face=new T.Shape(),circle=new T.Path();
  face.moveTo(-6,0);face.lineTo(6,0);face.lineTo(6,20.62);face.lineTo(-6,20.62);face.closePath();
  circle.absarc(0,10.92,5.5,0,Math.PI*2,true);face.holes.push(circle);
  const shear=new T.ExtrudeGeometry(face,{depth:.32,bevelEnabled:false,curveSegments:48});
  for(const t of [-1,1]){
   f.solid(shear,stone,v(D/2,0,t*5.84-.16));
   f.solid(shear,stone,v(D/2+t*5.84-.16,0,0),undefined,new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.PI/2));
  }
  // Open perimeter terrace above the three double-height reading levels.
  for(const side of [-1,1]){
   box(D/2+side*8.91,H-2.19,0,.18,4.38,17.64,stone);
   box(D/2,H-2.19,side*8.91,18,4.38,.18,stone);
  }
  for(const s of [-1,1]){
   box(D/2,H+.32,s*9,18,.64,1.4,stone);
   box(D/2+s*9,H+.32,0,1.4,.64,16.6,stone);
  }
  box(D/2,H+.72,0,16.6,.1,16.6,glass);
  for(const s of [-1,1])strut(v(8,H-1.2,8*s),v(D-8,H-1.2,-8*s),.88,stone);
  for(let j=0;j<8;j++)box(8.55+2.35*j,H+.8,0,.08,.09,16.6,steel);


 }else if(lib){
  // 30 ft primary bays, 36 in girders, 19.5 in joists at 24 in centres.
  const a=9.144,top=H+3.2;
  const post=new T.CylinderGeometry(.193,.193,1,12);
  for(let i=0;i<=6;i++)for(let j=-3;j<=3;j++){
   const x=.86+i*(D-1.72)/6,z=j*a,raised=i>=2&&i<=4&&Math.abs(j)<=1;
   const end=(raised?top:H)-.9144;
   if(i!==3||j!==0){
    if(raised&&j===0){
     box(x,H-.4572,0,.19,.9144,.65,steel);
     box(x,H-.9572,0,.52,.086,.65,steel);
    }
    box(x,end+.04,z,.51,.08,.65,steel);
    box(x,6.25-.28,z,.53,.08,.61,steel);
   }
   for(const [lo,hi] of [[0,6.25-.32],[6.25,end]]){
    if(i===3&&j===0)continue;
    f.solid(post,white,v(x,(lo+hi)/2,z),v(1,hi-lo,1));
   }
  }
  function roof(x1,x2,z1,z2,h){
   const cx=(x1+x2)/2,cz=(z1+z2)/2;
   box(cx,h+.125,cz,x2-x1,.25,z2-z1,grey);
   const n=Math.max(1,Math.round((z2-z1)/a));
   for(let j=0;j<=n;j++){
    const z=z1+(z2-z1)*j/n;
    if(h===H&&z1===-a&&z2===a&&(j===0||j===n))continue;
    for(const sign of [-1,1])box(cx,h-.4572,z+sign*.226,x2-x1,.9144,.18,wood);
   }
   for(let x=x1+.305;x<x2;x+=.6096)for(let j=0;j<n;j++){
    box(x,h-.24765,z1+(z2-z1)*(j+.5)/n,.117,.4953,(z2-z1)/n-.632,wood);
   }
  }
  const x1=.86+2*(D-1.72)/6,x2=D-x1;
  for(const s of [-1,1]){
   roof(-2,D+2,s===1?a:-3*a,s===1?3*a:-a,H);
   box(D/2,H+.125,s*(3.25*a+.5),D+4,.25,.5*a+1,grey);
   box(D/2,H+1.72,s*a,x2-x1,2.94,.08,glass);
   box(D/2+s*(x2-x1)/2,H+1.72,0,.08,2.94,2*a,glass);
   for(let j=-6;j<=6;j++){
    box(D/2+j*(x2-x1)/12,H+1.72,s*a,.07,2.94,.14,steel);
    box(D/2+s*(x2-x1)/2,H+1.72,j*a/6,.14,2.94,.07,steel);
   }
  }
  roof(-2,x1,-a,a,H);roof(x2,D+2,-a,a,H);roof(x1,x2,-a,a,top);
  for(const side of [-1,1]){
   const z=side*3*a;
   for(let j=0;j<=6;j++){
    const x=.86+j*(D-1.72)/6;
    box(x,H-.4572,side*3.25*a,.18,.9144,.5*a+1,wood);
   }
   for(let i=0;i<94;i++)box(-1.69+i*.6096,H-.24765,z+side*(.25*a+.658),.117,.4953,.5*a+.684,wood);
  }
  for(let j=0;j<36;j++){
   const x=x1+1.8+j*.39;
   box(x,6.25*(j+1)/36-.075,0,.39,.15,3.6,wood);
  }
  for(const s of [-1,1])span(x1+1.6,-.12,x1+15.64,6.13,s*1.64,.32,.18,steel);
  for(const level of [0,6.25])for(const x of [5,8,11,43,46,49])for(const z of [-24,-12,0,12,24]){
   box(x,level+.72,z,.55,1.44,7.2,wood);
   for(const side of [-1,1])for(let k=0;k<4;k++)box(x+side*.32,level+.18+k*.33,z,.09,.045,7.2,steel);
  }
 }else box(D/2,H+.14,0,D,.28,W,grey);
}
