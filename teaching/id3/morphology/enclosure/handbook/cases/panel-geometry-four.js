// Geometry utilities for traced plans and for assemblies aligned to a façade face.
export const concrete='#c9c5b9', steel='#515a63', glass='#8caeb8', warm='#dbd2be';
export const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
export function floor(g,name,ring,y,t,color=concrete){
  g.plate(name,ring.map(([x,z])=>[x,y,z]),[0,t,0],color);
}
export function edge(a,b){
  let dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  dx/=length;dz/=length;
  return {length,p:(u,y,offset=0)=>[a[0]+dx*u+dz*offset,y,a[1]+dz*u-dx*offset]};
}
export function face(g,name,e,u,v,lo,hi,depth,color,ofs=0){
  if(v<=u||hi<=lo)return;
  const poly=[e.p(u,lo,ofs),e.p(v,lo,ofs),e.p(v,hi,ofs),e.p(u,hi,ofs)];
  const a=e.p(0,0),b=e.p(0,0,depth);
  g.plate(name,poly,b.map((q,i)=>q-a[i]),color);
}
export function boundary(ring,draw){
  ring.forEach((a,i)=>draw(edge(a,ring[(i+1)%ring.length]),i));
}
export function sheetMesh(g,name,faces,color){
  if(!faces.length)return;
  const vertices=[],indices=[];
  for(const face of faces){
    const n=vertices.length;vertices.push(...face);
    for(let i=1;i<face.length-1;i++)indices.push([n,n+i,n+i+1]);
  }
  g.mesh(name,vertices,indices,color);
}
export function facadeStrip(e,u,v,lo,hi,offset=0){return [e.p(u,lo,offset),e.p(v,lo,offset),e.p(v,hi,offset),e.p(u,hi,offset)];}
export function vNote(title,note,source){return {title,note,source};}
// Split the footprint into strips at every shaft and perimeter vertex. Adjacent
// strips use the same subdivision wherever a shaft starts or ends on their seam.
export function slabWithVoids(g,name,outline,holes,y,t,color){
 const rings=[outline,...holes],epsilon=1e-9;
 const edges=rings.flatMap(ring=>ring.map((a,i)=>[a,ring[(i+1)%ring.length]]));
 const sorted=rings.flat().map(p=>p[0]).sort((a,b)=>a-b);
 const cuts=sorted.filter((x,i)=>i===0||x-sorted[i-1]>epsilon);
 const atX=([a,b],x)=>a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]);
 const levels=cuts.map(x=>{
  const values=[];
  for(const edge of edges){
   const [a,b]=edge;
   if(x<Math.min(a[0],b[0])-epsilon||x>Math.max(a[0],b[0])+epsilon)continue;
   if(Math.abs(a[0]-b[0])<=epsilon)values.push(a[1],b[1]);
   else values.push(atX(edge,x));
  }
  values.sort((a,b)=>a-b);
  return values.filter((z,i)=>i===0||z-values[i-1]>epsilon);
 });
 const plan=[],pointIds=new Map(),bottom=[],rim=new Map();
 function point(x,z){
  const key=Math.round(x/epsilon)+','+Math.round(z/epsilon);
  if(!pointIds.has(key)){pointIds.set(key,plan.length);plan.push([x,z]);}
  return pointIds.get(key);
 }
 for(let i=1;i<cuts.length;i++){
  const left=cuts[i-1],right=cuts[i],mid=(left+right)/2;
  const crossings=edges.filter(([a,b])=>mid>Math.min(a[0],b[0])&&mid<Math.max(a[0],b[0]))
   .sort((a,b)=>atX(a,mid)-atX(b,mid));
  for(let j=1;j<crossings.length;j+=2){
   const lower=crossings[j-1],upper=crossings[j];
   const range=(slice,x)=>levels[slice].filter(z=>z>=atX(lower,x)-epsilon&&z<=atX(upper,x)+epsilon).map(z=>point(x,z));
   const ring=[...range(i,right),...range(i-1,left).reverse()];
   const centre=point(mid,(atX(lower,mid)+atX(upper,mid))/2);
   for(let k=0;k<ring.length;k++){
    const a=ring[k],b=ring[(k+1)%ring.length];
    if(a===b)continue;
    bottom.push([centre,a,b]);
    const key=a<b?a+','+b:b+','+a;
    if(rim.has(key))rim.delete(key);
    else rim.set(key,[a,b]);
   }
  }
 }
 const n=plan.length;
 const vertices=[y,y+t].flatMap(h=>plan.map(([x,z])=>[x,h,z]));
 const top=bottom.map(([a,b,c])=>[c+n,b+n,a+n]);
 const sides=[...rim.values()].map(([a,b])=>[b,a,a+n,b+n]);
 g.mesh(name,vertices,[...bottom,...top,...sides],color);
}
export function innerRing(ring,distance){
 return ring.map((v,i)=>{
  const prev=ring[(i+ring.length-1)%ring.length],next=ring[(i+1)%ring.length];
  const incoming=edge(prev,v),outgoing=edge(v,next),a=incoming.p(incoming.length,0,-distance),b=outgoing.p(0,0,-distance);
  const dx=v[0]-prev[0],dz=v[1]-prev[1],ex=next[0]-v[0],ez=next[1]-v[1];
  const cross=dx*ez-dz*ex;if(Math.abs(cross)<1e-10)return [a[0],a[2]];
  const t=((b[0]-a[0])*ez-(b[2]-a[2])*ex)/cross;return[a[0]+t*dx,a[2]+t*dz];
 });
}
