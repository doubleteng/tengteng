import * as T from '../../lib/three.module.min.js';
import {v,grey,glass,steel,alu,seal,white} from './fabric.js?v=trim8';

// NAMELESS / RW Concrete Church. The plan is read west to east (a) and
// north to south (b). North is model -X. Dimensions in metres. Survey
// references: NAMELESS drawings 03–07, section 01 and Roh photos 03–12,19.
// Frame profiles, vent sizes and slit height are reconstructed from photos.
export function rw(f,turn){
 const C=16.575,rc=grey,dark=0x30393d,light=0xb6bcbf,back=0x728490,
       paving=0xb1afa7,liner=0xd7d6d1;
 const {box}=f,block=new T.BoxGeometry(),up=v(0,1,0);
 const spin=new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.PI/2);
 // Site plan. The two oblique faces reach the adjacent stairs at different depths.
 const N=[0,0],NE=[29.72,0],E=[33.15,13.6],SE=[33.15,19.6],S=[5.14,19.6],W=[0,9.45];
 const deck=[[.25,.23],[29.54,.23],[32.9,13.63],[32.9,19.37],[5.28,19.37],[.25,9.4]];
 const length=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
 const point=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
 const rect=(a,b,A,B)=>[[a,b],[A,b],[A,B],[a,B]];
 function slab(outline,y,t,holes=[],c=rc){
  const polygon=loop=>loop.map(([a,b])=>new T.Vector2(b,a-C));
  const shape=new T.Shape(polygon(outline));
  for(const hole of holes)shape.holes.push(new T.Path(polygon(hole)));
  f.solid(new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false}),c,v(0,y-t,0),undefined,spin);
 }
 function wall(a,b,A,B,y,h,c=rc){
  box((b+B)/2,(h+y)/2,C-(a+A)/2,B-b,h-y,A-a,c);
 }
 // Clickable façades are built in the same coordinates as their concrete
 // reveals. Rotating the assembly also rotates the ray origin and bolt axes.
 function edge(P,Q){
  const w=length(P,Q),angle=-Math.atan2(Q[1]-P[1],Q[0]-P[0]);
  const dx=Math.cos(angle),dz=-Math.sin(angle),rot=new T.Quaternion().setFromAxisAngle(up,angle);
  function location(s,d=0){
   const [a,b]=point(P,Q,s/w);
   return [b+dx*d,C-a+dz*d];
  }
  function panel(s,e,b,h,t=.23,c=rc,inset=0){
   if(e<=s||h<=b)return;
   const [x,z]=location((s+e)/2,inset+t/2);
   f.solid(block,c,v(x,(b+h)/2,z),v(t,h-b,e-s),rot);
  }
  function bay(name,s,e,b,h,floor,opts={}){
   const width=e-s,height=h-b,depth=opts.inset??.082;
   const [x,z]=location((s+e)/2,depth);
   const count=f.units.length,part=f.parts.length;
   const u=f.aperture(name,x,(b+h)/2,z,height,width,Math.PI/2,{floor,base:b,head:h,reach:18.8});
   const {B,bolt}=u,finish=opts.ribbon?light:dark;
   const vent=opts.vent,bar=opts.bar||.036,bite=.009;
   const special=opts.cross,thick=opts.thick||.024;
   const gasket=.017-thick/2,seat=.017-gasket/2;
   const cut=[b,...(opts.rails||[]),h];
   const ends=[0,...cut.slice(1,-1).map(k=>k-b),height];
   function transom(s,span,depth,run=width){
    B(s,-depth/2-.018,0,span,depth,run,finish,1);
    B(s,-seat,0,span,gasket,run,seal,2,false);
    B(s,seat,0,span,gasket,run,seal,4,false);
    B(s,.022,0,span,.010,run,alu,4);
    B(s,.035,0,span,.016,run,finish,4);
   }
   for(const sign of [-1,1]){
    transom(sign*(height-bar)/2,bar,.112);
    const pos=sign*(width-bar)/2;
    B(0,-.076,pos,height-2*bar,.116,bar,finish,1);
    B(0,-seat,pos,height-2*bar,gasket,bar,seal,2,false);
    B(0,seat,pos,height-2*bar,gasket,bar,seal,4,false);
    B(0,.029,pos,height-2*bar,.024,bar,finish,4);
    for(const side of [-1,1]){
     const axis=sign*(height/2-.5*bar),r=side*(width/2-Math.min(.14,width*.19));
     // Sill/head angles return to the concrete, clear of the glass pocket.
     B(axis,-.137,r,bar,.014,.097,steel,1);
     const leg=Math.max(.004,Math.min(.044,.23-depth-.144));
     B(sign*(height/2-.004),-.144-leg/2,r,.008,leg,.097,steel,1);
     bolt(axis,.044,r,.184,.009,5);
    }
   }
   for(let i=1;i<ends.length-1;i++){
    const crossing=special&&Math.abs(cut[i]-special)<.001;
    transom(ends[i]-height/2,crossing?.079:.047,crossing?.203:.118,width-2*bar);
   }
   for(let i=0;i<ends.length-1;i++){
    const y=(ends[i]+ends[i+1]-height)*.5;
    const paneW=width-2*(bar-bite);
    const lip=k=>k===0||k===ends.length-1?bar-bite:(special&&Math.abs(cut[k]-special)<.001?.0395:.0235)-bite;
    const paneH=ends[i+1]-ends[i]-lip(i)-lip(i+1);
    const py=y+(lip(i)-lip(i+1))*.5;
    for(const side of [-1,1]){
     B(py,side*(thick-.006)/2,0,paneH,.006,paneW,glass,3);
     B(py,0,side*(paneW-.008)/2,paneH,thick-.012,.008,seal,3,false);
     B(py+side*(paneH-.008)/2,0,0,.008,thick-.012,paneW-.016,seal,3,false);
     if(vent===i){
      B(py,.022,side*(paneW-.037)/2,paneH-.055,.018,.019,dark,4);
      B(py+side*(paneH-.037)/2,.022,0,.018,.018,paneW-.018,dark,4);
     }
    }
   }
   // The drip nose projects clear of the jamb. The anchors stay behind
   // the outer gasket line when the caps and glazing are separated.
   // The projecting hall has a deeper sill and a solid central cross.
   const lip=Math.max(.12,depth+.018);
   const lo=special&&Math.abs(s-3.5)<.001?.057:0;
   const hi=width-(special&&Math.abs(e-3.5)<.001?.057:0);
   const center=(width-lo-hi)/2;
   B(-height/2+.003,(lip+.043)/2,center,.006,lip-.043,hi-lo,alu,2);
   B(-height/2-.010,lip-.003,center,.02,.006,hi-lo,alu,2);
   u.layers=['Frame and concrete anchors','Gaskets and sill flashing',
    Math.round(thick*1000)+' mm insulated glazing','Pressure plates and caps','Cap screws'];
   if(angle)turn(count,part,angle,x,z);
  }
  function strip(name,start,end,b,h,n,floor,options){
   const pitch=(end-start)/n;
   for(let j=0;j<n;j++)bay(name,start+j*pitch,start+(j+1)*pitch,b,h,floor,
    typeof options==='function'?options(j):options);
  }
  return {w,panel,bay,strip};
 }
 // Form a single mitred post between skew walls, stopping at each jamb.
 function corner(A,P,Q,trim,b,h,c=rc){
  const toward=point(P,A,trim/length(P,A)),away=point(P,Q,trim/length(P,Q));
  const back=([a,d],U,V)=>[a-(V[1]-U[1])*.23/trim,d+(V[0]-U[0])*.23/trim];
  slab([toward,P,away,back(away,P,away),back(toward,toward,P)],h,h-b,[],c);
 }
 const north=edge(N,NE),east=edge(NE,E),rear=edge(SE,S),west=edge(S,W);
 // The lower level extends beneath the north approach, not the third-floor hall.
 const basement=[[0,-9.15],[29.72,-9.15],NE,E,SE,S,W];
 slab(basement,-3.6,.32);
 for(let i=0;i<basement.length;i++){
  const side=edge(basement[i],basement[(i+1)%basement.length]);
  side.panel(0,side.w,-3.6,-.24);
 }
 const stairs=[rect(.43,1.7,3.98,5),rect(30.28,15.08,32.79,19.18),rect(.53,6.86,3.92,9.03)];
 slab(basement,0,.24,stairs,paving);
 for(const h of [4.5,9.9,16.65,20.25])slab(deck,h,.24,h===20.25?[]:stairs);
 // Stair and elevator at the west end, second return stair at the east.
 const levels=[-3.6,0,4.5,9.9,16.65];
 for(let k=0;k<levels.length-1;k++){
  const lo=levels[k],hi=levels[k+1],n=Math.ceil((hi-lo)/.37);
  for(const [j,hole] of stairs.slice(0,2).entries()){
   const [[a,b],,[A,B]]=hole,mid=(A+a)*.5;
   for(let i=0;i<n;i++)for(const s of [-1,1]){
    const run=(B-b)/n,l=mid+s*(A-a)/4;
    const z=s<0?B-(i+1)*run:b+i*run;
    const y=lo+(hi-lo)*((s<0?0:n)+i+1)/(n*2);
    wall(l-(A-a)/4+.025,z,l+(A-a)/4-.025,z+run,y-.14,y);
   }
   wall(a,b-(j?.91:1.12),A,b,(lo+hi)/2-.18,(lo+hi)/2);
  }
 }
 wall(0,0,.25,9.45,0,20.25);
 wall(.25,0,7,.23,9.9,9.925,0x595960);
 wall(.25,0,7,.23,16.35,16.65);
 wall(4.03,.23,4.28,4.99,0,20.01);
 wall(.25,6.47,4.28,6.74,0,20.01);
 wall(1.5,6.74,1.69,9.45,0,20.01);
 wall(4.03,6.74,4.28,9.45,0,20.01);
 for(const a of [.25,1.69,3.46])wall(a,9.22,a+.8,9.45,0,20.01);
 wall(32.9,13.6,33.15,19.6,0,20.25);
 wall(29.87,13.6,32.9,13.86,0,20.01);
 wall(29.87,15.0,30.15,19.37,0,20.01);
 wall(29.87,13.86,30.15,14.14,0,20.01);
 // Front and rear bearing lines on the four plans. Keep the chapel clear
 // between its side columns. The centre line ends at the sanctuary floor.
 const axes=[6.75,13.3,18.4,25.55];
 const cols=(a,b,lo,hi,d=.6)=>wall(a-.3,b,a+.3,b+d,lo,hi);
 for(const [lo,hi] of [[-3.6,-.24],[0,4.26],[4.5,9.66],[9.9,16.41],[16.65,20.01]]){
  for(const a of axes){
   cols(a,.23,lo,hi,1);
   cols(a,18.37,lo,hi,1);
   if(lo<9.9)cols(a,8.91,lo,hi);
  }
  // Keep the final column on its grid and chamfer the outside corner
  // to the inner face of the oblique wall.
  const intercept=NE[0]-.23*east.w/E[1],slope=(E[0]-NE[0])/E[1];
  slab([[28.98,.23],[intercept+.23*slope,.23],[29.58,(29.58-intercept)/slope],
   [29.58,1.23],[28.98,1.23]],hi,hi-lo);
  if(lo<9.9)cols(31.55,8.91,lo,hi);
 }
 // Pilotis shelter the east courtyard. Only the recessed entry and the
 // prayer room close the ground storey. The terrace is open on three sides.
 wall(.24,0,7.06,.23,0,3.3,0x747579);
 for(let n=1;n<10;n++)wall(.26,0,7.04,.013,n*.33-.009,n*.33,steel);
 wall(0,-1.43,13.61,0,3.3,3.46,0x81898b);
 edge([7.06,1.23],[13,1.23]).strip('Lobby doors',.05,5.89,.02,3.3,6,0,{rails:[2.6],inset:.054});
 edge([7.06,3.97],[13,3.97]).strip('Inner lobby screen',.05,5.89,.02,3.3,6,0,{rails:[2.6],inset:.054});
 for(const a of [7.06,13])wall(a-.05,1.05,a+.05,3.97,0,3.3);
 edge([13.6,3.97],[13.6,8.91]).strip('Courtyard window',0,4.94,0,3.3,4,0);
 wall(13.36,1.23,13.6,3.97,0,3.3);
 wall(13.36,10.37,13.6,13.3,0,3.3);
 wall(13.36,13.62,13.6,18.37,0,3.3);
 edge([13.6,13.3],[13.6,13.62]).bay('Courtyard slit',0,.32,0,3.3,0);
 wall(1.9,11.38,5.13,11.52,0,3.3);
 wall(6.4,11.38,13.36,11.52,0,3.3);
 wall(6.47,12.86,6.65,18.37,0,3.3);
 const bevel=edge([5.75,19.6],[.59,9.45]);
 // Leave a solid corner between oblique frames. An untrimmed jamb would
 // drive the sill, gaskets and both lites through the neighbouring bay.
 corner(SE,[5.75,19.6],[.59,9.45],.15,0,3.3,dark);
 bevel.panel(bevel.w-.16,bevel.w,0,3.3,.23,dark);
 bevel.strip('Ground floor bevel',.15,bevel.w-.16,0,3.3,12,0);
 edge([13.6,19.6],[5.75,19.6]).strip('Prayer room window',0,7.7,0,3.3,9,0);
 for(const a of axes)wall(a-.3,1.23,a+.3,18.37,3.36,4.26);
 slab(deck,3.36,.06,stairs,0xaaa8a0);
 // The second-storey openings are isolated punched groups. Their lower
 // lights run in front of the deep edge beams at the open courtyard.
 const punched=(side,a,L,width,b,h,n,name='Study window')=>{
  side.panel(a,a+width,3.3,b);
  // The two operable end lights on the north front are narrower than the fixed lights.
  const jamb=side===north?.92:width/n;
  const marks=Array.from({length:n+1},(_,j)=>j===0?a:j===n?a+width:a+jamb+(width-jamb*2)*(j-1)/Math.max(n-2,1));
  for(let j=0;j<n;j++){
   const end=j===0||j===n-1;
   side.bay(name,marks[j],marks[j+1],b,h,4.5,{thick:.022,bar:.027,
    rails:[...(b<4.5?[4.52]:[]),...(end?[5.51]:[])],vent:end?(b<4.5?1:0):null});
  }
  side.panel(a,a+width,h,L);
 };
 const northA=18.73,northB=24.27;
 north.panel(.25,northA,3.3,9.9);
 punched(north,northA,9.9,northB-northA,3.3,7.32,5,'North study window');
 north.panel(northB,north.w,3.3,9.9);
 // East bevel has two unequal groups, one below the corridor.
 east.panel(0,1.24,3.3,16.65);
 punched(east,1.24,16.65,3.52,4.5,7.32,4,'East study window');
 east.panel(4.76,9.57,3.3,16.65);
 punched(east,9.57,16.65,1.82,3.3,7.32,2,'East corridor window');
 east.panel(11.39,east.w,3.3,16.65);
 west.panel(0,west.w-5.06,3.3,16.65);
 west.panel(west.w-.13,west.w,3.3,16.65);
 punched(west,west.w-5.06,9.9,4.93,4.5,8.09,4,'West stair lobby window');
 west.panel(west.w-5.06,west.w-1.26,9.9,16.65);
 west.panel(west.w-1.26,west.w-.13,9.9,11.47);
 west.bay('Antechamber return',west.w-1.26,west.w-.13,11.47,12.87,9.9);
 west.panel(west.w-1.26,west.w-.13,12.87,16.65);
 rear.panel(0,3.27,0,16.65);
 rear.panel(3.27,rear.w,3.3,4.5);
 rear.strip('South prayer hall window',3.27,26.09,4.5,8.07,15,4.5,{thick:.022,rails:[5.58]});
 rear.panel(3.27,26.09,8.07,9.9);
 rear.panel(26.09,rear.w,4.5,9.9);
 for(const a of [...axes,29.28])wall(a-.3,1.23,a+.3,a>28?7:18.37,8.71,9.66);
 wall(7.03,3.63,11.5,3.79,4.5,8.7);
 wall(6.43,1.23,6.6,3.1,4.5,8.7);
 wall(11.27,.23,11.48,9.3,4.5,8.7);
 wall(13.6,9.26,29.65,9.45,4.5,8.7);
 for(const a of [6.43,12.7,16.81,20.98,25.25]){
  wall(a,11.23,a+.16,a===25.25?18.37:14.12,4.5,8.7);
  wall(a+.16,14,a+1.65,14.16,4.5,8.7);
 }
 wall(6.43,11.12,30.16,11.28,4.5,8.7);
 // Third floor. The north-facing hall is a projecting box, with one deep
 // cross and narrower opening lights at the two jambs. There is no north
 // ribbon through this storey. The upper band serves the floor above.
 north.panel(7,north.w,9.9,16.65);
 const hall=edge([0,-6.6],[7,-6.6]);
 wall(0,-6.6,7,0,9.39,9.9);
 wall(0,-6.6,7,0,16.35,16.79);
 wall(0,-6.6,.36,0,9.9,16.35);
 wall(6.64,-6.6,7,0,9.9,16.35);
 wall(.36,-6.16,6.64,0,16.01,16.35,white);
 wall(.36,-6.099,.4,0,9.9,16.01,white);
 wall(6.6,-6.099,6.64,0,9.9,16.01,white);
 wall(.38,-6.16,6.62,0,9.90,9.925,0x595960);
 for(let k=0;k<4;k++){
  const div=[.36,1.31,3.5,5.69,6.64];
  const side=k===0||k===3;
  hall.bay('Cantilevered hall window',div[k],div[k+1],9.9,16.35,9.9,
   {rails:side?[11.51,13.06]:[13.06],vent:side?1:null,cross:13.06,inset:.28,bar:.028});
 }
 // Cross returns past the glass to the slab edges. Its two halves are
 // independent of the narrow jamb sashes.
 wall(3.444,-6.525,3.556,-6.364,9.9,16.35,dark);
 for(const [a,A] of [[.36,3.444],[3.556,6.64]])wall(a,-6.525,A,-6.363,13.016,13.104,dark);
 wall(6.62,2.87,6.85,9.45,9.9,15.9);
 wall(2.7,11.32,6.85,11.55,9.9,15.9);
 wall(6.62,11.55,6.85,18.37,9.9,15.9);
 for(const [a,A] of [[.25,4],[4.28,6.45],[7.05,13],[13.6,18.1],[18.7,25.25],[25.85,29.57]]){
  wall(a,.23,A,1.06,15.56,16.41);
 }
 // Clerestory cut through the south wall behind the transverse beam ends.
 // Three full bays between piers. Sill height estimated from construction view.
 rear.panel(3.27,rear.w,9.9,14.62);
 rear.panel(3.27,rear.w,15.2,16.65);
 let prev=3.27;
 for(const [a,A] of [[25.25,18.7],[18.1,13.6],[13,7.05]]){
  const s=33.15-a,e=33.15-A;
  rear.panel(prev,s,14.62,15.2);
  rear.strip('Chapel clerestory',s,e,14.62,15.2,Math.ceil((e-s)/1.7),9.9,{bar:.028,inset:.116});
  prev=e;
 }
 rear.panel(prev,rear.w,14.62,15.2);
 // Narrow transverse beams visible between the full-depth main beams.
 for(let i=0;i<axes.length;i++){
  const a=axes[i];
  wall(a-.30,1.23,a+.30,18.37,15.29,16.41);
  if(i+1<axes.length){
   const n=Math.round((axes[i+1]-a)/1.7);
   for(let j=1;j<n;j++){
    const k=a+(axes[i+1]-a)*j/n;
    wall(k-.145,1.06,k+.145,19.37,15.71,16.41);
   }
  }
 }
 // Nineteen rows in four blocks. The high end meets the western lobby.
 const bands=[[2.22,4.72],[5.7,9.19],[10.4,13.9],[14.9,17.4]];
 for(let j=0;j<19;j++){
  const a=8.42+j*.846,y=9.9+(18-j)*.061;
  if(j<18)wall(a,1.23,a+.846,18.37,9.9,y,liner);
  for(const [b,B] of bands){
   wall(a+.195,b,a+.618,B,y+.392,y+.456,0xa57b4f);
   wall(a+.155,b,a+.214,B,y+.406,y+.816,0xa57b4f);
   for(const x of [b+.19,B-.19])wall(a+.24,x,a+.56,x+.068,y,y+.392,dark);
  }
 }
 // The north aisle steps up from the hall to the highest tier.
 for(let i=0;i<8;i++)wall(6.86+i*.195,1.23,6.86+(i+1)*.195,2.87,9.9,9.9+.13725*(i+1),liner);
 slab([[26.78,5.22],[30.77,5.22],[32.74,13.32],[26.78,13.32]],10.32,.42,[],0xbba081);
 wall(27.38,6.29,28.27,7.7,10.32,11.33,0x936543);
 // Fourth-floor meeting rooms and offices. The upper half of the tall
 // perimeter glazing masks the roof edge and parapet behind it.
 slab(deck,19.115,.065,[],white);
 function ribbon(side,start,end,n,vents){
  const pitch=(end-start)/n;
  for(let i=0;i<n;i++){
   const s=start+pitch*i,e=s+pitch;
   side.bay('Office ribbon window',s,e,16.65,19.05,16.65,
    {bar:.027,ribbon:true,rails:vents.includes(i)?[17.51]:[],vent:vents.includes(i)?1:null});
   side.panel(s,e,19.05,21.71,.09,back,.06);
   side.panel(s,s+.036,19.05,21.71,.06,light);
   side.panel(s+.036,e,21.68,21.71,.06,light);
  }
  side.panel(start,end,20.25,21.68,.13,rc,.16);
 }
 // Solid corner posts separate the ribbon from the two skew returns.
 corner(N,NE,E,.19,16.65,21.71);
 east.panel(east.w-.1,east.w,16.65,21.71);
 corner(SE,S,W,.15,16.65,21.71);
 west.panel(west.w-.13,west.w,16.65,21.71);

 ribbon(north,7,north.w-.19,25,[0,2,5,8,10,14,17,18,22]);
 ribbon(east,.19,east.w-.1,15,[2,5,8,11,14]);
 ribbon(west,.15,west.w-.13,12,[2,5,8,11]);
 rear.panel(0,4.08,16.65,21.71);
 ribbon(rear,4.08,6.4,2,[0]);
 rear.panel(6.4,7.94,16.65,21.71);
 ribbon(rear,7.94,rear.w-.15,22,[1,5,8,10,13,17,21]);
 wall(32.9,13.6,33.15,19.6,20.25,21.71);
 for(const a of [13.11,18.48,23.74]){
  wall(a,1.23,a+.16,5.13,16.65,19.05);
  wall(a,6.71,a+.16,11.8,16.65,19.05);
 }
 for(const [a,A] of [[5.42,13.11],[14.28,18.48],[18.64,23.63]])wall(a,5,A,5.14,16.65,19.05);
 for(const [a,A] of [[6.46,8.91],[10.13,13.11],[14.37,23.8]])wall(a,6.63,A,6.77,16.65,19.05);
 wall(6.46,6.77,6.62,11.84,16.65,19.05);
 wall(6.46,11.67,23.81,11.84,16.65,19.05);
 for(const [a,A] of [[2.45,10.51],[11.89,16.66],[17.91,29.87]])wall(a,13.51,A,13.68,16.65,19.05);
 for(const a of [13.07,18.09,25.28])wall(a,13.68,a+.16,18.37,16.65,19.05);
 // Tower open to the sky. Its west-facing void carries exposed crossbars.
 // Keep the front wall intact except for the roof-access door over the lobby.
 wall(.25,0,1.48,.23,16.65,20.25);
 wall(1.48,0,2.62,.23,16.79,18.76,0xa4a5a3);
 wall(1.48,0,2.62,.23,16.65,16.79);
 wall(1.48,0,2.62,.23,18.76,20.25);
 wall(2.62,0,7,.23,16.65,20.25);
 for(const b of [0,9.2])wall(0,b,7,b+.25,20.25,29.4);
 wall(6.75,.25,7,9.2,20.25,29.4);
 wall(1.46,-.09,2.64,0,18.76,18.8,steel);
 wall(0,.25,.25,9.2,20.25,23.7);
 wall(0,.25,.25,9.2,28.49,29.4);
 wall(.07,4.63,.25,4.82,23.7,28.49,light);
 for(const [b,B] of [[.25,4.63],[4.82,9.2]])wall(.07,b,.25,B,26.01,26.18,light);
 wall(1.5,2.52,5.5,6.94,20.25,23.01,rc);
}
