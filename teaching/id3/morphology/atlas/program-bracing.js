/* Schematic lateral bays on the final student frame. All coordinates are feet. */
(function () {
  'use strict';
  const eps=.002;
  const key=p=>p.map(n=>Math.round(n*1000)).join(',');
  const xy=p=>key(p.slice(0,2));
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const direction=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y);return d>eps?[x/d,y/d]:null;};
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const range=xs=>[Math.min(...xs),Math.max(...xs)];
  const unique=xs=>xs.sort((a,b)=>a-b).filter((x,i,a)=>!i||x>a[i-1]+eps);
  function put(map,k,v) {if(!map.has(k))map.set(k,[]);map.get(k).push(v);}
  function polygon(b) {
    if(b.footprint?.length>=3)return b.footprint;
    const a=(b.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    const l=b.length/2,w=(b.width??b.area/b.length)/2;
    return [[-l,-w],[l,-w],[l,w],[-l,w]].map(([x,y])=>[b.x+c*x-s*y,b.y+s*x+c*y]);
  }
  function ordered(poly) {
    const sign=poly.reduce((sum,p,i)=>{const q=poly[(i+1)%poly.length];return sum+p[0]*q[1]-q[0]*p[1];},0);
    return sign<0?poly.slice().reverse():poly;
  }
  // Clip a line segment against a convex occupied footprint, retaining the segment parameter.
  function insideInterval(a,b,poly) {
    let lo=0,hi=1;
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],nx=p[1]-q[1],ny=q[0]-p[0];
      const h=(a[0]-p[0])*nx+(a[1]-p[1])*ny,step=(b[0]-a[0])*nx+(b[1]-a[1])*ny;
      if(Math.abs(step)<1e-9){if(h< -1e-6)return null;continue;}
      const t=-h/step;
      if(step>0)lo=Math.max(lo,t);else hi=Math.min(hi,t);
      if(hi-lo<1e-5)return null;
    }
    return [lo,hi];
  }
  function intervals(spans) {
    const merged=[];
    for(const s of spans.filter(Boolean).sort((a,b)=>a[0]-b[0])){
      const last=merged.at(-1);
      if(last&&s[0]<=last[1]+eps)last[1]=Math.max(last[1],s[1]);else merged.push(s.slice());
    }
    return merged;
  }
  function plate(b){return {id:b.id,poly:ordered(polygon(b)),lo:b.z,hi:b.z+Math.max(b.height,window.ProgramRoofs?.peak(b)??b.height)};}
  function doorStrip(a,b) {
    const d=direction(a,b);if(!d)return null;
    const x=-d[1]*.1,y=d[0]*.1;
    return ordered([[a[0]-x,a[1]-y],[b[0]-x,b[1]-y],[b[0]+x,b[1]+y],[a[0]+x,a[1]+y]]);
  }
  function accessVolumes(boxes,cores) {
    // A canopy can cover the entire institute. Only a modeled route or door
    // reserves access there. Outdoor-only bays already fail the indoor facade test.
    const zones=boxes.filter(b=>b.generated).map(plate);
    for(const b of boxes){
      for(const e of (b.entries||[]).concat(b.entrances||[],b.openings||[])){
        if(!Array.isArray(e.a)||!Array.isArray(e.b))continue;
        const poly=doorStrip(e.a,e.b),lo=e.z??b.z;
        if(poly)zones.push({poly,lo,hi:e.top??lo+(e.height||7)});
      }
    }
    for(const c of cores){
      if(c.footprint?.length)zones.push({poly:ordered(c.footprint),lo:c.z,hi:c.top});
      for(const l of c.landings||[])if(l.footprint?.length)zones.push({poly:ordered(l.footprint),lo:l.z,hi:l.z+7});
      for(const e of c.entries||[]){const poly=doorStrip(e.a,e.b);if(poly)zones.push({poly,lo:e.z,hi:e.z+7});}
    }
    return zones;
  }
  function panelOnFacade(a,b,lo,hi,rooms,protectedZones) {
    if(!(hi>lo+eps))return false;
    const dir=direction(a,b);if(!dir)return false;
    const shifted=(p,k)=>[p[0]-k*dir[1],p[1]+k*dir[0]];
    const left=[shifted(a,.06),shifted(b,.06)],right=[shifted(a,-.06),shifted(b,-.06)];
    for(const z of protectedZones){
      if(z.hi<=lo+eps||z.lo>=hi-eps)continue;
      if([left,right,[a,b]].some(([p,q])=>insideInterval(p,q,z.poly)))return false;
    }
    const cuts=unique([lo,hi,...rooms.flatMap(r=>[r.lo,r.hi]).filter(z=>z>lo&&z<hi)]);
    let side=0;
    for(let i=1;i<cuts.length;i++){
      const z=(cuts[i]+cuts[i-1])/2,active=rooms.filter(p=>p.lo<z&&p.hi>z);
      const covers=([p,q])=>intervals(active.map(r=>insideInterval(p,q,r.poly)));
      const L=covers(left),R=covers(right);
      const full=s=>s.length===1&&s[0][0]<.002&&s[0][1]>.998;
      const current=full(L)&&!R.length?1:full(R)&&!L.length?-1:0;
      if(!current||(side&&side!==current))return false;
      side=current;
    }
    return !!side;
  }
  // Follow real, collinear beam fragments to the next column, including curved roof subdivisions.
  function frameEdges(frame) {
    const posts=new Map(),neighbors=new Map(),nodes=new Map();
    for(const m of frame.members||[]){
      if(m.kind==='column'&&xy(m.a)===xy(m.b)){put(posts,xy(m.a),range([m.a[2],m.b[2]]));continue;}
      if(m.kind!=='beam'||!direction(m.a,m.b))continue;
      for(const [p,q] of [[m.a,m.b],[m.b,m.a]]){put(neighbors,key(p),q);nodes.set(key(p),p);}
    }
    for(const [id,runs] of posts)posts.set(id,intervals(runs));
    function bearing(p){return posts.get(xy(p))?.find(([lo,hi])=>lo<p[2]-eps&&p[2]<=hi+eps);}
    const spans=new Map();
    for(const [k,a] of nodes){
      const start=bearing(a);if(!start||start[0]>eps)continue;
      for(const next of neighbors.get(k)){
        const n=direction(a,next),path=[a,next];let b=next,end=bearing(b);
        for(let i=0;!end&&i<nodes.size;i++){
          const q=(neighbors.get(key(b))||[]).find(p=>{const d=direction(b,p);return d&&dot(n,d)>.999999;});
          if(!q)break;
          path.push(q);b=q;end=bearing(b);
        }
        if(!end||end[0]>eps||xy(a)>=xy(b))continue;
        const id=xy(a)+'/'+xy(b);
        const record={a,b,path,foundation:Math.max(start[0],end[0]),level:Math.min(a[2],b[2])};
        if(!(spans.get(id)||[]).some(s=>Math.abs(s.level-record.level)<eps))put(spans,id,record);
      }
    }
    return spans;
  }
  function contains(poly,p){return !!insideInterval(p,p,poly);}
  function nearSegment(p,a,b) {
    const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy;
    const t=d?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d)):0;
    return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)<.08;
  }
  function towersFor(group,rooms,zones,spans,axis,n,kind) {
    const out=[],across=[-n[1],n[0]];
    for(const [id,stack] of spans){
      const ordered=stack.slice().sort((a,b)=>a.level-b.level);
      if(Math.abs(dot(direction(ordered[0].a,ordered[0].b),n))<.995)continue;
      let base=ordered[0].foundation;
      const items=[];
      for(const s of ordered){
        if(s.level<=base+eps)continue;
        if(!panelOnFacade(s.a,s.b,base,s.level,rooms,zones))break;
        if(rooms.some(r=>r.lo>base+eps&&r.lo<s.level-eps&&insideInterval(s.a,s.b,r.poly)))break;
        const length=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]);
        const intrudes=s.path.some(p=>{
          const t=Math.hypot(p[0]-s.a[0],p[1]-s.a[1])/length;
          const upper=kind==='wall'?s.a[2]+t*(s.b[2]-s.a[2]):Math.max(base+t*(s.b[2]-base),base+(1-t)*(s.a[2]-base));
          return p[2]<upper-.02;
        });
        if(intrudes)break;
        const a=[s.a[0],s.a[1],base],b=[s.b[0],s.b[1],base];
        items.push({id:group.id+'|'+axis+'|'+id+'|'+Math.round(base*1000),kind,role:'lateral',axis,componentId:group.id,
          a,b,topA:s.a.slice(),topB:s.b.slice(),topPath:s.path.map(p=>p.slice())});
        base=s.level;
        if(Math.abs(s.a[2]-s.b[2])>eps)break;
      }
      if(items.length)out.push({id,items,top:base,offset:dot(mid(items[0].a,items[0].b),across)});
    }
    return out;
  }
  function closedAtRoof(walls,top) {
    const links=new Map();
    for(const w of walls.filter(w=>w.a[2]<top-eps&&w.top>=top-eps)){
      const a=xy(w.a),b=xy(w.b);
      if(!links.has(a))links.set(a,new Set());
      if(!links.has(b))links.set(b,new Set());
      links.get(a).add(b);links.get(b).add(a);
    }
    if(links.size<4||[...links.values()].some(n=>n.size!==2))return false;
    const queue=[links.keys().next().value],seen=new Set(queue);
    for(const id of queue)for(const n of links.get(id))if(!seen.has(n)){seen.add(n);queue.push(n);}
    return seen.size===links.size;
  }
  function coreLines(frame,rooms,boxes,cores,basis,top) {
    const lines=[[],[]],wallsByCore=new Map();
    for(const w of frame.coreWalls||[])put(wallsByCore,w.coreId,w);
    // A landing can couple an exterior core to the program through its connected infill.
    const bounds=rooms.flatMap(r=>r.poly);
    const xr=range(bounds.map(p=>dot(p,basis[0]))),yr=range(bounds.map(p=>dot(p,basis[1])));
    const nearGroup=p=>[xr,yr].every(([lo,hi],i)=>dot(p,basis[i])>=lo-.1&&dot(p,basis[i])<=hi+.1);
    const plates=rooms.concat(boxes.filter(b=>b.generated&&polygon(b).some(nearGroup)).map(plate));
    for(const [id,walls] of wallsByCore){
      const c=cores.find(v=>v.id===id);
      const cap=c?.top??Math.max(...walls.map(w=>w.top)),foot=c?.z??Math.min(...walls.map(w=>w.a[2]));
      if(foot>eps||cap<top-eps)continue;
      if(rooms.some(r=>r.lo<foot-eps && walls.some(w=>contains(r.poly,mid(w.a,w.b)))))continue;
      const connected=frame.members.some(m=>m.kind==='beam'&&m.role!=='core-edge'&&[m.a,m.b].some((p,i)=>{
        const q=i?m.a:m.b;
        return p[2]>=top-eps && plates.some(r=>p[2]<=r.hi+eps&&p[2]>=r.lo-eps&&contains(r.poly,p))&&
          walls.some(w=>p[2]>=w.a[2]-eps&&p[2]<=w.top+eps&&nearSegment(p,w.a,w.b)&&!nearSegment(q,w.a,w.b));
      }));
      if(!connected)continue;
      const byAxis=basis.map(n=>walls.filter(w=>w.a[2]<=foot+eps && w.top>=top-eps&&
        Math.hypot(w.a[0]-w.b[0],w.a[1]-w.b[1])>(w.thickness||0)+eps&&Math.abs(dot(direction(w.a,w.b),n))>.995));
      const offsets=byAxis.map((ws,i)=>unique(ws.map(w=>dot(mid(w.a,w.b),[-basis[i][1],basis[i][0]]))));
      const closed=closedAtRoof(walls,top)&&offsets.every(xs=>xs.length>=2&&xs.at(-1)-xs[0]>eps);
      offsets.forEach((xs,i)=>{if(xs.length)lines[i].push({id,closed,offset:(xs[0]+xs.at(-1))/2});});
    }
    return lines;
  }
  function choices(towers,core,extent,top) {
    const [lo,hi]=extent,center=(hi+lo)/2,width=hi-lo;
    const left=x=>x<=lo+width/3+eps,right=x=>x>=hi-width/3-eps;
    const central=core.find(c=>c.closed&&Math.abs(c.offset-center)<=width/6+eps);
    if(central||(core.some(c=>left(c.offset))&&core.some(c=>right(c.offset))))
      return {selected:[],status:'core',reason:central?'The connected core has continuous wall piers, a closed roof ring and a location in the middle third of the plan width for this direction.':'Separated, frame-connected core walls already occupy both sides in this direction.'};
    const selected=[],positions=core.map(c=>c.offset);
    const ready=towers.filter(t=>t.top>=top-eps);
    function select(side,target){
      if(positions.some(side))return;
      const ranked=towers.filter(t=>!selected.includes(t)&&side(t.offset)).sort((a,b)=>
        Number(b.top>=top-eps)-Number(a.top>=top-eps)||b.top-a.top||Math.abs(a.offset-target)-Math.abs(b.offset-target)||a.id.localeCompare(b.id));
      if(ranked[0]){selected.push(ranked[0]);positions.push(ranked[0].offset);}
    }
    select(left,lo);select(right,hi);
    if(!positions.length&&towers.length)select(()=>true,center);
    const complete=test=>core.some(c=>test(c.offset))||selected.some(t=>ready.includes(t)&&test(t.offset));
    const paired=complete(left)&&complete(right);
    if(paired)return {selected,status:'recommended',reason:core.length?'The added perimeter line balances the available concrete core across the plan.':'Opposite perimeter lines give this direction separated paths from the upper level to bearing.'};
    return {selected,status:positions.length?'partial':'unresolved',reason:positions.length?
      'Only part of the height or one side has a traced path. Locate another continuous line or detail a transfer.':
      'No continuous, access-clear perimeter bay or connected full-height core was found in this direction.'};
  }
  function analyze(frame,boxes=[],coreStudy=[],mode='auto') {
    const result={items:[],groups:[],notices:[],summary:''};
    if(!frame||!(frame.members||[]).length){result.summary='Generate a supported frame to study lateral bays.';return result;}
    const cores=Array.isArray(coreStudy)?coreStudy:(coreStudy?.cores||[]);
    const spans=frameEdges(frame),zones=accessVolumes(boxes,cores);
    const kind=mode==='wall'||(mode!=='brace'&&frame.material==='precast')?'wall':'brace';
    for(const g of frame.components||[]){
      const ids=new Set(g.id.split('+')), programs=boxes.filter(b=>ids.has(b.id)&&!b.generated&&b.id!=='outside');
      if(!programs.length)continue;
      const rooms=programs.map(plate),points=rooms.flatMap(r=>r.poly);
      const top=Math.max(...programs.map(b=>b.z+b.height)),angle=(g.angle??frame.angle??0)*Math.PI/180;
      const basis=[[Math.cos(angle),Math.sin(angle)],[-Math.sin(angle),Math.cos(angle)]];
      const existing=coreLines(frame,rooms,boxes,cores,basis,top);
      const group={id:g.id,name:programs.map(b=>b.name||b.id).join(' / '),axes:[]};
      for(const [i,n] of basis.entries()){
        const axis=i?'Y':'X',perp=[-n[1],n[0]],extent=range(points.map(p=>dot(p,perp)));
        const towers=towersFor(g,rooms,zones,spans,axis,n,kind);
        const r=choices(towers,existing[i],extent,top);
        const items=r.selected.flatMap(t=>t.items);
        for(const item of items){
          item.material=kind==='wall'?'concrete':frame.material;
          item.reason=kind==='wall'?'Continuous wall bay between grounded columns; coordinate diaphragm collectors and wall anchorage.':
            'Both diagonals reach beam-to-column joints; coordinate gussets, collectors and foundation anchorage.';
        }
        group.axes.push({axis,status:r.status,reason:r.reason,coreIds:existing[i].map(v=>v.id),itemIds:items.map(v=>v.id)});
        result.items.push(...items);
      }
      result.groups.push(group);
    }
    if(!result.groups.length){result.summary='No enclosed program group is available for a perimeter lateral study.';return result;}
    const counts=result.groups.flatMap(g=>g.axes),missing=counts.filter(c=>c.status==='partial'||c.status==='unresolved').length;
    result.summary=result.items.length?result.items.length+' proposed '+(kind==='wall'?'shear-wall':'cross-braced')+' bay'+(result.items.length===1?'':'s')+'.':
      counts.every(c=>c.status==='core')?'Connected concrete cores provide candidate lateral lines in both directions.':'No additional supported perimeter bays were identified.';
    if(missing)result.notices.push(missing+' group direction'+(missing===1?' needs':'s need')+' a continuous or better-distributed lateral line.');
    result.notices.push('Confirm facade openings, diaphragm continuity, collectors, connections and foundations. Check stiffness and strength through structural analysis.');
    return result;
  }
  window.ProgramBracing={analyze};
})();
