import * as T from '../../lib/three.module.min.js';
import {v,steel,alu,glass,white} from './fabric.js';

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
   u=f.aperture('Coffer skylight',mid.x,at.y+b.min.y,mid.z,size.x,size.z,0,{layers:['Concrete coffer and curb','Diffuser','Roof dome','Solar screen']});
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
   u.B(0,-.175,0,2,.028,2,glass,-1);
  }else if(!yale&&name==='Daylight monitor · glass'&&size.z>size.x){
   const centers=monitors.filter(r=>mid.z>=r.min.z&&mid.z<=r.max.z).map(r=>r.getCenter(v()).x);
   const center=centers.reduce((a,b)=>Math.abs(mid.x-a)<Math.abs(mid.x-b)?a:b);
   const angle=mid.x>center?-Math.PI/2:Math.PI/2;
   u=f.aperture('Monitor side light',...mid,size.y,size.z,angle,{reach:8,layers:['Monitor framing','Glazing seat','Inner lite','Pressure strip']});
   c=glass;layer=3;
   for(const s of [-1,1]){
    u.B(0,-.054,s*(size.z/2-.019),size.y,.068,.038,steel,1);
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
