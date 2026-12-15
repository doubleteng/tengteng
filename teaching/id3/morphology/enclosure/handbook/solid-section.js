import {ShapeUtils,Vector2} from '../../../lib/three.module.min.js';
// Split a polyhedron by a plane, close the exposed sections, and preserve disconnected loops.
const EPS=1e-10;
const key=p=>p.map(v=>Math.round(v*1e8+.17391)).join(',');
export function limits(points){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const p of points)for(let i=0;i<3;i++){if(p[i]<lo[i])lo[i]=p[i];if(p[i]>hi[i])hi[i]=p[i];}
  return {lo,hi};
}
export function intersects(a,b){
  return a.lo.every((v,i)=>v<b.hi[i]+EPS && a.hi[i]>b.lo[i]-EPS);
}
function tidy(poly){
  const p=poly.filter((x,i)=>!i||key(x)!==key(poly[i-1]));
  if(p.length>1&&key(p[0])===key(p.at(-1)))p.pop();
  return p;
}
function makeCaps(segments){
  const points=new Map(),neighbors=new Map();
  for(const [a,b] of segments){
    const ka=key(a),kb=key(b);if(ka===kb)continue;
    points.set(ka,a);points.set(kb,b);
    for(const [f,t] of [[ka,kb],[kb,ka]]){
      if(!neighbors.has(f))neighbors.set(f,new Set());
      neighbors.get(f).add(t);
    }
  }
  const loops=[];
  for(const [start,links] of neighbors){
    while(links.size){
      const loop=[points.get(start)];let at=start;
      do{
        const next=neighbors.get(at)?.values().next().value;if(!next)break;
        neighbors.get(at).delete(next);neighbors.get(next).delete(at);
        at=next;if(at!==start)loop.push(points.get(at));
      }while(at!==start);
      if(at===start&&loop.length>=3)loops.push(loop);
    }
  }
  return loops;
}
function capFaces(loops,axis){
  if(loops.length<2)return loops;
  const a=(axis+1)%3,b=(axis+2)%3;
  const rows=loops.map(points=>{
    const xy=points.map(p=>new Vector2(p[a],p[b]));
    return {points,xy,area:Math.abs(ShapeUtils.area(xy)),parent:null,depth:0};
  }).sort((a,b)=>b.area-a.area);
  function contains(poly,p){
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const u=poly[i],v=poly[j];
      if((u.y>p.y)!==(v.y>p.y)&&p.x<(v.x-u.x)*(p.y-u.y)/(v.y-u.y)+u.x)inside=!inside;
    }
    return inside;
  }
  for(let i=1;i<rows.length;i++){
    for(let j=i-1;j>=0;j--)if(contains(rows[j].xy,rows[i].xy[0])){rows[i].parent=rows[j];rows[i].depth=rows[j].depth+1;break;}
  }
  const polys=[];
  for(const row of rows.filter(r=>r.depth%2===0)){
    const holes=rows.filter(r=>r.parent===row);
    if(!holes.length){polys.push(row.points);continue;}
    const p=[...row.points,...holes.flatMap(h=>h.points)];
    for(const t of ShapeUtils.triangulateShape(row.xy,holes.map(r=>r.xy)))polys.push(t.map(i=>p[i]));
  }
  return polys;
}
export function split(polys,axis,value){
  let min=Infinity,max=-Infinity;
  for(const poly of polys)for(const p of poly){min=Math.min(min,p[axis]);max=Math.max(max,p[axis]);}
  if(min>=value-EPS)return [[],polys];
  if(max<=value+EPS)return [polys,[]];
  const lower=[],upper=[];
  for(const poly of polys){
    const d=poly.map(p=>p[axis]-value);
    if(d.every(n=>n<=EPS)){lower.push(poly);continue;}
    if(d.every(n=>n>=-EPS)){upper.push(poly);continue;}
    const a=[],b=[];
    for(let i=0;i<poly.length;i++){
      const p=poly[i],j=(i+1)%poly.length,q=poly[j];
      if(d[i]<=EPS)a.push(p);if(d[i]>=-EPS)b.push(p);
      if((d[i]<-EPS&&d[j]>EPS)||(d[i]>EPS&&d[j]<-EPS)){
        // Adjacent triangles traverse the same edge in opposite directions.
        // Evaluate both from the lower end and pin the cut coordinate.
        // Otherwise two adjacent caps can round to different keys.
        const [lo,hi]=d[i]<0?[p,q]:[q,p];
        const t=(value-lo[axis])/(hi[axis]-lo[axis]);
        const hit=lo.map((v,k)=>k===axis?value:v+t*(hi[k]-v));
        a.push(hit);b.push(hit);
      }
    }
    const left=tidy(a),right=tidy(b);
    if(left.length>=3)lower.push(left);if(right.length>=3)upper.push(right);
  }
  // Edges already on the plane belong to the cut too, including at a drawn
  // corner where neither adjacent triangle crosses the plane individually.
  const seam=new Map();
  for(const face of lower)for(let i=0;i<face.length;i++){
    const p=face[i],q=face[(i+1)%face.length];
    if(Math.abs(p[axis]-value)>EPS||Math.abs(q[axis]-value)>EPS)continue;
    const a=key(p),b=key(q);if(a===b)continue;
    const id=a<b?a+'|'+b:b+'|'+a;
    if(seam.has(id))seam.delete(id);else seam.set(id,[p,q]);
  }
  for(const cap of capFaces(makeCaps([...seam.values()]),axis)){lower.push(cap);upper.push([...cap].reverse());}
  return [lower,upper];
}
export function subtractBox(polys,bb,cut){
  if(!intersects(bb,cut)||bb.lo.some((v,i)=>v>=cut.hi[i]-EPS||bb.hi[i]<=cut.lo[i]+EPS))return [polys];
  if(bb.lo.every((v,i)=>v>=cut.lo[i]-EPS&&bb.hi[i]<=cut.hi[i]+EPS))return [];
  let inside=polys;const kept=[];
  for(let i=0;i<3&&inside.length;i++){
    if(bb.lo[i]<cut.lo[i]-EPS){const [out,rest]=split(inside,i,cut.lo[i]);if(out.length)kept.push(out);inside=rest;}
    if(bb.hi[i]>cut.hi[i]+EPS && inside.length){const [rest,out]=split(inside,i,cut.hi[i]);if(out.length)kept.push(out);inside=rest;}
  }
  return kept;
}
export function indexed(polys){
  const vertices=[],faces=[],indices=new Map();
  for(const poly of polys){
    const face=poly.map(p=>{const k=key(p);if(!indices.has(k)){indices.set(k,vertices.length);vertices.push(p);}return indices.get(k);});
    if(new Set(face).size>=3)faces.push(face);
  }
  return [vertices,faces];
}
