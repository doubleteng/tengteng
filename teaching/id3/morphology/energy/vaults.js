import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,glass,seal,grey,frame} from './fabric.js?v=site5';
const pi=Math.PI;
function kahn(f){
 const {box,span}=f;
 // 20 ft clear vault, two 2 ft piers and 6 ft service zone on a 30 ft grid.
 // The apron, court lengths and stairs follow the proportions of the upper plan.
 const foot=.3048,w=24*foot,d=104*foot,channel=6*foot,pitch=30*foot;
 const h=6.096-w/pi,depth=20*foot,west=3*pitch,east=6*pitch-channel;
 const reflector=kimbellWing(d/10);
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
   box((east+lower)/2,-(depth+.48)/2,z+Math.sign(z)*(d/2+.45),east-lower-.5,depth-.48,.3,0xb7ad9c);
   box((west+lower)/2,-(depth+.48)/2,z-Math.sign(z)*(d/2+.45),west-lower-.5,depth-.48,.3,stone);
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
    box(x+q*(w/2-.305),-(depth+.48)/2,z+s*(d/2-.305),.61,depth-.48,.61,stone);
   }
   if(j<count-1){
    const cx=x+pitch/2;
    const open=i===0&&(j===2||j===3)?cut(3):0;
    for(const [a,len] of omit(-d/2,d/2,open)){
     const zz=z+a+len/2;
     box(cx,h-.122,zz,channel,.244,len,stone);
     box(cx,h+.047,zz,channel,.094,len,0xc49e68);
     box(cx,h+.106,zz,channel,.024,len,grey);
     for(const side of [-1,1])box(cx+side*(channel/2-.043),h+.18,zz,.086,.125,len,alu);
    }

    for(const sign of [-1,1]){
     box(cx,h+.16,z+sign*(d/2-.1),channel,.084,.2,alu);
     if(i!==1&&(sign===Math.sign(z)||j<3))box(cx,(h-.244)/2,z+sign*(d/2-.05),channel,h-.244,.10,glass);

    }
   }
   const arc=t=>[x+w*((t-Math.sin(t))/(2*pi)-.5),h+w/(2*pi)*(1-Math.cos(t))];
   const end=pi-.19,slot=w*(pi-end+Math.sin(end))/pi;
   const portico=j===0;
   for(const side of [-1,1]){
    const pt=t=>arc(side<0?t:2*pi-t);
    const len=portico?pi:end;
    for(const [a,length] of wings){
     const zz=z+a+length/2;
    for(let k=0;k<24;k++){
     const A=pt(k*len/24),B=pt((k+1)*len/24);
     span(...A,...B,zz,.128,length,stone,null,0,false);
     span(A[0],A[1]+.093,B[0],B[1]+.093,zz,.042,length,grey,null,0,false);
    }
    box(x+side*(w/2-.09),h-.13,zz,.18,.27,length,stone);
    if(!portico)box(x+side*(slot/2+.012),h+w/pi+.172,zz,.095,.326,length,alu);
    }
    for(const sign of [-1,1]){
     box(x+side*(w/2-.305),(h-.26)/2,z+sign*(d/2-.305),.61,h-.26,.61,stone);
     if(side<0&&!portico){
      // End walls step back at the portico. Leave the connecting bays open.
      const outer=i!==1&&(sign===Math.sign(z)||j<=2);
      if(outer){
       const edge=z+sign*(d/2-.145);
       for(let m=0;m<7;m++)box(x,h*(m+.5)/7,edge,w-1.22,h/7,.29,0xddd0b9);
      }
      const arch=new T.Shape();
      arch.moveTo(-w/2+.14,0);
      for(let k=1;k<48;k++){
       const [a,b]=arc(pi*k/24);
       arch.lineTo((a-x)*.95,Math.max(0,b-h-.18));
      }
      arch.lineTo(w/2-.14,0);arch.closePath();
      f.solid(new T.ExtrudeGeometry(arch,{depth:.14,bevelEnabled:false}),outer?0xddd0b9:stone,v(x,h,z+sign*(d/2-.14)-.07));
      if(outer)for(let k=1;k<47;k++){
       const pt=j=>{const [a,b]=arc(pi*j/24);return [x+(a-x)*.965,h+Math.max(0,b-h-.123)]};
       span(...pt(k),...pt(k+1),z+sign*(d/2-.14),.146,.042,glass,null,0,false);
      }
     }
    }
   }
   if(portico){
    const face=x+w/2+.04;
    box(face,(h-.244)/2,z,.08,h-.244,d,glass);
    for(let b=0;b<=16;b++)box(face+.09,(h-.244)/2,z+d*(b/16-.5),.1,h-.244,.056,steel);
    box(face+.09,2.82,z,.1,.072,d,steel);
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
     const line=z+q*gap/2;
     box(x,(h-.222)/2,line,2*face,h-.222,.054,glass);
     box(x+q*face,(h-.222)/2,z,.054,h-.222,gap,glass);
     box(x,h-.111,line,2*face,.222,.184,steel);
     box(x+q*face,h-.111,z,.184,.222,gap-.184,steel);
     for(let b=0;b<6;b++){
      box(x+(b-2.5)*face/3,(h-.222)/2,line+.08,.071,h-.222,.106,steel);
      box(x+q*(face-.083),(h-.222)/2,z+(b-2.5)*gap/6,.112,h-.222,.071,steel);
     }
     for(const r of [-1,1])box(x+r*(w/2-.305),(h-.26)/2,line+q*.305,.61,h-.26,.61,stone);
     const pane=new T.Shape();
     pane.moveTo(-w/2,0);
     for(let b=1;b<=48;b++){const [X,Y]=arc(pi*b/24);pane.lineTo(X-x,Math.max(0,Y-h-.073))}
     pane.closePath();
     f.solid(new T.ExtrudeGeometry(pane,{depth:.056,bevelEnabled:false}),glass,v(x,h,line-.028));
    }
    for(const q of [-1,1])for(const r of [-1,1]){
     const xx=x+q*face*.58,zz=z+r*gap*.273;
     box(xx,.151,zz,1.11,.166,1.11,stone);
     box(xx,.245,zz,.92,.022,.92,0x695c4e);
    }
   }
   for(const [a,length] of wings){
   const bays=Math.round(length/(d/10)),interval=length/bays;
   for(let k=0;k<bays;k++){
    const zz=z+a+(k+.5)*interval;
    const u=f.aperture('Crown slot',x,h+w/pi+.454,zz,slot+.055,interval,0,{base:0,reach:6,layers:['Cycloid shell and curb','Suspended reflector','Crown glazing','Gasket and cap']});
    // Curved acrylic cover seats on two parallel curb rails.
    const cap=q=>[x+q*u.L/2,u.origin.y-.07*q*q];
    for(let a=0;a<10;a++)span(...cap(a/5-1),...cap((a+1)/5-1),zz,.014,u.W,glass,u,3,false);
    for(const s of [-1,1]){
     u.B(s*(u.L/2-.02),-.105,0,.091,.028,u.W,alu,1);
     u.B(s*(u.L/2-.02),-.082,0,.049,.018,u.W,seal,2);
     u.B(s*(u.L/2-.01),-.048,0,.081,.026,u.W,alu,4);
     for(const r of [-1,1])u.bolt(s*(u.L/2+.014),-.035,r*interval*.368,.134,.012);
     // The folded lip projects into the crown. A support rail returns at each wing tip.
     const peak=h+w/pi-.105;
     f.solid(reflector,alu,v(x,peak,zz),v(s,1,interval/(d/10)),undefined,u,-1,false);
     box(x+s*.012,peak+.105,zz,.024,.21,interval,alu,0,u,-1);
     box(x+s*1.065,peak-.745,zz,.082,.11,interval,alu,0,u,-1);
     for(const r of [-1,1]){
      box(x+s*.284,peak-.07,zz+r*interval*.36,.023,.426,.024,steel,0,u,-1);
      box(x+s*.355,peak+.159,zz+r*interval*.36,.21,.032,.092,steel,0,u,-1);
     }
    }
    box(x,h+w/pi+.055,zz-interval/2+.043,slot-.071,.158,.086,stone,0,u,0);
   }
   }
  }
  box(6*pitch-channel-.1,h/2,z,.2,h,d,stone);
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
   for(const edge of [x0,x1])box(edge-.1,h/2,seam,.2,h,1.2,stone);
  }
 }

 for(const q of [-1,1]){
  const rise=depth/34,y0=-depth;
  const tread=stairRun/35;
  for(let k=0;k<34;k++){
   const y=y0+(k+1)*rise;
   box(stairX,y-.109,q*(stairZ-stairRun/2+(k+.5)*tread),stairW-.09,.218,tread,stone);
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
function kimbellWing(length){
 const pos=[],index=[],across=6,along=18;
 const width=1.065,depth=.69,dx=width/across,dz=length/along;
 const hole=Math.sqrt(.24/Math.SQRT2/2);
 function vertex(x,z){
  const y=-depth*(1-Math.pow(Math.max(0,1-x/width),1.68));
  pos.push(x,y,z);
  return pos.length/3-1;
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
   index.push(rim[n],inside[n],rim[next],inside[n],inside[next],rim[next]);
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
 const {box,span,strut}=f;
 const bay=12.192,step=1.524,half=bay*5,depth=step*14,roof=step*17;
 const beam=6.36,edge=0xebece8,cladding=0x929995;
 box(0,-.14,0,2*depth,.28,2*half,stone);
 const wall=(x,z,dx,dz,mat=white,h=5.15)=>box(x,h/2,z,dx,h,dz,mat);
 // North galleries and the promenade separate the rooms from the study and service strip.
 for(const [a,b,x] of [[-5,-3,-14],[-3,-1,-12.1],[0,1,-12.1],[1,3,-14],[3,5,-14]]){
  const north=x*step,front=step*3,mid=(north+front)/2,z=-(a+b)*bay/2,length=(b-a)*bay;
  wall(north,z,.184,length,cladding,5.95);
  for(let q=0;q<27;q++)box(north-.101,(q+.5)*.22,z,.018,.214,length,cladding,0,null,0,false);
  wall(mid,-a*bay,front-north,.21);
  if(b===5||b===-1)wall(mid,-b*bay,front-north,.21);
  for(const s of [-1,1])wall(front,z+s*(length+2.6)/4,.19,(length-2.6)/2);
  box(mid,.214,z,1.06,.428,3.56,wood);
  if(b===3)wall(-5,z,.17,length-2.5);
 }
 for(const s of [-1,1]){
  wall(9.1,s*30.48,.18,55.9,glass,5.98);
  wall(depth,s*30.48,.2,60.96,cladding,5.98);
  wall(15.21,s*(half-.11),12.1,.22,cladding,5.98);
  wall(6.78,s*(half-.09),4.5,.18,glass,5.98);
  for(let i=1;i<=9;i++)wall(16.6,s*i*bay/2,9.2,.15);
  for(let i=0;i<30;i++)wall(9.2,s*(3+i*1.95),.083,.063,edge,5.98);
 }
 for(const [x,z,L] of [[-19.866,24.384,12.192],[-19.866,0,24.384],[9.1,0,5.08]]){
  wall(x,z,.04,L,glass,5.98);
  for(let i=0;i<=8;i++)wall(x-.07,z+L*(i/8-.5),.092,.056,edge,5.98);
 }
 // 291 ferrocement leaves (RPBW, 1300 × 900 section and nominal 25 mm skin).
 for(let j=0;j<34;j++){
  const x=(j-16.5)*step;
  for(let k=0;k<10;k++){
   const z=(k-4.5)*bay;
   if(j>=24&&j<31&&k>=1&&k<8){
    box(x,6.42,z,step,.26,bay,grey);continue;
   }
   const u=f.aperture('Glass roof and leaf',x,6.62,z,step,bay,0,{layers:['Steel truss','Ferrocement leaf','Roof glass','Clamping rail']});
   // Glazing edges bear at intermediate cross bars.
   for(let p=0;p<6;p++)u.B(0,0,(p-2.5)*bay/6,step-.028,.021,bay/6-.024,glass,3);
   for(let p=0;p<=6;p++){
    const r=(p-3)*bay/6,off=p===0?.012:p===6?-.012:0;
    u.B(0,-.052,r+off,step-.058,.065,.049,edge,1);
    u.B(0,-.015,r+off,step-.058,.009,.048,seal,2);
    u.B(0,.022,r+off,step-.058,.023,.048,alu,4);
   }
   const arc=t=>[x-.65+1.30*t,5.068+.9*t*t];
   for(let a=0;a<14;a++)span(...arc(a/14),...arc((a+1)/14),z,.025,bay-.048,white,u,-1,false);
   for(const s of [-1,1]){
    const r=s*(step/2-.018);
    u.B(r,-.099,0,.036,.16,bay,edge,1);
    u.B(r,-.01475,0,.036,.0085,bay,seal,2);
    u.B(r,.022,0,.036,.023,bay,alu,4);
    for(const p of [-1,1])u.bolt(r+s*.011,.034,p*4.01,.141,.012);
    const near=z+s*(bay/2-.20);
    span(x-.644,5.078,x+.625,5.925,near,.052,.058,edge,u,-1);
    span(x-.644,5.078,x-.73,beam+.084,near,.053,.058,edge,u,-1);
    span(x+.625,5.925,x+.73,beam+.084,near,.053,.058,edge,u,-1);
    box(x-.641,5.096,near,.132,.043,.15,alu,0,u,-1);
   }
   // Vertical Warren truss over the tip. The skin stays clear of the lower chord.
   const X=x+step*.5-.054;
   box(X,5.9765,z,.071,.065,bay,edge,0,u,0);
   box(X,6.399,z,.071,.083,bay,edge,0,u,0);
   for(let n=0;n<12;n++)strut(v(X,n%2?6.357:6.009,z+(n-6)*bay/12),v(X,n%2?6.009:6.357,z+(n-5)*bay/12),.029,edge,u,0);
  }
 }
 for(let i=0;i<=10;i++){
  const z=(i-5)*bay;
  box(0,5.868,z,2*roof,.152,.156,edge);
  for(const x of [-roof+.08,-depth,4.6,depth,roof-.08])wall(x,z,.145,.145,edge,5.792);
 }
 // Raised galleries and archive roof overlook the south strip.
 const w=step*7,d=bay*7,x=step*10.5,z=-bay;
 for(const s of [-1,1]){
  box(x+s*(w/2-.08),8.716,z,.16,4.332,d,cladding);
  box(x,8.716,z+s*(d/2-.08),w-.32,4.332,.16,cladding);
 }
 for(let j=0;j<6;j++)box(x,8.45,z+(j-2.5)*bay,w-.32,3.8,.18,white);
 box(x,10.984,z,w+.56,.204,d+.56,grey);
}
// Aalto library. The longitudinal section has separate roof, lending and reading levels.
// Distances transcribed from the plan scale, not a survey of the restored building.
function viipuri(f){
 const {box,solid}=f;
 const w=17.8,d=38.4,pitch=w/5,row=d/12;
 const lecture=-13.15;
 for(const side of [-1,1]){
  const h=side===1?9.18:7.54;
  const z=side*d/4;
  box(0,h/2-2.1,side*(d/2+.19),w+.76,h+4.2,.38,white);
  for(const q of [-1,1])box(q*(w/2+.19),h/2-2.1,z,.38,h+4.2,d/2,white);
 }
 box(0,-4.36,0,w,.32,d,stone);
 box(0,-.15,-9.6,w,.30,19.2,stone);

 box(0,7.59,0,w,.10,.23,white);
 // The two runs of the stair meet a raised, semicircular service desk.
 const rise=2.16,opening=7.2;
 for(const s of [-1,1]){
  box(s*(w+opening)/4,rise-.15,9.6,(w-opening)/2,.3,19.2,stone);
  for(let k=0;k<14;k++){
   const y=rise*(k+1)/14;
   box(s*2.56,y/2,-4.2+(k+.5)*.3,2.07,y,.30,0xd4c9b5);
   if(k%2===0)box(s*1.559,y+.44,-4.2+(k+.5)*.3,.033,.88,.033,steel);
  }
  f.strut(v(s*1.56,1.025,-4.05),v(s*1.56,3.03,-.15),.047,wood);
  box(s*2.56,rise-.15,4.7,2.08,.30,9.4,stone);
  for(const r of [-1,1])box(s*1.55,rise+.45,5+r*4.37,.04,.9,.06,steel);
  for(let k=0;k<5;k++)box(s*1.55,rise+.12+.175*k,5,.076,.026,8.8,alu);
 }
 box(0,rise-.15,14.3,opening,.3,9.8,stone);
 box(0,rise-.15,1.73,3.04,.3,3.46,stone);
 for(let i=0;i<13;i++)box(0,rise-.11-(i+1)*.171,3.46+.3*(i+.5),3.02,.22,.30,stone);
 const curved=(r,y,h,width,c)=>{
  const piece=new T.CylinderGeometry(r,r,h,40,1,true,pi/2,pi);
  solid(piece,c,v(0,y,1.94));
  const top=new T.RingGeometry(r-width,r,40,1,pi,pi).rotateX(pi/2);
  solid(top,c,v(0,y+h/2,1.94));
 };
 curved(1.48,rise+.5,1,.38,wood);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const z=-16.3+i*3.19;
   box(s*3.99,.749,z,5.24,.074,.9,wood);
   for(const a of [-1,1])box(s*3.99+a*2.16,.356,z,.1,.712,.62,steel);
   for(let j=0;j<5;j++)box(s*(1.94+1.04*j),.236,z+.826,.458,.472,.43,wood);
  }
  for(let j=0;j<8;j++){
   const x=s*8.56,z=(j-3.5)*4.54,y=z>0?rise:0;
   box(x,y+1.04,z,.18,2.08,4.27,wood);
   for(let q=0;q<6;q++)box(x-s*.27,y+.103+q*.39,z,.36,.032,4.27,wood);
  }
 }
 // Offset lecture wing with pine ceiling below a second storey of small rooms.
 const lo=-2.8,hi=43.4,mid=(lo+hi)/2,depth=hi-lo;
 for(const y of [-4.34,.14,3.89])box(lecture,y,mid,7.74,.28,depth,y===3.89?white:stone);
 for(const end of [lo+.13,hi-.13])box(lecture,-.225,end,7.74,7.95,.26,white);
 box(-9.41,-.225,(19.58+hi-.26)/2,.26,7.95,hi-19.84,white);
 for(let m=0;m<12;m++){
  const step=(depth-.52)/12,z=lo+.26+step*(m+.5);
  if(m>0)box(lecture,2.015,z-step/2,7.22,3.47,.14,white);
  for(const [y,h] of [[-2.10,4.20],[2.015,3.47]]){
   box(-16.86,y+.09,z,.32,h-1.06,.34,white);
   box(-16.86,y-h/2+.31,z,.32,.62,step,white);
   box(-16.86,y+h/2-.22,z,.32,.44,step,white);
   for(const q of [-1,1])box(-16.86,y+.09,z+q*(step+.34)/4,.035,h-1.06,(step-.34)/2,glass);
  }
 }
 for(let k=0;k<160;k++){
  const z=14.96+(k+.5)*.175;
  const y=-.84+.4*Math.sin((z-15)*.82)+.21*Math.sin(1.21*z);
  box(lecture,y,z,7.10,.054,.173,wood);
 }
 const shape=new T.Shape();
 shape.moveTo(-pitch/2,-row/2);shape.lineTo(pitch/2,-row/2);shape.lineTo(pitch/2,row/2);shape.lineTo(-pitch/2,row/2);shape.closePath();
 const hole=new T.Path();hole.absarc(0,0,1.19,0,pi*2,true);shape.holes.push(hole);
 const slab=new T.ExtrudeGeometry(shape,{depth:1.54,bevelEnabled:false}).rotateX(-pi/2);
 const liner=new T.CylinderGeometry(.9,1.19,1.54,48,1,true),cap=new T.CylinderGeometry(.935,.935,.033,48);
 function ring(a,b,h){
  const disk=new T.Shape(),cut=new T.Path();disk.absarc(0,0,b,0,2*pi,false);cut.absarc(0,0,a,0,2*pi,true);disk.holes.push(cut);
  return new T.ExtrudeGeometry(disk,{depth:h,bevelEnabled:false,curveSegments:24}).rotateX(-pi/2);
 }
 const flange=ring(.9,1.19,.08),collar=ring(.9,.962,.21),rim=ring(.88,.975,.065),gasket=ring(.902,.934,.0035);
 for(let i=0;i<5;i++)for(let j=0;j<12;j++){
  const x=pitch*(i-2),z=row*(j-5.5),base=j<6?6:7.64;
  if(i===4&&j<3){box(x,base+.77,z,pitch,1.54,row,white);continue}
  const u=f.aperture('Conical light well',x,base+1.85,z,1.87,1.87,0,{floor:j<6?0:rise,layers:['Splayed well','Flashed upstand','Circular glazing','Retaining ring']});
  solid(slab,white,v(x,base,z));solid(liner,white,v(x,base+.77,z),undefined,undefined,u,0);
  for(const [g,y,c,l] of [[flange,1.54,grey,1],[collar,1.62,steel,2],[gasket,1.83,seal,2],[cap,1.85,glass,3],[rim,1.8665,alu,4]])solid(g,c,v(x,base+y,z),undefined,undefined,u,l);
  for(let a=0;a<8;a++)u.bolt(.951*Math.cos(a*pi/4),.082,.951*Math.sin(a*pi/4),.14,.014);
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
  box(c+.085,h-.18,0,.17,.36,2*c,wood);
  box(R+1.484,h+.11,4.71,2.968,.22,15.68,white);
  box(R+2.938,h+.165,4.71,.06,.33,15.68,alu);
  box(R+1.484,-.1,4.71,2.968,.2,15.68,0xcac9c1);
  for(const s of [-1,1])box(R+1.484,h+.07,4.71+s*7.781,2.906,.14,.118,alu);
  box(-(R+c)/2,h/2,-R+.1,R-c,h,.2,white);
  for(let j=0;j<20;j++)box(-(R+c)/2,(j+.5)*h/20,-R-.012,R-c,h/20-.006,.024,white,0,null,0,false);
  for(let i=0;i<6;i++){
   const z=-c+(i+.5)*2.584;
   box(x,1.558,z,.054,3.116,2.481,glass);
   box(x,1.619,z-1.292,.204,3.238,.103,trim);
   for(const y of [.062,2.388,3.168])box(x,y,z,.155,.124,2.481,trim);
   if(i===0||i===3)for(const y of [1.06,1.75])box(x,y,z,.142,.065,2.481,trim);
  }
  for(const z of [-3.16,-.062,6.168])box(8.798,h/2,z,7.09,h,.128,white);
  for(const z of [-1.65,1.81,8.05])box(5.244,h/2,z,.142,h,z<0?2.87:3.68,color);
  box(3.21,h/2,-1.577,.19,h,2.96,white);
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
 box(R-.134,h/2,0,.268,h,d,wood);
 for(let k=0;k<112;k++)box(R+.019,h/2,(k-55.5)*d/112,.038,h,d/112-.008,wood);
 for(let k=0;k<18;k++){
  const z=(k-8.5)*d/18;
  box(-R+.109,2.05,z,.031,4.10,d/18-.112,glass);
  box(-R+.109,2.05,z-d/36,.218,4.1,.112,steel);
  box(-R+.109,3.16,z,.152,.085,d/18-.112,steel);
 }
 box(-R+.11,4.40,0,.22,.6,d,wood);
 for(const side of [-1,1]){
  const z=side*(d/2-.125);
  box(0,2.35,z,2*R-.5,4.7,.246,wood);
  box(4,h/2,z-side*.22,12,h,.14,white);
  box(16,h/2,z-side*3.32,.16,h,6.4,0x953e2f);
  box(10,h/2,z-side*6.58,8,h,.15,0x953e2f);
 }
 for(const x of [-11,-7,-3,4,8,12])for(const z of [-9.3,0,9.3]){
  box(x,.784,z,.13,1.568,5.97,wood);
  for(const s of [-1,1])box(x,.785,z+s*3.032,.804,1.57,.094,wood);
  for(let q=0;q<5;q++)box(x,.158+.34*q,z,.79,.042,5.97,wood);
 }
 for(let j=0;j<4;j++){
  const x=(j-1.5)*w,half=9.50;
  for(const s of [-1,1]){
   box(x+s*(w+6)/4,h+.14,0,(w-6)/2,.28,d,grey);
   box(x,h+.14,s*(d/2+half)/2,6,.28,d/2-half,grey);
   box(x+s*3.096,h-.242,0,.192,.484,2*half+.46,wood);
   box(x,h-.22,s*(half+.117),6,.44,.234,wood);
  }
  for(let q=0;q<12;q++){
   const z=(q-5.5)*d/12;
   box(x,h-.701,z,w,.434,.168,wood);
   if(q%3===1)box(x-w/2+.168,(h-.918)/2,z,.23,h-.918,.23,wood);
   if(Math.abs(z)>half)box(x,h-.242,z,w,.484,.107,wood);
  }
  monitor(f,x-3,x+3,-half,half,h,1.65,-1,false);
 }
}
// A roof void, two cheeks, raking top, drained sill and a pressure-glazed face.
// For the school the upper transom bounds the projecting ventilation sash.
function monitor(f,x0,x1,z0,z1,h,rise,face,school){
 const {box,span}=f;
 const high=face>0?x1:x0,low=face>0?x0:x1;
 const d=z1-z0,z=(z0+z1)/2,bottom=h+.65,top=bottom+rise;
 const finish=school?0xb49780:0x7c8987;
 const sub=school?0x453b31:wood;
 const slope=new T.Shape();
 slope.moveTo(low,h+.28);slope.lineTo(high,h+.28);
 slope.lineTo(high,top+.17);slope.lineTo(low,bottom+.17);slope.closePath();
 const cheek=new T.ExtrudeGeometry(slope,{depth:.113,bevelEnabled:false});
 for(const s of [-1,1]){
  f.solid(cheek,finish,v(0,0,z+s*(d/2-.0565)-.0565));
  box((x1+x0)/2,h+.14,z+s*(d/2-.0565),x1-x0,.28,.113,white);
 }
 const head=(t,off=0)=>[low+(high-low)*t,bottom+.17+rise*t+off];
 span(...head(0,.104),...head(1,.104),z,school?.14:.18,d,finish);
 for(let j=0;j<Math.ceil(d/.52);j++)span(...head(0,.218),...head(1,.218),z0+.24+j*d/Math.ceil(d/.52),.048,.024,alu);
 box(low+face*.062,h+.407,z,.124,.814,d-.226,white);
 box(high-face*.143,h+.322,z,.286,.644,d-.226,sub);
 box(high-face*.143,top+.092,z,.286,.184,d-.226,sub);
 const count=school?1:8,pitch=(d-.226)/count;
 for(let m=0;m<count;m++){
  const zz=z0+.113+(m+.5)*pitch;
  const u=f.aperture(school?'Atrium ventilation light':'South roof monitor',high,bottom+rise/2,zz,rise,pitch,-face*pi/2,{reach:x1-x0,layers:['Trimmer and cheek','Sill flashing','High glazing','Head and cap']});
  frame(u,glass,sub);
  for(const side of [-1,1]){
   u.B(side*(rise/2-.045),-.258,0,.088,.067,pitch,sub);
   for(const q of [-1,1])u.bolt(side*(rise/2-.044),-.225,q*pitch*.426,.086,.013,1);
  }
  u.B(face*(rise/2+.013),-.067,0,.025,.342,pitch,alu,1);
  u.B(face*(rise/2+.038),.095,0,.025,.018,pitch,alu,1);
  u.B(-face*(rise/2+.024),-.064,0,.046,.32,pitch,finish,4);
  if(school){
   u.B(-face*(rise/2-.636),-.115,0,.084,.136,pitch-.144,sub,1);
   u.B(-face*(rise/2-.336),-.115,0,.516,.136,.057,sub,1);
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
