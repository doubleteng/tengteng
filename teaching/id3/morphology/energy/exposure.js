import * as T from '../../lib/three.module.min.js';
import {v} from './fabric.js?v=build6';
// A broad phase over installed part bounds, then an exact intersection against
// candidate triangles. The display clip and exploded transforms never enter here.
export function directExposure(f){
 let nodes;
 function tree(parts){
  const bounds=new T.Box3();
  for(const item of parts)bounds.union(item.bounds);
  if(parts.length<14)return {bounds,parts};
  const extent=bounds.getSize(v()),k=extent.x>extent.y&&extent.x>extent.z?'x':extent.z>extent.y?'z':'y';
  parts.sort((a,b)=>a.center[k]-b.center[k]);
  const h=parts.length>>>1;
  return {bounds,left:tree(parts.slice(0,h)),right:tree(parts.slice(h))};
 }
 const ray=new T.Ray(),local=new T.Ray(),a=v(),b=v(),c=v(),hit=v(),matrix=new T.Matrix4();
 function blocked(node,unit){
  if(!ray.intersectsBox(node.bounds))return false;
  if(!node.parts)return blocked(node.left,unit)||blocked(node.right,unit);
  for(const {bounds,p} of node.parts){
   if(p.u===unit||!ray.intersectsBox(bounds))continue;
   local.copy(ray).applyMatrix4(matrix.copy(p.m).invert());
   if(!local.intersectsBox(p.g.boundingBox))continue;
   if(p.g.isBoxGeometry||p.g.type==='BoxGeometry')return true;
   const attr=p.g.attributes.position,idx=p.g.index;
   for(let i=0;i<(idx?idx.count:attr.count);i+=3){
    a.fromBufferAttribute(attr,idx?idx.getX(i):i);
    b.fromBufferAttribute(attr,idx?idx.getX(i+1):i+1);
    c.fromBufferAttribute(attr,idx?idx.getX(i+2):i+2);
    if(local.intersectTriangle(a,b,c,false,hit))return true;
   }
  }
  return false;
 }
 return (unit,sun,N=7)=>{
  if(sun.dot(unit.normal)<=0||sun.y<=0)return {fraction:0,sample:null};
  if(!nodes)nodes=tree(f.parts.filter(p=>!p.glazed).map(p=>{
   if(!p.g.boundingBox)p.g.computeBoundingBox();
   const bounds=p.g.boundingBox.clone().applyMatrix4(p.m);
   return {bounds,center:bounds.getCenter(v()),p};
  }));
  let lit=0,sample=null,best=Infinity;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const x=((i+.5)/N-.5)*unit.L*.92,z=((j+.5)/N-.5)*unit.W*.92;
   const pt=unit.at(x,unit.pvFace+.002,z);
   ray.set(pt,sun);
   if(blocked(nodes,unit))continue;
   lit++;
   if(x*x+z*z<best){sample=pt;best=x*x+z*z}
  }
  return {fraction:lit/N/N,sample};
 };
}
