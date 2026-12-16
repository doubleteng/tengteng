import * as T from '../../lib/three.module.min.js';
import {v,glass,alu,steel,stone,white} from './fabric.js?v=precision3';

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
  box(half,base-.4,0,size-2,.8,size-2,stone);
  if(k===4)break;
  // The three freestanding concrete walls stop short of each other.
  for(const [x,z,w,d] of [[6.5,9.58,10.8,.72],[22.4,1,.72,15],[13.6,-9.7,14,.72]])
   box(x,base+3.35,z,w,6.7,d,stone);
  if(k===0)continue;
  const plane=base+4.7;
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   if((i===15&&j>=2&&j<=13)||(j===0&&i>=4&&i<=12))continue;
   const x=half+(i-7.5)*1.47,z=(j-7.5)*1.47;
   box(x,plane,z,1.45,.013,1.45,glass);
   for(const side of [-1,1]){
    box(x+side*.691,plane+1.01,z,.012,1.98,.012,steel,0,null,0,false);
    box(x+side*.691,plane+.014,z,.066,.015,.081,alu);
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
