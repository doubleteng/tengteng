import * as T from '../../lib/three.module.min.js';
import {v,glass,alu,steel,stone,white} from './fabric.js?v=site5';

// KUB, Facts and Figures. External frame and suspended ceiling are independent grids.
export function bregenz(f){
 const {box,strut,aperture}=f;
 const size=26.57,half=size/2,storeys=[0,7.5,15,22.5,30],pitch=size/18;
 const spin=(point,turn)=>point.applyAxisAngle(v(0,1,0),turn);
 const map=(x,y,z,a)=>spin(v(x-half,y,z),a).add(v(half,0,0));
 function plate(x,y,z,dx,dy,dz,c,rot,unit,layer=0,tilt=0){
  const start=map(x,y,z,rot);
  return f.solid(panel,c,start,v(dx,dy,dz),new T.Quaternion().setFromAxisAngle(v(0,1,0),rot+tilt),unit,layer);
 }
 const panel=new T.BoxGeometry();
 for(const [k,base] of storeys.entries()){
  // Slab openings follow the two stair runs, separated from the gallery by the walls.
  const edge=half-1;
  if(k===0||k===4)box(half,base-.4,0,size-2,.8,size-2,stone);
  else{
   const strip=(x1,x2,z1,z2)=>box((x1+x2)/2,base-.4,(z1+z2)/2,x2-x1,.8,z2-z1,stone);
   strip(1,22.85,-edge,10.13);
   strip(22.85,size-1,-edge,-10.77);
   strip(22.85,size-1,.62,10.13);
   strip(1,8.25,10.13,edge);
   strip(21.65,size-1,10.13,edge);
  }
  if(k===4)break;
  const walls=[[5.58,-9.65,8.44,.72],[22.35,-5.2,.72,13.4],[16.35,9.7,17.7,.72]];
  for(const [x,z,w,d] of walls)box(x,base+3.35,z,w,6.7,d,stone);
  if(k<3){
   for(let j=0;j<44;j++){
    const x=21.65-(j+.5)*13.4/44,y=base+7.5*(j+1)/44;
    box(x,y-.1,11.2,13.4/44,.2,2.14,stone);
    if(j%4===0)box(x,y+.45,12.16,.025,.9,.025,steel);
    box(24.18,y-.1,-10.77+(j+.5)*11.39/44,2.66,.2,11.39/44,stone);
   }
   for(const side of [10.23,12.16])strut(v(21.65,base+1,side),v(8.25,base+8.5,side),.045,steel);
  }
  if(k===0)continue;
  const plane=base+4.7;
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   if((i===15&&j<=7)||(j===15&&i>=3))continue;
   const X=half+(i-7.5)*1.47,Z=(j-7.5)*1.47;
   let x1=X-.725,x2=X+.725,z1=Z-.725,z2=Z+.725;
   for(const [x,z,w,d] of walls){
    if(x1>=x+w/2||x2<=x-w/2||z1>=z+d/2||z2<=z-d/2)continue;
    if(w>d){if(Z>z)z1=z+d/2;else z2=z-d/2}
    else if(X>x)x1=x+w/2;else x2=x-w/2;
   }
   const x=(x1+x2)/2,z=(z1+z2)/2;
   box(x,plane,z,x2-x1,.013,z2-z1,glass);
   for(const side of [-1,1]){
    const rod=x+side*((x2-x1)/2-.034);
    box(rod,plane+1.01,z,.012,1.98,.012,steel,0,null,0,false);
    box(rod,plane+.014,z,.066,.015,.081,alu);
   }
  }
 }
 // Adjacent laminated panels overlap in plan, with fixing clips on vertical outriggers.
 for(let face=0;face<4;face++){
  const rot=face*Math.PI/2;
  for(let j=0;j<18;j++){
   const z=(j-8.5)*pitch;
   plate(.87,15,z-pitch/2,.115,30,.065,steel,rot);
   for(let k=0;k<4;k++){
    const h=storeys[k];
    plate(.975,h+2.35,z,.05,4.7,pitch,k?white:glass,rot);
    plate(.958,h+5.7,z,.026,2,pitch,glass,rot);
    plate(.898,h+4.7,z,.15,.074,pitch,alu,rot);
    const a=map(.82,h+.04,z-pitch/2,rot),b=map(.24,h+3.6,z-pitch/2,rot);
    strut(a,b,.042);strut(b,map(.82,h+6.91,z-pitch/2,rot),.042);
   }
   for(let row=0;row<10;row++){
    const y=1.5+row*3;
    if(face===0&&!row&&j<8)continue;
    const level=storeys.findLast(b=>b<y);
    const inlet=face===0&&level>0&&y+1.465>level+4.7&&y-1.465<level+6.7;
    const u=inlet?aperture('Etched glass screen',.11,y,z,2.93,1.72,Math.PI/2,{
     floor:level,layers:['Concrete and inner skin','Steel outriggers','Laminated etched glass','Retaining clips']
    }):null;
    const tilt=.047;
    plate(.11,y,z,.021,2.93,1.72,glass,rot,u,3,tilt);
    for(const s of [-1,1]){
     const off=s*(pitch/2-.12),x=.11+Math.sin(tilt)*off;
     for(const r of [-1,1]){
      const Y=y+r*1.39;
      plate((x+.011+.87)/2,Y,z+off,.859-x,.045,.055,steel,rot,u,1);
      plate(.87,Y,z+s*(pitch/2-.067),.074,.085,.135,steel,rot,u,1);
      plate(x-.0115,Y,z+off,.003,.08,.08,0x263435,rot,u,2,tilt);
      plate(x-.028,Y,z+off,.032,.088,.085,alu,rot,u,4);
      if(u)u.bolt(r*1.39,.11-x+.044,off,.117,.014);
     }
    }
   }
  }
 }
 // Recessed glazed vestibule at the missing ground-level panels.
 for(let i=0;i<8;i++)box(.44,1.46,(i-8.5)*pitch,.04,2.92,pitch-.03,glass);
}
