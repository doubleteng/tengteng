import {rw} from './rw.js?v=trim8';
import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,seal,grey,ins,frame} from './fabric.js?v=trim8';

export function walls(f,id){
 const {box,aperture,span,strut}=f;
 // Depth, façade length, floor heights, bays, sill ratio, wall build-up, finish.
 const [D,W,floors,N,sill,recess,finish]=[
  [33.83,33.83,[3.7,5.64,5.64,5.64,4.38],8,.26,.73,brick],
  [11.25,45,Array(11).fill(4.05),25,0,.28,steel],
  [26,26,[5.6,6.3,6.3,6.3],10,.68,.87,grey],
  [10,24,[8.5],12,.035,.42,white],
  [17.6,17.6,[10],8,.705,.33,white],
  [54.864,73.152,[5,5],32,.53,.42,wood],
  [19,32,[4.5,5.4,6.75],12,.78,.52,grey],
  [21,31,[4,8],12,.71,.42,brick]
 ][id];
 const H=floors.reduce((a,b)=>a+b);
 const hermes=id===1,church=id===4,lib=id===5;
 const block=new T.BoxGeometry(),yaw=a=>new T.Quaternion().setFromAxisAngle(v(0,1,0),a);
 // Rotate the complete assembly, its picking coordinates and bolt guides as one.
 function turn(units,parts,angle,x,z){
  const rotation=yaw(angle);
  const m=new T.Matrix4().makeTranslation(x,0,z).multiply(new T.Matrix4().makeRotationFromQuaternion(rotation))
   .multiply(new T.Matrix4().makeTranslation(-x,0,-z));
  for(const item of f.parts.slice(parts))item.m.premultiply(m);
  for(const u of f.units.slice(units)){
   u.origin.applyMatrix4(m);
   for(const end of (u.guides||[]).flat())end.applyMatrix4(m);
   u.along.applyQuaternion(rotation);u.normal.applyQuaternion(rotation);
   const cross=v(0,0,1).applyQuaternion(rotation);
   u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(cross,r);
  }
 }
 function window(x,b,z,w,h,k,angle=Math.PI/2){
  const yy=b+h/2;
  const names=['Reading carrel','Glass block panel','Ceiling light inlet','Channel glass lens','Sanctuary clerestory','Timber roof clerestory','Concrete reveal','Auditorium clerestory'];
  const u=aperture(names[id],x,yy,z,h,w,angle,{floor:k,reach:D*.74,base:b,head:b+h});
  const {B}=u;
  if(hermes){
   const nw=4,nh=9;
   B(0,-.17,0,h-.124,.11,.065,steel,1);
   for(const s of [-1,1]){
    B(s*(h*.5-.072),-.09125,0,.02,.0475,w-.06,alu,2);
    B(s*(h*.5-.012),.005,0,.018,.11,w-.06,seal,4);
   }
   for(const s of [-1,1]){
    B(s*(h/2-.031),-.1325,0,.062,.145,w,steel,1);
    B(0,-.063,s*(w/2-.014),h-.124,.098,.028,seal,2);
    for(const r of [-1,1])u.bolt(s*(h/2-.031),.082,r*w*.34,.23);
   }
   for(let i=0;i<nh;i++)for(let j=0;j<nw;j++){
    // Maintain the grid but stop boundary blocks on the bearing faces.
    const lo=i*h/nh+(i?.01:.062),hi=(i+1)*h/nh-(i===nh-1?.062:.01);
    const left=j*w/nw+(j?.01:.028),right=(j+1)*w/nw-(j===nw-1?.028:.01);
    const a=(lo+hi-h)/2,c=(left+right-w)/2;
    B(a,0,c,hi-lo,.135,right-left,glass,3,false);
    B(a,.071,c,hi-lo-.042,.007,right-left-.042,glass,3,false);
   }
   for(let i=1;i<nh;i++)B(i*h/nh-h/2,-.035,0,.014,.04,w-.056,alu,2,false);
   for(let j=1;j<nw;j++)B(0,.005,j*w/nw-w/2,h-.124,.04,.012,alu,2,false);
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
    // Return to the bearing line without crossing adjacent jambs and soffits.
    const back=church?.338:lib?.385:id===7?.385:.5;
    for(const dir of [-1,1]){
     B(s*(h/2-.043),-(back+.2755)/2,dir*w*.36,.086,back-.3155,.125,steel);
     B(s*(h/2-.095),.01-back,dir*w*.36,.19,.02,.19,steel);
    }
   }
   // Dress the sill over the actual reveal, including Exeter's recessed sash.
   if(!church){
    const lip=id===0?.36:.035;
    B(-h/2-.014,lip+.0375,0,.028,.075,w,alu,1);
    B(-h/2-.047,lip+.063,0,.038,.024,w,alu,1);
   }
   if(id===0){
    // Split the meeting rail at the oak mullion. Start the applied
    // bars at the outside glass face and return to the frame rebate.
    B(0,.063,0,h-.144,.09,.087,wood,4);
    const halfRun=(w-.144-.087)/2;
    for(const side of [-1,1])B(-h*.19,.063,side*(halfRun+.087)/2,.085,.09,halfRun,wood,4);
    const desk=.745-b+k-h/2;
    B(desk,-.854,0,.068,.708,w-.178,wood);
    for(const s of [-1,1])B(desk+.18,-.784,s*(w/2-.067),1.03,.848,.044,wood);
    B(desk-.338,-.78,-w*.28,.608,.56,.37,wood);
    // One sliding shutter leaves the adjacent lower light unobstructed.
    B(-h*.353,.129,w*.24,.263*h,.04,w*.44,0x9e703e,4);
    for(let j=-2;j<=2;j++)B(-h*.353,.1535,w*.24+j*w*.079,.263*h,.009,.01,wood,4,false);
    B(-h*.19,.199,0,.043,.182,w,alu,4);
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
  const ratio=hermes||id===3?0:.09;
  // Stop the upper enclosure under the paired 36-inch girders and
  // their bearing plates, keeping the beams continuous across the façade.
  const edge=hermes?0:lib?.9944:.22;
  const top=base+height-edge,pierHeight=height-(lib?.9144:0);
  const y=base+sill*height;
  for(let j=0;j<count;j++){
   const z=z0+(j+.5)*pitch;
   const clear=pitch*(1-ratio);
   const surface=x+(hermes?0:.035);
   for(const s of [-1,1])box(x+recess/2,base+pierHeight/2,z+s*(pitch+clear)/4,recess,pierHeight,(pitch-clear)/2,finish);
   if(!hermes){
    box(x+.055,(base+y)/2,z,.11,y-base,clear,lib?glass:finish);
    if(!lib){
     box(x+.16,(base+y)/2,z,.1,y-base,clear,ins);
     box(x+.21+(recess-.21)/2,(base+y)/2,z,recess-.21,y-base,clear,finish);
    }
    const head=lib?.08:edge;
    box(x+recess/2,top+head/2,z,recess,head,clear,finish);
   }
   const h=top-y;
   window(surface,y,z,clear,h,base);
  }
 }
 if(id===3){
  // Bloch ground plan, 200 ft scale bar between x = 569 and 691.
  // Map plan coordinates once. The slab, perimeter and all five voids share this datum.
  const point=(u,w)=>new T.Vector2((166-w)*.49968,(u-122)*.49968);
  const edge=[[80,133],[170,133],[239,122],[326,122],[348,115],[348,109],[368,104],[369,107],
   [475,73],[509,73],[597,48],[606,86],[603,117],[583,115],[580,146],[557,143],[558,128],
   [503,125],[506,141],[489,146],[485,131],[435,133],[435,148],[422,150],[418,139],
   [375,151],[379,160],[361,165],[356,155],[321,155],[321,159],[235,159],[235,170],[179,170],
   [179,166],[80,166]].map(a=>point(...a));
  function wall(A,B,h,y,t,c){
   const a=Math.atan2(A.y-B.y,B.x-A.x);
   f.solid(block,c,v((A.x+B.x)/2,y,(A.y+B.y)/2),v(A.distanceTo(B),h,t),yaw(a));
  }
  for(let j=0;j<edge.length;j++)wall(edge[j],edge[(j+1)%edge.length],5.62,-3.19,.32,stone);
  for(const [a,b] of [
   [[101,134],[101,152]],[[114,155],[161,155]],[[192,160],[231,149]],[[271,134],[271,149]],
   [[271,149],[336,149]],[[358,117],[358,140]],[[388,121],[411,113]],[[420,110],[424,125]],
   [[437,104],[456,98]],[[456,98],[482,98]],[[492,76],[492,122]],[[504,98],[555,98]],
   [[558,85],[558,125]],[[565,83],[565,111]]])wall(point(...a),point(...b),4.75,-3.625,.22,white);
  const outline=edge.map(a=>new T.Vector2(a.x,-a.y));
  const deck=new T.Shape(outline);
  function slab(shape,b,thick,c){
   const g=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false});
   f.solid(g,c,v(0,b,0),undefined,new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2));
  }
  slab(new T.Shape(outline),-6.24,.24,stone);
  slab(new T.Shape(outline),-10.65,.55,stone);
  for(let j=0;j<edge.length;j++)wall(edge[j],edge[(j+1)%edge.length],3.86,-8.17,.32,stone);
  const lenses=[
   [124,149.4,14.4,20,8.5,0],[300,135,10.7,12,6,0],[397,118.5,12,10,5,.282],
   [460,103.4,14,11,5.5,0],[554,83,12.4,18,4.5,.185]
  ];
  for(const [U,V,width,count,h,a] of lenses){
   const first=f.parts.length,units=f.units.length;
   const center=point(U,V),cx=center.x,x=cx-width/2,z=center.y,depth=count*2.032;
   const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([sx,sz])=>{
    const p=v(sx*(width/2-.31),0,sz*(depth/2-.14)).applyQuaternion(yaw(a));
    return new T.Vector2(cx+p.x,-z-p.z);
   });
   deck.holes.push(new T.Path(corners));
   // Both long faces have the same double channel-glass assembly.
   for(const side of [1,-1]){
    const u=f.units.length,n=f.parts.length;
    elevation(x,z-depth/2,depth,h,0,1,count);
    box(x+.188,-.08,z,.44,.16,depth,alu);
    box(x+.188,h+.06,z,.48,.12,depth,alu);
    if(side>0)turn(u,n,Math.PI,cx,z);
   }
   for(const s of [-1,1]){
    const n=Math.round(width/.4064),pitch=(width-.84)/n;
    for(let i=0;i<n;i++){
     const X=x+.42+(i+.5)*pitch;
     box(X,h/2,z+s*(depth/2-.025),pitch-.004,h,.014,glass);
     box(X,h/2,z+s*(depth/2-.26),pitch-.004,h,.014,glass);
     box(X-pitch/2+.006,h/2,z+s*(depth/2-.05875),.008,h,.0535,glass);
    }
    box(cx,h+.105,z+s*(depth/2-.13),width-.84,.21,.26,alu);
   }
   box(cx,h-.08,z,width-.84,.16,depth-.534,white);
   box(cx,h+.022,z,width-.84,.044,depth-.534,grey);
   // Lens 3 T section. The truss runs down through the service zone.
   for(let b=-depth/2+1;b<depth/2;b+=4.064){
    const rise=Math.min(4,h*.65),Y=h-.57-rise,arm=width*.388;
    for(const sign of [-1,1]){
     box(cx+sign*.63,(Y-10.1)/2,z+b,.16,Y+10.1,.35,steel);
     box(cx+sign*.76,(Y-6)/2,z+b,.1,Y+6,.59,white);
     box(cx+sign*.77,Y+rise*.5,z+b,.18,rise,.29,steel);
     const q=t=>[cx+sign*(.81+(arm-.81)*(1-Math.cos(t))),Y+rise*Math.sin(t)];
     for(let j=0;j<10;j++)span(...q(Math.PI*j/20),...q(Math.PI*(j+1)/20),z+b,.16,.6,white);
     span(cx+sign*.77,Y,cx+sign*arm,h-.37,z+b,.13,.15,steel);
    }
    for(let i=0;i<7;i++){
     const q=j=>[cx+(j%2?-.63:.63),-10.1+(Y+10.1)*j/7];
     span(...q(i),...q(i+1),z+b,.108,.18,steel);
    }
    box(cx,h-.347,z+b,width-.84,.374,.43,white);
   }
   turn(units,first,a,cx,z);
  }
  slab(deck,-.38,.38,grey);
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
  // Mitre the four return blocks on radii so their outer and inner
  // edges close together without interpenetrating at the joints.
  const halfAngle=Math.PI/16,radius=.185*Math.cos(halfAngle);
  const section=new T.Shape([[-1,-1],[1,-1],[1,1],[-1,1]].map(([side,end])=>{
   const x=side*.054;
   return new T.Vector2(x,end*(radius-x)*Math.tan(halfAngle));
  }));
  const corner=new T.ExtrudeGeometry(section,{depth:4.05,bevelEnabled:false});
  corner.rotateX(-Math.PI/2).translate(0,-2.025,0);
  for(const side of [-1,1]){
   const n=side<0?9:10,zc=side*12.6;
   for(let k=0;k<n;k++){
    const b=k*4.05;
    elevation(0,zc-9.645,1.545,4.05,b,k,1);
    elevation(0,zc-8.1,16.2,4.05,b,k,9);
    elevation(0,zc+8.1,1.545,4.05,b,k,1);
    if(k===0)box(5.69,b-.115,zc,10.88,.23,19.8,stone);
    else{
     box(4.34,b-.115,zc,8.18,.23,19.8,stone);
     box(9.78,b-.115,zc-side*3.93,2.7,.23,11.94,stone);
     box(9.78,b-.115,zc+side*8.76,2.7,.23,2.28,stone);
    }
    box(.3025,b+3.69,zc,.155,.26,19.29,steel);
    for(let j=-5;j<=5;j+=2){
     const z=zc+1.8*j;
     for(const x of [.5,side*j===3?8.27:9.45])box(x,b+1.68,z,.24,3.36,.24,steel);
     // Stop the transverse steel at the edge girder framing the stairwell.
     const stop=side*j===3?8.43:11.02;
     box((.38+stop)/2,b+3.59,z,stop-.38,.405,.022,steel);
     for(const dy of [-.215,.215])box((.38+stop)/2,b+3.59+dy,z,stop-.38,.025,.246,steel);
    }
    box(8.3,b+3.59,zc+side*4.83,.26,.46,3.86,steel);
    for(const sign of [-1,1]){
     const edge=zc+sign*9.83;
     const court=sign===-side;
     if(court&&k<=(side<0?8:9)){
      // Clear the passage at the bridges connecting the retail floors.
      box(4.438,b+1.91,edge,8.506,3.82,.12,glass);
      box(9.845,b+3.26,edge,2.308,1.12,.12,glass);
      for(const x of [8.72,11])box(x,b+1.35,edge,.058,2.7,.122,steel);
     }else box(5.63,b+1.91,edge,10.89,3.82,.12,glass);
     for(let j=0;j<(court?19:25);j++)box(.225+j*.45,b+1.91,edge-sign*.07,.014,3.82,.02,alu);
     for(let j=1;j<9;j++)box(court?4.438:5.63,b+.45*j,edge-sign*.09,court?8.506:10.89,.016,.02,alu);
     // Smaller glass units wrap each convex corner of the block façade.
     for(let m=0;m<4;m++){
      const a=(m+.5)*Math.PI/8;
      f.solid(corner,glass,v(.185-radius*Math.cos(a),b+2.025,edge+sign*(radius*Math.sin(a)-.185)),
       undefined,yaw(sign*a));
     }
    }
    box(11.14,b+1.91,zc,.22,3.82,19.52,stone);
    box(8.36,b+1.68,zc+side*4.83,.14,3.36,5.58,white);
    for(let j=0;j<24;j++){
     const leg=j<12?1:-1;
     box(9.67+leg*.62,b+(j+1)*4.05/24-.05,zc+side*4.83+leg*((j%12)-5.5)*.27,1.2,.1,.27,steel);
    }
    box(9.67,b+1.975,zc+side*4.83+2.205,2.44,.1,1.17,steel);
    if(k)box(9.78,b-.115,zc+side*4.83-2.205,2.7,.23,1.17,stone);
    for(const dir of [-1,1])strut(v(9.67+dir*.05,b+(dir>0?1:5.05),zc+side*4.83-1.62),
     v(9.67+dir*.05,b+3.025,zc+side*4.83+1.62),.04,steel);
    if(k<4)for(let j=-2;j<=2;j++)box(4,b+.43,zc+j*2.9,2.3,.86,.7,wood);
   }
   const roof=4.05*n,top=48.6;
   box(4.34,roof-.115,zc,8.18,.23,19.8,stone);
   box(9.78,roof-.115,zc-side*3.93,2.7,.23,11.94,stone);
   box(9.78,roof-.115,zc+side*8.76,2.7,.23,2.28,stone);
   box(9.78,roof-.115,zc+side*4.83-2.205,2.7,.23,1.17,stone);
   // RPBW extension longitudinal section, the lantern rises above both roof levels.
   const lo=side>0?2.7:-15.3,hi=side>0?22.5:-2.7;
   const d=hi-lo,z=(hi+lo)/2;
   box(.02,(roof+top)/2,z,.135,top-roof,d,glass);
   for(let i=0;i<=Math.round(d/.45);i++)box(.1045,(roof+top)/2,lo+i*.45,.034,top-roof,.013,alu);
   for(let i=0;i<=Math.round((top-roof)/.45);i++)box(.1305,roof+Math.max(.0065,Math.min(i*.45,top-roof-.0065)),z,.018,.013,d,alu);
   for(let i=0;i<=Math.round(d/1.8);i++){
    const Z=Math.max(lo+.13,Math.min(lo+i*1.8,hi-.13));
    box(.25,(roof+top)/2,Z,.22,top-roof,.089,steel);
    strut(v(.36,top-.26,Z),v(4.64,roof,Z),.115,steel);
   }
   for(const edge of [lo,hi])box(5.62,(roof+top)/2,edge,10.94,top-roof,.135,glass);
   box(4.99,roof+2.12,z,.18,4.24,d-.66,grey);
   box(10.81,roof+2.12,z,.18,4.24,d-.66,grey);
   for(const side of [-1,1])box(7.9,roof+2.12,z+side*(d/2-.42),5.64,4.24,.18,grey);
   box(7.9,roof+4.29,z,6.02,.1,d-.55,steel);
  }
  for(let k=0;k<10;k++){
   const b=k*4.05;
   box(10,b-.115,0,2.5,.23,5.4,stone);
   for(const x of [8.84,11.16]){
    box(x,b-.355,0,.17,.25,5.4,steel);
    box(x,b+.56,0,.034,1.12,5.265,glass);
    box(x,b+1.136,0,.069,.032,5.265,steel);
   }
  }
  box(.02,46.575,0,.135,4.05,5.4,glass);
  for(let i=-5;i<=5;i++)box(.1045,46.575,i*.45,.034,4.05,.014,alu);
  for(let i=0;i<=9;i++)box(.1305,44.55+i*.45,0,.018,.015,5.4,alu);
  box(4.5,-.115,0,8.5,.23,5.4,stone);
  box(4.375,36.54,0,8.75,.18,5.265,glass);
  return;
 }
 if(id===6)return rw(f,turn);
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
  // The glazing follows the slightly inclined chord, not a vertical proxy.
  const foot=p([271,182]),crown=p([267,107]),dx=crown[0]-foot[0],dy=crown[1]-foot[1];
  // Set back along the chord for the two roof edges and folded flashings.
  const chord=Math.hypot(dx,dy),length=chord-.28;
  // Mitre each bearing from the actual end face of the folded roof to
  // the underside of the flashing. The two roof pitches are different.
  for(const [joint,neighbour,sign] of [[foot,p(roof[1]),1],[crown,p(roof[4]),-1]]){
   const face=new T.Vector2(joint[0]-neighbour[0],joint[1]-neighbour[1]).normalize();
   const offset=new T.Vector2(-face.y,face.x).multiplyScalar(.08);
   const point=new T.Vector2(...joint),axis=new T.Vector2(dx/chord,dy/chord);
   const seat=point.clone().addScaledVector(axis,.112*sign);
   const normal=new T.Vector2(-axis.y,axis.x).multiplyScalar(.08*sign);
   const shape=new T.Shape([point.clone().sub(offset),point.clone().add(offset),
    seat.clone().add(normal),seat.clone().sub(normal)]);
   f.solid(new T.ExtrudeGeometry(shape,{depth:W-.34,bevelEnabled:false}),steel,v(0,0,-W/2+.17));
  }
  box(D/2,-.1,0,D,.2,W,stone);
  for(const [x,y] of [[.09,2.43],[D-.09,4.43]])box(x,y/2,0,.18,y,W-.34,white);
  for(let j=0;j<8;j++){
   const bay=(W-.34)/8,z=(j-3.5)*bay;
   const u=window((foot[0]+crown[0])/2,(foot[1]+crown[1]-length)/2,z,bay,length,0,Math.atan2(dy,dx));
   u.B(-length/2-.014,.127,0,.028,.464,bay,alu,4);
   u.B(-length/2-.086,.349,0,.116,.02,bay,alu,4);
   u.B(length/2+.014,-.012,0,.028,.23,bay,alu,4);
   // The outer covers follow the inclined frame, clear of the IGU.
   u.B(0,.087,-bay/2+.036,length-.144,.04,.06,alu,4);
   for(const s of [-1,1])u.B(s*(length/2-.036),.087,0,.072,.04,bay,alu,4);
  }
  for(let j=0;j<12;j++)for(const s of [-1,1]){
   const x=3+j*.87,z=s*3.72;
   box(x,.41,z,.46,.07,5.8,wood);
   box(x-.205,.67,z,.05,.45,5.8,wood);
   for(const dz of [-2.7,0,2.7])box(x,.19,z+dz,.33,.38,.056,wood);
  }
  box(15.4,.155,0,4,.31,15.2,white);
  box(15.5,1,0,1.2,1.38,2.2,white);
  // Utzon floor plan, sanctuary grid lines 0 to 8. Halls flank the open courts.
  const grid=2.2;
  for(const [a,b] of [[-7,0],[8,28]])box((a+b)*1.1,-.1,0,(b-a)*grid,.2,W,stone);
  for(const side of [-1,1]){
   box(10.5*grid,-.1,side*9.9,35*grid,.2,2.2,stone);
   for(let j=-7;j<28;j++){
    const x=(j+.5)*grid;
    box(x,3.56,side*9.9,grid-.095,.052,2.16,glass);
    for(const z of [8.86,10.95])box(x,3.417,side*z,grid,.234,.12,white);
    box(x,1.21,side*10.97,grid-.15,2.42,.06,white);
    box(x,2.86,side*10.97,grid-.15,.88,.06,glass);
    box(x,2.86,side*9.04,grid,.17,.06,wood);
   }
   for(let j=-7;j<=28;j++){
    const x=j*grid;
    box(x,1.65,side*10.97,.15,3.3,.16,white);
    box(x,3.533,side*9.9,.095,.221,2.16,alu);
   }
  }
  // Daylit transverse links and the internal timber doors.
  for(const i of [-1,8,17,22,27]){
   const x=(i+.5)*grid;
   for(let j=-4;j<4;j++){
    box(x,3.56,(j+.5)*grid,2.2,.052,grid-.095,glass);
    box(x,3.424,j*grid,2.2,.22,.095,alu);
    for(const sign of [-1,1])box(x+sign*1.03,1.645,j*grid,.14,3.29,.15,white);
   }
  }
  function range(a,b,z0,z1,h){
   const x=(a+b)*1.1,w=(b-a)*grid,d=z1-z0,z=(z1+z0)/2;
   for(const side of [-1,1]){
    const X=x+side*(w/2-.08);
    box(X,h/2,z,.16,h,d,white);
    box(x,h/2,z+side*(d/2-.07),w-.32,h,.14,white);
    for(let j=1;j<Math.round(d/grid);j++)box(X-side*.16,h/2,z0+j*grid,.16,h,.17,white);
   }
   box(x,h+.115,z,w,.23,d,grey);
   for(let j=0;j<(b-a);j++){
    box((a+j+.5)*grid,h-.165,z,.15,.33,d-.28,white);
    for(const side of [-1,1])box((a+j+.5)*grid,1.22,z+side*(d/2+.021),1.76,2.44,.042,wood);
   }
  }
  for(const dims of [[-7,-5,-8.8,0,3.3],[9,11,-8.8,8.8,4.2],[14,17,-8.8,8.8,4.2],
   [18,22,-8.8,8.8,6.2],[23,27,-8.8,8.8,3.8]])range(...dims);
  for(const [a,b] of [[9,11],[14,17],[23,27]])for(const z of [-2.2,2.2])box((a+b)*1.1,1.65,z,(b-a)*grid-.32,3.3,.13,white);
  // Lattice blocks behind the altar, gallery edge, and lines of precast supports.
  for(let k=-1;k<=1;k++){
   const z0=k*3.68;
   for(let j=-4;j<=4;j++){
    const z=z0+j*.36;
    for(let i=0;i<7;i++)for(const sign of [-1,1])
     strut(v(16.94,.36+i*.373,z-.18*sign),v(16.94,.733+i*.373,z+.18*sign),.048,white);
   }
   for(let i=0;i<=7;i++)box(16.94,.36+i*.373,z0,.12,.065,3.38,white);
  }
  for(const side of [-1,1]){
   box(9.9,2.31,side*7.76,11,.2,1.72,white);
   box(9.9,2.94,side*6.93,11,1.06,.062,white);
   for(let i=2;i<=7;i++)box(i*grid,1.105,side*6.97,.159,2.21,.153,stone);
  }
  return;
 }
 function exeter(base,ht,k){
  // Square stack ring, four cut-back corners and two opposing stair cores.
  const c=3.75,mid=D/2,t=mid-c,pitch=t/4;
  const corners=[[-t,-mid],[t,-mid],[mid,-t],[mid,t],[t,mid],[-t,mid],[-mid,t],[-mid,-t]];
  const path=coords=>coords.map(([x,z])=>new T.Vector2(x,-z));
  const shape=new T.Shape(path(corners));
  if(k>1)shape.holes.push(new T.Path(path([[-6,-6],[-6,6],[6,6],[6,-6]])));
  if(k>0)for(const side of [-1,1])shape.holes.push(new T.Path(path(
   [[6.7,7.1],[6.7,11.38],[10.3,11.38],[10.3,7.1]].map(([x,z])=>[side*x,-side*z]))));
  f.solid(new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:false}),stone,v(mid,base-.24,0),undefined,
   new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2));
  for(const r of [2,1,3,0]){
   const first=f.parts.length,units=f.units.length;
   const piece=(x,y,z,a,b,d,m)=>box(x,y+base,z,a,b,d,m);
   const band=k===4?1.15:k?.68:0,head=k===0?.54:k===4?.39:.65;
   const clear=pitch*(k===0?.52:k===4?.75:.52+k*.057);
   for(let j=0;j<8;j++){
    const z=(j-3.5)*pitch;
    for(const sign of [-1,1])piece(.36,ht/2,z+sign*(pitch+clear)/4,.72,ht,(pitch-clear)/2,brick);
    piece(.36,band/2,z,.72,band,clear,brick);
    piece(.36,ht-head/2,z,.72,head,clear,brick);
    if(!k){
     // Alternate masonry piers and steel mullions. Glaze to their
     // faces and stop both lites at the transom.
     const a=z-pitch/2+(j%2?.045:j===0?.3:.24),b=z+pitch/2-(j%2?j===7?.3:.24:.045);
     if(j%2)piece(3.56,(ht-.24)/2,z-pitch/2,.14,ht-.24,.09,steel);
     for(const [lo,hi] of [[0,2.385],[2.475,ht-.24]])piece(3.56,(hi+lo)/2,(a+b)/2,.055,hi-lo,b-a,glass);
     piece(3.56,2.43,(a+b)/2,.14,.09,b-a,steel);
    }else if(k<4){
     window(.36,base+band,z,clear,ht-band-head,base);
     piece(.051,band/2,z,.04,band,clear,wood);
     for(let n=-1;n<=1;n++)piece(.021,band/2,z+n*clear/4,.02,band,.022,wood);
    }
   }
   for(let j=-2;j<=2;j++){
    const z=2*j*pitch;
    piece(2.14,ht-.52,z,2.84,.56,.37,brick);
    piece(3.805,(ht-.24)/2,z,.49,ht-.24,.48,brick);
    if(k&&k<4&&Math.abs(j)<2)piece(2.14,(ht-.8)/2,z,2.84,ht-.8,.18,brick);
   }
   const angle=yaw(Math.PI/4);
   if(k){
    const h=k===4?1.15:1.94;
    f.solid(block,brick,v(c/2+.31,base+h/2,t+c/2-.31),v(.38,h,c*Math.SQRT2-.78),angle);
   }
   if(k<4){
    // The diagonal bay ends on the faces of the two returning brick ribs.
    const run=((c/2-.93-.185)*Math.SQRT2-.087)/2;
    const lite=(u,w,m)=>f.solid(block,m,v(c/2+.93+u/Math.SQRT2,base+(ht-.24)/2,t+c/2-.93+u/Math.SQRT2),v(m===glass?.06:.087,ht-.24,w),angle);
    for(let j=-2;j<=2;j++){
     lite(j*run,.087,steel);
     if(j<2)lite((j+.5)*run,run-.087,glass);
    }
    piece(6.3,(ht-.24)/2,9,.28,ht-.24,5.4,stone);
    piece(8.9,(ht-.24)/2,11.56,4.92,ht-.24,.28,stone);
    if(!(r%2)){
     const n=k?16:11;
     for(let j=0;j<n*2;j++){
      const dir=j<n?1:-1;
      piece(8.4+.85*dir,ht*(j+1)/(2*n)-.095,9.24+dir*(j%n+.5-n/2)*3.2/n,1.63,.19,3.2/n,stone);
     }
     piece(8.4,ht/2-.097,11.115,3.39,.194,.55,stone);
    }
   }
   turn(units,first,r*Math.PI/2,mid,0);
  }
 }
 let y=0;
 for(let k=0;k<floors.length;k++){
  const ht=floors[k],h=y+ht;
  if(id===0)exeter(y,ht,k);
  else if(lib){
   const a=9.144;
   if(k){
    // SOM plan. The upper plate wraps a two-bay, double-height opening.
    for(const side of [-1,1]){
     box(D/2+side*2*a,y-.12,0,2*a,.24,W,stone);
     box(D/2,y-.12,side*2.5*a,2*a,.24,3*a,stone);
    }
    for(let r=0;r<4;r++){
     const n=f.parts.length,m=f.units.length;
     const len=r%2?D-.84:W;
     elevation(D/2-(r%2?W:D)/2,-len/2,len,ht,y,k,r%2?24:32);
     turn(m,n,r*Math.PI/2,D/2,0);
    }
   }else{
    // Recess the glass behind the posts, retaining the cantilever at level two.
    for(const side of [-1,1]){
     // The recessed entrance turns twice. Put the mullions on the grid
     // and the glass between their faces, beneath the level-two girder.
     for(let j=-15;j<=15;j++){
      const x=D/2+side*(D/2-3.25-(Math.abs(j)<2?3.6:0)),z=j*a/4;
      for(const [lo,hi] of [[0,3.422],[3.498,4.08]])
       box(x,(lo+hi)/2,z,.04,hi-lo,a/4-.07,glass);
      box(x,2.04,z-a/8,.16,4.08,.07,steel);
      if(j===-2||j===1||j===15)box(x,2.04,z+a/8,.16,4.08,.07,steel);
      box(x,3.46,z,.16,.076,a/4-.07,steel);
     }
     for(const j of [-1,1])box(D/2+side*(D/2-5.05),2.04,j*a*.375,3.44,4.08,.05,glass);
     for(let j=0;j<20;j++){
      const pitch=(D-6.66)/20,x=3.33+(j+.5)*pitch;
      box(x,2.04,side*3.875*a,pitch-.07,4.08,.04,glass);
      if(j)box(x-pitch/2,2.04,side*3.875*a,.07,4.08,.17,steel);
     }
     for(let i=0;i<9;i++)box(D/2+side*(D/2+.18+i*.36),-.08-i*.16,0,.36,.16,W,stone);
    }
    for(let k=0;k<3;k++)box(D/2,-.19-k*3.36,0,D,.38,W,stone);
   }
  }else{
   // Jyväskylä. The clerestory is over the backs of the seats at x = 0.
   // The red brick walls converge toward the stage. Leave a stair opening in the foyer.
   const end=k?11.32:15.5;
   const face=new T.Shape([[0,-15.5],[D,-end],[D,end],[0,15.5]].map(q=>new T.Vector2(...q)));
   if(k)face.holes.push(new T.Path([[.5,.48],[.5,8.76],[3.38,8.76],[3.38,.48]].map(q=>new T.Vector2(...q))));
   const base=new T.ExtrudeGeometry(face,{depth:.24,bevelEnabled:false});
   f.solid(base,stone,v(0,y-.24,0),undefined,new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2));
   if(k){
    elevation(0,-W/2+.38,W-.76,ht,y,k);
    for(const sign of [-1,1]){
     const shape=new T.Shape([[0,sign*15.5],[D,sign*15.5],[D,sign*11.32]].map(q=>new T.Vector2(...q)));
     f.solid(new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}),grey,v(0,y-.15,0),undefined,
      new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2));
    }
    const roofShape=new T.Shape([[0,-15.5],[D,-end],[D,end],[0,15.5]].map(q=>new T.Vector2(...q)));
    f.solid(new T.ExtrudeGeometry(roofShape,{depth:.28,bevelEnabled:false}),grey,v(0,H,0),undefined,
     new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2));
   }else{
    for(let j=-8;j<8;j++){
     const pitch=(W-.56)/16,z=(j+.5)*pitch;
     for(const [low,high] of [[0,2.7625],[2.8375,3.76]])
      box(.146,(low+high)/2,z,.064,high-low,pitch-.085,glass);
     if(j>-8)box(.146,1.88,j*pitch,.18,3.76,.085,steel);
     box(.146,2.8,z,.18,.075,pitch-.085,steel);
    }
   }
   for(const sign of [-1,1]){
    const angle=Math.atan2(sign*(15.5-end),D);
    f.solid(block,brick,v(D/2,y+ht/2,sign*((15.5+end)/2-.14)),v(Math.hypot(D,15.5-end),ht,.28),yaw(angle));
   }
   box(D-.14,y+ht/2,0,.28,ht,2*end-.5,finish);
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
  // Bent plywood reflectors between straight longitudinal beams.
  const units=f.units.length,parts=f.parts.length;
  for(let j=0;j<7;j++){
   const z=(j-3)*4.22;
   const curve=t=>10.94-.07*Math.abs(j-3)+.74*Math.sin(Math.PI*t)-.85*t;
   for(let n=0;n<24;n++){
    const a=n/24,b=(n+1)/24;
    const width=Math.min(3.79,2*(11.22+3.95*a-Math.abs(z)));
    if(width<=0)continue;
    span(1+18*a,curve(a),1+18*b,curve(b),z,.074,width,white);
    if(n%4===1){
     for(const side of [-1,1]){
      const t=(a+b)/2,drop=12-curve(t);
      box(1+18*t,12-drop/2,z+side*.44*width,.019,drop,.019,steel);
     }
     box(1+18*a,curve(a)-.12,z,.09,.17,.09,steel);
     box(1+18*a,curve(a)-.24,z,.34,.07,.34,white);
    }
   }
   if(j<6){
    const Z=z+2.11,start=Math.max(.28,(Math.abs(Z)-11.02)*5.03);
    box((start+20.58)/2,11.58,Z,20.58-start,.84,.23,stone);
   }
  }
  const seat=(x,y,z,w,h,d,c,a)=>f.solid(block,c,v(x,y,z),v(w,h,d),yaw(a));
  for(let i=0;i<12;i++){
   const R=17+i*.93,rise=.155*(i+1);
   for(let j=-17;j<=17;j++){
    const a=j*.025,x=R*Math.cos(a)-10.2,z=R*Math.sin(a);
    seat(x,4+rise/2,z,.94,rise,R*.0252,wood,-a);
    if([8,9].includes(Math.abs(j))&&!(i===11&&j===-8))continue;
    seat(x,4.21+rise,z,.075,.42,.12,steel,-a);
    seat(x,4.45+rise,z,.43,.06,R*.024,0x294a66,-a);
    seat(x+.19*Math.cos(a),4.67+rise,z+.19*Math.sin(a),.055,.38,R*.024,0x243e5d,-a);
   }
  }
  box(3.05,4.32,0,4.8,.64,15.4,wood);
  box(1.1,7,0,.08,4.25,10.1,white);
  for(const sign of [-1,1])for(let j=0;j<22;j++)
   box(2.2+.14*(j%2),7.1,sign*(5.08+j*.117),.2,4.92,.12,0xc6bbaa);
  turn(units,parts,Math.PI,D/2,0);
  for(let j=0;j<24;j++){
   const z=-8.64+.34*(j+.5);
   box(1.94,(j+1)/6-.09,z,2.82,.18,.34,stone);
   for(const s of [-1,1])box(1.94+s*1.34,(j+1)/6+.46,z,.043,.92,.043,wood);
  }
  for(const s of [-1,1]){
   strut(v(1.94+s*1.34,.96,-8.64),v(1.94+s*1.34,4.96,-.48),.065,wood);
   for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const x=4.15+i*6,z=s*(5+j*6);
    f.solid(new T.CylinderGeometry(.25,.25,3.76,16),white,v(x,1.88,z),v(1.36,1,1));
   }
  }
  // A full-height, top-lit passage connects the festival hall and teaching wing.
  box(10.5,-.12,18.5,21,.24,6,stone);
  for(const x of [.11,20.89])box(x,5.29,18.365,.22,10.58,5.73,glass);
  for(let j=0;j<7;j++){
   const pitch=(D-.21)/7,x=.105+pitch*j;
   box(x+pitch/2,10.95,18.5,pitch-.14,.06,4,glass);
   box(x,10.78,18.5,.14,.4,4,white);
   box(x,5.29,21.35,.21,10.58,.24,white);
   if(j===6){
    box(x+pitch,10.78,18.5,.14,.4,4,white);
    box(x+pitch,5.29,21.35,.21,10.58,.24,white);
   }
  }
  for(const z of [16,21])box(10.5,10.95,z,21,.24,1,grey);
  for(let level=0;level<3;level++){
   const y=level*3.72;
   box(1,y-.12,28.5,54,.24,14,stone);
   for(const x of [-25.84,27.84])box(x,y+1.74,28.5,.32,3.48,14,brick);
   for(const z of [21.64,35.36])for(let j=0;j<18;j++){
    const x=-24.5+j*3;
    const lo=x-1.5+(j===0?.32:.135),hi=x+1.5-(j===17?.32:.135);
    box((lo+hi)/2,y+.47,z,hi-lo,.94,.24,brick);
    for(const [a,b] of [[lo,x-.0365],[x+.0365,hi]])box((a+b)/2,y+2.21,z,b-a,2.54,.065,glass);
    if(j)box(x-1.5,y+1.74,z,.27,3.48,.28,brick);
    box(x,y+2.21,z,.073,2.54,.132,wood);
   }
   for(let j=1;j<9;j++)box(-26+j*6,y+1.74,30,.18,3.48,10.62,white);
   if(level<2)for(let j=0;j<22;j++)box(6.13+(level?21-j:j)*.34,y+3.72*(j+1)/22-.085,19.8,.34,.17,2.63,brick);
  }
  box(1,11.04,28.5,54,.24,14,grey);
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
  // High side light enters beneath a solid roof, between the crossed concrete webs.
  for(const sign of [-1,1]){
   for(let j=0;j<8;j++){
    const z=(j-3.5)*1.5;
    const lo=Math.max(-5.52,z-.71),hi=Math.min(5.52,z+.71),center=(lo+hi)/2;
    box(D/2+sign*5.89,H-2.19,center,.07,4.38,hi-lo,glass);
    box(D/2+center,H-2.19,sign*5.89,hi-lo,4.38,.07,glass);
    if(j){
     box(D/2+sign*5.89,H-2.19,z-.75,.15,4.38,.08,steel);
     box(D/2+z-.75,H-2.19,sign*5.89,.08,4.38,.15,steel);
    }
   }
   box(D/2,H+.23,sign*5.8,12,.46,.4,stone);
   box(D/2+sign*5.8,H+.23,0,.4,.46,11.6,stone);
   const rotation=yaw(sign*Math.PI/4);
   const length=11.58*Math.SQRT2;
   for(const side of [-1,1]){
    const offset=v(side*(length+.46)/4,0,0).applyQuaternion(rotation);
    f.solid(block,stone,v(D/2,H-1.69,0).add(offset),v((length-.46)/2,3.38,.46),rotation);
   }
  }
  f.solid(block,stone,v(D/2,H-1.69,0),v(.46,3.38,.46),yaw(Math.PI/4));
  box(D/2,H+.23,0,11.2,.46,11.2,stone);
 }else if(lib){
  // 30 ft primary bays, 36 in girders, 19.5 in joists at 24 in centres.
  const a=9.144,top=H+3.2;
  const post=new T.CylinderGeometry(.193,.193,1,12);
  for(let i=0;i<=6;i++)for(let j=-4;j<=4;j++){
   // Set perimeter post centrelines inside the curtain wall, not on the glazing datum.
   const x=i*a+(i===0?.74:i===6?-.74:0);
   const z=j*a+(j===-4?.74:j===4?-.74:0),raised=i>=2&&i<=4&&Math.abs(j)<=1;
   for(let k=0;k<2;k++)box(x,-1.87-3.36*k,z,.55,2.98,.55,stone);
   if(i===3&&j===0)continue;
   const end=(raised?top:H)-.9144;
   for(const [lo,hi] of [[0,4],[5,end-.08]]){
    f.solid(post,white,v(x,(lo+hi)/2,z),v(1,hi-lo,1));
    box(x,hi+.04,z+(Math.abs(j)===4?.195*Math.sign(j):0),.51,.08,Math.abs(j)===4?1.02:.65,steel);
   }
   box(x,4.42,z,.29,.68,.41,steel);
   if(Math.abs(j)===4)box(x,4.42,Math.sign(j)*(4*a-.325),.36,.68,.41,steel);
  }
  for(let j=-4;j<=4;j++){
   for(const s of [-1,1]){
    const w=j===0?2*a:3*a;
    box(D/2+s*(D/2-w/2),4.42,j*a,w,.68,.24,wood);
   }
  }
  for(const side of [-1,1]){
   // Close the strip between each paired girder and the next. The
   // narrow board lies outside the first joist, directly above the header.
   const edgeX=D/2+side*(D/2-.03);
   for(let j=-4;j<4;j++)box(edgeX,H-.4572,(j+.5)*a,.06,.9144,a-.632,wood);
   for(let j=-4;j<=4;j++){
    const end=Math.abs(j)===4;
    box(edgeX,H-.4572,j*a-(end?Math.sign(j)*.098:0),.06,.9144,end?.076:.272,wood);
   }
   box(D/2,H-.4572,side*(4*a-.03),D,.9144,.06,wood);
   for(let j=-60;j<60;j++){
    const z=(j+.5)*.6096;
    box(D/2+side*(D/2-1.48),4.51,z,2.72,.49,.118,wood);
   }
   for(const h of [0,5]){
    // Paired back-of-house cores flank the reading room.
    for(const sign of [-1,1]){
     box(D/2+sign*8.36,h+2,side*1.97*a,.19,4,1.59*a,white);
     box(D/2,h+2,side*(1.97+sign*.795)*a,16.9,4,.17,white);
    }
    for(let j=-2;j<=2;j++)box(D/2,h+2,side*1.97*a+j*2.5,11.4,4,.12,white);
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
  const x1=2*a,x2=D-x1;
  for(const s of [-1,1]){
   roof(-2,D+2,s===1?a:-4*a,s===1?4*a:-a,H);
   box(D/2,H+.125,s*(4*a+.64),D+4,.25,1.28,grey);
   for(let i=0;i<94;i++)box(-1.69+i*.6096,H-.24765,s*(4*a+.798),.117,.4953,.964,wood);
   for(const x of [x1,x2])box(x,5.54,s*5.4565,.062,1.08,7.313,glass);
   box(D/2,5.54,s*a,x2-x1,1.08,.062,glass);
   box(D/2,6.102,s*a,x2-x1,.044,.092,steel);
  }
  // The raised-room curb wraps the post heads and projecting beam ends.
  // Four solid corners receive the adjacent sashes and their back rails.
  const curb=.74,returnDepth=.405,half=a+curb,pitch=2*(half-returnDepth)/12;
  for(let r=0;r<4;r++){
   const n=f.parts.length,m=f.units.length;
   box(x1-curb+returnDepth/2,H+1.725,half-returnDepth/2,returnDepth,2.95,returnDepth,wood);
   for(let i=0;i<12;i++){
    const z=(i-5.5)*pitch;
    const u=aperture('Reading room clerestory',x1-curb,H+1.725,z,2.95,pitch,Math.PI/2,{floor:5});
    frame(u,glass,steel);
    for(const side of [-1,1]){
     u.B(side*1.427,-.3395,0,.096,.13,pitch,wood,0);
     for(const edge of [-1,1])u.B(side*1.427,-.2495,edge*.61,.096,.05,.12,steel,1);
    }
    u.layers=['Glulam header','Aluminium frame','Insulating glass','Pressure plate and bolts'];
   }
   box(D/2+curb/2,top+.125,half-curb/2,2*a+curb,.25,curb,grey);
   turn(m,n,r*Math.PI/2,D/2,0);
  }
  roof(-2,x1,-a,a,H);roof(x2,D+2,-a,a,H);roof(x1,x2,-a,a,top);
  for(let j=0;j<32;j++){
   const x=x1+(j+.5)*(x2-x1)/32;
   box(x,5*(j+1)/32-.08,0,(x2-x1)/32,.16,3.6,wood);
   if(!(j%2))for(const side of [-1,1])box(x,5*(j+1)/32+.5,side*1.72,.043,1,.043,steel);
  }
  for(const s of [-1,1]){
   span(x1,-.12,x2,4.88,s*1.64,.32,.18,steel);
   span(x1,1.08,x2,6.08,s*1.72,.062,.064,wood);
  }
  for(const level of [0,5])for(const x of [7,10,13,41,44,47])for(const z of [-24,-12,0,12,24]){
   if(!level&&x===7&&!z)continue;
   box(x,level+.72,z,.55,1.44,7.2,wood);
   for(const side of [-1,1])for(let k=0;k<4;k++)box(x+side*.32,level+.18+k*.33,z,.09,.045,7.2,steel);
  }
 }
}
