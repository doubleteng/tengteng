import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,seal,grey,ins,frame,room} from './fabric.js?v=light4';

export function walls(f,id){
 const {box,aperture,span,strut}=f;
 // Depth, façade length, floor heights, bays, sill ratio, wall build-up, finish.
 const [D,W,floors,N,sill,recess,finish]=[
  [33.83,33.83,[3.7,5.64,5.64,5.64,4.38],8,.26,.73,brick],
  [11.25,45,Array(11).fill(4.05),25,0,.28,steel],
  [26,26,[5.6,6.3,6.3,6.3],10,.68,.87,grey],
  [10,24,[8.5],12,.035,.42,white],
  [17.6,17.6,[10],8,.705,.33,white],
  [54,80,[6.25,6.35],32,.53,.42,wood],
  [24,25.6,[4.2,9.1],12,.78,.52,grey],
  [21,31,[4,8],12,.71,.42,brick]
 ][id];
 const H=floors.reduce((a,b)=>a+b),bay=W/N;
 const hermes=id===1,kub=id===2,church=id===4,lib=id===5;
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
    u.layers=['Brick reveal and desk','Oak shutter and frame','Glazing','Divided sash'];
   }
   if(kub){
    B(0,-.695,0,h,.026,w,glass,1);
    for(const r of [-1,1])B(0,-.77,r*(w/2-.044),h,.12,.088,steel);
    for(const r of [-1,1])for(const s of [-1,1]){
     B(s*(h*.5-.11),-.36,r*(w*.5-.136),.07,.62,.055,steel,1);
     B(s*(h*.5-.11),.045,r*(w*.5-.136),.097,.05,.125,alu,4);
    }
    u.layers=['Concrete slab and ceiling rods','Inner glazing','Outer etched pane','Clamps'];
   }
   if(id===3){
    for(let i=0;i<7;i++){
     const dz=(w-.16)/7;
     for(const s of [-1,1])B(0,.047,(i-3+s*.47)*dz,h-.15,.058,.008,glass,3);
    }
    B(0,-.53,0,h-.15,.022,w-.12,glass,1);
    u.layers=['Steel tree and rail','Inner liner','U-profile glass','Glazing caps'];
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
  const ratio=id===6 ? .078:id===0 ? .56-.052*k:hermes?0:kub||id===3 ? .025:.09;
  const edge=hermes?0:id===6 ? .145:.22;
  const top=base+height-edge;
  const y=base+(id===6 ? .755:sill)*height;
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
   const lower=k===0&&[5,6,7].includes(id);
   if(lower){
    box(x+(id===6?7:0)+recess/2,base+height/2,z,recess,height,pitch*.17,finish);
    box(x+(id===6?7:0)+.86,base+height/2,z,.05,height,pitch,glass);
    continue;
   }
   const surface=x+(id===0 ? .36:id===6 ? .24:hermes?0:.035);
   for(const s of [-1,1])box(x+recess/2,base+height/2,z+s*(pitch+clear)/4,recess,height,(pitch-clear)/2,finish);
   if(!hermes){
    if(kub){
     box(x+.03,(base+y)/2,z,.055,y-base,clear,glass);
     box(x+.71,(base+y)/2,z,.22,y-base,clear,white);
    }else{
     box(x+.055,(base+y)/2,z,.11,y-base,clear,lib?glass:finish);
     if(!lib){
      box(x+.16,(base+y)/2,z,.1,y-base,clear,ins);
      box(x+.21+(recess-.21)/2,(base+y)/2,z,recess-.21,y-base,clear,finish);
     }
    }
    box(x+recess/2,top+edge/2,z,recess,edge,clear,finish);
   }
   if(id===6)box(x+.24,top-.46,z,.48,.92,clear,finish);
   const h=top-y-(id===6 ? .92:0);
   window(surface,y,z,clear,h,base);
  }
 }
 function lens(x,z,width,depth,h){
  elevation(x,z-depth/2,depth,h,0,1,Math.round(depth/2));
  box(x+width/2,h+.11,z,width,.22,depth,white);
  box(x+width-.14,h/2,z,.28,h,depth,glass);
  for(const s of [-1,1])box(x+width/2,h/2,z+s*(depth/2-.07),width-.84,h,.14,glass);
  for(let a=-depth/2+1;a<depth/2;a+=4){
   box(x+width*.55,(h-7)/2,z+a,.36,h+1,.42,white);
   for(const s of [-1,1])span(x+width*.55,h-3.1,x+width*(.55+s*.34),h,z+a,.24,.4,white);
  }
 }
 if(id===3){
  for(const a of [[0,0,10,24,8.5],[5,33,8,13,6],[1,53,11,16,5],[6,75,9,18,5.5],[3,97,12,16,4.5]])lens(...a);
  box(7,-6.12,46,24,.24,120,stone);
  for(const s of [-1,1])box(7+s*11.83,-3,46,.34,6,120,grey);
  for(const [x,z,length] of [[-1,10,18],[12,31,21],[2,58,23],[15,87,22]]){
   box(x,-3.7,z,.2,4.6,length,white);
   box(x+2.5,-3.7,z-length/2,4.8,4.6,.2,white);
  }
  // Leave each of the five light volumes open through the covered gallery.
  let last=-14;
  for(const [x,z,depth,width] of [[0,0,10,24],[5,33,8,13],[1,53,11,16],[6,75,9,18],[3,97,12,16]]){
   box(7,-.19,(last+z-width/2)/2,24,.38,z-width/2-last,grey);
   box((x-5)/2,-.19,z,x+5,.38,width,grey);
   box((x+depth+19)/2,-.19,z,19-x-depth,.38,width,grey);
   last=z+width/2;
  }
  box(7,-.19,(last+106)/2,24,.38,106-last,grey);
  for(const x of [-4,18])for(let z=-12;z<106;z+=6)box(x,-3.19,z,.42,5.62,.42,stone);
  return;
 }
 let y=0;
 for(let k=0;k<floors.length;k++){
  const ht=floors[k];
  elevation(0,-W/2,W,ht,y,k);
  const setback=hermes ? .38:recess;
  const h=y+ht;
  const fl=(a,t)=>{
   if(id===0||lib){
    const s=id===0?10.9:10;
    for(const dir of [-1,1]){
     box(D/2+dir*(D-s)/2,a,0,s,t,W,stone);
     box(D/2,a,dir*(W-s)/2,D-2*s,t,s,stone);
    }
   }else box((D+setback)/2,a,0,D-setback,t,W,stone);
  };
  if(id===0&&k===0)box(D/2,-.12,0,D,.24,W,stone);else if(!church||!k)fl(y-.12,.24);
  for(let j=0;j<=N;j++){
   const z=(W-.36)*(j/N-.5);
   if(hermes||lib||kub||id===0){
    for(const x of [setback+.33,D-setback-.33])box(x,y+ht/2,z,.19,ht,.19,lib?wood:steel);
   }
   if(lib)box(D/2-.9,h-.32,z,D+2.8,.64,.18,wood);
  }
  if(hermes)box(.258,h-.14,0,.244,.28,W,steel);
  for(const s of [-1,1]){
   const count=id===0?N:Math.round(D/2.35);
   for(let j=0;j<count;j++){
    const dx=(D-recess)/count,xx=recess+dx*(j+.5);
    const cx=s*(W/2-.125);
    if(id===0&&(k===0||k===4)){
     for(const sign of [-1,1])box(xx+sign*dx*.39,y+ht/2,cx-s*.20,dx*.22,ht,.65,brick);
     box(xx,h-.21,cx-s*.20,dx*.56,.42,.65,brick);
     if(k===4)box(xx,y+.58,cx-s*.20,dx*.56,1.16,.65,brick);
     else box(xx,y+ht/2,cx-s*2.56,dx,ht,.055,glass);
     continue;
    }
    const tall=id===0&&k>.5;
    box(xx,y+ht/2,cx,dx-.06,ht,.19,hermes||kub||lib||tall?glass:finish);
    box(xx-dx/2+.03,y+ht/2,cx,.06,ht,.23,hermes?steel:finish);
    if(tall){
     box(xx,y+ht*.14,cx+s*.14,dx,ht*.28,.11,brick);
     for(const dir of [-1,1])box(xx+dir*dx*.406,y+ht*.64,cx+s*.14,dx*.188,ht*.72,.11,brick);
     box(xx,y+ht*.64,cx+s*.14,.07,ht*.72,.11,wood);
    }
   }
  }
  if(id===0){
   const pitch=W/N;
   for(let j=0;j<N;j++){
    const z=(j+.5)*pitch-W/2,solid=k===0||k===4?.44:(.56-.052*k);
    for(const side of [-1,1])box(D-.36,y+ht/2,z+side*pitch*(.5-solid/4),.72,ht,pitch*solid*.5,brick);
    const width=pitch*(1-solid),sill=k===4?1.15:k===0?0:ht*.26;
    box(D-.36,y+sill/2,z,.72,sill,width,brick);
    box(D-.36,h-.11,z,.72,.22,width,brick);
    if(k!==4)box(D-(k===0?2.76:.36),y+(ht+sill-.22)/2,z,.035,ht-sill-.22,width,glass);
    if(k>0&&k<4)box(D-.31,y+(ht+sill-.22)/2,z,.065,ht-sill-.22,.09,wood);
   }
  }else box(D-.14,y+ht/2,0,.28,ht,W-.5,kub||lib||hermes?glass:finish);
  if(kub&&k>0){
   const level=y+ht*sill;
   for(let a=1;a<D-1;a+=1.5)for(let b=-W/2+1;b<W/2-1;b+=1.5){
    box(a+.65,level,b+.5,1.48,.03,1.48,glass);
    box(a-.1,(h+level)/2,b-.25,.018,h-level,.018,steel,0,null,0,false);
   }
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
 if(church||id===7){
  for(let j=0;j<40;j++){
   const curve=t=>H-.34-(church?3.6:1.6)*Math.sin(Math.PI*Math.pow(t,.75));
   span(.42+(D-.66)*j/40,curve(j/40),.42+(D-.66)*(j+1)/40,curve((j+1)/40),0,.12,W-.56,white);
  }
  for(let i=0;i<12;i++){
   if(!church)box(4+i*.98,4+.065*i,0,.98,.13*i,W*.7,stone);
   for(const sign of [-1,1]){
    box(4+i*.98,(church?0:4)+.25+i*(church?0:.13),sign*W*.164,.43,.5,W*.29,wood);
    box(4.18+i*.98,(church?0:4)+.69+i*(church?0:.13),sign*W*.164,.07,.38,W*.29,wood);
   }
  }
  if(church){
   for(const s of [-1,1])room(f,39.6,s*9.9,79.2,2.2,3.8,1,white);
   for(const [x,width,ht] of [[23.1,11,5.75],[41.8,8.8,4.2],[59.4,8.8,6.2],[75.9,6.6,4.1]]){
    room(f,x,0,width,17.6,ht,1,white);
   }
   for(const x of [33,50.6,68.2])box(x,-.1,0,8.8,.2,17.6,grey);
   for(let j=0;j<=36;j++)for(const sign of [-1,1])box(2.2*j,1.94,sign*11.072,.135,3.88,.144,white);
  }else{
   room(f,D+7,-10,14,34,11.5,3,brick);
   for(let j=0;j<12;j++){
    const depth=4+j*.98;
    for(const s of [-1,1])box(depth,4.46+j*.13,s*(7.6+j*.23),.6,.74,2+j*.36,wood);
   }
   for(let i=0;i<6;i++)box(6.2+i*1.7,H+.35,-4,.75,.4,19,glass);
  }
 }
 if(id===6){
  for(let r=0;r<5;r++)box(13.5,4.48,-10+r*4.6,20,.58,.36,grey);
  box(4.2,2.1,7,5.6,4.2,4.8,grey);
  for(const side of [-1,1]){
   box(-1.04,8.37,6+side*2.045,2.08,3.4,.11,grey);
   box(-1.04,8.37+side*1.645,6,2.08,.11,3.98,grey);
  }
  box(-2.11,8.37,6,.061,3.21,4,glass);
  for(let j=0;j<=4;j++)box(-2.158,8.37,4+j,.034,3.21,.04,steel);
  room(f,12,13,4,3,15.4,1,grey);
  for(let i=0;i<11;i++)box(5+i,4.25+.1*i,0,1,.2+i*.2,14,grey);
  for(let i=0;i<17;i++)box(8.7,H-.31,-10+i*1.25,16.2,.62,.22,grey);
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
  box(D/2-.92,H+.14,0,D+3,.28,W,grey);
  for(let j=0;j<=10;j++){
   const z=(W/10)*j-W/2;
   for(const x of [3,10,26,33])box(x,(H-.64)/2,z,.25,H-.64,.25,wood);
   box(D/2,H-.785,z,D,.29,.26,wood);
  }
  for(const level of [0,6.25])for(const x of [5,8,11,43,46,49])for(const z of [-24,-12,0,12,24]){
   box(x,level+.72,z,.55,1.44,7.2,wood);
   for(const side of [-1,1])for(let k=0;k<4;k++)box(x+side*.32,level+.18+k*.33,z,.09,.045,7.2,steel);
  }
  for(let j=0;j<=14;j++)box(-1.84+j*.145,H-.13,0,.067,.26,W,wood);
 }else if(church){
  box(D/2,H+.14,0,D,.28,W,grey);
  for(let j=0;j<=6;j++)box(3+j*2.4,H+.34,0,.105,.12,W,alu);

 }else box(D/2,H+.14,0,D,.28,W,grey);
}
