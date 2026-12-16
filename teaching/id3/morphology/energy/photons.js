// Full, unclipped triangle scene. A median BVH is retained across time changes.
import {Vector3 as V,Ray,Box3} from '../../lib/three.module.min.js';
let trees,world;
const point=new V(),A=new V(),B=new V(),C=new V(),ray=new Ray();
function tree([vertices,colors,glass,owners,polished]){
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
   hit.color.fromArray(colors,i);hit.glass=glass;hit.unit=owners?.[ids[j]];hit.reflective=polished?.[ids[j]];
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
// Independent direct/indirect estimates. Direct beam visibility comes from the
// uncut shadow map. Photons estimate sky light and bounced light at receivers.
// Store six oriented irradiance volumes so a bright front face does not also
// brighten the backside of a thin wall.
const cells=72, half=11, stride=cells*3;
function cache(O){
 const data=new Uint8Array(cells**3*6*4),scale=cells/(2*half);
 const weight=Array.from({length:171},(_,i)=>Math.exp(-i/49)*.31);
 function deposit(p,n,energy){
  const x=(p.x-O.x+half)*scale-.5,y=(p.y-O.y+half)*scale-.5,z=(p.z-O.z+half)*scale-.5;
  if(Math.min(x,y,z)<0||Math.max(x,y,z)>=cells-1)return;
  const a=Math.abs(n.x),b=Math.abs(n.y),c=Math.abs(n.z);
  const axis=a>b&&a>c?0:b>c?1:2,base=(n.getComponent(axis)<0?cells:0);
  for(let i=Math.max(0,Math.round(x)-4);i<=Math.min(cells-1,Math.round(x)+4);i++)
   for(let j=Math.max(0,Math.round(y)-4);j<=Math.min(cells-1,Math.round(y)+4);j++)
    for(let k=Math.max(0,Math.round(z)-4);k<=Math.min(cells-1,Math.round(z)+4);k++){
     // Spread light along the receiving surface, with narrow normal support.
     const off=n.x*(i-x)+n.y*(j-y)+n.z*(k-z);
     const r2=Math.round(10*((i-x)**2+(j-y)**2+(k-z)**2+off*7*off));
     if(r2>170)continue;
     const at=4*(i+axis*cells+stride*(base+j+2*cells*k));
     const w=weight[r2]*255;
     data[at]=Math.min(255,data[at]+Math.round(w*energy.x));
     data[at+1]=Math.min(255,data[at+1]+Math.round(w*energy.y));
     data[at+2]=Math.min(255,data[at+2]+Math.round(w*energy.z));
    }
 }
 return {data,deposit};
}
function run({origin,axis,normal,sun,L,W,cut,request,unitId,mode}){
 const O=new V(...origin),X=new V(...axis),N=new V(...normal),S=new V(...sun);
 const Z=new V().crossVectors(X,N),dots=[],power=[],lines=[],rgb=[],field=cache(O);
 const slice=Math.abs(N.z)>.8?'x':'z',direct=[],sky=[];
 let seed=9723;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function diffuse(n){
  const z=rnd()*2-1,r=Math.sqrt(1-z*z),a=2*Math.PI*rnd();
  return new V(r*Math.cos(a),z,r*Math.sin(a)).add(n).normalize();
 }
 const size=world?new V(...world[1]).sub(new V(...world[0])):new V(30,10,30);
 const centre=world?new V(...world[0]).addScaledVector(size,.5):O;
 const beamU=new V(S.z,0,-S.x).normalize(),beamV=new V().crossVectors(S,beamU);
 const extent=n=>Math.abs(n.x)*size.x+Math.abs(n.y)*size.y+Math.abs(n.z)*size.z;
 const sw=extent(beamU),sh=extent(beamV);
 function shoot(target,d,global,scattered){
  let o=target.clone().addScaledVector(d,-(size.length()+25)),inside=false,bounces=0,through=false,entered=false;
  const col=scattered?new V(.7,.83,1):new V(1,.86,.57);
  const cos=Math.max(0,-d.dot(N));
  const energy=col.multiplyScalar(global?.066:Math.min(.16,Math.max(.011,L*W*.014))*(scattered?.48:cos));
  const path=[];
  let dist=Infinity;
  for(let k=0;k<28;k++){
   const hit=nearest(o,d);
   if(!hit)break;
   const {p,n,glass,color}=hit;
   if(!global&&cut!=null)path.push([o,p,bounces]);
   const relative=p.clone().sub(O),depth=relative.dot(N);
   if(glass&&(hit.unit===unitId&&unitId!=null||Math.abs(depth)<.35&&Math.abs(relative.dot(X))<L/2+.005&&Math.abs(relative.dot(Z))<W/2+.005)){
    entered=true;
    dist=Math.min(dist,Math.abs(p[slice]-(cut??O[slice])));
   }
   if(entered&&depth<-.12)through=true;
   if(glass){
    const eta=inside?1.52:1/1.52,c=-d.dot(n),q=1-eta*eta*(1-c*c);
    if(q<0||rnd()<.0426+.9574*(1-c)**5){d.reflect(n);bounces++}
    else {
     d.multiplyScalar(eta).addScaledVector(n,eta*c-Math.sqrt(q)).normalize();
     inside=!inside;energy.multiplyScalar(.97);
     // Etched glass, channel-glass insulation and translucent diffusers.
     if(!inside&&mode&&rnd()<mode){d=diffuse(n).negate();bounces++}
    }
   }else{
    if((bounces||scattered)&&relative.lengthSq()<250&&(global||entered)){
     field.deposit(p,n,energy);
     dots.push(...p);power.push(...energy);
    }
    if(++bounces>=5)break;
    if(hit.reflective&&rnd()<.79)d.reflect(n);
    else d=diffuse(n);
    energy.multiply(color).multiplyScalar(.9);
   }
   o=p.clone().addScaledVector(d,.00015);
  }
  if(!through||!path.length||global)return;
  (scattered?sky:direct).push({path,dist});
 }
 // A stratified parallel beam over the entire building plus importance samples
 // at the actual aperture. Never start the beam on the inside of a shade.
 for(let i=0;i<5760;i++){
  const global=i%4===0,scattered=!global&&i%4===1;
  const d=(scattered?diffuse(N):S.clone()).negate();
  if(!global&&(d.dot(N)>=0||d.y>=0))continue;
  const target=global?centre.clone().addScaledVector(beamU,sw*((i/4%40+rnd())/40-.5)).addScaledVector(beamV,sh*((Math.floor(i/160)+rnd())/36-.5)):
   O.clone().addScaledVector(X,(rnd()-.5)*L*.95).addScaledVector(Z,(rnd()-.5)*W*.95);
  shoot(target,d,global,scattered);
 }
 // Keep rays nearest the section. Segment ends are the actual scene hits.
 for(const pool of [direct,sky]){
  const chosen=[];
  for(const {path} of pool.sort((a,b)=>a.dist-b.dist)){
   const at=path.find(([a,b])=>b.distanceTo(O)<.6*Math.hypot(L,W)+.1);
   if(!at||chosen.some(p=>p.distanceTo(at[1])<Math.min(L*.13,.31)))continue;
   chosen.push(at[1]);
   for(const [start,end,j] of path){
    const from=start.clone(),to=end.clone();
    if(from.distanceTo(O)>16&&to.distanceTo(O)>16)continue;
    if(from.distanceTo(O)>16)from.sub(to).setLength(4).add(to);
    if(to.distanceTo(O)>16)to.sub(from).setLength(8).add(from);
    const c=j?[.006,.52,.38]:pool===sky?[.065,.47,.94]:[1,.36,.01];
    from[slice]=to[slice]=cut+.045;
    if(from.distanceToSquared(to)>1e-8){lines.push(...from,...to);rgb.push(...c,...c)}
    if(j>=2||end.distanceTo(O)>16)break;
   }
   if(chosen.length>=(pool===direct?4:2))break;
  }
 }
 postMessage({request,bins:[[dots,power,1],[lines,rgb,0]],light:field.data,cells,half,origin},[field.data.buffer]);
}
self.onmessage=({data})=>{if(data.meshes){trees=data.meshes.map(tree);world=data.box;}else run(data)};
