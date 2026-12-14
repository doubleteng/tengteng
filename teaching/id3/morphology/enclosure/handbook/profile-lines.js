// Work within one manufactured piece. Two touching panels retain their seam,
// while a triangle used to fill a planar face never contributes a visible line.
export function profileIndices(vertices,triangles){
  const edges=new Map(),n=vertices.length,cosine=Math.cos(22*Math.PI/180);
  function add(i,j,face){
    const k=Math.min(i,j)*n+Math.max(i,j),old=edges.get(k);
    if(!old){edges.set(k,{i,j,face,boundary:true});return;}
    old.boundary=false;
    const [x,y,z]=old.face;
    if(Math.abs(x*face[0]+y*face[1]+z*face[2])<cosine)old.fold=true;
  }
  for(let t=0;t<triangles.length;t+=3){
    const i=triangles[t],j=triangles[t+1],k=triangles[t+2];
    const a=vertices[i],b=vertices[j],c=vertices[k];
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=c[0]-a[0],q=c[1]-a[1],r=c[2]-a[2];
    const x=v*r-w*q,y=w*p-u*r,z=u*q-v*p,d=Math.hypot(x,y,z);
    if(d<1e-16)continue;
    const normal=[x/d,y/d,z/d];
    add(i,j,normal);add(j,k,normal);add(k,i,normal);
  }
  const ids=[];
  for(const e of edges.values())if(e.boundary||e.fold)ids.push(e.i,e.j);
  return ids;
}

export function profilePoints(vertices,ids){
  const result=new Float32Array(ids.length*3);
  for(let i=0;i<ids.length;i++)result.set(vertices[ids[i]],i*3);
  return result;
}

// A wall section creates new cut faces. Re-index its triangles before testing
// adjoining faces, so the perimeter of the cut obeys the same rule.
export function profiles(row){
  if(!row.clipped)return row.p.lines;
  if(row.clipped.lines)return row.clipped.lines;
  const {pos}=row.clipped,unique=new Map(),vertices=[],triangles=[];
  for(let i=0;i<pos.length;i+=3){
    const v=pos.slice(i,i+3),key=v.map(x=>Math.round(x*1e7)).join();
    if(!unique.has(key)){unique.set(key,vertices.length);vertices.push(v);}
    triangles.push(unique.get(key));
  }
  return row.clipped.lines=profilePoints(vertices,profileIndices(vertices,triangles));
}
