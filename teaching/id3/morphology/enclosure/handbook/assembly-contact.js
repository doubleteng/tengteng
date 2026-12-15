// A cut across the adjacent bay can leave pieces of other units in front
// of the panel. Keep the selected unit intact, and keep context only when
// it touches the installed assembly after clipping (metres).
const eps=.00015;
const near=(a,b)=>a.lo[0]<=b.hi[0]+eps&&b.lo[0]<=a.hi[0]+eps&&a.lo[1]<=b.hi[1]+eps&&b.lo[1]<=a.hi[1]+eps&&a.lo[2]<=b.hi[2]+eps&&b.lo[2]<=a.hi[2]+eps;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function faces(row,model){
 const {p,clipped}=row,data=clipped||model.geometry.batches.get(p.key);
 const v=data.pos,end=clipped?v.length:p.end,out=[];
 for(let j=clipped?0:p.start;j<end;j+=9){
  const a=v.slice(j,j+3),b=v.slice(j+3,j+6),c=v.slice(j+6,j+9);
  const lo=[],hi=[];
  for(let k=0;k<3;k++){lo.push(Math.min(a[k],b[k],c[k]));hi.push(Math.max(a[k],b[k],c[k]));}
  out.push({a,b,c,lo,hi});
 }
 return out;
}
function basis(f){
 if(f.d)return;
 f.d=[sub(f.b,f.a),sub(f.c,f.b),sub(f.a,f.c)];
 f.n=cross(f.d[0],f.d[1]);
}
function contact(p,q){
 basis(p);basis(q);
 const separated=n=>{
  const m=dot(n,n);
  if(m<1e-19)return false;
  const a=dot(p.a,n),b=dot(p.b,n),c=dot(p.c,n),x=dot(q.a,n),y=dot(q.b,n),z=dot(q.c,n);
  const gap=Math.max(Math.min(a,b,c)-Math.max(x,y,z),Math.min(x,y,z)-Math.max(a,b,c));
  return gap>0&&gap*gap>m*eps*eps;
 };
 if(separated(p.n)||separated(q.n))return false;
 for(const a of p.d){
  if(separated(cross(p.n,a)))return false;
  for(const b of q.d)if(separated(cross(a,b)))return false;
 }
 for(const b of q.d)if(separated(cross(q.n,b)))return false;
 return true;
}
const ray=[.857,1.141,.331];
function inside(faces,x,bb){
 for(let i=0;i<3;i++)if(x[i]<bb.lo[i]||x[i]>bb.hi[i])return false;
 let count=0;
 for(const f of faces){
  const a=sub(f.b,f.a),b=sub(f.c,f.a),h=cross(ray,b),det=dot(a,h);
  if(Math.abs(det)<1e-10)continue;
  const r=sub(x,f.a),u=dot(r,h)/det;
  if(u<0||u>1)continue;
  const q=cross(r,a),v=dot(ray,q)/det;
  if(v>=0&&u+v<=1&&dot(b,q)/det>0)count++;
 }
 return count%2===1;
}
function meets(a,b,model){
 const A=a.f??=faces(a.row,model),B=b.f??=faces(b.row,model);
 if(!A.length||!B.length)return false;
 for(const p of A)if(near(p,b))for(const q of B)if(near(p,q)&&contact(p,q))return true;
 return inside(A,B[0].a,a)||inside(B,A[0].a,b);
}
export function installedContext(model,rows){
 const items=rows.map(row=>({row,lo:row.base.lo,hi:row.base.hi})).sort((a,b)=>a.lo[0]-b.lo[0]);
 const set=items.map((r,i)=>i);
 function root(i){while(i!==set[i]){set[i]=set[set[i]];i=set[i];}return i;}
 for(let i=0;i<items.length;i++){
  const a=items[i];
  for(let j=i+1;j<items.length&&items[j].lo[0]<=a.hi[0]+eps;j++){
   const b=items[j];
   if(!near(a,b)||root(i)===root(j))continue;
   if(a.row.owner&&b.row.owner)continue;
   if(a.row.p.near&&!a.row.p.near.includes(b.row.p.id))continue;
   if(!a.row.clipped&&!b.row.clipped&&a.row.p.near){set[root(j)]=root(i);continue;}
   if(meets(a,b,model))set[root(j)]=root(i);
  }
 }
 const retain=new Set();
 items.forEach(({row},i)=>{if(row.owner)retain.add(root(i));});
 if(!retain.size)return rows;
 const borne=new Set();
 items.forEach(({row},i)=>{if(row.p.scope==='structure'||row.p.layer==='primary')borne.add(root(i));});
 const included=new Set();
 items.forEach(({row},i)=>{if(retain.has(root(i))){row.hasFrame=borne.has(root(i));included.add(row);}});
 return rows.filter(row=>included.has(row));
}

// Find an unbroken series of touching solids from the rendered panel to
// the structure. A repeated skin or a cut rail can have different contact
// faces from the bounding solid used for the building-scale pick.
export function bearingPath(model,panel,candidates){
  const wrap=row=>({row,lo:row.base.lo,hi:row.base.hi});
  const queue=panel.map(wrap),remaining=new Set(candidates.map(wrap));
  for(const a of queue)for(const b of remaining){
    if(!near(a,b)||!meets(a,b,model))continue;
    remaining.delete(b);
    b.from=a;
    if(b.row.p.frame){
      const path=[];
      for(let r=b;r.from;r=r.from)path.push(r.row);
      return path;
    }
    queue.push(b);
  }
  return null;
}
