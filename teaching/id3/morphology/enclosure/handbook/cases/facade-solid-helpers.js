// A ring is a list of [x,z] pairs. Even–odd filling preserves courtyards and openings.
export function piercedSlab(g, name, rings, base, depth, color) {
  const edges = rings.flatMap(r => r.map((a, i) => [a, r[(i + 1) % r.length]]));
  const xs = [...new Set(edges.flatMap(e => e.map(p => p[0])))].sort((a,b) => a-b);
  const vs = [], fs = [];
  function quad(a,b,c,d) {
    const i = vs.length;
    vs.push(a,b,c,d);
    fs.push([i,i+1,i+2],[i,i+2,i+3]);
  }
  const at = ([a,b],x) => a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  for (let i=1; i<xs.length; i++) {
    const a=xs[i-1], b=xs[i], mid=(a+b)/2;
    if(b-a<1e-8) continue;
    const hits=edges.filter(([p,q]) => (p[0]<mid)!==(q[0]<mid)).sort((u,v) => at(u,mid)-at(v,mid));
    for (let j=0; j+1<hits.length; j+=2) {
      const z=[at(hits[j],a),at(hits[j],b),at(hits[j+1],b),at(hits[j+1],a)];
      for (const level of [base,base+depth]) {
        const pts=[a,b,b,a].map((x,k)=>[x,level,z[k]]);
        quad(...(level===base?pts:pts.reverse()));
      }
    }
  }
  for (const [a,b] of edges) quad([a[0],base,a[1]],[a[0],base+depth,a[1]],[b[0],base+depth,b[1]],[b[0],base,b[1]]);
  if(fs.length) g.mesh(name,vs,fs,color);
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
