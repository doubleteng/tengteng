// Even–odd polygon fill preserves disconnected footprints, courts and stair openings.
// Both deck skins and all rim faces use the same subdivisions at every change in plan.
export function piercedSlab(g,name,rings,base,depth,color){
  const eps=1e-8,edges=rings.flatMap(r=>r.map((p,i)=>[p,r[(i+1)%r.length]]));
  const xs=[...new Set(edges.flatMap(([p,q])=>[p[0],q[0]]))].sort((a,b)=>a-b);
  const cuts=new Map();
  const at=([a,b],x)=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  for(const x of xs){
    const vals=[];
    for(const [a,b] of edges){
      if(x<Math.min(a[0],b[0])-eps||x>Math.max(a[0],b[0])+eps)continue;
      if(Math.abs(b[0]-a[0])<eps)vals.push(a[1],b[1]);
      else vals.push(at([a,b],x));
    }
    const ordered=vals.sort((a,b)=>a-b);cuts.set(x,ordered.filter((z,i)=>!i||z-ordered[i-1]>eps));
  }
  const vertices=[],faces=[],indices=new Map();
  function add(p){const key=p.map(n=>Math.round(n*1e8)).join(',');if(!indices.has(key)){indices.set(key,vertices.length);vertices.push(p);}return indices.get(key);}
  function skin(poly,y,reverse){
    const center=[poly.reduce((n,p)=>n+p[0],0)/poly.length,y,poly.reduce((n,p)=>n+p[1],0)/poly.length];
    const mid=add(center),ids=poly.map(([x,z])=>add([x,y,z]));
    for(let i=0;i<ids.length;i++){const a=ids[i],b=ids[(i+1)%ids.length];if(a!==b)faces.push(reverse?[mid,b,a]:[mid,a,b]);}
  }
  function rim(a,b){
    if(Math.hypot(b[0]-a[0],b[1]-a[1])<eps)return;
    faces.push([[a,base],[b,base],[b,base+depth],[a,base+depth]].map(([[x,z],y])=>add([x,y,z])));
  }
  const inner=(x,lo,hi)=>cuts.get(x).filter(v=>v>lo+eps&&v<hi-eps);
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i],m=(a+b)/2;if(b-a<eps)continue;
    const hits=edges.filter(([p,q])=>(p[0]<m)!==(q[0]<m)).sort((u,v)=>at(u,m)-at(v,m));
    for(let j=0;j+1<hits.length;j+=2){
      const al=at(hits[j],a),bl=at(hits[j],b),ah=at(hits[j+1],a),bh=at(hits[j+1],b);
      if(ah-al<eps&&bh-bl<eps)continue;
      const poly=[[a,al],[b,bl],...inner(b,bl,bh).map(v=>[b,v]),[b,bh],[a,ah],...inner(a,al,ah).reverse().map(v=>[a,v])];
      skin(poly,base,false);skin(poly,base+depth,true);
    }
  }
  for(const [a,b] of edges){
    let points;
    if(Math.abs(b[0]-a[0])<eps){
      let stops=inner(a[0],Math.min(a[1],b[1]),Math.max(a[1],b[1]));if(b[1]<a[1])stops.reverse();
      points=[a,...stops.map(v=>[a[0],v]),b];
    }else{
      let stops=xs.filter(x=>x>Math.min(a[0],b[0])+eps&&x<Math.max(a[0],b[0])-eps);if(b[0]<a[0])stops.reverse();
      points=[a,...stops.map(x=>[x,at([a,b],x)]),b];
    }
    for(let i=1;i<points.length;i++)rim(points[i-1],points[i]);
  }
  if(faces.length)g.mesh(name,vertices,faces,color);
}
export function wall(g,name,a,b,lo,hi,thick,color,offset=0) {
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  if(len<1e-6||hi<=lo)return;
  const n=[dz/len,-dx/len];
  const p=(a,y)=>[a[0]+offset*n[0],y,a[1]+offset*n[1]];
  g.plate(name,[p(a,lo),p(b,lo),p(b,hi),p(a,hi)],[n[0]*thick,0,n[1]*thick],color);
}
export function strip(g,name,points,width,color) {
  for(let k=1;k<points.length;k++)g.beam(name,points[k-1],points[k],width,width,color);
}
export function blend(a,b,t){return a.map((p,i)=>p+(b[i]-p)*t);}
