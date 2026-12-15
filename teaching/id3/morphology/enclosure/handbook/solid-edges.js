// Preserve all boundary vertices when a drawing trace or a clipped solid leaves a T-junction.
// Splitting the affected triangle at existing positions changes neither surface nor thickness.
function coherent(points,faces){
  const uses=new Map();let mismatch=false;
  for(let i=0;i<faces.length;i++)for(let j=0;j<3;j++){
    const a=faces[i][j],b=faces[i][(j+1)%3],k=a<b?a+':'+b:b+':'+a;
    const list=uses.get(k)||[];if(list.length===1&&list[0].dir===(a<b))mismatch=true;
    list.push({i,dir:a<b});uses.set(k,list);
  }
  if(!mismatch)return null;
  const neighbors=faces.map(()=>[]);
  for(const pair of uses.values()){
    if(pair.length!==2)continue;
    const [a,b]=pair,flip=a.dir===b.dir?1:0;
    neighbors[a.i].push([b.i,flip]);neighbors[b.i].push([a.i,flip]);
  }
  const state=new Int8Array(faces.length).fill(-1);
  for(let i=0;i<faces.length;i++)if(state[i]===-1){
    const todo=[i];state[i]=0;
    while(todo.length){const a=todo.pop();for(const [b,f] of neighbors[a]){
      if(state[b]!==-1)continue;state[b]=state[a]^f;todo.push(b);
    }}
  }
  const out=[];for(let i=0;i<faces.length;i++){const [a,b,c]=faces[i];out.push(...points[a],...points[state[i]?c:b],...points[state[i]?b:c]);}
  return out;
}
export function stitchTriangles(data,start,tolerance=1e-6){
  const points=[],pointIds=new Map(),faces=[],edges=new Map();
  function id(p){
    const k=p.map(n=>Math.round(n/tolerance+(tolerance<1e-6?.17391:0))).join(',');
    if(!pointIds.has(k)){pointIds.set(k,points.length);points.push(p);}
    return pointIds.get(k);
  }
  const edge=(a,b)=>a<b?a+':'+b:b+':'+a;
  for(let i=start;i<data.length;i+=9){
    const f=[id(data.slice(i,i+3)),id(data.slice(i+3,i+6)),id(data.slice(i+6,i+9))];faces.push(f);
    for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3];if(a===b)continue;const k=edge(a,b);if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}
  }
  if(!edges.size)return coherent(points,faces);
  const ends=new Set([...edges.values()].flat()),cuts=new Map();
  for(const [key,[a,b]] of edges){
    const A=points[a],B=points[b],d=B.map((v,i)=>v-A[i]),dd=d.reduce((n,v)=>n+v*v,0);
    if(dd<tolerance*tolerance)continue;
    const mid=[];
    for(const c of ends){
      if(c===a||c===b)continue;
      const q=points[c],t=d.reduce((sum,v,i)=>sum+v*(q[i]-A[i]),0)/dd;
      if(t<=1e-8||t>=1-1e-8)continue;
      if(q.reduce((sum,v,i)=>sum+(v-A[i]-t*d[i])**2,0)<tolerance*tolerance)mid.push([t,c]);
    }
    if(mid.length)cuts.set(key,{a,mid:mid.sort((u,v)=>u[0]-v[0]).map(x=>x[1])});
  }
  if(!cuts.size)return coherent(points,faces);
  const out=[];
  for(const f of faces){
    const boundary=[];
    for(let j=0;j<3;j++){
      const a=f[j],b=f[(j+1)%3];boundary.push(a);const cut=cuts.get(edge(a,b));if(cut)boundary.push(...(cut.a===a?cut.mid:cut.mid.toReversed()));
    }
    if(boundary.length===3){for(const v of f)out.push(...points[v]);continue;}
    const c=[0,1,2].map(k=>f.reduce((sum,id)=>sum+points[id][k],0)/3);
    for(let i=0;i<boundary.length;i++){const a=boundary[i],b=boundary[(i+1)%boundary.length];if(a!==b)out.push(...c,...points[a],...points[b]);}
  }
  const splitFaces=[];
  for(let i=0;i<out.length;i+=9)splitFaces.push([id(out.slice(i,i+3)),id(out.slice(i+3,i+6)),id(out.slice(i+6,i+9))]);
  return coherent(points,splitFaces)||out;
}
