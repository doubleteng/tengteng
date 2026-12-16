import {v,stone,white,steel,alu,wood,brick,glass,seal,grey,ins,frame,room} from './fabric.js';

export function walls(f,id){
 const {box,aperture,span,strut}=f;
 // Depth, façade length, floor heights, bays, sill ratio, wall build-up, finish.
 const [D,W,floors,N,sill,recess,finish]=[
  [33.83,33.83,[3.2,5.3,5.3,5.3,5.3],6,.25,.73,brick],
  [11.25,45,Array(11).fill(4.05),25,0,.28,steel],
  [26,26,[5.6,6.3,6.3,6.3],10,.68,.87,grey],
  [10,24,[8.5],12,.035,.42,white],
  [18,21,[10],7,.705,.33,white],
  [36,70,[5.6,6],28,.53,.42,wood],
  [17,23,[3.7,7.1],10,.78,.52,grey],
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
   B(0,-.17,0,h,.11,.065,steel,1);
   for(const s of [-1,1]){
    B(s*(h/2-.031),-.12,0,.062,.17,w,steel,1);
    B(0,-.063,s*(w/2-.014),h-.124,.098,.028,seal,2);
    for(const r of [-1,1])u.bolt(s*(h/2-.031),.082,r*w*.34,.23);
   }
   for(let i=0;i<nh;i++)for(let j=0;j<nw;j++){
    const a=(i+.5)*h/nh-h/2,c=(j+.5)*w/nw-w/2;
    B(a,0,c,h/nh-.015,.135,w/nw-.015,glass,3,false);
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
    for(let i=1;i<7;i++)B(0,.005,w*(i/7-.5),h-.15,.058,.021,white,3);
    B(0,-.53,0,h-.15,.022,w-.12,glass,1);
    u.layers=['Steel tree and rail','Inner liner','U-profile glass','Glazing caps'];
   }
   if(lib){
    for(let j=-2;j<=2;j++)B(0,.535,j*w*.184,h,.355,.056,wood,5);
    for(const s of [-1,1])B(s*(h/2-.11),.219,0,.061,.306,w,steel,4);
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
   const lower=(k===0&&[0,5,6,7].includes(id))||kub&&k===0;
   if(lower){
    box(x+recess/2,base+height/2,z,recess,height,pitch*.17,finish);
    box(x+.86,base+height/2,z,.05,height,pitch,glass);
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
    const s=id===0?8:10;
    for(const dir of [-1,1]){
     box(D/2+dir*(D-s)/2,a,0,s,t,W,stone);
     box(D/2,a,dir*(W-s)/2,D-2*s,t,s,stone);
    }
   }else box((D+setback)/2,a,0,D-setback,t,W,stone);
  };
  if(!church||!k)fl(y-.12,.24);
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
  box(D-.14,y+ht/2,0,.28,ht,W-.5,kub||lib||hermes?glass:finish);
  if(kub&&k>0){
   const level=y+ht*sill;
   for(let a=1;a<D-1;a+=1.5)for(let b=-W/2+1;b<W/2-1;b+=1.5){
    box(a+.65,level,b+.5,1.48,.03,1.48,glass);
    box(a-.1,(h+level)/2,b-.25,.018,h-level,.018,steel,0,null,0,false);
   }
  }
  if(id===0){
   for(const x of [7.6,D-7.6]){
    box(x,h-1.12,0,.34,1.86,W-14,stone);
    for(const z of [-8,8])box(x,y+ht/2,z,.46,ht,.46,stone);
    box(x+(x<D/2?-1.82:1.82),y+ht*.5,0,3.3,.2,W-14,stone);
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
   for(const s of [-1,1])room(f,D/2+10,s*13,38,4.8,4);
   room(f,24,0,10,20,4.2);
  }else room(f,D+7,-6,14,18,6.8,2,brick);
 }
 if(id===6){
  box(-1.04,6.97,6,2.08,3.4,4.2,grey);
  box(-2.11,6.97,6,.061,3.21,4,glass);
  for(let j=0;j<=4;j++)box(-2.158,6.97,4+j,.034,3.21,.04,steel);
  room(f,12,13,4,3,15.4,1,grey);
  for(let i=0;i<11;i++)box(5+i,3.75+.1*i,0,1,.2+i*.2,14,grey);
  for(let i=0;i<17;i++)box(8.7,H-.31,-10+i*1.25,16.2,.62,.22,grey);
 }
 if(id===0){
  for(const s of [-1,1]){
   box(D/2,H+.32,s*9,18,.64,1.4,stone);
   box(D/2+s*9,H+.32,0,1.4,.64,16.6,stone);
  }
  box(D/2,H+.72,0,16.6,.1,16.6,glass);
  for(const s of [-1,1])strut(v(8,H-1.2,8*s),v(D-8,H-1.2,-8*s),.88,stone);
  for(let j=0;j<8;j++)box(8.55+2.35*j,H+.8,0,.08,.09,16.6,steel);
  for(const s of [-1,1])box(D/2,H+.15,s*13.25,D,.3,7.3,stone);
  for(const s of [-1,1])box(D/2+s*13.25,H+.15,0,7.3,.3,19.2,stone);
 }else if(lib){
  box(D/2-.92,H+.14,0,D+3,.28,W,grey);
  for(let j=0;j<=10;j++){
   const z=(W/10)*j-W/2;
   for(const x of [3,10,26,33])box(x,(H-.64)/2,z,.25,H-.64,.25,wood);
   box(D/2,H-.785,z,D,.29,.26,wood);
  }
  for(let j=0;j<=14;j++)box(-1.84+j*.145,H-.13,0,.067,.26,W,wood);
 }else if(church){
  box(D/2,H+.14,0,D,.28,W,grey);
  for(let j=0;j<=6;j++)box(3+j*2.4,H+.34,0,.105,.12,W,alu);
  for(const side of [-1,1])for(let j=0;j<11;j++)box(10+j*2.7,2.14,side*15.52,.15,4.28,.22,white);
  for(const z of [-4,4])room(f,32,z,6,5,4,1,white);
 }else box(D/2,H+.14,0,D,.28,W,grey);
}
