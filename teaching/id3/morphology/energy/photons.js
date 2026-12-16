// Full, unclipped triangle scene. A median BVH is retained across time changes.
import {Vector3 as V,Ray,Box3} from '../../lib/three.module.min.js';
let trees,world;
const point=new V(),A=new V(),B=new V(),C=new V(),ray=new Ray();
function tree([vertices,colors,glass]){
 const ids=new Uint32Array(vertices.length/9),centers=new Float32Array(ids.length*3);
 for(let i=0;i<ids.length;i++){
  ids[i]=i;
  for(let j=0;j<3;j++)centers[i*3+j]=(vertices[i*9+j]+vertices[i*9+j+3]+vertices[i*9+j+6])/3;
 }
 function split(start,end){
  const bounds=new Box3();
  for(let i=start;i<end;i++)for(let j=0;j<9;j+=3)bounds.expandByPoint(A.fromArray(vertices,ids[i]*9+j));
  if(end-start<=12)return {bounds,start,end};
  const e=bounds.getSize(A),k=e.x>e.y&&e.x>e.z?0:e.y>e.z?1:2;
  const mid=(start+end)>>>1;
  let lo=start,hi=end-1;
  while(lo<hi){
   let a=lo,b=hi,p=centers[ids[(lo+hi)>>>1]*3+k];
   while(a<=b){
    while(centers[ids[a]*3+k]<p)a++;
    while(centers[ids[b]*3+k]>p)b--;
    if(a<=b){const t=ids[a];ids[a++]=ids[b];ids[b--]=t}
   }
   if(mid<=b)hi=b;else if(mid>=a)lo=a;else break;
  }
  return {bounds,l:split(start,mid),r:split(mid,end)};
 }
 const root=split(0,ids.length);
 return function walk(hit,node=root){
  if(!ray.intersectBox(node.bounds,point)||!node.bounds.containsPoint(ray.origin)&&point.distanceToSquared(ray.origin)>hit.dist)return;
  if(node.l){walk(hit,node.l);walk(hit,node.r);return}
  for(let j=node.start;j<node.end;j++){
   const i=ids[j]*9;
   if(!ray.intersectTriangle(A.fromArray(vertices,i),B.fromArray(vertices,i+3),C.fromArray(vertices,i+6),false,point))continue;
   const d=point.distanceToSquared(ray.origin);
   if(d<1e-9||d>=hit.dist)continue;
   hit.dist=d;hit.p.copy(point);hit.n.crossVectors(B.sub(A),C.sub(A)).normalize();
   hit.color.fromArray(colors,i);hit.glass=glass;
  }
 };
}
function nearest(o,d){
 ray.set(o,d);
 const hit={dist:Infinity,p:new V(),n:new V(),color:new V()};
 for(const visit of trees)visit(hit);
 if(!isFinite(hit.dist))return null;
 if(hit.n.dot(d)>0)hit.n.negate();
 return hit;
}
function run({origin,axis,normal,sun,L,W,cut,request}){
 const O=new V(...origin),X=new V(...axis),N=new V(...normal),S=new V(...sun);
 const Z=new V().crossVectors(X,N),dots=[],power=[],lines=[],rgb=[];
 let seed=9723,shown=0,sky=0;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function diffuse(n){
  const z=rnd()*2-1,r=Math.sqrt(1-z*z),a=2*Math.PI*rnd();
  return new V(r*Math.cos(a),z,r*Math.sin(a)).add(n).normalize();
 }
 function shoot(start,dir,global,scattered){
  let o=start,d=dir,inside=false,bounces=0,passed=false;
  const energy=new V(1,.86,.54).multiplyScalar(global?.028:scattered?.006:.029);
  const path=[];const incoming=dir.clone();
  for(let k=0;k<22;k++){
   const hit=nearest(o,d);
   if(!hit)break;
   const {p,n,glass,color}=hit;
   if(!global&&cut!=null)path.push([o,p,bounces]);
   if(p.distanceToSquared(O)<.25*(L*L+W*W)+.08)passed=true;
   if(glass){
    const eta=inside?1.52:1/1.52,c=-d.dot(n),q=1-eta*eta*(1-c*c);
    if(q<0||rnd()<.043+.957*(1-c)**5){d.reflect(n);bounces++}
    else {d.multiplyScalar(eta).addScaledVector(n,eta*c-Math.sqrt(q)).normalize();inside=!inside;energy.multiplyScalar(.94)}
   }else{
    if((cut==null||p.z<=cut)&&p.distanceToSquared(O)<225&&(bounces||!global&&passed)){
     dots.push(...p.clone().addScaledVector(n,.009));power.push(...energy);
    }
    if(++bounces>=4)break;
    const metal=color.x<.37&&color.z>color.x&&Math.abs(color.y-color.z)<.11;
    if(metal&&rnd()<.61)d.reflect(n);
    else d=diffuse(n);
    energy.multiply(color).multiplyScalar(.88);
   }
   o=p.clone().addScaledVector(d,.00015);
  }
  if(global||!passed||!path.length||path.every(([a,b])=>b.distanceTo(O)>.5*Math.hypot(L,W)))return;
  const through=path.some(([a,b])=>b.clone().sub(O).dot(N)<-.18&&b.distanceTo(O)<13);
  if(!through||scattered&&sky>=2||!scattered&&shown>=5)return;
  if(scattered)sky++;else shown++;
  for(const [a,b,j] of path){
   let from=a.clone(),to=b.clone();
   if(from.distanceTo(O)>14&&to.distanceTo(O)>14)continue;
   if(from.distanceTo(O)>14)from=to.clone().addScaledVector(incoming,-4);
   if(to.distanceTo(O)>14)break;
   const c=j||scattered?[.008,.42,.36]:[1,.39,.012];
   lines.push(from.x,from.y,cut+.06,to.x,to.y,cut+.06);rgb.push(...c,...c);
   if(j>=2)break;
  }
 }
 for(let i=0;i<6400;i++){
  const global=i%3===0,scattered=!global&&i%5===0;
  const d=(scattered?diffuse(N):S.clone()).negate();
  if(!global&&(d.dot(N)>=0||d.y>=0))continue;
  const target=O.clone().addScaledVector(X,(rnd()-.5)*(global?30:L*.92)).addScaledVector(Z,(rnd()-.5)*(global?30:W*.91));
  if(global&&world)target.set(...world[0].map((v,k)=>v+rnd()*(world[1][k]-v)));
  else if(global)target.y+=(rnd()-.5)*12;
  shoot(target.addScaledVector(d,-420),d,global,scattered);
 }
 postMessage({request,bins:[[dots,power,1],[lines,rgb,0]]});
}
self.onmessage=({data})=>{if(data.meshes){trees=data.meshes.map(tree);world=data.box;}else run(data)};
