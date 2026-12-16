import * as T from '../../lib/three.module.min.js';
import {v,steel,alu,glass,seal,wood} from './fabric.js?v=site5';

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
  let u=null,c=/glass|lite|^Facade glazing$|^Glazing line at/i.test(name)?glass:color,layer=0;
  if(name==='Roof light cap'){
   u=f.aperture('Coffer skylight',mid.x,at.y+b.min.y,mid.z,size.x,size.z,0,{floor:11.40,layers:['Concrete coffer and curb','Layered diffuser','Polycarbonate dome','Exterior louvers']});
   c=glass;layer=3;
   // 2025 polycarbonate replacement. Match the inner shell to the imported
   // dome profile, allowing a perimeter air space between the two skins.
   const reduction=v((size.x-.091)/size.x,(size.y-.052)/size.y,(size.z-.091)/size.z);
   const center=b.getCenter(v());center.y=b.min.y;
   f.solid(g,glass,at.clone().add(center).sub(center.clone().multiply(reduction)),reduction,undefined,u,2.5,false);
   for(const sign of [-1,1]){
    u.B(sign*1.005,-.035,0,.062,.068,2.08,steel,1);
    u.B(0,-.035,sign*1.005,1.948,.068,.062,steel,1);
    for(const s of [-1,1]){
     u.B(sign*.978,.22,s*.971,.04,.44,.04,alu,4);
     u.bolt(sign*.978,.47,s*.971,.124);
    }
    u.B(sign*.978,.446,0,.05,.05,2,steel,4);
   }
   for(let n=-4;n<=4;n++)f.box(mid.x+n*.204,u.origin.y+.526,mid.z,.036,.208,1.91,alu,.42,u,4);
   // Laylight tray with removable attenuation film and lower diffuser.
   for(const [level,thickness] of [[-.169,.006],[-.182,.0005],[-.194,.006]])u.B(0,level,0,1.937,thickness,1.937,glass,-1);
   for(const sign of [-1,1]){
    u.B(sign*.964,-.1815,0,.009,.019,1.937,seal,-1);
    u.B(0,-.1815,sign*.964,1.919,.019,.009,seal,-1);
   }
   for(const sign of [-1,1]){
    u.B(sign*.981,-.135,0,.025,.132,1.987,alu,-1);
    u.B(0,-.135,sign*.981,1.937,.132,.025,alu,-1);
    u.B(sign*.963,-.2,0,.048,.006,1.937,steel,-1);
    u.B(0,-.2,sign*.963,1.878,.006,.048,steel,-1);
    u.B(0,.501,sign*.972,1.934,.061,.034,alu,4);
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
   u.B(up*(size.y/2+.018),.083,0,.032,.166,width,alu,4);
   u.B(up*(size.y/2-.021),.158,0,.046,.016,width,steel,4);
   u.B(-up*(size.y/2+.016),.058,0,.028,.116,width,alu,1);
   u.B(-up*(size.y/2+.045),.109,0,.03,.014,width,alu,1);
   for(const s of [-1,1]){
    u.B(0,-.062,s*(width/2-.019),size.y,.052,.038,steel,1);
    u.B(0,.0405,s*(width/2-.019),size.y,.009,.038,0x273032,3.75);
    u.B(0,.061,s*(width/2-.019),size.y,.032,.038,alu,4);
    for(const r of [-1,1])u.bolt(r*size.y*.41,.077,s*(width/2-.019),.12,.014);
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
function galleryInterior({box}){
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
 // Oak sills and subdivided glazing at the long faces of the courts.
 for(const i of [1,2,5,6,7])for(const side of [-1,1]){
  const x=(i+.5)*module,z=3*module+side*module;
  box(x,base+.35,z,module-.49,.70,.18,wood);
  box(x,base+1.86,z,module-.49,2.32,.018,glass);
  box(x,base+3.115,z,module-.49,.19,.18,wood);
  for(const s of [-1,1])box(x+s*(module/2-.29),base+1.86,z+.057,.09,2.32,.096,wood);
 }
}
function readingInterior({box}){
 const base=5.29;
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
  for(let i=0;i<5;i++)box(x,base+.134+i*.34,z,.712,.031,4.688,0xe2ded4);
 }
}
