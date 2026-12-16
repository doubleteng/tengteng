import * as T from '../../lib/three.module.min.js';
import {v,steel,alu,glass,white} from './fabric.js?v=precision3';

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
  let u=null,c=/glass|lite/i.test(name)?glass:color,layer=0;
  if(name==='Roof light cap'){
   u=f.aperture('Coffer skylight',mid.x,at.y+b.min.y,mid.z,size.x,size.z,0,{layers:['Concrete coffer and curb','Layered diffuser','Polycarbonate dome','Exterior louvers']});
   c=glass;layer=3;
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
   // Three optical sheets sit in one continuous perimeter tray below the dome.
   for(const level of [-.171,-.183,-.195])u.B(0,level,0,1.937,.004,1.937,glass,-1);
   for(const sign of [-1,1]){
    u.B(sign*.981,-.135,0,.025,.132,1.987,alu,-1);
    u.B(0,-.135,sign*.981,1.937,.132,.025,alu,-1);
    u.B(sign*.963,-.2,0,.048,.006,1.937,steel,-1);
    u.B(0,-.2,sign*.963,1.878,.006,.048,steel,-1);
    u.B(0,.501,sign*.972,1.934,.061,.034,alu,4);
   }
  }else if(!yale&&name==='Daylight monitor · glass'&&size.z>size.x){
   const centers=monitors.filter(r=>mid.z>=r.min.z&&mid.z<=r.max.z).map(r=>r.getCenter(v()).x);
   const center=centers.reduce((a,b)=>Math.abs(mid.x-a)<Math.abs(mid.x-b)?a:b);
   const angle=mid.x>center?-Math.PI/2:Math.PI/2;
   u=f.aperture('Monitor side light',...mid,size.y,size.z,angle,{reach:8,layers:['Monitor trimmer and mullions','Inner and outer lites','Pressure strip','Head flashing']});
   c=glass;layer=3;
   const up=angle>0?1:-1;
   u.B(up*(size.y/2+.018),.083,0,.032,.166,size.z,alu,4);
   u.B(up*(size.y/2-.021),.158,0,.046,.016,size.z,steel,4);
   u.B(-up*(size.y/2+.016),.058,0,.028,.116,size.z,alu,1);
   u.B(-up*(size.y/2+.045),.109,0,.03,.014,size.z,alu,1);
   for(const s of [-1,1]){
    u.B(0,-.062,s*(size.z/2-.019),size.y,.052,.038,steel,1);
    u.B(0,.0405,s*(size.z/2-.019),size.y,.009,.038,0x273032,3.75);
    u.B(0,.061,s*(size.z/2-.019),size.y,.032,.038,alu,4);
    for(const r of [-1,1])u.bolt(r*size.y*.41,.077,s*(size.z/2-.019),.12,.014);
   }
  }
  const part=f.solid(g,c,at,undefined,undefined,u,layer,Math.max(...size)>.13);
  if(name==='Monitor outer lite'&&size.x<size.z)skins.push({part,mid});
 }
 for(const {part,mid} of skins){
  const u=f.units.find(u=>Math.abs(mid.z-u.origin.z)<.01&&Math.abs(mid.x-u.origin.x)<.06);
  if(!u)continue;
  part.u=u;part.layer=mid.clone().sub(u.origin).dot(u.normal)>0?3.5:2;
  u.parts.push(part);
 }
}
