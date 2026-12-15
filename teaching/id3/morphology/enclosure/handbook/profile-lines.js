// Work within one manufactured piece. Two touching panels retain their seam,
// while a triangle used to fill a planar face never contributes a visible line.
export function profileIndices(vertices,triangles,tolerance=1e-7){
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
    // A boolean cut can leave a nearly collinear triangle. Its unstable
    // normal must not turn a smooth part of a face into a crease. Test
    // altitude in model units, so a long sliver is also recognised.
    const longest2=Math.max(u*u+v*v+w*w,p*p+q*q+r*r,(u-p)**2+(v-q)**2+(w-r)**2);
    if(d*d<=tolerance*tolerance*longest2)continue;
    const normal=[x/d,y/d,z/d];
    add(i,j,normal);add(j,k,normal);add(k,i,normal);
  }
  // Where one side of a cut is a long edge and its mate is several
  // shorter edges, compare normals on matching intervals. Only unmatched
  // edges need this step. Never weld between two different components.
  const open=[];
  for(const [key,e] of edges)if(e.boundary){open.push(e);edges.delete(key);}
  if(open.length)matchBoundary(open,vertices,tolerance,add);
  const ids=[];
  for(const e of edges.values())if(e.boundary||e.fold)ids.push(e.i,e.j);
  return ids;
}

function matchBoundary(open,vertices,tol,add){
  const ids=new Map(),points=[];
  function weld(i){
    if(ids.has(i))return ids.get(i);
    const [x,y,z]=vertices[i];
    let id=i;
    for(const k of points){
      const p=vertices[k];
      if((p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2<=tol*tol){id=k;break;}
    }
    if(id===i)points.push(i);
    ids.set(i,id);return id;
  }
  for(const e of open){e.i=weld(e.i);e.j=weld(e.j);}
  for(const {i,j,face} of open){
    if(i===j)continue;
    const a=vertices[i],b=vertices[j];
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len2=x*x+y*y+z*z;
    const cuts=[];
    for(const k of points){
      if(k===i||k===j)continue;
      const c=vertices[k],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
      const t=(x*u+y*v+z*w)/len2;
      if(t>0&&t<1&&(u-x*t)**2+(v-y*t)**2+(w-z*t)**2<=tol*tol)cuts.push([t,k]);
    }
    let start=i;
    for(const [,k] of cuts.sort((a,b)=>a[0]-b[0])){add(start,k,face);start=k;}
    add(start,j,face);
  }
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
  // Clipped geometry can already have been rounded to Float32 world
  // coordinates. Allow for the last bit before measuring flatness.
  let scale=1;
  if(pos instanceof Float32Array)for(const x of pos)scale=Math.max(scale,Math.abs(x));
  const tol=Math.max(1e-7,scale*1.2e-7);
  return row.clipped.lines=profilePoints(vertices,profileIndices(vertices,triangles,tol));
}
