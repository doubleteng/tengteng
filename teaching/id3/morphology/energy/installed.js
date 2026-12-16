import * as T from '../../lib/three.module.min.js';
import {v,steel,alu,glass,seal,wood} from './fabric.js?v=trim8';

// Pull the actual built enclosure triangles, including their offsets in the building.
export async function installed(f,id){
 const yale=id===11;
 const {default:encoded}=yale?await import('../enclosure/handbook/installed/yale-british-art.js'):await import('../enclosure/handbook/installed/south-mountain.js');
 const zip=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
 const stream=new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'));
 const [shapes,records,step]=await new Response(stream).json();
 const cache=new Map(),monitors=[],skins=[];
 for(const r of records)if(r[2]==='Monitor roof'){
  const coords=shapes[r[7]][0],b=new T.Box3();
  for(let i=0;i<coords.length;i+=3)b.expandByPoint(v(...coords.slice(i,i+3)).add(v(...r[8])).multiplyScalar(step));
  monitors.push(b);
 }
 for(const [cat,,name,,color,,,index,ref] of records){
  if(!cache.has(index)){
   const [coords,indices]=shapes[index],g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(coords.map(x=>x*step),3));
   g.setIndex(indices);g.computeBoundingBox();cache.set(index,g);
  }
  const g=cache.get(index),at=v(...ref).multiplyScalar(step);
  const b=g.boundingBox,mid=b.getCenter(v()).add(at),size=b.getSize(v());
  // Keep the centre line of the entrance bridge free at the stair drum.
  if(yale&&/^Concrete column [1-4]$/.test(name)&&Math.abs(mid.x-30.48)<.01&&Math.abs(mid.z-18.288)<.01)continue;
  let u=null,c=/glass|lite|^Facade glazing$|^Glazing line at/i.test(name)?glass:color,layer=0;
  if(name==='Roof light cap'){
   const entry=mid.x>6.096&&mid.x<18.288&&mid.z>12.192&&mid.z<24.384;
   const court=mid.x>30.48&&mid.x<48.768&&mid.z>12.192&&mid.z<24.384;
   u=f.aperture(entry?'Entrance court skylight':'Coffer skylight',mid.x,at.y+b.min.y,mid.z,size.x,size.z,0,{floor:entry?0:court?3.82:11.40,layers:['Concrete coffer and curb',entry?'Gasket and seal':'Layered diffuser','Polycarbonate dome',entry?'Perimeter clamp':'Exterior louvers']});
   c=glass;layer=3;
   // 2025 polycarbonate replacement. Match the inner shell to the imported
   // dome profile, allowing a perimeter air space between the two skins.
   // The inner dome fits INSIDE the 1943 mm clear hole. Recess the
   // flat perimeter of the second skin so it cannot pass through the
   // first at the corners where the outer dome rises on a diagonal.
   const dx=Math.sign(3.048-mid.x%6.096)*.0235,dz=Math.sign(3.048-mid.z%6.096)*.0235;
   const reduction=v(1.941/size.x,(size.y-.052)/size.y,1.941/size.z);
   const center=b.getCenter(v());center.y=b.min.y;
   const seat=u.at(dx,-.016,dz);
   f.solid(g,glass,seat.sub(center.multiply(reduction)),reduction,undefined,u,2.5,false);
   for(const sign of [-1,1]){
    u.B(dx+sign*.9585,-.022,dz,.026,.012,1.943,seal,2);
    u.B(dx,-.022,dz+sign*.9585,1.891,.012,.026,seal,2);
   }
   for(const sign of [-1,1]){
    u.B(sign*1.026,.008,0,.039,.008,2.091,seal,2);
    u.B(0,.008,sign*1.026,2.013,.008,.039,seal,2);
    u.B(sign*1.026,.022,0,.039,.020,2.091,alu,4);
    u.B(0,.022,sign*1.026,2.013,.020,.039,alu,4);
    for(const s of [-1,1]){
     u.bolt(sign*1.026,.032,s*.831,.103,.011,5);
     if(entry)continue;
     u.B(sign*1.026,.2265,s*1.022,.038,.389,.038,alu,4);
     u.bolt(sign*1.026,.471,s*1.022,.124);
    }
    if(entry)continue;
    u.B(sign*1.026,.446,0,.05,.05,2.086,steel,4);
    u.B(0,.501,sign*.981,2.052,.06,.04,alu,4);
   }
   // The original entrance court admits unbaffled light. Elsewhere the
   // laylight slides below the frame and bears on a four-sided return.
   if(!entry){
    for(let n=-4;n<=4;n++)f.box(mid.x+n*.204,u.origin.y+.526,mid.z,.036,.208,1.922,alu,.42,u,4);
    for(const [level,thickness] of [[-.184,.006],[-.197,.0005],[-.209,.006]])u.B(dx,level,dz,1.925,thickness,1.925,glass,-1);
    for(const sign of [-1,1]){
     u.B(dx+sign*.967,-.1965,dz,.009,.031,1.943,seal,-1);
     u.B(dx,-.1965,dz+sign*.967,1.925,.031,.009,seal,-1);
     u.B(dx+sign*.984,-.189,dz,.025,.058,1.993,alu,-1);
     u.B(dx,-.189,dz+sign*.984,1.943,.058,.025,alu,-1);
     u.B(dx+sign*.9475,-.215,dz,.048,.006,1.943,steel,-1);
     u.B(dx,-.215,dz+sign*.9475,1.847,.006,.048,steel,-1);
    }
   }
  }else if(!yale&&name==='Daylight monitor · glass'){
   const normalAxis=size.z>size.x?'x':'z',widthAxis=normalAxis==='x'?'z':'x';
   // Select the nearest roof EDGE. Adjacent monitors can have coincident transverse spans.
   const candidates=monitors.filter(r=>mid[widthAxis]>=r.min[widthAxis]&&mid[widthAxis]<=r.max[widthAxis]);
   const dist=r=>Math.min(Math.abs(mid[normalAxis]-r.min[normalAxis]),Math.abs(mid[normalAxis]-r.max[normalAxis]));
   const roof=candidates.reduce((a,b)=>dist(a)<dist(b)?a:b);
   const center=roof.getCenter(v())[normalAxis],width=size[widthAxis];
   const angle=mid[normalAxis]>center?-Math.PI/2:Math.PI/2;
   u=f.aperture('Monitor side light',...mid,size.y,width,angle,{floor:5.29,reach:8,layers:['Monitor trimmer and mullions','Inner and outer lites','Pressure strip','Head flashing']});
   c=glass;layer=3;
   const up=angle>0?1:-1;
   // Flashings start at the outboard face of the 120 mm transoms.
   u.B(up*(size.y/2+.016),.133,0,.028,.146,width,alu,4);
   u.B(up*(size.y/2-.023),.198,0,.050,.016,width,steel,4);
   u.B(-up*(size.y/2+.016),.118,0,.028,.116,width,alu,1);
   u.B(-up*(size.y/2+.045),.169,0,.03,.014,width,alu,1);
   for(const s of [-1,1]){
    // Centre the fasteners on separate halves of each shared mullion.
    // Rotating a Z-facing light about Y reverses the transverse coordinate.
    const coord=mid[widthAxis]+s*(normalAxis==='z'?-1:1)*width/2;
    const corner=Math.min(Math.abs(coord-roof.min[widthAxis]),Math.abs(coord-roof.max[widthAxis]))<.10;
    const lip=corner?.080:.060;
    // Only 80 mm clear to the return at the corner posts. Trim the
    // back shoe flush to that plane, retaining its bite on the inner lite.
    const back=corner?.080:.088;
    u.B(0,-(back+.036)/2,s*(width/2-.019),size.y,back-.036,.038,steel,1);
    u.B(0,.0405,s*(width/2-.019),size.y,.009,.038,seal,3.75);
    u.B(0,(lip+.045)/2,s*(width/2-.019),size.y,lip-.045,.038,alu,4);
    u.B(0,lip+.009,s*(width/2-.005),size.y,.018,.066,alu,4);
    for(const r of [-1,1])u.bolt(r*size.y*.41,lip+.018,s*(width/2+.014),.106,.012);
   }
   if(normalAxis==='z'){
    const rotation=new T.Matrix4().makeRotationY(-Math.PI/2);
    const transform=new T.Matrix4().makeTranslation(...mid).multiply(rotation).multiply(new T.Matrix4().makeTranslation(-mid.x,-mid.y,-mid.z));
    for(const part of u.parts)part.m.premultiply(transform);
    for(const pair of u.guides)for(const p of pair)p.applyMatrix4(transform);
    u.normal.transformDirection(rotation);u.along.transformDirection(rotation);
    const across=v().crossVectors(u.along,u.normal);
    u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(across,r);
   }
  }
  const part=f.solid(g,c,at,undefined,undefined,u,layer,Math.max(...size)>.13);
  if(name==='Monitor outer lite')skins.push({part,mid});
 }
 for(const {part,mid} of skins){
  const u=f.units.find(u=>mid.distanceToSquared(u.origin)<.06*.06);
  if(!u)continue;
  part.u=u;part.layer=mid.clone().sub(u.origin).dot(u.normal)>0?3.5:2;
  u.parts.push(part);
 }
 if(yale)galleryInterior(f);
 else readingInterior(f);
}

// Typical timber-framed linen display panels; positions vary with each exhibition.
// Keep temporary panels off the two court openings and below the beam grid.
function galleryInterior({box,strut}){
 const module=6.096,base=11.40,h=3.21,linen=0xe9dfcc;
 for(const row of [0,1,4,5])for(const col of [1,3,5,7,9]){
  const x=(col+.5)*module,z=(row+.5)*module;
  const width=row===0||row===5?3.64:2.35;
  box(x,base+h/2,z,.14,h-.14,width-.14,linen);
  for(const s of [-1,1]){
   box(x,base+h/2,z+s*(width/2-.035),.161,h,.07,wood);
   box(x,base+h/2+s*(h/2-.035),z,.161,.07,width-.14,wood);
  }
  box(x-2.67,base+.414,z,.74,.094,2.21,wood);
  for(const s of [-1,1])box(x-2.67,base+.1835,z+s*.863,.65,.367,.136,wood);
 }
 // Entrance court (2 x 2 bays) and library court (3 x 2 bays) open on
 // different floors. Oak surrounds follow the actual slab cuts.
 function infill(x,z,y,across,glazed){
  const rail=(s,dy,w,H,D,c)=>across?box(x+s,y+dy,z,w,H,D,c):box(x,y+dy,z+s,D,H,w,c);
  // Columns step in by 45 mm per floor. Jambs bear on their faces.
  const clear=module-(y===3.82?.39:y===7.6?.345:.30);
  rail(0,.464,clear,.928,.166,wood);
  rail(0,3.136,clear,.332,.166,wood);
  for(const q of [-1,1]){
   rail(q*(clear/2-.061),1.949,.122,2.042,.166,wood);
   rail(q*(clear-.196)/4,1.949,(clear-.292)/2,2.042,glazed?.022:.13,glazed?glass:wood);
  }
  rail(0,1.949,.048,2.042,.105,wood);
 }
 for(const y of [3.82,7.60,11.40])for(const side of [-1,1]){
  for(const i of [1,2])infill((i+.5)*module,(3+side)*module,y,true,y!==7.6);
  for(const i of [2,3])infill((2+side)*module,(i+.5)*module,y,false,y===11.4);
  if(y>3.82){
   for(const i of [5,6,7])infill((i+.5)*module,(3+side)*module,y,true,y===11.4);
   infill(8*module,(3+.5*side)*module,y,false,y===11.4);
  }
 }
 // Contract Interiors, July 1977, pp. 53–55. Square flights inside the
 // circular shell, with travertine insets and a glass block ceiling.
 const X=34.381,Z=18.288,edge=1.84,half=.833;
 const levels=[-3.76,0,3.82,7.6,11.4];
 for(const [k,y] of levels.entries()){
  if(k>0){
   const left=k<3?X-2.804:30.63;
   box((X-half+left)/2,y-.11,Z,X-half-left,.22,half*2,0xb8b5a9);
   if(k>=3)for(const s of [-1,1])box(31.219,y+1.64,Z+s*.909,1.178,3.28,.152,0xb8b5a9);
  }
  if(k===4)break;
  const rise=(levels[k+1]-y)/21,run=2*half/7;
  for(let i=0;i<3;i++){
   const dir=i===2?-1:1,Y=y+7*rise*i;
   const axis=(a,h,b)=>i===1?v(X+b,h,Z+a):v(X+dir*a,h,Z-dir*b);
   const slab=(a,h,b,w,t,d,c)=>box(...axis(a,h,b),i===1?d:w,t,i===1?w:d,c);
   slab(-(edge+half)/2,Y-.11,(edge+half)/2,edge-half,.22,edge-half,0xb8b5a9);
   for(let j=0;j<7;j++){
    const a=(j+.5)*run-half,H=Y+rise*(j+1);
    slab(a,H-.126,(edge+half)/2,run,.188,edge-half,0xb8b5a9);
    slab(a,H-.016,(edge+half)/2,run,.032,edge-half,0xe5d7bd);
    if(j%3===0)slab(a,H+.437,.861,.037,.874,.037,steel);
   }
   for(const H of [.49,.9])strut(axis(-half,Y+rise/2+H,.861),axis(half,Y+7.5*rise+H,.861),.052,steel);
  }
  box(X-(edge+half)/2,levels[k+1]-.11,Z+(edge+half)/2,edge-half,.22,edge-half,0xb8b5a9);
 }
 // The cross pieces stop against each through bar in the glass-block grid.
 for(let i=0;i<14;i++){
  const off=(i-6.5)*.265;
  box(X+off,14.65,Z,.015,.064,3.46,steel);
  for(let k=-6;k<=6;k++)box(X+k*.265,14.65,Z+off,.25,.064,.015,steel);
 }
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)box(X+i*.265,14.658,Z+j*.265,.25,.048,.25,glass);
}
function readingInterior({box,strut}){
 const base=5.29;
 // Follow the outlines of the four trimmed daylight wells in the imported
 // deck. The glazing and its shoe bear on the slab, outside each clear void.
 function guard(X,Z,x,z){
  const L=Math.hypot(x-X,z-Z),n=Math.ceil(L/1.175),dx=(x-X)/L,dz=(z-Z)/L;
  const rail=(s,h,w,t,d,c)=>box(X+dx*s,base+h,Z+dz*s,dx?w:d,t,dz?w:d,c);
  rail(L/2,.055,L,.11,.092,steel);
  rail(L/2,1.082,L,.041,.054,alu);
  for(let i=0;i<n;i++)rail((i+.5)*L/n,.58575,L/n-.012,.9515,.022,glass);
 }
 for(const [a,b,c,d] of [[9.967,14.417,9.967,14.417],[34.351,38.801,13.015,17.465],[9.967,14.417,31.435,36.018],[31.435,36.151,34.351,38.821]]){
  for(const s of [-1,1]){
   const Z=s<0?c-.068:d+.068,X=s<0?a-.068:b+.068;
   guard(a-.068,Z,b+.068,Z);guard(X,c-.02,X,d+.02);
  }
 }
 // Two straight flights turn through a landing under the narrow strip of
 // deck between the two stair cuts. Rise and going are reconstructed.
 const dh=base/32,Y=14*dh,west=34.631,east=36.621,south=28.972,north=26.982;
 const turn=25.194,top=19.866,run=4.536;
 box((west+east)/2,Y-.13,(south+turn)/2,east-west,.26,south-turn,0xcac5b6);
 for(const lower of [true,false]){
  const n=lower?14:18,r=(lower?run:turn-top)/n,y=lower?0:Y;
  const pt=(t,h,offset)=>lower?v(east+run-t,h,(south+north)/2+offset):v((west+east)/2+offset,h,turn-t);
  for(let i=0;i<n;i++){
   const H=y+(i+1)*dh;
   for(const [thickness,delta,finish] of [[.162,.116,0xb5b2a6],[.035,.0175,0xe3dfd5]]){
    box(...pt((i+.5)*r,H-delta,0),lower?r:1.99,thickness,lower?1.99:r,finish);
   }
   for(const s of [-1,1]){
    if(i%3===0)box(...pt((i+.5)*r,H+.443,s*.918),.037,.886,.037,steel);
   }
  }
  for(const s of [-1,1]){
   strut(pt(0,y+.988,s*.918),pt(n*r,y+n*dh+.988,s*.918),.041,alu);
   strut(pt(0,y-.109,s*.841),pt(n*r,y+n*dh-.109,s*.841),.135,steel);
  }
 }
 for(const X of [west+.154,east-.154])for(const Z of [south-.154,turn+.154]){
  box(X,(Y-.26)/2,Z,.128,Y-.26,.128,steel);
 }
 guard(34.255,19.936,34.255,26.493);
 guard(36.899,19.936,36.899,26.493);
 guard(34.446,26.835,43.887,26.835);
 guard(34.446,29.221,43.887,29.221);
 // Copper-lined return and meeting-room glazing beside the upper flight.
 box(33.928,4.92,23.02,.15,9.84,6.25,0x985237);
 for(let k=0;k<5;k++){
  const z=20.548+k*1.242;
  box(37.093,7.565,z,.021,4.55,1.206,glass);
  box(37.093,7.565,z-.621,.08,4.55,.036,alu);
  if(k===4)box(37.093,7.565,z+.621,.08,4.55,.036,alu);
 }

 // Reading tables and low stacks are representative loose furnishings.
 for(const x of [12.2,16.6,21.8,26.16,31.21,36.94])for(const z of [5.18,22.93]){
  if(z>20&&x>32)continue;
  box(x,base+.724,z,1.22,.061,3.32,0xe7e0d1);
  for(const s of [-1,1])for(const q of [-1,1])box(x+s*.491,base+.34675,z+q*1.411,.05,.6935,.05,steel);
  for(let j=0;j<3;j++)for(const s of [-1,1]){
   box(x+.971*s,base+.22,z+(j-1)*1.026,.431,.44,.455,0x66587a);
   box(x+1.212*s,base+.392,z+(j-1)*1.026,.051,.784,.455,0x66587a);
  }
 }
 for(const x of [6.94,21.86,24.38,26.9])for(const z of [7.1,15.17]){
  box(x,base+.763,z,.066,1.526,4.688,wood);
  for(const s of [-1,1])box(x,base+.763,z+s*2.366,.73,1.526,.044,alu);
  for(let i=0;i<5;i++)for(const q of [-1,1])box(x+q*.1945,base+.134+i*.34,z,.323,.031,4.688,0xe2ded4);
 }
}
