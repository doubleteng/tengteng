import {Vector2,Vector3,ShapeUtils} from '../../lib/three.module.min.js';

// A cap closes the positive half of a solid. Coordinates stay in the same
// local frame as its source vertices, with winding toward the discarded side.
export function capGeometry(geometry,plane){
 const pos=geometry.attributes.position;
 if(!pos?.count)return [];
 if(!geometry.boundingBox)geometry.computeBoundingBox();
 const {min,max}=geometry.boundingBox;
 const n=plane.normal.clone(),len=n.length();
 if(!len)return [];
 n.divideScalar(len);
 const c=plane.constant/len,size=max.clone().sub(min);
 const extent=Math.max(size.x,size.y,size.z);
 if(!extent)return [];
 const reach=Math.abs(n.x)*size.x+Math.abs(n.y)*size.y+Math.abs(n.z)*size.z;
 const mid=min.dot(n)+size.dot(n)*.5+c;
 const tol=reach*1e-7;
 if(Math.abs(mid)>=reach*.5-tol)return [];
 const eps=extent*1e-7;
 const distance=p=>{const d=p.dot(n)+c;return Math.abs(d)<=tol?0:d};
 // Project onto the best-conditioned coordinate pair, oriented to -normal.
 const main=Math.abs(n.x)>Math.abs(n.y)?0:1;
 const k=Math.abs(n.z)>Math.abs(n.getComponent(main))?2:main;
 const x=(k+(n.getComponent(k)>0?2:1))%3,y=3-k-x;
 const project=p=>{
  p.addScaledVector(n,-p.dot(n)-c);
  const v=new Vector2(p.getComponent(x)-min.getComponent(x),p.getComponent(y)-min.getComponent(y));
  v.p=p;return v;
 };
 const out=[];
 function emit(a,b,d){
  const cross=(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x);
  if(Math.abs(cross)<=eps*eps)return;
  if(cross<0)[b,d]=[d,b];
  out.push(a.p.x,a.p.y,a.p.z,b.p.x,b.p.y,b.p.z,d.p.x,d.p.y,d.p.z);
 }

 // Most members are scaled boxes. Use just the twelve real edges, avoiding
 // triangle diagonals and loop assembly. Baked rotations use the general path.
 if(geometry.type==='BoxGeometry'&&pos.count===24){
  const p=new Vector3();
  let aligned=true;
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i);
   if((p.x!==min.x&&p.x!==max.x)||(p.y!==min.y&&p.y!==max.y)||(p.z!==min.z&&p.z!==max.z)){
    aligned=false;break;
   }
  }
  if(aligned){
   const corners=[],dist=[],loop=[];
   for(let i=0;i<8;i++){
    const v=new Vector3(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z);
    corners[i]=v;dist[i]=distance(v);
    if(!dist[i])loop.push(project(v.clone()));
    for(let bit=1;bit<8;bit*=2)if(i&bit){
     const j=i^bit;
     if(dist[i]*dist[j]<0)loop.push(project(v.clone().lerp(corners[j],dist[i]/(dist[i]-dist[j]))));
    }
   }
   const center=new Vector2();
   for(const a of loop)center.add(a);
   center.divideScalar(loop.length);
   const angle=a=>Math.atan2(a.y-center.y,a.x-center.x);
   loop.sort((a,b)=>angle(a)-angle(b));
   for(let i=2;i<loop.length;i++)emit(loop[0],loop[i-1],loop[i]);
   return out;
  }
 }

 // Weld coincident edge hits across duplicated normals, UV seams and triangle
 // soups. Search adjacent cells so rounding cannot break a contour at a seam.
 const buckets=new Map(),nodes=[],edges=new Map();
 function node(p){
  const a=project(p);
  const key=Math.floor(a.x/eps)*10000004+Math.floor(a.y/eps);
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   const near=buckets.get(key+u*10000004+v);
   if(near)for(const b of near)if(b.distanceToSquared(a)<=eps*eps)return b;
  }
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(a);
  a.id=nodes.length;a.neighbours=[];nodes.push(a);return a;
 }
 const crossing=1,positive=2,negative=4,flat=8;
 function segment(a,b,kind){
  if(a===b)return;
  const key=a.id<b.id?a.id+','+b.id:b.id+','+a.id;
  const edge=edges.get(key);
  if(edge)edge.flags|=kind;
  else edges.set(key,{a,b,flags:kind});
 }
 const index=geometry.index,count=index?index.count:pos.count;
 const points=[new Vector3(),new Vector3(),new Vector3()],d=[0,0,0];
 for(let i=0;i+2<count;i+=3){
  let plus=false,minus=false;
  for(let j=0;j<3;j++){
   points[j].fromBufferAttribute(pos,index?index.getX(i+j):i+j);
   d[j]=distance(points[j]);
   if(d[j]>0)plus=true;
   if(d[j]<0)minus=true;
  }
  if(plus&&minus){
   const ends=[];
   for(let j=0;j<3;j++){
    const h=(j+1)%3;
    if(!d[j])ends.push(node(points[j].clone()));
    else if(d[j]*d[h]<0)ends.push(node(points[j].clone().lerp(points[h],d[j]/(d[j]-d[h]))));
   }
   segment(ends[0],ends[1],crossing);
  }else{
   // A coincident edge only cuts material when its neighbours straddle
   // the plane or when it closes a cut next to a coplanar shoulder.
   for(let j=0;j<3;j++){
    const h=(j+1)%3;
    if(!d[j]&&!d[h])segment(node(points[j].clone()),node(points[h].clone()),plus?positive:minus?negative:flat);
   }
  }
 }
 for(const {a,b,flags} of edges.values()){
  const cut=!!(flags&crossing)||!!(flags&positive&&flags&negative);
  if(!cut&&!(flags&flat&&flags&(positive|negative)))continue;
  const f={from:a,to:b,cut},r={from:b,to:a,cut};
  f.rev=r;r.rev=f;
  a.neighbours.push(f);b.neighbours.push(r);
 }
 // Walk bounded faces with material to the left of each directed edge. At a
 // shared vertex this separates cycles instead of stitching two solids.
 for(const a of nodes){
  const adj=a.neighbours,angle=e=>Math.atan2(e.to.y-a.y,e.to.x-a.x);
  if(adj.length>2)adj.sort((b,d)=>angle(b)-angle(d));
  for(let i=0;i<adj.length;i++)adj[i].rev.next=adj[(i+adj.length-1)%adj.length];
 }
 const loops=[];
 for(const a of nodes)for(const start of a.neighbours){
  if(start.used)continue;
  const ring=[];let e=start,cut=false;
  do{
   e.used=true;cut||=e.cut;ring.push(e.from);e=e.next;
  }while(e!==start);
  if(ring.length<3)continue;
  const area=ShapeUtils.area(ring);
  if(area>eps*eps)loops.push({ring,area,cut,depth:0,holes:[]});
 }
 // Nest rings by containment instead of trusting imported face orientations.
 // A depth-two island in a void gets its own cap.
 function contains(poly,p){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const a=poly[i],b=poly[j];
   if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
  }
  return inside;
 }
 loops.sort((a,b)=>b.area-a.area);
 for(let i=0;i<loops.length;i++){
  const loop=loops[i];
  for(let j=i-1;j>=0;j--){
   const parent=loops[j];
   if(parent.area<=loop.area)continue;
   // A shoulder and the section beside it share an edge. Test a vertex
   // away from that common boundary to avoid turning one into a hole.
   const probe=loop.ring.find(a=>!parent.ring.includes(a));
   if(!probe||!contains(parent.ring,probe))continue;
   loop.depth=parent.depth+1;
   if(loop.depth%2)parent.holes.push(loop.ring);
   break;
  }
 }
 for(const {ring,depth,holes,cut} of loops){
  if(depth%2||!cut)continue;
  const tris=ShapeUtils.triangulateShape(ring,holes);
  const all=ring.concat(...holes);
  for(const [a,b,d] of tris)emit(all[a],all[b],all[d]);
 }
 return out;
}
