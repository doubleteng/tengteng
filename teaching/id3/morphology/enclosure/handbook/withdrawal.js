// Pull the wall apart along a single normal. A drawing plane, a continuous
// profile and the two halves of a fixing each get ONE travel vector. If a
// return hooks behind a lip, those two pieces must move together until the
// connection is released. No artificial sideways escape is allowed here.
const eps=2e-7;
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
const width=(b,i)=>b.hi[i]-b.lo[i];
const hit=(a,b)=>a.x1>b.x0+eps&&a.x0<b.x1-eps&&a.y1>b.y0+eps&&a.y0<b.y1-eps;
function project(r,model,basis,origin){
  const {p,clipped}=r,v=clipped?.pos||model.geometry.batches.get(p.key).pos;
  const faces=[];
  const end=clipped?v.length:p.end;
  const at=i=>{
    const x=v[i]-origin[0],y=v[i+1]-origin[1],z=v[i+2]-origin[2];
    return basis.map(n=>x*n[0]+y*n[1]+z*n[2]);
  };
  for(let i=clipped?0:p.start;i<end;i+=9){
    const a=at(i),b=at(i+3),c=at(i+6),area=cross(a,b,c);
    const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]);
    const y0=Math.min(a[1],b[1],c[1]),y1=Math.max(a[1],b[1],c[1]);
    if(Math.abs(area)<eps*Math.max(eps,x1-x0,y1-y0))continue;
    faces.push({a,b,c,area,x0,x1,y0,y1,lo:Math.min(a[2],b[2],c[2]),hi:Math.max(a[2],b[2],c[2])});
  }
  return faces;
}
// Clip the footprints. On their intersection both depth functions are
// linear, so extrema occur at vertices. A point or shared seam has no area.
function blocked(A,B){
  if(A.lo>=B.hi-eps||!hit(A,B))return false;
  let poly=[A.a,A.b,A.c];
  const clip=B.area>0?[B.a,B.b,B.c]:[B.a,B.c,B.b];
  for(let i=0;i<3;i++){
    const a=clip[i],b=clip[(i+1)%3],next=[];
    let p=poly.at(-1),d=cross(a,b,p);
    for(const q of poly){
      const e=cross(a,b,q);
      if((d<0)!==(e<0)){
        const t=d/(d-e);
        next.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2])]);
      }
      if(e>=0)next.push(q);
      p=q;d=e;
    }
    if(next.length<3)return false;
    poly=next;
  }
  let area=0,l=0,behind=false;
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length];
    area+=cross(poly[0],p,q);l+=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);
    const v=cross(B.b,B.c,p)/B.area,w=cross(B.c,B.a,p)/B.area;
    if(v*B.a[2]+w*B.b[2]+(1-v-w)*B.c[2]-p[2]>eps)behind=true;
  }
  return behind&&Math.abs(area)>l*eps;
}
function conflict(a,b,s,basis,origin){
  const A=a.tri??=project(a.r,s.model,basis,origin);
  const B=b.tri??=project(b.r,s.model,basis,origin);
  let operations=0;
  for(const p of A)for(const q of B){
    if(++operations>160000)return true;
    if(blocked(p,q))return true;
  }
  return false;
}
export function constrain(rows,s,basis,origin,mount){
  if(!rows.length)return;
  const n=basis[2],length=Math.hypot(...n),groups=new Map(),items=[];
  const root=g=>{while(g.parent){if(g.parent.parent)g.parent=g.parent.parent;g=g.parent;}return g;};
  function join(g,h){
    g=root(g);h=root(h);if(g===h)return false;
    if(h.fixed||!g.fixed&&h.count>g.count)[g,h]=[h,g];
    if(!g.fixed){
      g.distance=(g.distance*g.count+h.distance*h.count)/(g.count+h.count);
      g.datum=(g.datum*g.count+h.datum*h.count)/(g.count+h.count);
    }
    g.count+=h.count;h.parent=g;return true;
  }
  const profiles=new Map();
  for(const r of rows){
    const b=r.localBox,d=Math.hypot(...r.delta),fixed=!!r.frameContext||!!r.p.frame&&(mount||!r.wallFrame);
    const k=fixed?'frame':mount?(r.owner?'panel':r.delta):Math.round(r.plane*1e6);
    if(!groups.has(k))groups.set(k,{distance:fixed?0:d,count:0,fixed,datum:fixed?-1e6:(r.plane??0)});
    const group=groups.get(k);group.count++;
    const a={r,group,x0:b.lo[0],x1:b.hi[0],y0:b.lo[1],y1:b.hi[1],lo:b.lo[2],hi:b.hi[2]};
    items.push(a);
    if(fixed)continue;
    // Paired jambs can lose a flange at a corner. Use the shared front
    // or rear installation line, not the centre of each trimmed fragment.
    const name=r.p.name.toLowerCase().replace(/ · (?!mullion|transom).*/, '');
    const key=/seat on the split jamb/i.test(name)?'jamb seat':/mullion|jamb(?!.*(?:return|shade))|window post|window stile|side stile|edge post|vertical (?:upright|post)/.test(name)&&
      !/blade|plate|fasten|screw|bolt|seal|gasket|support at|track|seat|clip/.test(name)?'post':
      /transom|unit head|unit sill/.test(name)?'transom':
      /outer lite|outer glass|iridescent aluminum outer skin/.test(name)?'exterior':
      /center lite|inner liner|room-side lite|opaque insulated panel core|glass lite|counter.batten|insulation course|gypsum board|rebate|vertical carrier|cassette stud|slotted glass|vertical rail|jamb return/.test(name)?name:'';
    if(!key||mount&&key!=='post'&&key!=='transom'&&key!=='jamb seat')continue;
    let list=profiles.get(key);
    if(!list)profiles.set(key,list=[]);
    const t=width(b,2),frame=key==='post'||key==='transom';
    for(const q of list){
      const overlap=Math.min(q.hi,a.hi)-Math.max(q.lo,a.lo);
      const gap=Math.min(Math.abs(a.hi-q.hi),Math.abs(a.lo-q.lo));
      if(frame?(overlap>.32*Math.min(t,q.hi-q.lo)||gap<.0015):
        Math.abs((a.hi+a.lo)-(q.hi+q.lo))<.002||(/exterior|center lite|inner liner|room-side lite|opaque insulated panel core|rebate/.test(key)&&Math.abs(a.hi-q.hi)<.018)){
        join(group,q.group);
      }
    }
    list.push(a);
  }
  // Match the two actual mounting faces as well as the profile names.
  // Small machining tolerances and an adjacent rounding bin cannot give
  // identical rails, spacers or mullions different travel.
  const depth=[...items].sort((a,b)=>a.lo-b.lo);
  if(!mount)for(let i=0;i<depth.length;i++){
    const a=depth[i];
    for(let j=i+1;j<depth.length&&depth[j].lo-a.lo<.00015;j++){
      const b=depth[j];
      if(Math.abs(a.hi-b.hi)<.00015)join(a.group,b.group);
    }
  }
  const ends=[...items].sort((a,b)=>a.hi-b.hi);
  // Test only pairs which could catch one another at some slider value.
  // A translation parallel to the normal never changes either footprint.
  items.sort((a,b)=>a.x0-b.x0);
  const pairs=[];
  for(let i=0;i<items.length;i++){
    const a=items[i];
    for(let j=i+1;j<items.length&&items[j].x0<a.x1-eps;j++){
      const b=items[j];
      if(!hit(a,b)||root(a.group)===root(b.group))continue;
      pairs.push({a,b});
    }
  }
  let changes;
  do{
    changes=false;
    for(const pair of pairs){
      let {a,b}=pair;
      const ga=root(a.group),gb=root(b.group);
      if(ga===gb)continue;
      const diff=ga.distance-gb.distance;
      if(Math.abs(diff)<eps)continue;
      if(diff<0)[a,b]=[b,a];
      if(a.lo>=b.hi-eps||a.hi+Math.abs(diff)<=b.lo+eps)continue;
      const direction=diff<0?'ba':'ab';
      if(pair[direction]??=conflict(a,b,s,basis,origin))changes=join(ga,gb)||changes;
    }
    if(changes)continue;
  // The bodies which move together now have a common installation
  // datum. Pool adjacent inversions without breaking any physical tie.
  if(!mount){
    // Check the original faces before using the common datum. A rigid
    // return can span several planes. Nothing fully behind a second
    // member may travel farther, even on the opposite side of a panel.
    let front=0,furthest=null;
    for(const b of depth){
      while(front<ends.length&&ends[front].hi<=b.lo+eps){
        const g=root(ends[front++].group);
        if(!furthest||g.distance>furthest.distance)furthest=g;
      }
      const g=root(b.group);
      if(furthest&&furthest.distance>g.distance+eps){
        changes=join(furthest,g)||changes;
        furthest=root(furthest);
      }
    }
    if(changes)continue;
    const order=[...new Set(items.map(a=>root(a.group)))].sort((a,b)=>a.datum-b.datum);
    const runs=[];
    for(const g of order){
      runs.push(g);
      while(runs.length>1){
        const a=runs.at(-2),b=runs.at(-1);
        if(a.distance<=b.distance&&b.datum-a.datum>.00005)break;
        changes=join(a,b)||changes;runs.splice(-2,2,root(a));
      }
    }
  }
  }while(changes);
  // Shared arrays are also referenced by the two ends of each dashed
  // guide. Update in place, so no seat follows the old travel distance.
  for(const a of items){
    const {distance}=root(a.group);
    for(let i=0;i<3;i++)a.r.delta[i]=n[i]*distance/length;
    if(!mount)a.r.plane=root(a.group).datum;
  }
}
