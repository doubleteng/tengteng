// Full, unclipped triangle scene. A median BVH is retained across time changes.
import {Vector3 as V,Box3} from '../../lib/three.module.min.js';
let trees,world;
const A=new V();
function tree([vertices,colors,glass,owners,polished]){
 const ids=new Uint32Array(vertices.length/9),centers=new Float32Array(ids.length*3);
 for(let i=0;i<ids.length;i++){
  ids[i]=i;
  for(let j=0;j<3;j++)centers[i*3+j]=(vertices[i*9+j]+vertices[i*9+j+3]+vertices[i*9+j+6])/3;
 }
 // Partition by estimated ray cost. A single long lintel crossing the room
 // should not determine the split axis for all the glass and hardware nearby.
 const bins=10;
 const boxes=Array.from({length:bins},()=>new Box3()),counts=new Int32Array(bins);
 const left=new Float64Array(bins),joined=new Box3(),dims=new V();
 const triangles=new Float32Array(ids.length*6);
 for(let i=0;i<ids.length;i++)for(let j=0;j<3;j++){
  const a=vertices[i*9+j],b=vertices[i*9+3+j],c=vertices[i*9+6+j];
  triangles[i*6+j]=Math.min(a,b,c);triangles[i*6+3+j]=Math.max(a,b,c);
 }
 const add=(bounds,i)=>{
  bounds.expandByPoint(A.fromArray(triangles,i*6));
  bounds.expandByPoint(A.fromArray(triangles,i*6+3));
 };
 const cost=n=>{
  if(!n)return 0;
  const {x,y,z}=joined.getSize(dims);
  return n*(x*y+y*z+x*z);
 };
 function split(start,end,depth=0){
  const bounds=new Box3(),centroid=new Box3();
  for(let j=start;j<end;j++){
   add(bounds,ids[j]);centroid.expandByPoint(A.fromArray(centers,ids[j]*3));
  }
  if(end-start<=8||depth>=40)return {bounds,start,end};
  let best=Infinity,axis,edge;
  for(let k=0;k<3;k++){
   const lo=centroid.min.getComponent(k),len=centroid.max.getComponent(k)-lo;
   if(len<1e-6)continue;
   counts.fill(0);for(const b of boxes)b.makeEmpty();
   for(let j=start;j<end;j++){
    const i=ids[j],bucket=Math.min(bins-1,Math.floor((centers[i*3+k]-lo)*bins/len));
    counts[bucket]++;add(boxes[bucket],i);
   }
   let n=0;
   joined.makeEmpty();
   for(let i=0;i<bins-1;i++){
    n+=counts[i];joined.union(boxes[i]);left[i]=cost(n);
   }
   n=0;joined.makeEmpty();
   for(let i=bins-1;i>0;i--){
    n+=counts[i];joined.union(boxes[i]);
    const c=cost(n)+left[i-1];
    if(n>0&&n<end-start&&c<best){best=c;axis=k;edge=lo+i*len/bins}
   }
  }
  if(axis==null)return {bounds,start,end};
  let mid=start;
  for(let j=start;j<end;j++)if(centers[ids[j]*3+axis]<edge){
   const tmp=ids[mid];ids[mid++]=ids[j];ids[j]=tmp;
  }
  if(mid===start||mid===end)mid=(start+end)>>>1;
  return {bounds,l:split(start,mid,depth+1),r:split(mid,end,depth+1)};
 }
 // Nearest-first traversal. The current distance bounds the next
 // ray–box interval before descending another branch.
 const root=split(0,ids.length),stack=[];
 return (hit,o,d,inv)=>{
  const ox=o.x,oy=o.y,oz=o.z,dx=d.x,dy=d.y,dz=d.z,ix=inv.x,iy=inv.y,iz=inv.z;
  const interval=node=>{
   const {min,max}=node.bounds;
   const lo=Math.max(0,((ix>0?min.x:max.x)-ox)*ix,((iy>0?min.y:max.y)-oy)*iy,((iz>0?min.z:max.z)-oz)*iz);
   if(lo>=hit.dist)return Infinity;
   return lo<=Math.min(((ix>0?max.x:min.x)-ox)*ix,((iy>0?max.y:min.y)-oy)*iy,((iz>0?max.z:min.z)-oz)*iz)?lo:Infinity;
  };
  let top=0;
  const push=(node,t)=>{if(t<hit.dist){stack[top++]=node;stack[top++]=t}};
  push(root,interval(root));
  while(top){
   const t0=stack[--top],node=stack[--top];
   if(t0>=hit.dist)continue;
   if(node.l){
    const l=interval(node.l),r=interval(node.r);
    if(l<r){push(node.r,r);push(node.l,l)}else{push(node.l,l);push(node.r,r)}
    continue;
   }
   for(let j=node.start;j<node.end;j++){
    const i=ids[j]*9,ax=vertices[i],ay=vertices[i+1],az=vertices[i+2];
    const ex=vertices[i+3]-ax,ey=vertices[i+4]-ay,ez=vertices[i+5]-az;
    const fx=vertices[i+6]-ax,fy=vertices[i+7]-ay,fz=vertices[i+8]-az;
    const px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx;
    const det=ex*px+ey*py+ez*pz;
    if(Math.abs(det)<1e-14)continue;
    const tx=ox-ax,ty=oy-ay,tz=oz-az;
    const u=(tx*px+ty*py+tz*pz)/det;
    if(u<0||u>1)continue;
    const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex;
    const w=(dx*qx+dy*qy+dz*qz)/det;
    if(w<0||w+u>1)continue;
    const t=(fx*qx+fy*qy+fz*qz)/det;
    if(t<.000031623||t>=hit.dist)continue;
    hit.dist=t;hit.p.copy(o).addScaledVector(d,t);
    hit.n.set(ey*fz-ez*fy,ez*fx-ex*fz,ex*fy-ey*fx).normalize();
    hit.color.fromArray(colors,i);hit.glass=glass;hit.unit=owners?.[ids[j]];hit.reflective=polished?.[ids[j]];
   }
  }
 };
}
function nearest(o,d){
 const inv=new V(1/(d.x||1e-30),1/(d.y||1e-30),1/(d.z||1e-30));
 const hit={dist:Infinity,p:new V(),n:new V(),color:new V()};
 for(const visit of trees)visit(hit,o,d,inv);
 if(!isFinite(hit.dist))return null;
 if(hit.n.dot(d)>0)hit.n.negate();
 return hit;
}
// Independent direct/indirect estimates. Direct beam visibility comes from the
// uncut shadow map. Photons estimate sky light and bounced light at receivers.
// Store six oriented irradiance volumes so a bright front face does not also
// brighten the backside of a thin wall.
// The voxel grid encloses the entire building, with padding for filtered
// sampling. Anisotropic grid dimensions let long, shallow plans retain detail.
let openings=[],maxTex=512,lastSun,stored;
function cache(bounds){
 const size=bounds.getSize(new V()),origin=bounds.getCenter(new V());
 const pitch=Math.max(.22,Math.cbrt(size.x*size.y*size.z/690000));
 const cells=size.toArray().map((length,i)=>Math.min(Math.floor(maxTex/[3,2,1][i]),Math.ceil(length/pitch)+8));
 const [nx,ny,nz]=cells,scale=cells.map((n,i)=>(n-8)/size.getComponent(i));
 const data=new Uint8Array(nx*ny*nz*24);
 const weight=Array.from({length:102},(_,i)=>Math.exp(-i/31)*128);
 function deposit(p,n,energy){
  const x=(p.x-origin.x)*scale[0]+nx/2-.5,y=(p.y-origin.y)*scale[1]+ny/2-.5,z=(p.z-origin.z)*scale[2]+nz/2-.5;
  const a=Math.abs(n.x),b=Math.abs(n.y),c=Math.abs(n.z);
  const axis=a>b&&a>c?0:b>c?1:2,base=n.getComponent(axis)<0?ny:0;
  const X=Math.round(x),Y=Math.round(y),Z=Math.round(z);
  for(let k=Z-3;k<=Z+3;k++)for(let j=Y-3;j<=Y+3;j++)for(let i=X-3;i<=X+3;i++){
   const off=n.x*(i-x)+n.y*(j-y)+n.z*(k-z);
   const r2=Math.round(10*((i-x)**2+(j-y)**2+(k-z)**2+off*7*off));
   if(r2>100)continue;
   const at=4*(i+axis*nx+3*nx*(base+j+2*ny*k));
   const w=weight[r2];
   data[at]=Math.min(255,data[at]+Math.round(w*energy.x));
   data[at+1]=Math.min(255,data[at+1]+Math.round(w*energy.y));
   data[at+2]=Math.min(255,data[at+2]+Math.round(w*energy.z));
  }
 }
 return {data,deposit,cells,origin:origin.toArray(),scale:scale.map((s,i)=>s/cells[i])};
}
// A single set of paths per solar vector serves all apertures, cameras and
// sections. Bucket by the actual glazing hit, never by the aimed-at window.
function* run({sun,request,mode=0,progressive}){
 const S=new V(...sun),dots=[],power=[];
 const bounds=new Box3(new V(...world[0]),new V(...world[1]));
 const size=bounds.getSize(new V()),centre=bounds.getCenter(new V());
 const key=sun.join(',')+'/'+mode;
 if(stored&&lastSun===key){postMessage({...stored,request});return}
 const field=cache(bounds),groups=new Map();
 let seed=9723;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function diffuse(n){
  const z=rnd()*2-1,r=Math.sqrt(1-z*z),a=2*Math.PI*rnd();
  return new V(r*Math.cos(a),z,r*Math.sin(a)).add(n).normalize();
 }
 const range=size.length()+5;
 function shoot(target,d,gain,scattered){
  let o=target.clone().addScaledVector(d,-range),inside=false,bounces=0;
  const energy=(scattered?new V(.7,.83,1):new V(1,.86,.57)).multiplyScalar(gain);
  let entry,entryNormal,pool,path,received=false;
  for(let k=0;k<32;k++){
   const hit=nearest(o,d);
   if(!hit)break;
   const {p,n,glass,color}=hit;
   if(glass&&!entry&&bounces===0&&hit.unit>=0&&!openings[hit.unit]?.interior){
    // Only real windows can start a displayed path. Interior diffusers,
    // guardrails and furniture are still part of the transport geometry.
    const owner=hit.unit;
    let group=groups.get(owner);
    if(!group){group={direct:[],sky:[]};groups.set(owner,group)}
    entry=p;entryNormal=n;
    pool=scattered?group.sky:group.direct;
    if(pool.length<(scattered?40:96))path=[];
   }
   if(path&&bounces<=2){
    if(o.distanceToSquared(p)>.000025){
     const start=!path.length&&o.distanceTo(p)>1.9?p.clone().addScaledVector(d,-1.9):o;
     path.push([start,p,bounces]);
    }
    if(!glass&&entryNormal.dot(entry)-entryNormal.dot(p)>.056)received=true;
   }
   if(glass){
    const eta=inside?1.52:1/1.52,c=-d.dot(n),q=1-eta*eta*(1-c*c);
    if(q<0||rnd()<.0426+.9574*(1-c)**5){
     if(p===entry)path=null;
     d.reflect(n);bounces++;
    }else{
     d.multiplyScalar(eta).addScaledVector(n,eta*c-Math.sqrt(q)).normalize();
     inside=!inside;energy.multiplyScalar(.97);
     if(!inside&&mode&&rnd()<mode){d=diffuse(n).negate();bounces++}
    }
   }else{
    if(gain&&(bounces||scattered)){
     field.deposit(p,n,energy);
     if(dots.length<48000){dots.push(...p);power.push(...energy)}
    }
    if(++bounces>=5)break;
    if(hit.reflective&&rnd()<.79)d.reflect(n);
    else d=diffuse(n);
    energy.multiply(color).multiplyScalar(.9);
   }
   o=p.clone().addScaledVector(d,.00015);
  }
  if(path&&received&&path.length>1)pool.push({path,entry});
 }
 function bundles(){
  const lines=[],rgb=[],widths=[],chains=[];
  let sources=0;
  for(const [owner,{direct,sky}] of groups){
   if(!direct.length&&!sky.length)continue;
   const a=openings[owner];
   const area=a.L*a.W,small=a.secondary;
   const density=small?2:Math.max(4,Math.min(20,Math.ceil(1250/mainCount)));
   const before=chains.length;
   for(const pool of [direct,sky]){
    const isSky=pool===sky,chosen=[];
    const limit=isSky?(direct.length?1:Math.min(4,Math.max(1,Math.ceil(density*.3)))):density;
    const radius=Math.max(.014,Math.min(small?.07:.20,Math.sqrt(area/limit)*.22,a?.L*.21||.12,a?.W*.21||.12));
    for(const {path,entry} of pool){
     if(chosen.some(p=>p.distanceToSquared(entry)<radius*radius*1.7))continue;
     const first=lines.length/6;
     for(const [from,to,b] of path){
      if(b>0&&chosen.length>=Math.max(1,Math.floor(limit/4)))break;
      if(from.distanceToSquared(to)<.000025)continue;
      const c=b?[.028,.78,.59]:isSky?[.16,.62,1]:[1,.49,.046];
      lines.push(...from,...to);rgb.push(...c,...c);
      widths.push(radius*(b?.31:isSky?.46:1),b?2:isSky?1:0);
     }
     if(lines.length/6-first<2){
      lines.length=rgb.length=6*first;widths.length=2*first;continue;
     }
     chains.push([first,lines.length/6,...entry,owner]);
     chosen.push(entry);
     if(chosen.length>=limit)break;
    }
   }
   if(chains.length>before)sources++;
  }
  return {bins:[[dots,power,1],[lines,rgb,0]],widths,chains,sources};
 }
 const mainCount=Math.max(1,openings.filter(a=>!a.secondary).length);
 const area=openings.reduce((s,a)=>a.secondary?s:s+a.L*a.W,0);
 const sources=openings.map(a=>{
  const base=new V(...a.origin),x=new V(...a.axis),n=new V(...a.normal);
  const z=new V().crossVectors(x,n),extra=a.secondary;
  const count=a.interior?0:extra?Math.max(6,Math.min(28,Math.round(6+4*Math.sqrt(a.L*a.W)))):Math.max(48,Math.min(3400,Math.round(14000*a.L*a.W/area)));
  const gain=extra?Math.min(.15,a.L*a.W*.53/count):Math.min(.48,Math.max(.016,a.L*a.W*1.65/count));
  return {a,base,x,n,z,count,gain,extra};
 });
 // Show a whole-building preview before refining the sun and indirect sky
 // solution. Both passes traverse the uncut building, using the actual glass.
 for(let pass=0;pass<2;pass++){
  for(const {a,base,x,n,z,count,gain,extra} of sources){
   const cosine=n.dot(S),quick=Math.min(count,extra?3:12);
   for(let i=pass?quick:0;i<(pass?count:quick);i++){
    if(i===quick||i%160===0)yield;
    const skylight=i%3===0||cosine<=0;
    const d=skylight?diffuse(n):S.clone();
    if(d.y<=0)continue;
    const t=(((i+.5)*.61803398875)%1-.5)*a.L*.96;
    const pt=base.clone().addScaledVector(x,t).addScaledVector(z,(rnd()-.5)*a.W*.96);
    shoot(pt,d.negate(),gain*(skylight?(cosine<=0?.28:.65):cosine),skylight);
   }
  }
  if(!pass&&progressive){
   const preview=bundles();preview.bins[0]=null;
   postMessage({request,preview:true,...preview});yield;
  }
 }
 const U=new V(S.z,0,-S.x);
 if(U.lengthSq()<1e-9)U.set(1,0,0);
 U.normalize();
 const V0=new V().crossVectors(S,U),extent=n=>Math.abs(n.x)*size.x+Math.abs(n.y)*size.y+Math.abs(n.z)*size.z;
 const sw=extent(U),sh=extent(V0);
 for(let j=0;j<60;j++)for(let i=0;i<80;i++){
  if(i===0)yield;
  const target=centre.clone().addScaledVector(U,sw*((i+rnd())/80-.5)).addScaledVector(V0,sh*((j+rnd())/60-.5));
  const skylight=i%4===0;
  const d=skylight?diffuse(new V(0,1,0)):S.clone();
  shoot(target,d.negate(),skylight?.022:.046,skylight);
 }
 lastSun=key;
 stored={...bundles(),cells:field.cells,origin:field.origin,scale:field.scale};
 postMessage({...stored,request,light:field.data},[field.data.buffer]);
}
let generation=0;
self.onmessage=({data})=>{
 const token=++generation;
 if(data.meshes){
  trees=data.meshes.map(tree);world=data.box;openings=data.openings||[];maxTex=data.maxTex||512;lastSun=null;stored=null;
  return;
 }
 const job=run(data);
 function resume(){
  if(token!==generation)return;
  const start=performance.now();
  while(!job.next().done){
   if(data.progressive&&performance.now()-start>35){setTimeout(resume,0);return}
  }
 }
 resume();
};
