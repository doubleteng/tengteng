import * as T from '../../lib/three.module.min.js';
import {v,glass,alu,steel,stone,white} from './fabric.js?v=build6';

// KUB, Facts and Figures. External frame and suspended ceiling are independent grids.
export function bregenz(f){
 const {box,strut,aperture}=f;
 const size=26.57,half=size/2,storeys=[0,7.03,14.16,21.29,30],clear=[6.23,4.24,4.24,4.81],pitch=size/18;
 const spin=(point,turn)=>point.applyAxisAngle(v(0,1,0),turn);
 const map=(x,y,z,a)=>spin(v(x-half,y,z),a).add(v(half,0,0));
 function plate(x,y,z,dx,dy,dz,c,rot,unit,layer=0,tilt=0){
  const start=map(x,y,z,rot);
  return f.solid(panel,c,start,v(dx,dy,dz),new T.Quaternion().setFromAxisAngle(v(0,1,0),rot+tilt),unit,layer);
 }
 const panel=new T.BoxGeometry();
 // The lower level and plant basement extend beyond the glass above grade.
 for(const [b,h] of [[-9.35,4.58],[-4.77,4.77]]){
  if(b< -5)box(half,b-.27,0,28.1,.54,28.1,stone);
  else{
   box(half,b-.27,-1.96,28.1,.54,24.18,stone);
   box(half,b-.27,13.16,28.1,.54,1.78,stone);
   box(6.3425,b-.27,11.2,14.215,.54,2.14,stone);
   box(24.4925,b-.27,11.2,5.685,.54,2.14,stone);
  }
  const d=h-(b===-4.77?.8:.54);
  for(const t of [-1,1]){
   box(half+t*13.8,b+d/2,0,.5,d,27.1,stone);
   box(half,b+d/2,t*13.8,28.1,d,.5,stone);
   box(half+t*6.3,b+d/2,-4,.35,d,19.55,stone);
  }
  for(let j=0;j<27;j++)box(21.65-(j+.5)*8.2/27,b+h*(j+1)/27-.09,11.2,8.2/27,.18,2.14,stone);
 }
 for(const [k,base] of storeys.entries()){
  // Slab openings follow the two stair runs, separated from the gallery by the walls.
  const edge=half-1;
  if(k===4)box(half,base-.4,0,size-2,.8,size-2,stone);
  else{
   const strip=(x1,x2,z1,z2)=>box((x1+x2)/2,base-.4,(z1+z2)/2,x2-x1,.8,z2-z1,stone);
   strip(1,22.85,-edge,10.13);
   if(k){
    strip(22.85,size-1,-edge,-10.77);
    strip(22.85,size-1,1.63,10.13);
    strip(22.85,size-1,-4.72,-1.10);
   }else strip(22.85,size-1,-edge,10.13);
   strip(1,k?8.25:13.45,10.13,edge);
   strip(21.65,size-1,10.13,edge);
  }
  if(k===4)break;
  const walls=[[5.58,-9.65,8.44,.72],[22.35,-5.2,.72,13.4],[16.35,9.7,17.7,.72]];
  const rise=storeys[k+1]-base,soffit=rise-.8,drop=soffit-clear[k];
  for(const [x,z,w,d] of walls)box(x,base+soffit/2,z,w,soffit,d,stone);
  for(const z of [-1.16,1.59])box(24.18,base+soffit/2,z,2.65,soffit,.12,steel);
  for(const x of [22.92,25.42])box(x,base+soffit/2,.214,.14,soffit,2.63,steel);
  box(7.32,base+soffit/2,-11.15,.12,soffit,2.28,stone);
  for(let i=0;i<8;i++)box(3.75+i*.39,base+1.06,-10.08,.33,2.12,.13,alu);
  if(k<3){
   for(let j=0;j<44;j++){
    const x=21.65-(j+.5)*13.4/44,y=base+rise*(j+1)/44;
    box(x,y-.1,11.2,13.4/44,.2,2.14,stone);
    if(j%4===0)box(x,y+.45,12.16,.025,.9,.025,steel);
    const dir=j<22?1:-1;
    box(24.18+dir*.657,y-.1,-8.49+dir*(j%22-10.5)*4.56/22,1.29,.2,4.56/22,stone);
   }
   box(24.18,base+rise*.5-.1,-5.465,2.61,.2,1.49,stone);
   for(const side of [10.23,12.16])strut(v(21.65,base+1,side),v(8.25,base+rise+1,side),.045,steel);
  }
  if(k===0)continue;
  const plane=base+clear[k];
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
    box(rod,plane+.011+drop*.5,z,.012,drop-.022,.012,steel,0,null,0,false);
    box(rod,plane+.014,z,.066,.015,.081,alu);
   }
  }
 }
 // Adjacent laminated panels overlap in plan, with fixing clips on vertical outriggers.
 const screens=[];
 for(const face of [2,1,3,0]){
  const rot=face*Math.PI/2;
  for(let j=0;j<18;j++){
   const z=(j-8.5)*pitch;
   plate(.87,15,z-pitch/2,.115,30,.065,steel,rot);
   for(let k=0;k<4;k++){
    const h=storeys[k],soffit=storeys[k+1]-.8-h,light=soffit-clear[k];
    // Keep the two inner leaves inside the slab perimeter. Trim the corner bays.
    const dz=pitch-(j===0||j===17?1:0),Z=z+(j===0?.5:j===17?-.5:0);
    plate(.975,h+clear[k]/2,Z,.05,clear[k],dz,k?white:glass,rot);
    if(k){
     plate(.958,h+clear[k]+light/2,Z,.026,light,dz,glass,rot);
     plate(.898,h+clear[k],Z,.15,.074,dz,alu,rot);
    }
    const a=map(.82,h+.04,z-pitch/2,rot),b=map(.24,h+soffit/2,z-pitch/2,rot);
    strut(a,b,.042);strut(b,map(.82,h+soffit,z-pitch/2,rot),.042);
   }
   for(let row=0;row<10;row++){
    const y=1.5+row*3;
    if(!row&&((face===0&&j>=2&&j<5)||(face===2&&j>12)))continue;
    const index=clear.findIndex((d,i)=>i>0&&y+1.465>storeys[i]+d&&y-1.465<storeys[i+1]-.8);
    const inlet=index>0;
    const level=inlet?storeys[index]:storeys.findLast(h=>h<=y);
    const u=aperture('Etched glass screen',.11,y,z,2.93,1.72,Math.PI/2,{
     secondary:!inlet,floor:level,layers:['Concrete and inner skin','Steel outriggers','Laminated etched glass','Retaining clips']
    });
    // Keep the original inlet identifiers and attach each remaining screen
    // to its own installed outriggers, clips and through-bolts.
    if(!inlet)screens.push(f.units.pop());
    const tilt=.047;
    u.origin.copy(map(.11,y,z,rot));
    spin(u.normal,rot+tilt);
    const across=spin(v(0,0,1),rot+tilt);
    u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(across,r);
    plate(.11,y,z,.021,2.93,1.72,glass,rot,u,3,tilt);
    for(const s of [-1,1]){
     const off=s*(pitch/2-.12),x=.11+Math.sin(tilt)*off;
     for(const r of [-1,1]){
      const Y=y+r*1.39;
      plate((x+.011+.87)/2,Y,z+off,.859-x,.045,.055,steel,rot,u,1);
      plate(.87,Y,z+s*(pitch/2-.067),.074,.085,.135,steel,rot,u,1);
      plate(x-.0115,Y,z+off,.003,.08,.08,0x263435,rot,u,2,tilt);
      plate(x-.028,Y,z+off,.032,.088,.085,alu,rot,u,4);
      const enter=map(x-.046,Y,z+off,rot),end=map(x+.071,Y,z+off,rot);
      plate(x+.0125,Y,z+off,.117,.014,.014,steel,rot,u,5,tilt);
      plate(x-.056,Y,z+off,.02,.03,.03,alu,rot,u,5,tilt);
      (u.guides??=[]).push([end,enter]);
     }
    }
   }
  }
 }
 for(const u of screens){u.id=f.units.length;f.units.push(u)}
 // Recessed glazed vestibule at the missing ground-level panels.
 for(const [face,start,n] of [[0,2,3],[2,13,5]])for(let i=start;i<start+n;i++){
  plate(.44,1.46,(i-8.5)*pitch,.04,2.92,pitch-.048,glass,face*Math.PI/2);
  plate(.44,1.46,(i-9)*pitch,.15,2.92,.048,steel,face*Math.PI/2);
 }
}
