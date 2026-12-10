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
// A vertical slab decomposition preserves actual shaft and stair voids, including at re-entrant corners.
export function slabWithVoids(g,name,outline,holes,y,t,color){
 const loops=[outline,...holes];
 const cuts=[...new Set(loops.flatMap(r=>r.map(p=>p[0])))].sort((a,b)=>a-b);
 const polygons=[];
 for(let i=1;i<cuts.length;i++){
  const left=cuts[i-1],right=cuts[i],mid=(left+right)/2,spans=[];
  for(const r of loops)for(let k=0;k<r.length;k++){
   const a=r[k],b=r[(k+1)%r.length];
   if(Math.min(a[0],b[0])<mid&&Math.max(a[0],b[0])>mid){
    const z=x=>a[1]+(x-a[0])/(b[0]-a[0])*(b[1]-a[1]);
    spans.push([z(mid),z(left),z(right)]);
   }
  }
  spans.sort((a,b)=>a[0]-b[0]);
  for(let j=1;j<spans.length;j+=2){
   const lo=spans[j-1],hi=spans[j];
   let q=[[left,lo[1]],[right,lo[2]],[right,hi[2]],[left,hi[1]]];
   const pj=h=>q.map(([x,z])=>[x,h,z]);
   polygons.push(pj(y),pj(y+t).reverse());
  }
 }
 for(const r of loops)boundary(r,e=>polygons.push(facadeStrip(e,0,e.length,y,y+t)));
 sheetMesh(g,name,polygons,color);
}
