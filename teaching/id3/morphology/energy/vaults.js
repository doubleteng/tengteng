import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,glass,seal,grey,frame} from './fabric.js?v=trim8';
const pi=Math.PI;
// A shared cross-section gives adjacent roof layers the same cut line.
// Sweep closed profiles rather than extending rotated boxes past their seats.
function profile(points,depth){
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
 return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}).translate(0,0,-depth/2);
}
function strip(bottom,top,depth){
 return profile([...bottom,...top.slice().reverse()],depth);
}
function kahn(f){
 const {box,solid}=f;
 // 20 ft clear vault, two 2 ft piers and 6 ft service zone on a 30 ft grid.
 // The apron, court lengths and stairs follow the proportions of the upper plan.
 const foot=.3048,w=24*foot,d=104*foot,channel=6*foot,pitch=30*foot;
 const h=6.096-w/pi,depth=20*foot,west=3*pitch,east=6*pitch-channel;
 const wingDepth=x=>-.69*(1-Math.pow(Math.max(0,1-x/1.065),1.68));
 const reflector=kimbellWing(d/10,wingDepth);
 const end=pi-.19,slot=w*(pi-end+Math.sin(end))/pi,throat=slot/2-.0355;
 // The concrete, waterproofing and end lights follow the same cycloid.
 // Clip the two shell ends vertically at the sides of the upstand.
 function section(limit,r){
  const length=limit===pi?w/2-.17:w/2-.17-throat;
  return Array.from({length:25},(_,i)=>{
   const a=limit*i/24,dx=(a-Math.sin(a))/(limit-Math.sin(limit));
   return [-w/2+.17+length*dx-r*Math.cos(a/2)*(1-dx),w/(2*pi)*(1-Math.cos(a))+r*Math.sin(a/2)-.085*dx];
  });
 }
 const soffit=section(end,0),crownY=soffit.at(-1)[1];
 const edge=[...soffit,...soffit.map(([X,Y])=>[-X,Y]).reverse()];
 const arch=edge.map(([X,Y])=>[X*(1-.146/(w/2-.17)),Y*(1-.146/crownY)]);
 const crescent=strip(arch,edge,.042),infill=profile(arch,.14),court=profile(edge,.056);
 const spring=h+w/pi,peak=spring-.105;
 const smoothX=slot/2-.023,landing=smoothX+.05;
 const cover=Array.from({length:17},(_,k)=>{
  const t=k/8-1;
  return [smoothX*t,-.066*t*t];
 });
 cover.unshift([-landing,-.066]);cover.push([landing,-.066]);
 // Both hangers land on the unperforated line between rows of holes.
 const rodX=1.065/3,dx=1.065/12;
 const toe=[-1,0,1].map(q=>[rodX+q*.0115,wingDepth(rodX)+(wingDepth(rodX+q*dx)-wingDepth(rodX))*.0115/dx]);
 const hanger=strip(toe,[[rodX-.0115,.18],[rodX+.0115,.18]],.024);
 // The west elevation looks over a raised approach and two reflecting pools.
 // Continue the retaining wall under the recessed entrance up to the central portico.
 const apron=d+1.2;
 box(pitch,-depth/2,0,2*pitch,depth,apron,0xb9af95);
 for(const side of [-1,1]){
  const z=side*apron;
  box(-2.72,-(depth+.28)/2,z,5.44,depth-.28,apron,0xb8ad98);
  box(-2.72,-.265,z,5.24,.03,d+.10,0x7c9491);
  box(-5.39,-.14,z,.10,.28,d+.10,stone);
  box(-.05,-.14,z,.10,.28,d+.10,stone);
  for(const end of [-1,1])box(-2.72,-.14,z+end*(d/2+.325),5.44,.28,.55,stone);
 }
 for(const zz of [-.375*apron,.375*apron]){
  for(let j=0;j<4;j++)box(3.29+4.25*j,.125,zz,2.6,.25,.48,stone);
 }
 const omit=(a,b,length)=>length?[[a,(b-a-length)/2],[(a+b+length)/2,(b-a-length)/2]]:[[a,b-a]];
 const stairX=4*pitch-channel/2,stairRun=d*.278,stairZ=d*.25,stairW=channel+.79;
 function mainSlab(xa,xb,z,L,surf){
  if(xb<=xa)return;
  box((xa+xb)/2,-.268,z,xb-xa,.424,L,stone);
  box((xa+xb)/2,-.028,z,xb-xa,.056,L,surf);
 }

 for(const [i,count] of [6,4,6].entries()){
  const z=(i-1)*(d+1.2),start=(6-count)*pitch;
  // Service level and exposed eastern access. Keep both stair voids open through the slab.
  const lower=start+w;
  // The western portico bears on the raised landscape, not the basement void.
  box(start+w/2,-(depth+.48)/2,z,w,depth-.48,d+1.2,0xb6ae9c);
  box((east+lower)/2,-depth-.172,z,east-lower,.344,d+1.2,stone);
  box(lower+.128,-(depth+.48)/2,z,.256,depth-.48,d+1.2,stone);
  if(i===1){
   box(east-.07,-(depth+.48)/2,z,.14,depth-.48,d,glass);
   for(let k=0;k<=14;k++)box(east-.19,-(depth+.48)/2,z+(k-7)*d/14,.10,depth-.48,.076,steel);
  }else{
   box(east-.14,-(depth+.48)/2,z,.28,depth-.48,d+1.2,0xc1b8a5);
   box((east+lower-.024)/2,-(depth+.48)/2,z+Math.sign(z)*(d/2+.45),east-lower-.536,depth-.48,.3,0xb7ad9c);
   box((west+lower+.256)/2,-(depth+.48)/2,z-Math.sign(z)*(d/2+.45),west-lower-.256,depth-.48,.3,stone);
  }
  // Service level columns, downstand beams and longitudinal enclosure.
  for(let j=1;j<count;j++){
   const x=start+j*pitch+w/2;
   for(const side of [-1,1]){
    let pos=x+side*(w/2-.305);
    // Offset the two trimmers to the clear edge of the stair, and the
    // last service beam to the back of the eastern glazing and its jambs.
    if(i===1&&Math.abs(pos-stairX)<stairW/2+.191)pos=stairX+Math.sign(pos-stairX)*(stairW/2+.191);
    if(j===count-1&&side>0)pos=east-.191-(i===1?.24:.28);
    box(pos,-.733,z,.382,.506,d-1.22,stone);
    for(const q of [-1,1])box(pos,-(depth+.986)/2,z+q*d/6,.382,depth-.986,.382,stone);
   }
   if(j<count-1 && !(i===1&&j===1)){
    for(const q of [-1,1])box(x+pitch/2,-(depth+.48)/2,z+q*d*.28,.16,depth-.48,d*.37,0xcfcbbe);
   }
  }
  for(const q of [-1,1])mainSlab(start,east,z+q*(d/2+.3),.6,stone);
  const cut=j=>i===0&&j===3?d*.36:i===2&&j===2?d*.225:i===2&&j===4?d*.432:0;
  for(let j=0;j<count;j++){
   const x=start+j*pitch+w/2;
   const gap=cut(j),wings=omit(-d/2,d/2,gap);
   const slab=(a,b,c)=>{
    if(i===1&&a<stairX+stairW/2&&b>stairX-stairW/2){
     mainSlab(a,Math.min(b,stairX-stairW/2),z,d,c);
     mainSlab(Math.max(a,stairX+stairW/2),b,z,d,c);
     const mid=stairZ-stairRun/2,ax=Math.max(a,stairX-stairW/2),bx=Math.min(b,stairX+stairW/2);
     mainSlab(ax,bx,z,2*mid,c);
     for(const q of [-1,1])mainSlab(ax,bx,z+q*(d/2-mid/2),mid,c);
    }else mainSlab(a,b,z,d,c);
   };
   slab(x-w/2,x-w/2+.6096,stone);
   slab(x-w/2+.6096,x+w/2-.6096,j===0||i===1?stone:wood);
   slab(x+w/2-.6096,x+w/2,stone);
   if(j<count-1)slab(x+w/2,x+w/2+channel,stone);
   if(j>0)for(const q of [-1,1])for(const s of [-1,1]){
    const setback=j===count-1&&q>0?(i===1?.24:.28):0;
    box(x+q*(w/2-(.61+setback)/2),-(depth+.48)/2,z+s*(d/2-.305),.61-setback,depth-.48,.61,stone);
   }
   if(j<count-1){
    const cx=x+pitch/2;
    const open=i===0&&(j===2||j===3)?cut(3):0;
    for(const [a,len] of omit(-d/2,d/2,open)){
     const zz=z+a+len/2;
     box(cx,h-.122,zz,channel,.244,len,stone);
     box(cx,h+.047,zz,channel,.094,len,0xc49e68);
     box(cx,h+.106,zz,channel,.024,len,grey);
     for(const side of [-1,1])box(cx+side*(channel/2-.043),h+.1805,zz,.086,.125,len,alu);
    }

    for(const sign of [-1,1]){
     box(cx,h+.16,z+sign*(d/2-.1),channel-.172,.084,.2,alu);
     const reveal=j===0?.37:0;
     if(i!==1&&(sign===Math.sign(z)||j<3))box(cx+reveal/2,(h-.244)/2,z+sign*(d/2-.05),channel-reveal,h-.244,.10,glass);

    }
   }
   const portico=j===0,limit=portico?pi:end;
   const inside=section(limit,0),outside=section(limit,.128),finish=section(limit,.17);
   for(const side of [-1,1]){
    for(const [a,length] of wings){
     const zz=z+a+length/2,at=v(x,h,zz),scale=v(-side,1,1);
     solid(strip(inside,outside,length),stone,at,scale,undefined,null,0,false);
     solid(strip(outside,finish,length),grey,at,scale,undefined,null,0,false);
     box(x+side*(w/2-.09),h-.13,zz,.18,.26,length,stone);
     if(!portico){
      // Seat the upstand on the sloping last segment of the outer sheet.
      const [X,Y]=finish.at(-1),[x0,y0]=finish.at(-2),base=Y-.095*(Y-y0)/(X-x0);
      const curb=strip([[X-.095,base],[X,Y]],[[X-.095,w/pi+.335],[X,w/pi+.335]],length);
      solid(curb,alu,at,scale);
     }
    }
    for(const sign of [-1,1]){
     box(x+side*(w/2-.305),(h-.26)/2,z+sign*(d/2-.305),.61,h-.26,.61,stone);
     if(side<0&&!portico){
      // End walls step back at the portico. Leave the connecting bays open.
      const outer=i!==1&&(sign===Math.sign(z)||j<=2);
      if(outer){
       const edge=z+sign*(d/2-.145);
       // Staggered stone facing between the pair of 2 ft structural jambs.
       box(x,h/2,edge-sign*.036,w-1.22,h,.218,stone);
       for(let m=0;m<4;m++){
        const divisions=m%2?[0,.125,.375,.625,.875,1]:[0,.25,.5,.75,1];
        for(let k=1;k<divisions.length;k++){
         const a=divisions[k-1],b=divisions[k];
         box(x+(w-1.22)*((a+b)/2-.5),h*(m+.5)/4,edge+sign*.109,(w-1.22)*(b-a)-.005,h/4-.005,.072,0xddd0b9);
        }
       }
      }
      const seat=v(x,h,z+sign*(d/2-.14));
      solid(infill,outer?0xddd0b9:stone,seat);
      if(outer)solid(crescent,glass,seat);
     }
    }
   }
   if(portico){
    const face=x+w/2+.04;
    if(i===1){
     // Only the recessed entrance is fully glazed. The flanking porticoes
     // shelter gallery walls with a narrow band of high glazing.
     const pitch=d/16;
     for(let b=0;b<=16;b++){
      const zz=z+pitch*(b-8);
      box(face+.041,(h-.244)/2,zz,.155,h-.244,.056,steel);
      if(b===16)continue;
      box(face,1.381,zz+pitch/2,.029,2.762,pitch-.056,glass);
      box(face+.041,2.8,zz+pitch/2,.155,.076,pitch-.056,steel);
      box(face,2.838+(h-3.082)/2,zz+pitch/2,.029,h-3.082,pitch-.056,glass);
      if(b===7||b===8)for(const q of [-1,1])box(face-.042,1.09,zz+pitch/2+q*.061,.054,.686,.029,steel);
     }
    }else{
     const H=h-.244-.38;
     box(face+.205,H/2,z,.25,H,d,stone);
     for(let k=0;k<4;k++)for(let b=0;b<17;b++){
      const a=Math.max(0,b-(k%2)*.5),e=Math.min(16,b+1-(k%2)*.5);
      if(e<=a)continue;
      box(face+.02,H*(k+.5)/4,z+d*((a+e)/32-.5),.12,H/4-.006,d*(e-a)/16-.006,0xddd0b9);
     }
     for(let k=0;k<16;k++)box(face+.13,H+.19,z+d*((k+.5)/16-.5),.028,.38,d/16-.022,glass);
     for(let b=0;b<=16;b++)box(face+.13,H+.19,z+d*(b/16-.5),.082,.38,.022,steel);
    }
    continue;
   }
   // Travertine infill between exposed concrete jambs. Keep the crown unobstructed.
   if(i!==1&&j%2===1&&!gap&&!(i===0&&j===5)){
    for(const side of [-1,1]){
     box(x-.78,1.61,z+side*7.35,.16,3.22,8.8,0xe5ddd2);
     box(x+1.21,.205,z+side*7.35,.62,.41,2.65,wood);
    }
   }
   if(gap){
    const face=w/2+(i===0?channel:0),finish=0xd3c7af;
    // North light court, southern sculpture court and the conservator's double bay.
    box(x,.034,z,2*face,.068,gap,finish);
    for(const q of [-1,1]){
     const line=z+q*gap/2,Y=(h-.222+.068)/2,H=h-.222-.068;
     box(x,Y,line-q*.027,2*face,H,.054,glass);
     box(x+q*(face-.027),Y,z,.054,H,gap-.108,glass);
     box(x,h-.111,line-q*.092,2*face,.222,.184,steel);
     box(x+q*(face-.092),h-.111,z,.184,.222,gap-.368,steel);
     for(let b=0;b<6;b++){
      box(x+(b-2.5)*face/3,Y,line-q*.107,.071,H,.106,steel);
      box(x+q*(face-.110),Y,z+(b-2.5)*gap/6,.112,H,.071,steel);
     }
     for(const r of [-1,1])box(x+r*(w/2-.305),(h-.26)/2,line+q*.305,.61,h-.26,.61,stone);
     solid(court,glass,v(x,h,line-q*.028));
    }
    for(const q of [-1,1])for(const r of [-1,1]){
     const xx=x+q*face*.58,zz=z+r*gap*.273;
     box(xx,.151,zz,1.11,.166,1.11,stone);
     box(xx,.245,zz,.92,.022,.92,0x695c4e);
    }
   }
   for(const [a,length] of wings){
    const bays=Math.round(length/(d/10)),interval=length/bays;
    const cap=strip(cover.map(([X,Y])=>[X,Y-.014]),cover,interval);
    const clear=length-1.22,spacing=10*foot;
    const n=Math.max(1,Math.floor(clear/spacing+.0001));
    const ties=Array.from({length:n+1},(_,q)=>z+a+length/2+(q-n/2)*spacing);
    for(const zt of ties)box(x,spring+.055,zt,2*throat,.158,.086,stone);
    for(let k=0;k<bays;k++){
     const zz=z+a+(k+.5)*interval;
     const u=f.aperture('Crown slot',x,spring+.454,zz,slot+.055,interval,0,{base:0,reach:6,layers:['Cycloid shell and curb','Suspended reflector','Crown glazing','Gasket and cap']});
     solid(cap,glass,u.origin,undefined,undefined,u,3,false);
     // The end panels stop at the inner face of the spandrel or court glass.
     const L=k===0&&a===-d/2?.21:0,R=k===bays-1&&a+length>=d/2-.001?.21:0;
     const span=interval-L-R,center=zz+(L-R)/2;
     for(const s of [-1,1]){
      u.B(s*(throat+.0475),-.105,0,.095,.028,u.W,alu,1);
      u.B(s*(landing-.025),-.0855,0,.050,.011,u.W,seal,2);
      u.B(s*(landing+.013),-.0785,0,.026,.025,u.W,seal,2);
      u.B(s*(landing-.009),-.0505,0,.070,.031,u.W,alu,4);
      for(const r of [-1,1])u.bolt(s*(landing+.013),-.035,r*interval*.368,.134,.012);
      const scale=v(s,1,span/(d/10));
      solid(reflector,alu,v(x,peak,center),scale,undefined,u,-1,false);
      box(x+s*.012,peak+.030,center,.024,.060,span,alu,0,u,-1);
      box(x+s*1.106,peak-.742,center,.082,.11,span,alu,0,u,-1);
      for(const r of [-1,1]){
       let Z=center+r*span*.36;
       if(ties.some(t=>Math.abs(t-Z)<.089))Z-=r*.18;
       solid(hanger,steel,v(x,peak,Z),v(s,1,1),undefined,u,-1);
       box(x+s*(throat+.328)/2,peak+.196,Z,throat-.328,.032,.092,steel,0,u,-1);
      }
     }
    }
   }
  }
  // The longitudinal wall terminates against the two end piers and spandrel.
  box(east-.1,(h-.265)/2,z,.20,h-.265,d-1.22,stone);
  if(i===0){
   // Auditorium at the east end of the north wing. The opening at the
   // platform is retained as a passage from the cafe.
   const X=5*pitch+w/2;
   box(X-w/2-.092,(h-.244)/2,z-1.44,.184,h-.244,d-4.10,stone);
   box(X,.202,z+11.3,w-.72,.404,3.82,wood);
   for(let n=0;n<18;n++){
    const zz=z-9.31+n*1.035;
    box(X,.229,zz,5.04,.458,.47,0x797267);
    box(X,.403,zz-.279,5.04,.806,.088,wood);
   }
  }
  if(i===1){
   // Library reading room and shop to the east of the grand stairs.
   const line=5*pitch-.185;
   for(const q of [-1,1]){
    box(line,(h-.244)/2,z+q*8.22,.19,h-.244,13.3,wood);
    box(line+3.43,.38,z+q*6.8,1.246,.76,6.1,wood);
    box(line-2.83,.423,z+q*7.3,1.05,.846,8.4,wood);
   }
  }
  if(i!==1){
   const seam=z-Math.sign(z)*(d/2+.6),x0=2*pitch+w,x1=6*pitch-channel;
   box((x0+x1)/2,h-.07,seam,x1-x0,.14,1.2,grey);
   for(const edge of [x0,x1])box(edge-.1,(h-.14)/2,seam,.2,h-.14,1.2,stone);
  }
 }

 for(const q of [-1,1]){
  const rise=depth/34,y0=-depth;
  const tread=stairRun/35;
  for(let k=0;k<34;k++){
   const y=y0+(k+1)*rise;
   const th=Math.min(.218,y+depth);
   box(stairX,y-th/2,q*(stairZ-stairRun/2+(k+.5)*tread),stairW-.09,th,tread,stone);
  }
  box(stairX,-.109,q*(stairZ+stairRun/2-.5*tread),stairW-.09,.218,tread,stone);
  for(const sign of [-1,1]){
   const xx=stairX+sign*(stairW/2+.055);
   box(xx,.468,q*stairZ,.11,.936,stairRun,stone);
   box(xx,.969,q*stairZ,.115,.066,stairRun,wood);
  }
 }
}
// Heinzelmann (TU/e, figs. 28, 30 and table 3): the reflector is 24% open.
// Preserve that open fraction for visibility and photon intersection using
// larger representative apertures. Do not substitute full-face transparency.
function kimbellWing(length,wingDepth){
 const pos=[],index=[],across=6,along=18;
 const width=1.065,dx=width/across,dz=length/along;
 const hole=Math.sqrt(.24/Math.SQRT2/2);
 function vertex(x,z){
  const y=wingDepth(x);
  pos.push(x,y,z,x,y-.004,z);
  return pos.length/3-2;
 }
 for(let i=0;i<across;i++)for(let j=0;j<along;j++){
  const cx=(i+.5)*dx,cz=(j+.5)*dz-length/2;
  const rim=[],inside=[];
  for(let n=0;n<8;n++){
   const a=pi*n/4,X=Math.cos(a),Z=Math.sin(a),k=.5/Math.max(Math.abs(X),Math.abs(Z));
   rim.push(vertex(cx+dx*X*k,cz+dz*Z*k));
   inside.push(vertex(cx+dx*X*hole,cz+dz*Z*hole));
  }
  for(let n=0;n<8;n++){
   const next=(n+1)%8;
   const a=rim[n],b=inside[n],c=inside[next],d=rim[next];
   // Close the back, each perforation and only the exposed outer edges.
   index.push(a,b,d,b,c,d,d+1,b+1,a+1,d+1,c+1,b+1);
   index.push(c,b,b+1,c,b+1,c+1);
   const side=Math.floor((n+1)%8/2);
   if([i===across-1,j===along-1,i===0,j===0][side])index.push(a,d,d+1,a,d+1,a+1);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);
 return g;
}
// Fondazione Renzo Piano ground floor and transverse section. Plan north = -X.
// Gallery divisions, service slot and upper conservation block follow the bay grid.
// Exact leaf omissions and the edge-bay widths are reconstructed.
function menil(f){
 const {box,solid}=f;
 const bay=12.192,step=1.524,half=bay*5,depth=step*14,roof=step*17;
 const edge=0xebece8,cladding=0x929995;
 // Piano section, Fondazione Renzo Piano. The lower service level only
 // occupies the southern part of the ground plan.
 const X0=-.5*step,X1=13*step,dX=X1-X0,midX=(X1+X0)/2;
 box(0,-.14,0,2*depth,.28,2*half,stone);
 box(midX,-4.38,0,dX,.30,2*half,stone);
 for(const x of [X0+.165,X1-.165])box(x,-2.255,0,.33,3.95,2*half,stone);
 for(const s of [-1,1])box(midX,-2.255,s*(half-.165),dX-.66,3.95,.33,stone);
 for(let k=-4;k<=4;k++){
  const z=k*bay;
  box(midX,-.526,z,dX-.66,.492,.266,stone);
  for(const x of [step*3,step*6,step*10])box(x,-2.501,z,.275,3.458,.275,stone);
 }
 for(let k=0;k<10;k++)for(let q=1;q<=7;q++)box(midX,-.389,(k-5+q/8)*bay,dX-.66,.218,.088,stone);
 const wall=(x,z,dx,dz,mat=white,h=5.035)=>box(x,h/2,z,dx,h,dz,mat);
 // North galleries and the promenade separate the rooms from the study and service strip.
 for(const [a,b,x] of [[-5,-3,-14],[-3,-1,-12.1],[0,1,-12.1],[1,3,-14],[3,5,-14]]){
  const north=x*step,front=step*3,mid=(north+front)/2,z=-(a+b)*bay/2,length=(b-a)*bay;
  wall(north,z,.184,length,cladding,5.035);
  for(let q=0;q<23;q++)box(north-.101,(q+.5)*.2189,z,.018,.213,length,cladding,0,null,0,false);
  wall(mid,-a*bay,front-north,.21);
  if(b===5||b===-1)wall(mid,-b*bay,front-north,.21);
  for(const s of [-1,1])wall(front,z+s*(length+2.6)/4,.19,(length-2.6)/2);
  box(mid,.214,z,1.06,.428,3.56,wood);
  if(b===3)wall(-5,z,.17,length-2.5);
 }
 for(const s of [-1,1]){
  wall(9.1,s*30.485,.18,55.89,glass,5.035);
  wall(depth,s*30.48,.2,60.96,cladding,5.035);
  for(let q=0;q<23;q++)box(depth+.109,(q+.5)*.2189,s*30.48,.018,.213,60.96,cladding,0,null,0,false);
  wall((9.16+depth-.10)/2,s*(half-.11),depth-.10-9.16,.22,cladding,5.035);
  wall((4.6725+9.16)/2,s*(half-.09),9.16-4.6725,.18,glass,5.035);
  for(let i=1;i<=9;i++)wall(16.6,s*i*bay/2,9.2,.15);
  for(let i=0;i<30;i++)wall(9.2315,s*(3+i*1.95),.083,.063,edge,5.035);
 }
 for(const [x,z,L] of [[-19.866,6.096,12.192],[9.1,0,5.08]]){
  wall(x,z,.04,L,glass,5.035);
  // Leave the two recessed door leaves free of the full-height mullions.
  for(let i=0;i<=8;i++){
   const offset=L*(i/8-.5);
   if(x<0&&Math.abs(offset)<2.1)box(x-.066,(2.82+5.035)/2,z+offset,.092,5.035-2.82,.056,edge);
   else if(x>0&&(i===0||i===8))wall(x-.066,z+Math.sign(offset)*(L/2-.028),.092,.056,edge,5.035);
   else wall(x-.066,z+offset,.092,.056,edge,5.035);
  }
 }
 // Recessed courtyard glazing and the cross-axis entrance, cypress jambs.
 for(const [a,b] of [[-5,-3],[-3,-1],[0,1],[1,2],[2,3],[3,5]]){
  const z=-(a+b)*bay/2,l=(b-a)*bay;
  for(const side of [-1,1]){
   wall(4.571,z+side*1.352,.322,.114,edge,5.034);
   if(b!==5)wall(4.57,z+side*(l/2-.32),.294,.132,edge,5.034);
  }
  box(4.571,3.825,z,.282,2.414,2.59,white);
 }
 for(const side of [-1,1]){
  const start=-19.846,end=-12.1*step-.11;
  wall((start+end)/2,6.096+side*6.096,end-start,.15,glass,5.03);
  wall(-19.972,6.096+side*2.0715,.172,.153,edge,5.035);
  wall(-19.98,6.096+side*1.01,.056,1.97,glass,2.72);
 }
 box(-19.9825,2.77,6.096,.193,.1,3.99,edge);
 // 291 ferrocement leaves (RPBW, 1300 × 900 section and nominal 25 mm skin).
 const spine=new T.CubicBezierCurve(new T.Vector2(-.65,5.068),new T.Vector2(-.18,5.33),new T.Vector2(-.246,6.422),new T.Vector2(.65,5.777)).getPoints(17);
 const normals=spine.slice(1).map((p,i)=>new T.Vector2(spine[i].y-p.y,p.x-spine[i].x).normalize());
 const contour=t=>spine.map((p,i)=>{
  const a=normals[Math.max(i-1,0)],b=normals[Math.min(i,normals.length-1)];
  return p.clone().addScaledVector(a.clone().add(b),t/(1+a.dot(b))).toArray();
 });
 const outside=contour(.0125),leaf=strip(contour(-.0125),outside,bay-.206);
 const [A,B]=outside.slice(12,14),seatX=(A[0]+B[0])/2;
 const saddle=strip([A,B],[[A[0],6.026],[B[0],6.026]],.158);
 // Shear between the two bearing faces. A square-ended rotated bar would
 // penetrate each bearing by half its stock width.
 const webStock=new T.BoxGeometry();
 function web(a,b,w,t,axis,u){
  const delta=b.clone().sub(a),sx=axis==='x';
  const m=new T.Matrix4().makeBasis(sx?delta:v(w,0,0),sx?v(0,w,0):delta,v(0,0,t));
  m.setPosition(a.clone().lerp(b,.5));
  solid(webStock,edge,a,undefined,undefined,u,0).m.copy(m);
 }
 // The same two sets of roof sections repeat at alternate falls.
 const modules=[-1,1].map(sign=>{
  const members=[],pitch=bay/6;
  const height=x=>6.62+sign*.068*x/step;
  const line=(a,b,off)=>[[a,height(a)+off],[b,height(b)+off]];
  function cap(a,b,h,t,d,z,c,l){
   members.push([strip(line(a,b,h),line(a,b,h+t),d),z,c,l]);
  }
  for(let p=0;p<6;p++)cap(-.749,.749,-.0105,.021,pitch-.024,(p-2.5)*pitch,glass,3);
  for(let p=0;p<=6;p++){
   const r=(p-3)*pitch+(p===0?.015:p===6?-.015:0),w=p===0||p===6?.030:.048;
   for(const [h,t,c,layer] of [[-.0845,.065,edge,1],[-.0195,.009,seal,2],[.0105,.023,alu,4]]){
    cap(-.74,.74,h,t,w,r,c,layer);
   }
  }
  for(const s of [-1,1]){
   const high=s*sign*.034;
   members.push([strip([[s*.74,6.441+high],[s*.762,6.441+high]],line(s*.74,s*.762,-.0195),bay),0,edge,1]);
   cap(s*.74,s*.749,-.0195,.009,bay,0,seal,2);
   cap(s*.749,s*.762,-.0195,.030,bay,0,edge,1);
   cap(s*.74,s*.762,.0105,.023,bay,0,alu,4);
   // The crown ribs terminate against the two longitudinal castings.
   const rib=strip([[s*.0445,6.269],[s*.664,6.382+high]],[[s*.0445,6.311],[s*.664,6.424+high]],.042);
   for(let q=0;q<=6;q++)members.push([rib,(q-3)*pitch+(q===0?.024:q===6?-.024:0),edge,0]);
  }
  return members;
 });
 for(let j=0;j<34;j++){
  const x=(j-16.5)*step;
  for(let k=0;k<10;k++){
   const z=(k-4.5)*bay;
   if(j>=24&&j<31&&k>=1&&k<8){
    box(x,6.42,z,step,.26,bay,grey);continue;
   }
   // Cast ductile-iron paired diagonals support the curved leaf at multiple
   // saddles. Cross section follows the Peter Rice / TU Dublin detail.
   const u=f.aperture('Glass roof and leaf',x,6.62,z,step,bay,0,{layers:['Cast truss and saddles','Ferrocement leaf','UV roof glass','Pressure rail']});
   const sign=j%2?-1:1;
   for(const [g,r,c,l] of modules[sign>0?1:0])solid(g,c,v(x,0,z+r),undefined,undefined,u,l);
   solid(leaf,white,v(x,0,z),undefined,undefined,u,-1,false);
   box(x,6.29,z,.089,.078,bay,edge,0,u,0);
   for(const s of [-1,1]){
    const high=s*sign*.034;
    box(x+s*.713,6.403+high,z,.098,.076,bay,edge,0,u,0);
    for(const r of [-1,1])u.bolt(s*.7555,.0335+high*.7555/.762,r*4.01,.141,.010);
    const Z=z+s*(bay/2-.042);
    box(x,6.0805,Z,.091,.273,.064,edge,0,u,0);
    box(x,6.234,Z,.158,.034,.076,edge,0,u,0);
   }
   for(let q=0;q<8;q++){
    const Z=z-bay/2+(q+.5)*bay/8;
    solid(saddle,edge,v(x,0,Z),undefined,undefined,u,-1);
    for(const t of [-1,1]){
     web(v(x+seatX,6.026,Z+t*.04),v(x,6.251,Z+t*.604),.035,.072,'y',u);
     if(q%2===0){
      const start=z-bay/2+(Math.floor(q*6/8)+.5)*bay/6;
      web(v(x+t*.0445,6.29,start),v(x+t*.664,6.403+t*sign*.034,start+.73),.026,.036,'x',u);
     }
    }
   }
  }
 }
 for(let i=0;i<=10;i++){
  const z=(i-5)*bay;
  box(0,5.868,z,2*roof,.152,.156,edge);
  for(const x of [-roof+.08,-depth,4.6,depth,roof-.08])wall(x,z,.145,.145,edge,5.792);
 }
 // Raised galleries and archive roof overlook the south strip.
 // The opaque bays k = 1…7 are centred half a bay south of the origin.
 const w=step*7,d=bay*7,x=step*10.5,z=-bay/2;
 for(const s of [-1,1]){
  const X=x+s*(w/2-.08);
  box(X,7.10,z,.16,1.1,d,cladding);
  box(X,10.702,z,.16,.36,d,cladding);
  for(let k=0;k<28;k++){
   const Z=z-d/2+(k+.5)*d/28;
   box(X,9.086,Z,.028,2.872,d/28-.082,glass);
   if(k)box(X,9.086,Z-d/56,.157,2.872,.082,edge);
   else for(const q of [-1,1])box(X,9.086,z+q*(d/2-.0205),.157,2.872,.041,edge);
  }
  box(x,8.716,z+s*(d/2-.08),w-.32,4.332,.16,cladding);
 }
 for(let k=0;k<=7;k++){
  const Z=z-d/2+k*bay;
  for(const X of [x-w/2+.119,x+w/2-.119])box(X,6.117,Z,.192,.346,.156,edge);
 }

 for(let j=0;j<6;j++)box(x,8.45,z+(j-2.5)*bay,w-.32,3.8,.18,white);
 box(x,10.984,z,w+.56,.204,d+.56,grey);
}
// Aalto library. The longitudinal section has separate roof, lending and reading levels.
// Distances transcribed from the plan scale, not a survey of the restored building.
function viipuri(f){
 const {box,solid}=f;
 const w=17.6,d=38.4,pitch=w/5,row=d/12;
 const side=w/2,wall=.75,lecture=-13.42;
 // The short end steps back one skylight pitch across three bays. Keep the
 // footprint, parapet, ceiling plates and two wells of the short row aligned.
 const edge=-d/2,step=edge+row,corner=-pitch/2;
 function outer(a,b,c,e,h){
  const X=(a+b)/2,Z=(c+e)/2;
  box(X,(h-4.2)/2,Z,b-a,h+4.2,e-c,white);
  box(X,h+.123,Z,b-a,.246,e-c,white);
  box(X,h+.26,Z,b-a,.028,e-c,alu);
 }
 outer(-side-wall,corner,edge-wall,edge,7.54);
 outer(corner,corner+wall,edge-wall,step-wall,7.54);
 outer(corner,side+wall,step-wall,step,7.54);
 outer(side,side+wall,step,0,7.54);
 outer(-side-wall,-side,edge,0,7.54);
 outer(side,side+wall,0,d/2,9.18);
 outer(-side-wall,-side,0,5.92,9.18);
 outer(-side-wall,-side,7.26,d/2,9.18);
 box(-side-wall/2,6.92,6.59,wall,4.52,1.34,white);
 box(-side-wall/2,-1.02,6.59,wall,6.36,1.34,white);
 box(-side-wall/2,9.303,6.59,wall,.246,1.34,white);
 box(-side-wall/2,9.44,6.59,wall,.028,1.34,alu);
 outer(-side-wall,side+wall,d/2,d/2+wall,9.18);
 for(const [y,t,end] of [[-4.36,.32,d/2],[-.15,.30,0]]){
  box(0,y,(step+end)/2,w,t,end-step,stone);
  box((corner-side)/2,y,(edge+step)/2,corner+side,t,row,stone);
 }
 for(const s of [-1,1]){
  const a=s<0?edge:step;
  box(s*4.27,-2.25,a/2,.24,3.90,-a,stone);
  // The upper reading floor is 2.16 m higher. Continue the supports
  // to its own soffit and trim around the descending central stair.
  box(s*4.27,-1.345,9.6,.24,5.71,19.2,stone);
  for(const z of [1.82,5.36,9.08,12.54,16.75]){
   const inner=z<3.46||z>9.4?0:1.66;
   box(s*(inner+4.15)/2,1.685,z,4.15-inner,.35,.198,stone);
   box(s*6.595,1.685,z,4.41,.35,.198,stone);
   box(s*1.822,-1.345,z,.258,5.71,.198,stone);
  }
  for(let k=0;k<6;k++){
   const z=a+1.46+5.52*k,top=z>0?1.51:-.30;
   box(s*6.595,(top-4.2)/2,z,4.41,4.2+top,.132,white);
  }
 }
 box(0,7.59,0,w,.10,.23,white);
 // The two runs of the stair meet a raised, semicircular service desk.
 const rise=2.16,opening=7.2;
 for(const s of [-1,1]){
  box(s*(w+opening)/4,rise-.15,9.6,(w-opening)/2,.3,19.2,stone);
  for(let k=0;k<14;k++){
   const y=rise*(k+1)/14;
   box(s*2.56,y/2,-4.2+(k+.5)*.3,2.07,y,.30,0xd4c9b5);
   if(k%2===0){
    const length=1.025+2.005*k/13-y-.035;
    box(s*1.56,y+length/2,-4.2+(k+.5)*.3,.033,length,.033,steel);
   }
  }
  f.strut(v(s*1.56,1.025,-4.05),v(s*1.56,3.03,-.15),.047,wood);
  box(s*2.56,rise-.15,4.7,2.08,.30,9.4,stone);
  for(const r of [-1,1])box(s*1.55,rise+.45,5+r*4.37,.04,.9,.06,steel);
  for(let k=0;k<5;k++)box(s*1.55,rise+.12+.175*k,5,.076,.026,8.68,alu);
 }
 box(0,rise-.15,14.3,opening,.3,9.8,stone);
 box(0,rise-.15,1.73,3.04,.3,3.46,stone);
 for(let i=0;i<13;i++)box(0,rise-.11-(i+1)*rise/13,3.46+.3*(i+.5),3.02,.22,.30,stone);
 box(0,-.15,8.38,3.04,.30,2.04,stone);
 for(const s of [-1,1])box(s*1.377,-2.25,8.38,.192,3.90,2.04,stone);
 box(0,.93,9.33,3.04,1.86,.14,white);
 for(const s of [-1,1])box(s*1.59,.78,7.12,.14,2.16,4.56,white);
 const curved=(r,y,h,width,c)=>{
  const piece=new T.CylinderGeometry(r,r,h,40,1,true,pi/2,pi);
  solid(piece,c,v(0,y,1.94));
  const top=new T.RingGeometry(r-width,r,40,1,pi,pi).rotateX(pi/2);
  solid(top,c,v(0,y+h/2,1.94));
 };
 curved(1.48,rise+.5,1,.38,wood);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const z=(s<0?-16.3:-15.15)+i*3.19;
   const stop=s<0&&i===0?.39:0;
   box(s*(3.99+stop/2),.749,z,5.24-stop,.074,.9,wood);
   for(const a of [-1,1])box(s*(3.99+stop/2)+a*(2.16-stop/2),.356,z,.1,.712,.62,steel);
   for(let j=0;j<5;j++)box(s*(1.94+1.04*j),.236,z+.826,.458,.472,.43,wood);
  }
  for(let j=0;j<8;j++){
   if(j===0&&s>0||j===5&&s<0)continue;
   const x=s*8.56,z=(j-3.5)*4.54,y=z>0?rise:0;
   box(x,y+1.04,z,.18,2.08,4.27,wood);
   for(let q=0;q<6;q++)box(x-s*.27,y+.103+q*.39,z,.36,.032,4.27,wood);
  }
 }
 // Offset lecture wing with pine ceiling below a second storey of small rooms.
 const lo=-2.8,hi=43.4,mid=(lo+hi)/2,depth=hi-lo;
 for(const y of [-4.34,.14,3.89])box(lecture,y,mid,7.74,.28,depth,y===3.89?white:stone);
 for(const end of [lo+.13,hi-.13]){
  box(lecture,-2.10,end,7.74,4.20,.26,white);
  box(lecture,2.015,end,7.74,3.47,.26,white);
 }
 // Glazed corridor along the free side of the office wing.
 box(-9.68,-2.1,(19.95+hi-.26)/2,.26,4.2,hi-20.21,white);
 const bay=(hi-20.21)/6;
 for(let k=0;k<6;k++){
  const z=19.95+(k+.5)*bay;
  box(-9.68,2.015,z+.052,.046,3.47,bay-.104,glass);
  box(-9.68,2.015,z-bay/2+.052,.26,3.47,.104,steel);
 }
 // Access steps between the upper reading room and the office floor.
 for(let k=0;k<12;k++){
  const top=2.16-1.88*k/12,t=Math.min(.184,top-.28);
  box(-9.55-.242*(k+.5),top-t/2,6.59,.242,t,1.34,wood);
 }
 for(let m=0;m<12;m++){
  const step=(depth-.52)/12,z=lo+.26+step*(m+.5);
  if(m>0)box(-14.25,2.015,z-step/2,5.44,3.47,.14,white);
  if(m!==2){
   box(-11.53,2.015,z+.51,.14,3.47,step-1.16,white);
   box(-11.53,3.16,z-(step-1.09)/2,.14,1.18,.95,white);
  }
  for(const [y,h] of [[-2.10,4.20],[2.015,3.47]]){
   box(-17.13,y+.09,z,.32,h-1.06,.34,white);
   box(-17.13,y-h/2+.31,z,.32,.62,step,white);
   box(-17.13,y+h/2-.22,z,.32,.44,step,white);
   for(const q of [-1,1])box(-17.13,y+.09,z+q*(step+.34)/4,.035,h-1.06,(step-.34)/2,glass);
  }
 }
 for(let k=0;k<160;k++){
  const z=14.96+(k+.5)*.175;
  const y=-.84+.4*Math.sin((z-15)*.82)+.21*Math.sin(1.21*z);
  box(lecture,y,z,7.10,.054,.173,wood);
 }
 const shape=new T.Shape();
 shape.moveTo(-pitch/2,-row/2);shape.lineTo(pitch/2,-row/2);shape.lineTo(pitch/2,row/2);shape.lineTo(-pitch/2,row/2);shape.closePath();
 function perforated(r,t){
  const skin=shape.clone(),hole=new T.Path();
  hole.absarc(0,0,r,0,pi*2,true);skin.holes.push(hole);
  return new T.ExtrudeGeometry(skin,{depth:t,bevelEnabled:false,curveSegments:24}).rotateX(-pi/2);
 }
 // Deep transverse beams behind a suspended ceiling, with a conical
 // white reveal continuing up to the stepped roof and metal curb.
 const soffit=perforated(1.19,.062),deck=perforated(.94,.188);
 for(let j=0;j<=12;j++){
  const b=j<6?6:7.64;
  const lo=-side,hi=j===0?corner:side;
  box((lo+hi)/2,b+.707,edge+j*row+([0,1,6].includes(j)?.132:j===12?-.132:0),hi-lo,1.29,.264,stone);
 }
 box(0,8.41,-.033,w,1.54,.066,white);
 box(0,6.707,-.132,w,1.29,.264,stone);
 // Closed splay. The outside lands exactly on both circular deck cuts.
 const liner=new T.LatheGeometry([[1.19,0],[1.19,.062],[.94,1.352],[.94,1.54],[.9,1.54],[1.15,0],[1.19,0]]
  .map(([r,y])=>new T.Vector2(r,y)),48);
 const cap=new T.CylinderGeometry(.935,.935,.033,48);
 function ring(a,b,h){
  const disk=new T.Shape(),cut=new T.Path();disk.absarc(0,0,b,0,2*pi,false);cut.absarc(0,0,a,0,2*pi,true);disk.holes.push(cut);
  return new T.ExtrudeGeometry(disk,{depth:h,bevelEnabled:false,curveSegments:24}).rotateX(-pi/2);
 }
 const flange=ring(.9,1.19,.08),collar=ring(.9,.962,.21),rim=ring(.88,.975,.065),gasket=ring(.902,.934,.0035);
 for(let i=0;i<5;i++)for(let j=0;j<12;j++){
  const x=pitch*(i-2),z=row*(j-5.5),base=j<6?6:7.64;
  if(j===0&&i>=2)continue;
  const u=f.aperture('Conical light well',x,base+1.85,z,1.80,1.80,0,{floor:j<6?0:rise,layers:['Splayed well','Flashed upstand','Circular glazing','Retaining ring']});
  solid(soffit,white,v(x,base,z));solid(deck,0xd7d3c9,v(x,base+1.352,z));
  solid(liner,white,v(x,base,z),undefined,undefined,u,0);
  for(const [g,y,c,l] of [[flange,1.54,grey,1],[collar,1.62,steel,2],[gasket,1.83,seal,2],[cap,1.85,glass,3],[rim,1.8665,alu,4]])solid(g,c,v(x,base+y,z),undefined,undefined,u,l);
  for(let a=0;a<8;a++)u.bolt(.951*Math.cos(a*pi/4),.0815,.951*Math.sin(a*pi/4),.14,.014);
 }
}
// Rotate the installed solids and the aperture basis together around the atrium.
// The repeated classroom / therapy modules turn about their shared centre.
function quarter(f,turn,build){
 const n=f.parts.length,m=f.units.length;
 build();
 if(!turn)return;
 const mat=new T.Matrix4().makeRotationY(turn*pi/2);
 for(const item of f.parts.slice(n))item.m.premultiply(mat);
 for(const u of f.units.slice(m)){
  u.normal.transformDirection(mat);u.along.transformDirection(mat);
  u.origin.applyMatrix4(mat);
  const width=v(0,0,1).transformDirection(mat);
  u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(width,r);
  for(const pair of u.guides||[])for(const end of pair)end.applyMatrix4(mat);
 }
}
function kindergarten(f){
 const {box}=f;
 const R=12.55,h=3.24,c=3.108,trim=0x424138;
 box(0,-.17,0,2*R,.34,2*R,stone);
 for(const turn of [0,2,1,3])quarter(f,turn,()=>{
  // A 1:150 plan uses a two-classroom frontage, rear therapy room and an inset lobby.
  const x=R-.104;
  const color=[0x9fbc64,0xd49554,0x6d9eb3,0xd87558][turn];
  box((R+c)/2,h+.16,(R-c)/2,R-c,.32,R+c,grey);
  // Timber edge beams and laminated jamb posts pick up the pinwheel roof.
  // Roof joists sit inside the roof build-up, never across the open court.
  box(c+.085,h-.18,.012,.17,.36,2*c-.118,wood);
  for(const Z of [0,c-.078]){
   box(c+.255,h-.184,Z,.17,.368,.147,wood);
  }
  for(const k of [0,1,2,3,4,5,6]){
   const z=-c+k*2.584;
   box(R-.289,1.62,z,.166,3.24,.103,wood);
   const start=k===0?.1425:0;
   box(R+(start+2.968)/2,h-.042,z,2.968-start,.084,.086,wood);
  }
  for(const z of [-c+.19,6.33]){
   box(5.409,h/2,z,.188,h,.176,wood);
  }
  // Each projecting canopy drains at the junction with the opaque wall.
  box(R+.094,1.58,-c-.109,.078,3.16,.078,alu);
  box(R+.094,3.2,-c-.054,.097,.08,.205,alu);
  box(R+1.454,h+.23,-c+.064,2.908,.02,.109,alu);
  box((R+c)/2,h+.332,(R-c)/2,R-c,.024,R+c,0xaba99e);
  box(R+1.454,h+.11,4.71,2.908,.22,15.444,white);
  box(R+2.938,h+.165,4.71,.06,.33,15.68,alu);
  box(R+1.484,-.1,4.71,2.968,.2,15.68,0xcac9c1);
  for(const s of [-1,1])box(R+1.454,h+.11,4.71+s*7.781,2.908,.22,.118,alu);
  // The next wing's solid return starts beyond the terminal door jamb.
  const wallStart=c+.0515,wallDepth=R-(-c+6*2.584+.0515);
  box(-(R+wallStart)/2,h/2,-R+wallDepth/2,R-wallStart,h,wallDepth,white);
  for(let j=0;j<20;j++)box(-(R+wallStart)/2,(j+.5)*h/20,-R-.012,R-wallStart,h/20-.006,.024,white,0,null,0,false);
  for(let i=0;i<6;i++){
   const z=-c+(i+.5)*2.584;
   // Independently seated fixed lights and the narrower operable doors.
   const split=i===0||i===3;
   for(const [a,b] of split?[[.124,1.0275],[1.0925,1.7175],[1.7825,2.326],[2.45,3.106]]:[[.124,2.326],[2.45,3.106]]){
    if(split){
     box(x,(a+b)/2,z,.12,b-a,.061,trim);
     for(const s of [-1,1])box(x,(a+b)/2,z+s*.6355,.031,b-a,1.21,glass);
    }else box(x,(a+b)/2,z,.031,b-a,2.481,glass);
   }
   box(x,1.619,z-1.292,.204,3.238,.103,trim);
   for(const y of [.062,2.388,3.168])box(x,y,z,.155,.124,2.481,trim);
   if(i===0||i===3)for(const y of [1.06,1.75])box(x,y,z,.142,.065,2.481,trim);
  }
  box(x,1.619,-c+6*2.584,.204,3.238,.103,trim);
  for(const z of [-3.16,-.062,6.168])box((5.315+12.178)/2,h/2,z,12.178-5.315,h,.128,white);
  // The continuous room wall at the atrium has a door in each classroom.
  for(const z of [4.65,10.77]){
   box(5.244,2.742,z,.142,.996,1.04,white);
   box(5.244,1.121,z,.044,2.242,1.018,wood);
   box(5.169,1.03,z+.39,.106,.036,.169,trim);
  }
  box(5.244,h/2,5.64,.142,h,.91,color);
  box(5.244,h/2,(11.29+R-wallDepth)/2,.142,h,R-wallDepth-11.29,color);
  if(turn===1){
   for(let k=0;k<4;k++){
    const X=7.04+k*1.285;
    box(X,1.01,-1.58,.057,2.02,2.9,white);
    box(X-.54,.946,-1.33,.19,.114,.335,white);
   }
  }
  for(const z of [-1.65,1.81,8.05])box(5.244,h/2,z,.142,h,z<0?2.87:3.68,color);
  box(3.21,(h-.36)/2,-1.577,.19,h-.36,2.96,white);
  for(const z of [2.91,9.45]){
   box(8.56,.536,z,1.6,.073,.81,wood);
   for(const q of [-1,1]){
    box(8.56+q*.642,.25,z,.078,.499,.67,wood);
    for(const a of [-1,1])box(8.56+q*.43,.153,z+a*.757,.34,.306,.34,color);
   }
  }
  monitor(f,0,c,0,c,h,3.066,1,true);
 });
}
function ferndale(f){
 const {box}=f;
 // Four south-facing openings above the collection. +X is north.
 const w=9.6,d=36.3,h=4.7,R=2*w;
 box(0,-.156,0,2*R,.312,d,stone);
 // Timber cladding is broken by the north service and meeting-room windows.
 for(let k=0;k<112;k++){
  const z=(k-55.5)*d/112;
  const window=k%28>=6&&k%28<21;
  for(const [base,top] of window?[[0,.88],[3.28,h]]:[[0,h]]){
   box(R-.134,(base+top)/2,z,.268,top-base,d/112,wood,0,null,0,false);
   box(R+.019,(base+top)/2,z,.038,top-base,d/112-.008,wood);
  }
  if(window){
   const jamb=(k%28-6)%5===0;
   box(R-.134,2.08,z+(jamb?.032:0),.028,2.4,d/112-(jamb?.064:0),glass);
   if(jamb)box(R-.134,2.08,z-d/224+.032,.138,2.4,.064,steel);
  }
 }
 for(let k=0;k<18;k++){
  const z=(k-8.5)*d/18;
  for(const [y,H] of [[1.55875,3.1175],[3.65125,.8975]])box(-R+.109,y,z,.031,H,d/18-.112,glass);
  box(-R+.109,2.05,z-d/36,.218,4.1,.112,steel);
  box(-R+.109,3.16,z,.152,.085,d/18-.112,steel);
 }
 box(-R+.11,4.40,0,.22,.6,d,wood);
 for(const side of [-1,1]){
  const z=side*(d/2-.125);
  const x1=-R+.22,x2=R-.268;
  box((x2-8)/2,2.35,z,x2+8,4.7,.246,wood);
  for(let i=0;i<6;i++){
   const pitch=(-8-x1)/6,x=x1+(i+.5)*pitch;
   box(x,.311,z,pitch,.622,.246,wood);
   box(x,4.40,z,pitch,.60,.246,wood);
   box(x+.045,2.361,z,pitch-.09,3.478,.03,glass);
   box(x-pitch/2+.045,2.361,z,.09,3.478,.177,steel);
  }
  box(4,h/2,z-side*.22,12,h,.14,white);
  box(16,(h-.978)/2,z-side*3.3215,.16,h-.978,6.397,0x953e2f);
  box(10,h/2,z-side*6.58,8,h,.15,0x953e2f);
 }
 for(const x of [-11,-7,-3,4,8,12])for(const z of [-9.3,0,9.3]){
  const clip=x>6&&z!==0?1.02:0;
  const Z=z-Math.sign(z)*clip/2,L=5.97-clip;
  box(x,.784,Z,.13,1.568,L,wood);
  for(const s of [-1,1])box(x,.785,Z+s*(L/2+.047),.804,1.57,.094,wood);
  for(let q=0;q<5;q++)for(const s of [-1,1])box(x+s*.23,.158+.34*q,Z,.33,.042,L,wood);
 }
 // Exposed glulam girders with bearing plates on the timber columns.
 // Primary members cross the hall. The secondary joists stop at the
 // monitor jambs, with a doubled header at each short end of the cut.
 const half=9.50,p=d/4;
 for(let k=0;k<4;k++){
  const Z=(k-1.5)*p;
  box(-.024,h-.731,Z,2*R-.488,.494,.187,wood);
  for(const x of [-R+.39,-w,0,w,R-.438]){
   box(x,(h-.998)/2,Z,.286,h-.998,.276,wood);
   box(x,h-.988,Z,.31,.02,.313,steel);
   for(const sign of [-1,1]){
    box(x,h-.794,Z+sign*.1055,.34,.328,.024,steel);
    for(const y of [h-.70,h-.884])box(x,y,Z+sign*.128,.044,.044,.021,alu);
   }
  }
  box(-R-.756,h-.136,Z,1.512,.272,.134,wood);
  // Return the diagonal to the transom. The lower end is plumb and
  // the upper end sits flat against the underside of the canopy beam.
  box(-R+.0065,3.16,Z,.053,.085,.105,steel);
  const brace=profile([[-.02,3.136],[-1.334,h-.272],[-1.286,h-.272],[-.02,3.184]],.034);
  f.solid(brace,steel,v(-R,0,Z));
 }
 box(-R-.757,h+.076,0,1.514,.152,d,grey);
 box(-R-1.533,h+.023,0,.038,.258,d,alu);
 for(let j=0;j<4;j++){
  const x=(j-1.5)*w;
  for(const s of [-1,1]){
   box(x+s*(w+6)/4,h+.14,0,(w-6)/2,.28,d,grey);
   box(x,h+.14,s*(d/2+half)/2,6,.28,d/2-half,grey);
   box(x+s*3.096,h-.242,0,.192,.484,2*half+.46,wood);
   box(x,h-.242,s*(half+.115),6,.484,.230,wood);
   for(const r of [-1,1])box(x+r*2.89,h-.324,s*(half+.242),.22,.311,.024,steel);
   const n=18,delta=2*half/n;
   for(let m=0;m<n;m++){
    const X=x+s*3.192,edge=j===0&&s<0?.22:j===3&&s>0?.268:0,length=w/2-3.192-edge;
    box(X+s*length/2,h-.14,-half+(m+.5)*delta,length,.28,.091,wood);
   }
   for(let m=0;m<8;m++){
    const z=s*(half+.23+(m+.5)*(d/2-half-.48)/8);
    const a=x-w/2+(j===0?.22:0),b=x+w/2-(j===3?.268:0);
    box((a+b)/2,h-.242,z,b-a,.484,.115,wood);
   }
  }
  monitor(f,x-3,x+3,-half,half,h,1.65,-1,false);
 }
}
// A roof void, two cheeks, raking top, drained sill and a pressure-glazed face.
// For the school the upper transom bounds the projecting ventilation sash.
function monitor(f,x0,x1,z0,z1,h,rise,face,school){
 const {box,solid}=f;
 const high=face>0?x1:x0,low=face>0?x0:x1;
 const d=z1-z0,z=(z0+z1)/2,bottom=h+.65,top=bottom+rise;
 const finish=school?0xb49780:0x7c8987;
 const sub=school?0x453b31:wood;
 // Measure the roof at the inside of the header. Cut every rafter square
 // to the two supporting faces, including the steep kindergarten monitor.
 const width=x1-x0,clear=d-.226,bearing=.292;
 const rake=rise/(width-bearing),factor=Math.hypot(1,rake);
 const head=(t,off=0)=>[low+face*t,bottom+.17+rake*t+off];
 const course=(a,b,y)=>[[low+face*a,y],[low+face*b,y]];
 const edge=(a,b,off=0)=>[head(a,off),head(b,off)];
 const cheek=strip(course(0,width,h+.28),edge(0,width),.113);
 for(const s of [-1,1]){
  const Z=z+s*(d/2-.0565);
  solid(cheek,finish,v(0,0,Z));
  box((x1+x0)/2,h+.14,Z,width,.28,.113,white);
 }
 const thickness=(school?.14:.18)*factor;
 solid(strip(edge(0,width),edge(0,width,thickness),d),finish,v(0,0,z));
 const n=Math.ceil(d/.52);
 const seam=strip(edge(0,width,thickness),edge(0,width,thickness+.048*factor),.024);
 for(let j=0;j<n;j++)solid(seam,alu,v(0,0,z0+(j+.5)*d/n));
 if(school){
  for(let j=1;j<=7;j++){
   const at=width*j/8;
   solid(strip(course(at-.0115,at+.0115,h+.344),edge(at-.0115,at+.0115),.030),0x896954,v(0,0,z1+.015));
  }
 }
 const rafter=strip(edge(.248,width-bearing,-.132*factor),edge(.248,width-bearing),.075);
 for(let j=0;j<=n;j+=2)solid(rafter,sub,v(0,0,z0+.159+j*(d-.318)/n));
 box(low+face*.062,h+.325,z,.124,.65,clear,white);
 box(low+face*.124,bottom+.047,z,.248,.094,clear,sub);
 solid(strip(course(0,.248,bottom+.094),edge(0,.248),clear),sub,v(0,0,z));
 // Leave the full thickness of both flashings below the frame and head.
 box(high-face*bearing/2,h+(.65-.025)/2,z,bearing,.65-.025,clear,sub);
 solid(strip(course(width-bearing,width,top+.046),edge(width-bearing,width),clear),sub,v(0,0,z));
 const count=school?1:8,pitch=(d-.226)/count;
 for(let m=0;m<count;m++){
  const zz=z0+.113+(m+.5)*pitch;
  const u=f.aperture(school?'Atrium ventilation light':'South roof monitor',high,bottom+rise/2,zz,rise,pitch,-face*pi/2,{reach:x1-x0,layers:['Trimmer and cheek','Sill flashing','High glazing','Head and cap']});
  frame(u,glass,sub);
  for(const side of [-1,1]){
   u.B(side*(rise/2-.044),-.25825,0,.088,.0675,pitch,sub);
   for(const q of [-1,1])u.bolt(side*(rise/2-.044),-.2245,q*pitch*.426,.086,.013,1);
  }
  u.B(face*(rise/2+.0125),-.094,0,.025,.396,pitch,alu,1);
  u.B(face*(rise/2+.0375),.095,0,.025,.018,pitch,alu,1);
  u.B(-face*(rise/2+.023),-.098,0,.046,.388,pitch,finish,4);
  if(school){
   u.B(-face*(rise/2-.636),-.12,0,.084,.136,pitch-.144,sub,1);
   u.B(-face*(rise/2-.333),-.12,0,.522,.136,.057,sub,1);
  }
 }
}
export function vaults(f,id){
 if(id===8)kahn(f);
 else if(id===9)menil(f);
 else if(id===10)viipuri(f);
 else if(id===12)kindergarten(f);
 else if(id===13)ferndale(f);
}
