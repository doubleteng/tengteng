/* Concept framing from the finished program. Plan stations, elevations and spans are in feet. */
(function () {
  'use strict';
  const defaults={precast:20,timber:30,steel:40};
  const EPS=1e-6;
  const budget=3200;
  const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]];
  const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const key=(p)=>p.map(v=>Math.round(v*1e5)).join('/');
  const axes=angle=>{const t=angle*Math.PI/180;return [[Math.cos(t),Math.sin(t)],[-Math.sin(t),Math.cos(t)]];};
  const xy=(origin,u,v,x,y)=>[origin[0]+u[0]*x+v[0]*y,origin[1]+u[1]*x+v[1]*y];
  const unique=a=>a.sort((x,y)=>x-y).filter((x,i,all)=>!i||x-all[i-1]>EPS);
  const extents=values=>[Math.min(...values),Math.max(...values)];
  const bounds=poly=>[...extents(poly.map(p=>p[0])),...extents(poly.map(p=>p[1]))];
  const overlap=(a,b)=>a[0]<=b[1]+EPS&&a[1]>=b[0]-EPS&&a[2]<=b[3]+EPS&&a[3]>=b[2]-EPS;
  const contains=(poly,p,strict=false)=>poly.every((a,i)=>{
    const b=poly[(i+1)%poly.length],side=cross(delta(b,a),delta(p,a));
    return strict ? side>EPS*len(a,b) : side>=-EPS*len(a,b);
  });
  function geometry(b) {
    const [u,v]=axes(b.rotation||0), center=[b.x,b.y],w=b.width??b.area/b.length;
    const pts=b.footprint || [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>xy(center,u,v,i*b.length/2,j*w/2));
    if (!pts || pts.length<3 || !pts.every(p=>p.every(Number.isFinite)) || !(b.height>EPS) || !Number.isFinite(b.z)) return null;
    const poly=pts.slice();
    const signed=poly.reduce((s,a,i)=>s+cross(delta(a,poly[0]),delta(poly[(i+1)%poly.length],poly[0])),0);
    if (Math.abs(signed)<EPS) return null;
    if (signed<0) poly.reverse();
    return {b,poly,bb:bounds(poly),z:b.z,top:b.z+b.height,hall:b.id==='large'||b.id==='small',width:w};
  }
  function touch(a,b) {
    if (!overlap(a.bb,b.bb)) return false;
    for (const poly of [a.poly,b.poly]) for (let i=0;i<poly.length;i++) {
      const edge=delta(poly[(i+1)%poly.length],poly[i]),normal=[edge[1],-edge[0]];
      const p=extents(a.poly.map(q=>dot(q,normal))),q=extents(b.poly.map(q=>dot(q,normal)));
      const e=EPS*Math.hypot(...normal);
      if (p[1]<q[0]-e || q[1]<p[0]-e) return false;
    }
    return true;
  }
  function connected(rooms) {
    const groups=[],remaining=new Set(rooms);
    while (remaining.size) {
      const group=[remaining.values().next().value];remaining.delete(group[0]);
      for (const room of group) for (const next of remaining) if(touch(room,next)){group.push(next);remaining.delete(next);}
      groups.push(group);
    }
    return groups;
  }
  function layoutAngle(rooms) {
    // Select a direction already present in the design, weighted by program area.
    const boxes=rooms.filter(r=>!r.b.generated).sort((a,b)=>b.b.area-a.b.area);
    let best=0,score=-1;
    for(const {b} of boxes){
      const angle=b.rotation||0;
      const vote=boxes.reduce((sum,r)=>sum+(r.b.area||1)*Math.exp(-15*Math.sin((angle-(r.b.rotation||0))*Math.PI/90)**2),0);
      if(vote>score+EPS){best=angle;score=vote;}
    }
    return ((best+540)%360)-180;
  }
  // Clip the unit parameter interval of a segment to a convex CCW footprint.
  function clip(a,b,poly) {
    const d=delta(b,a);
    let lo=0,hi=1;
    for(let i=0;i<poly.length;i++) {
      const p=poly[i],q=poly[(i+1)%poly.length],edge=delta(q,p),c=cross(edge,delta(a,p)),s=cross(edge,d);
      const tolerance=EPS*Math.hypot(...edge);
      if (Math.abs(s)<tolerance){if(c<-tolerance)return null;continue;}
      const t=-c/s;
      if(s>0)lo=Math.max(lo,t);else hi=Math.min(hi,t);
      if (lo>hi+1e-10)return null;
    }
    return [Math.max(0,lo),Math.min(1,hi)];
  }
  function merge(intervals) {
    const result=[];
    for (const [a,b] of intervals.sort((x,y)=>x[0]-y[0])) {
      if (b<=a+1e-10)continue;
      const prev=result[result.length-1];
      if(prev && a<=prev[1]+1e-9)prev[1]=Math.max(prev[1],b);else result.push([a,b]);
    }
    return result;
  }
  function portions(a,b,polys,voids=[]) {
    const ins=merge(polys.map(p=>clip(a,b,p)).filter(Boolean));
    const outs=merge(voids.flatMap(poly=>{
      const r=clip(a,b,poly);
      return r && contains(poly,at(a,b,(r[0]+r[1])/2),true) ? [r] : [];
    }));
    const result=[];
    for(const [lo,hi] of ins) {
      let cursor=lo;
      for(const [l,h] of outs){if(h<=cursor)continue;if(l>=hi)break;
        if(l>cursor)result.push([cursor,Math.min(l,hi)]);cursor=Math.max(cursor,h);}
      if(hi>cursor) result.push([cursor,hi]);
    }
    return result.map(([lo,hi])=>[at(a,b,lo),at(a,b,hi)]).filter(([p,q])=>len(p,q)>EPS);
  }
  function stations(lo,hi,target,manual,offsets) {
    const width=hi-lo,n=Math.max(1,Math.ceil(width/target-1e-9)),step=manual?target:width/n;
    if(n>budget)return null;
    const base=Array.from({length:n+1},(_,i)=>i===n?hi:lo+i*step),grid=base.slice();
    for(let i=1;i<n;i++) {
      const move=offsets?.[i];
      if(!Number.isFinite(move))continue;
      grid[i]=base[i]+move;
    }
    // Evaluate the final position of every line together: two neighbors can
    // legitimately shift past a former station while remaining in order.
    let changed;
    do {
      changed=false;
      for(let i=1;i<grid.length;i++) {
        if(grid[i]>grid[i-1]+EPS)continue;
        for(const k of [i-1,i])if(grid[k]!==base[k]){grid[k]=base[k];changed=true;}
      }
    }while(changed);
    return {base,grid,spacing:Math.min(width,step),count:n};
  }
  function segmentsAtLevel(rooms,halls,level,grid,angles,directGirders) {
    const [u,v]=angles;
    const world=(x,y)=>xy([0,0],u,v,x,y);
    const on=rooms.filter(r=>Math.abs(r.top-level)<EPS || (r.z>EPS&&Math.abs(r.z-level)<EPS));
    const blockers=halls.filter(r=>r.z<level-EPS && r.top>=level-EPS);
    const plates=on.map(r=>r.poly),voids=blockers.map(r=>r.poly);
    const segments=[];
    function add(a,b,role){if(len(a,b)>EPS)segments.push({a,b,role,bb:bounds([a,b]),cuts:[0,1]});}
    const xs=grid.gridX,ys=grid.gridY;
    for(const x of xs)for(const [a,b] of portions(world(x,ys[0]),world(x,ys.at(-1)),plates,voids))add(a,b,'primary');
    for(const y of ys)for(const [a,b] of portions(world(xs[0],y),world(xs.at(-1),y),plates,voids))add(a,b,'secondary');
    // Exposed portions of oblique edges terminate and support clipped grid lines.
    for(const r of on)for(let i=0;i<r.poly.length;i++){
      const a=r.poly[i],b=r.poly[(i+1)%r.poly.length],d=delta(b,a),l=len(a,b);
      if(l<EPS)continue;
      const out=[d[1]/l,-d[0]/l],cuts=unique([0,1,...plates.flatMap(p=>clip(a,b,p)||[])]);
      for(let j=1;j<cuts.length;j++){
        const p=at(a,b,(cuts[j-1]+cuts[j])/2),outside=[p[0]+out[0]*EPS*8,p[1]+out[1]*EPS*8];
        if(plates.some(poly=>poly!==r.poly&&contains(poly,outside)))continue;
        for(const [x,y] of portions(at(a,b,cuts[j-1]),at(a,b,cuts[j]),[r.poly],voids))add(x,y,'edge');
      }
    }
    for (const h of halls.filter(r=>Math.abs(r.top-level)<EPS)) {
      const [long,short]=h.longAxes, ab=h.longBounds, side=h.shortBounds;
      const isParallel=(a,b)=>Math.abs(dot(a,b))>1-1e-7;
      let stations;
      if(isParallel(long,u)||isParallel(long,v)){
        const axis=isParallel(long,u)?u:v,lines=isParallel(long,u)?xs:ys;
        stations=lines.map(n=>dot(long,axis)*n).filter(n=>n>ab[0]+EPS&&n<ab[1]-EPS);
      }else{
        const n=Math.max(1,Math.ceil((ab[1]-ab[0])/grid.hallStep-1e-9));
        stations=Array.from({length:n-1},(_,i)=>ab[0]+(i+1)*(ab[1]-ab[0])/n);
      }
      const bearings=directGirders.get(h)||[];
      // A transfer station already carries framing across the entire hall.
      // Omit a redundant nearby regular girder, retaining every required upper bearing.
      const transferStations=bearings.map(p=>dot(p,long));
      stations=stations.filter(s=>!transferStations.some(t=>Math.abs(s-t)<=grid.mergeDistance));
      stations.push(...ab,...transferStations);
      for(const s of unique(stations)){
        const a=xy([0,0],long,short,s,side[0]),b=xy([0,0],long,short,s,side[1]);
        for(const [p,q] of portions(a,b,[h.poly],blockers.filter(k=>k!==h && k.top>level+EPS).map(k=>k.poly))) {
          const d=delta(q,p),l2=dot(d,d);
          const joints=unique([0,1,...bearings.filter(n=>Math.abs(dot(n,long)-s)<EPS)
            .map(n=>dot(delta(n,p),d)/l2).filter(t=>t>0&&t<1)]);
          for(let j=1;j<joints.length;j++)add(at(p,q,joints[j-1]),at(p,q,joints[j]),'clear-span');
        }
      }
      // Hall edge supports may be internal to the union with another program.
      for (let i=0;i<h.poly.length;i++) {
        const a=h.poly[i],b=h.poly[(i+1)%h.poly.length];
        for(const [p,q] of portions(a,b,[h.poly],blockers.filter(k=>k!==h).map(k=>k.poly)))add(p,q,'edge');
      }
    }
    return segments;
  }
  const priority={'secondary':0,'primary':1,'edge':2,'clear-span':3,'core-edge':4};
  function splitBeams(segments) {
    const ordered=segments.slice().sort((a,b)=>a.bb[0]-b.bb[0]);
    for(let i=0;i<ordered.length;i++)for(let j=i+1;j<ordered.length;j++){
      const s=ordered[i],t=ordered[j];
      if(t.bb[0]>s.bb[1]+EPS)break;
      if(!overlap(s.bb,t.bb))continue;
      const p=delta(s.b,s.a),q=delta(t.b,t.a),r=delta(t.a,s.a),det=cross(p,q);
      function cut(s,n){if(n>1e-9&&n<1-1e-9)s.cuts.push(n);}
      if(Math.abs(det)>1e-9*Math.hypot(...p)*Math.hypot(...q)){
        const a=cross(r,q)/det,b=cross(r,p)/det;
        if(a>=-1e-9&&a<=1+1e-9&&b>=-1e-9&&b<=1+1e-9){cut(s,a);cut(t,b);}
      }else if(Math.abs(cross(r,p))<=EPS*Math.hypot(...p)) {
        for(const a of [t.a,t.b])cut(s,dot(delta(a,s.a),p)/dot(p,p));
        for(const a of [s.a,s.b])cut(t,dot(delta(a,t.a),q)/dot(q,q));
      }
    }
    const beams=new Map();
    for(const s of segments){
      const cuts=s.cuts.sort((a,b)=>a-b);
      for(let i=1;i<cuts.length;i++){
        const a=at(s.a,s.b,cuts[i-1]),b=at(s.a,s.b,cuts[i]);
        if(len(a,b)<EPS)continue;
        const k=[key(a),key(b)].sort().join('|'),old=beams.get(k);
        if(!old||priority[s.role]>priority[old.role])beams.set(k,{a,b,role:s.role});
      }
    }
    return [...beams.values()];
  }
  // Unify bearing axes where neighboring program edges nearly meet. The grid
  // stations and program polygons remain design inputs, independent of this joint.
  function shareColumnLines(result,rooms,withInfill=false,cores=[],settings={}) {
    const limit=result.mergeDistance;
    if (limit<=EPS) return;
    const lines=new Map(), beams=result.members.filter(m=>m.kind==='beam');
    for (const m of result.members) if (m.kind==='column') {
      const p=m.a.slice(0,2),id=key(p);
      if (!lines.has(id)) lines.set(id,{id,p,spans:[],joints:new Set(),incident:[],owners:[],edge:false,locked:false});
      const line=lines.get(id);
      line.spans.push([Math.min(m.a[2],m.b[2]),Math.max(m.a[2],m.b[2])]);
      line.joints.add(m.a[2]);line.joints.add(m.b[2]);
    }
    for(const beam of beams) for(const end of [beam.a,beam.b]){
      const line=lines.get(key(end.slice(0,2)));
      if(line&&line.spans.some(([lo,hi])=>end[2]>=lo-EPS&&end[2]<=hi+EPS)){
        line.incident.push(beam);
        line.joints.add(end[2]);
      }
    }
    const nearLinks=new Set(beams.filter(b=>len(b.a,b.b)<=limit+EPS).map(b=>
      [key(b.a.slice(0,2)),key(b.b.slice(0,2))].sort().join('|')));
    const real=rooms.filter(r=>!r.b.generated);
    const overlappingFootprints=real.some((r,i)=>r.b.id!=='outside'&&real.slice(i+1).some(s=>
      s.b.id!=='outside'&&Math.min(r.top,s.top)-Math.max(r.z,s.z)>EPS&&
      r.poly.some(p=>contains(s.poly,p,true))));
    const protectedRooms=rooms.filter(r=>r.hall||r.b.generated);
    const bySpan=(r,[lo,hi])=>r.top>lo+EPS && r.z<hi-EPS;
    const inRoom=(r,p)=>contains(r.poly,p);
    const occupiedGroups=connected(rooms);
    const manualX=Number.isFinite(settings.spanX),manualY=Number.isFinite(settings.spanY);
    const [u,v]=axes(result.angle);
    const gridByGroup=new Map(occupiedGroups.map(g=>[g,result.components.find(c=>c.id===g.filter(r=>!r.b.generated).map(r=>r.b.id).sort().join('+'))]));
    const explicit=Number.isFinite(settings.mergeDistance);
    // Retain two deliberately distinct grid intersections, even for a very small authored end bay.
    function assignedStations(g,p){
      const c=gridByGroup.get(g);if(!c)return null;
      const x=c.gridX.findIndex(a=>Math.abs(a-dot(u,p))<EPS*2),y=c.gridY.findIndex(a=>Math.abs(a-dot(v,p))<EPS*2);
      return x<0||y<0?null:{x,y,edits:settings.lineOffsets?.[c.id]};
    }
    function prescribedPair(a,b){
      if(!a.station||!b.station||a.group!==b.group)return false;
      return ['x','y'].some(k=>a.station[k]!==b.station[k]&&
        ((!explicit&&(k==='x'?manualX:manualY))||Object.hasOwn(a.station.edits?.[k]||{},a.station[k])||Object.hasOwn(b.station.edits?.[k]||{},b.station[k])));
    }
    const stations=[...lines.values()];
    for(const [index,line] of stations.entries()) {
      line.index=index;
      line.owners=real.filter(r=>inRoom(r,line.p)&&line.spans.some(s=>bySpan(r,s)));
      line.group=occupiedGroups.find(g=>g.some(r=>inRoom(r,line.p)));
      line.station=assignedStations(line.group,line.p);
      line.edge=line.owners.some(r=>!contains(r.poly,line.p,true));
      line.anyEdge=line.edge||withInfill&&rooms.some(r=>r.b.generated&&inRoom(r,line.p)&&!contains(r.poly,line.p,true));
      line.corner=line.owners.some(r=>r.poly.some(p=>len(p,line.p)<EPS));
      line.coreEdge=line.incident.filter(m=>m.role==='core-edge');
      line.locked=real.some(r=>r.hall && contains(r.poly,line.p,true) &&
        line.spans.some(s=>Math.abs(s[0]-r.top)<EPS));
      line.totalHeight=line.spans.reduce((sum,s)=>sum+s[1]-s[0],0);
      line.cluster=[line];
    }
    function shareable(a,b) {
      const neighboring=a.owners.some(r=>b.owners.some(q=>r!==q))&&(a.edge||b.edge);
      const infill=withInfill&&a.group&&a.group===b.group&&a.group.some(r=>r.b.generated);
      const oblique=withInfill&&(a.anyEdge||b.anyEdge)&&a.owners.some(r=>b.owners.includes(r)&&
        Math.abs(Math.sin(((r.b.rotation||0)-result.angle)*Math.PI/90))>.001);
      if(prescribedPair(a,b))return false;
      const related=withInfill&&a.group&&a.group===b.group&&(a.group.length>1||oblique);
      const shortBeam=withInfill&&nearLinks.has([a.id,b.id].sort().join('|'));
      if(!neighboring&&!infill&&!oblique&&!related&&!shortBeam)return false;
      // Upper/lower columns can meet at a floor without sharing a vertical interval.
      return a.spans.some(([lo,hi])=>b.spans.some(s=>Math.min(hi,s[1])-Math.max(lo,s[0])>=-EPS));
    }
    function legalAnchor(master,group) {
      return group.every(line=>{
        if (line===master) return true;
        if(line.locked){
          // An upper post on a hall transfer girder may move onto a nearby
          // existing post reaching that level, creating a direct vertical bearing.
          const transfers=real.filter(r=>r.hall&&contains(r.poly,line.p,true)&&line.spans.some(([lo])=>Math.abs(lo-r.top)<EPS));
          if(transfers.some(h=>!master.spans.some(([lo,hi])=>lo<h.top-EPS&&hi>=h.top-EPS)))return false;
        }
        if(withInfill){
          for(const m of line.coreEdge){
            const d=delta(m.b,m.a),l=Math.hypot(...d);
            if(Math.abs(cross(d,delta(master.p,m.a)))>EPS*l)return false;
          }
          for(const c of cores)if(contains(c.poly,master.p,true)&&line.spans.some(s=>bySpan(c,s)))return false;
        }
        for (const r of protectedRooms) {
          if(withInfill&&r.b.generated)continue;
          if (!contains(r.poly,master.p,true) || contains(r.poly,line.p,true)) continue;
          if (line.spans.some(s=>bySpan(r,s))) return false;
        }
        // A changed beam beside a hall must stay outside its clear volume.
        for (const m of line.incident) {
          const other=key(m.a.slice(0,2))===line.id?m.b:m.a;
          if(overlappingFootprints){
            const plates=rooms.filter(r=>Math.abs(r.top-m.a[2])<EPS||Math.abs(r.z-m.a[2])<EPS);
            const kept=merge(plates.map(r=>clip(master.p,other,r.poly)).filter(Boolean));
            if(kept.length!==1||kept[0][0]>EPS||kept[0][1]<1-EPS)return false;
          }
          for (const r of real) if (r.hall && m.a[2]>r.z+EPS && m.a[2]<r.top-EPS) {
            const cut=clip(master.p,other,r.poly);
            if (cut && cut[1]-cut[0]>EPS &&
                contains(r.poly,at(master.p,other,(cut[0]+cut[1])/2),true)) return false;
          }
        }
        return true;
      });
    }
    const buckets=new Map(),pairs=[];
    for (const line of stations) {
      const [ix,iy]=line.p.map(v=>Math.floor(v/limit));
      for (let i=ix-1;i<=ix+1;i++) for (let j=iy-1;j<=iy+1;j++) {
        for (const other of buckets.get(i+','+j)||[]) {
          const distance=len(line.p,other.p);
          const independent=!explicit&&line.group&&other.group&&line.group!==other.group;
          if (distance<=(independent?Math.min(limit,3):limit)+EPS && shareable(line,other)) pairs.push({line,other,distance});
        }
      }
      const cell=ix+','+iy;
      if (!buckets.has(cell)) buckets.set(cell,[]);
      buckets.get(cell).push(line);
    }
    function preference(a,b) {
      return Number(b.locked)-Number(a.locked) || (withInfill?Number(!!b.station)-Number(!!a.station)||Number(b.corner)-Number(a.corner):0) || (withInfill&&explicit?Number(b.edge)-Number(a.edge):0) || b.totalHeight-a.totalHeight ||
        b.joints.size-a.joints.size || b.incident.length-a.incident.length || a.index-b.index;
    }
    for (const {line,other} of pairs.sort((a,b)=>a.distance-b.distance)) {
      if (line.cluster===other.cluster) continue;
      // Keep every original bearing within one merge distance of the chosen axis.
      if (line.cluster.some(a=>other.cluster.some(b=>prescribedPair(a,b)))) continue;
      const joined=line.cluster.concat(other.cluster).sort(preference);
      const master=joined.find(m=>joined.every(s=>len(m.p,s.p)<=limit+EPS)&&legalAnchor(m,joined));
      if (!master) continue;
      for (const s of joined) {s.cluster=joined;s.master=master;}
    }
    const clusters=[...new Set(stations.map(s=>s.cluster))].filter(g=>g.length>1);
    if (!clusters.length) return;
    result.sharedSupportCount+=clusters.length;
    result.sharedColumnCount+=clusters.reduce((sum,g)=>sum+g.length-1,0);

    // Rebuild complete column runs at each common axis, splitting at every
    // original bearing elevation, including the shorter wing's roof.
    const replacement=[],atJoint=new Map();
    for (const group of clusters) {
      const master=group[0].master;
      const intervals=group.flatMap(s=>s.spans),ends=unique(group.flatMap(s=>[...s.joints]));
      for (let i=1;i<ends.length;i++) {
        const lo=ends[i-1],hi=ends[i],mid=(lo+hi)/2;
        if (intervals.some(s=>s[0]<mid&&s[1]>mid)) replacement.push({kind:'column',material:result.material,
          role:'column',a:[...master.p,lo],b:[...master.p,hi],shared:true});
      }
      for (const line of group) if (line!==master) for (const z of line.joints)
        atJoint.set(key([...line.p,z]),master.p);
    }
    const columns=result.members.filter(m=>m.kind==='column' && !lines.get(key(m.a.slice(0,2))).master).concat(replacement);
    // Reconnect both wings to the very same joint. Re-split affected floors
    // so seams with unequal bay counts have one beam at each overlapping edge.
    const levels=new Map(),changedLevels=new Set();
    for (const m of beams) {
      const z=m.a[2];
      if (!levels.has(z)) levels.set(z,[]);
      const from=atJoint.get(key(m.a)),to=atJoint.get(key(m.b));
      if(from||to) changedLevels.add(z);
      const a=from||m.a.slice(0,2),b=to||m.b.slice(0,2);
      if (len(a,b)>EPS) levels.get(z).push({member:m,a,b,role:m.role});
    }
    const joinedBeams=[];
    for (const [z,segments] of levels) {
      if (!changedLevels.has(z)) {joinedBeams.push(...segments.map(s=>s.member));continue;}
      const spans=splitBeams(segments.map(s=>({...s,bb:bounds([s.a,s.b]),cuts:[0,1]})));
      for (const s of spans) joinedBeams.push({kind:'beam',material:result.material,role:s.role,a:[...s.a,z],b:[...s.b,z]});
    }
    result.members=columns.concat(joinedBeams);result.columnCount=columns.length;result.beamCount=joinedBeams.length;
  }
  // Reconcile the physical centerlines, including a facade, landing header or hall
  // girder that picks up several staggered bays. Every incident end follows its node.
  function consolidateFrame(result,rooms,cores,settings) {
    const limit=result.mergeDistance;
    if(limit<EPS || rooms.length<2)return;
    const groups=connected(rooms),gridAxes=axes(result.angle);
    function authoredBeamAxis(s){
      const c=result.components.find(component=>component.id===s.groupId);
      if(!c)return null;
      for(const [k,dir,stations] of [['x',gridAxes[0],c.gridX],['y',gridAxes[1],c.gridY]]){
        if(Math.abs(dot(s.u,dir))>EPS)continue;
        const index=stations.findIndex(t=>Math.abs(t-dot(s.a,dir))<2*EPS);
        if(index<0)continue;
        const fixed=Object.hasOwn(settings.lineOffsets?.[c.id]?.[k]||{},index);
        const target=k==='x'?settings.spanX:settings.spanY;
        if(fixed||(!Number.isFinite(settings.mergeDistance)&&Number.isFinite(target)))return {k,index};
      }
      return null;
    }
    const beams=result.members.filter(m=>m.kind==='beam'), columns=result.members.filter(m=>m.kind==='column');
    const nodes=new Map(),floors=new Map(),proposals=[];
    function node(p) {
      const k=key(p.slice(0,2));
      if(!nodes.has(k))nodes.set(k,{p:p.slice(0,2),beams:[],cols:[],rules:[]});
      return nodes.get(k);
    }
    for(const c of columns)node(c.a).cols.push(c);
    function onBoundary(a,b,r){return r.poly.some((p,i)=>{
      const q=r.poly[(i+1)%r.poly.length],v=delta(q,p),l=Math.hypot(...v);
      return [a,b].every(x=>Math.abs(cross(v,delta(x,p)))<EPS*l && dot(delta(x,p),v)>=-EPS*l && dot(delta(x,q),v)<=EPS*l);
    });}
    function addFloor(z,s){if(!floors.has(z))floors.set(z,[]);floors.get(z).push(s);}
    const activeGroups=new Map();
    for(const m of beams){
      const z=m.a[2],a=m.a.slice(0,2),b=m.b.slice(0,2),l=len(a,b),u=delta(b,a).map(v=>v/l);
      const atLevel=r=>Math.abs(r.z-z)<EPS||Math.abs(r.top-z)<EPS;
      const hallEdge=rooms.some(r=>r.hall && atLevel(r)&&onBoundary(a,b,r));
      const zone=groups.find(g=>g.some(r=>atLevel(r)&&contains(r.poly,at(a,b,.5))));
      const zoneIndex=groups.indexOf(zone);
      if(!activeGroups.has(zoneIndex))activeGroups.set(zoneIndex,zone?.some(r=>r.b.generated)||zone?.some((r,i)=>zone.some((t,j)=>i!==j&&Math.min(r.top,t.top)-Math.max(r.z,t.z)>EPS))||false);
      const s={a,b,l,u,n:[-u[1],u[0]],z,m,zoneIndex,rank:m.role==='core-edge'?5:hallEdge?4:m.role==='edge'?3:m.role==='clear-span'?2:1};
      s.groupId=zone?.filter(r=>!r.b.generated).map(r=>r.b.id).sort().join('+');
      s.authored=authoredBeamAxis(s);
      node(a).beams.push(s);node(b).beams.push(s);addFloor(z,s);
    }
    const onAxis=(p,s)=>dot(delta(p,s.a),s.u);
    const distToAxis=(p,s)=>dot(delta(p,s.a),s.n);
    for(const list of floors.values()){
      const sorted=list.slice().sort((a,b)=>Math.min(a.a[0],a.b[0])-Math.min(b.a[0],b.b[0]));
      for(let i=0;i<sorted.length;i++)for(let j=i+1;j<sorted.length;j++){
        const s=sorted[i],t=sorted[j];
        if(Math.min(t.a[0],t.b[0])>Math.max(s.a[0],s.b[0])+limit)break;
        if(Math.abs(dot(s.u,t.u))<Math.cos(3.1*Math.PI/180)||s.rank===5&&t.rank===5)continue;
        const distinct=s.zoneIndex!==t.zoneIndex;
        // A designer's close-spaced interior stations and the residual end
        // bay of an isolated room are intentional. Preserve them in any material.
        if(!distinct && !activeGroups.get(s.zoneIndex))continue;
        if(!distinct&&s.authored&&t.authored&&s.authored.k===t.authored.k&&s.authored.index!==t.authored.index)continue;
        if(!distinct&&s.rank===1&&t.rank===1)continue;
        const master=s.rank>t.rank||s.rank===t.rank&&s.l>=t.l?s:t,slave=master===s?t:s;
        const p=onAxis(slave.a,master),q=onAxis(slave.b,master),lo=Math.max(0,Math.min(p,q)),hi=Math.min(master.l,Math.max(p,q));
        if(hi-lo<Math.min(4,limit*1.5)-EPS||hi-lo<.25*Math.min(s.l,t.l))continue;
        const gap=x=>Math.abs(distToAxis(at(slave.a,slave.b,(x-p)/(q-p)),master));
        const d=Math.max(gap(lo),gap(hi));
        const allowed=distinct&&!Number.isFinite(settings.mergeDistance)?Math.min(3,limit):limit;
        if(d<EPS||d>allowed+EPS)continue;
        proposals.push({slave,master,lo,hi,d});
      }
    }
    if(!proposals.length)return;
    // Higher priority geometry stays on its actual perimeter. Let a node slide
    // along such an axis (including the perpendicular boundary at a corner).
    function admissible(n,p) {
      for(const c of cores){
        if(!n.cols.some(m=>m.a[2]<c.top-EPS&&m.b[2]>c.z+EPS) && !n.beams.some(s=>s.z>=c.z-EPS&&s.z<=c.top+EPS))continue;
        if(contains(c.poly,p,true))return false;
      }
      for(const r of rooms.filter(r=>r.hall)){
        if(n.cols.some(m=>m.a[2]<r.top-EPS&&m.b[2]>r.z+EPS)&&contains(r.poly,p,true))return false;
        if(n.cols.some(m=>Math.abs(m.a[2]-r.top)<EPS)&&contains(r.poly,n.p,true))return false;
      }
      return true;
    }
    const cuts=new Map();
    function addCut(s,t) {
      if(t<=EPS||t>=1-EPS)return;
      if(!cuts.has(s))cuts.set(s,[]);
      cuts.get(s).push(t);
      const n=node(at(s.a,s.b,t));if(!n.beams.includes(s))n.beams.push(s);
    }
    // Add nodes wherever one run starts on the middle of another. Outside
    // their common interval each beam keeps its original geometry.
    for(const {slave,master,lo,hi} of proposals){
      const p=onAxis(slave.a,master),q=onAxis(slave.b,master);
      for(const x of [lo,hi])if(Math.min(Math.abs(x-p),Math.abs(x-q))>limit) addCut(slave,(x-p)/(q-p));
    }
    const bySegment=new Map();
    for(const n of nodes.values())for(const s of n.beams){if(!bySegment.has(s))bySegment.set(s,[]);bySegment.get(s).push(n);}
    for(const {slave,master,lo,hi,d} of proposals){
      for(const n of bySegment.get(slave)||[]){
        const along=onAxis(n.p,master);
        if(along<lo-limit-EPS||along>hi+limit+EPS||Math.abs(distToAxis(n.p,master))>limit+EPS)continue;
        n.rules.push({s:master,rank:master.rank,d});
      }
      for(const n of bySegment.get(master)||[]){
        const along=onAxis(n.p,master);
        if(along<lo-limit-EPS||along>hi+limit+EPS)continue;
        n.rules.push({s:master,rank:master.rank,d:0});
      }
    }
    let changed=false;
    const chosen=new Map();
    for(const [id,n] of nodes) {
      if(!n.rules.length)continue;
      const rules=n.rules.slice();
      // Shaft headers and external hall faces remain exact. A common corner
      // of two fixed axes is therefore never pulled away from its bearings.
      for(const s of n.beams)if(s.rank>=4)rules.push({s,rank:s.rank,d:0});
      rules.sort((a,b)=>b.rank-a.rank||b.s.l-a.s.l||a.d-b.d);
      const first=rules[0].s,second=rules.find(({s})=>Math.abs(cross(s.u,first.u))>.25)?.s;
      const p=second?at(first.a,first.b,cross(delta(second.a,first.a),second.u)/(cross(first.u,second.u)*first.l)):
        n.p.map((v,i)=>v-distToAxis(n.p,first)*first.n[i]);
      if(len(n.p,p)>limit*(second?Math.SQRT2:1)+EPS||!admissible(n,p)||len(n.p,p)<EPS)continue;
      chosen.set(id,p);changed=true;
    }
    if(!changed)return;
    const moved=p=>chosen.get(key(p.slice(0,2)))||p.slice(0,2);
    const byAxis=new Map();
    for(const c of columns){
      const p=moved(c.a),id=key(p);
      if(!byAxis.has(id))byAxis.set(id,{p,spans:[],sources:new Set()});
      const line=byAxis.get(id);line.spans.push(c);line.sources.add(key(c.a.slice(0,2)));
    }
    const posts=[];
    for(const {p,spans,sources} of byAxis.values()){
      if(sources.size>1){result.sharedColumnCount+=sources.size-1;result.sharedSupportCount++;}
      const zs=unique(spans.flatMap(m=>[m.a[2],m.b[2]]));
      for(let i=1;i<zs.length;i++){
        const a=zs[i-1],b=zs[i],member=spans.find(m=>m.a[2]<(a+b)/2&&m.b[2]>(a+b)/2);
        if(member)posts.push({...member,a:[...p,a],b:[...p,b],shared:member.shared||sources.size>1});
      }
    }
    const out=[];
    for(const [z,list] of floors){
      const pieces=[];
      for(const s of list){
        const params=unique([0,...cuts.get(s)||[],1]);
        for(let i=1;i<params.length;i++){
          const a=moved(at(s.a,s.b,params[i-1])),b=moved(at(s.a,s.b,params[i]));
          if(len(a,b)>EPS)pieces.push({a,b,role:s.m.role,bb:bounds([a,b]),cuts:[0,1]});
        }
      }
      for(const s of splitBeams(pieces))out.push({kind:'beam',role:s.role,material:result.material,a:[...s.a,z],b:[...s.b,z]});
    }
    result.members=posts.concat(out);result.columnCount=posts.length;result.beamCount=out.length;
  }
  // Trim the assembled frame so a shaft opening survives alignment and column
  // sharing. A cut beam terminates on a wall or on its header above a doorway.
  // Use the same enclosing walls and verified doorway openings for the core study
  // before a structural material is selected and for the completed structural frame.
  function coreEnclosure(core){
    const walls=[],landings=[];
    const entries=core.landings||[],poly=core.footprint;
    const doors=[];
    for(const landing of entries){
      const z=landing.z;
      if(!Number.isFinite(z)||(z<core.z-EPS||z>core.top+EPS))continue;
      const contact=landing.contact;
      if(!Array.isArray(contact)||contact.length!==2)continue;
      const mid=at(contact[0],contact[1],.5);
      let nearest=null;
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length],d=delta(b,a),l=len(a,b);
        if(l<EPS)continue;
        const u=dot(delta(mid,a),d)/(l*l),q=at(a,b,Math.max(0,Math.min(1,u))),distance=len(q,mid);
        if(!nearest||distance<nearest.distance)nearest={i,s:u*l,l,distance};
      }
      if(!nearest||nearest.distance>.05)continue;
      const spread=Math.min(4,len(contact[0],contact[1]),nearest.l)/2,s=Math.max(spread,Math.min(nearest.l-spread,nearest.s));
      if(spread<EPS)continue;
      doors.push({edge:nearest.i,s0:s-spread,s1:s+spread,z,top:Math.min(z+7,core.top)});
      if(Array.isArray(landing.footprint)&&landing.footprint.length>=3)landings.push(landing);
    }
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],l=len(a,b);
      const entries=doors.filter(d=>d.edge===i),coords=unique([0,l,...entries.flatMap(d=>[d.s0,d.s1])]);
      for(let j=1;j<coords.length;j++){
        const s=(coords[j-1]+coords[j])/2,voids=entries.filter(d=>d.s0<s&&d.s1>s);
        const heights=unique([core.z,core.top,...voids.flatMap(d=>[d.z,d.top])]);
        for(let k=1;k<heights.length;k++){
          const z=heights[k-1],top=heights[k],height=(z+top)/2;
          if(voids.some(d=>height>d.z&&height<d.top))continue;
          walls.push({kind:'wall',role:'core-wall',material:'concrete',coreId:core.id,
            a:[...at(a,b,coords[j-1]/l),z],b:[...at(a,b,coords[j]/l),z],top,thickness:1});
        }
      }
    }
    return {walls,landings};
  }
  window.programCoreWallPanels=core=>coreEnclosure(core).walls;

  function integrateCores(result,cores,rooms) {
    if(!cores.length)return;
    const floors=new Map(),columns=[],walls=[],landings=new Map();
    const plane=z=>{if(!floors.has(z))floors.set(z,[]);return floors.get(z);};
    const atLevel=(c,z)=>c.z<=z+EPS&&c.top>=z-EPS;
    function member(a,b,role) {
      if(len(a,b)>EPS)return {a,b,role,bb:bounds([a,b]),cuts:[0,1]};
    }
    function add(z,a,b,role){
      const seg=member(a,b,role);if(seg)plane(z).push(seg);
    }
    for(const c of cores){
      const enclosure=coreEnclosure({...c.b,footprint:c.poly,z:c.z,top:c.top});walls.push(...enclosure.walls);
      for(const landing of enclosure.landings){
        if(!landings.has(landing.z))landings.set(landing.z,[]);
        landings.get(landing.z).push(landing.footprint);
      }
    }
    for(const m of result.members){
      if(m.kind==='beam'){
        const z=m.a[2],voids=cores.filter(c=>atLevel(c,z)),p=m.a.slice(0,2),q=m.b.slice(0,2);
        const hits=merge(voids.flatMap(c=>{
          const interval=clip(p,q,c.poly);
          return interval&&contains(c.poly,at(p,q,(interval[0]+interval[1])/2),true)?[interval]:[];
        }));
        let cursor=0;
        for(const [lo,hi] of hits){if(lo>cursor)add(z,at(p,q,cursor),at(p,q,lo),m.role);cursor=hi;}
        if(cursor<1)add(z,at(p,q,cursor),q,m.role);
      }else{
        const p=m.a.slice(0,2),lo=Math.min(m.a[2],m.b[2]),hi=Math.max(m.a[2],m.b[2]);
        // A column coincident with an enclosing wall is replaced by that
        // continuous wall for exactly their common vertical interval.
        const spans=merge(cores.filter(c=>contains(c.poly,p))
          .map(c=>[Math.max(lo,c.z),Math.min(hi,c.top)]).filter(([a,b])=>b>a+EPS));
        let cursor=lo;
        for(const [start,end] of spans){
          if(start>cursor+EPS)columns.push({...m,a:[...p,cursor],b:[...p,start]});
          cursor=end;
        }
        if(hi>cursor+EPS)columns.push({...m,a:[...p,cursor],b:[...p,hi]});
      }
    }
    for(const [z,footprints] of landings) {
      for(const poly of footprints)for(let i=0;i<poly.length;i++)
        for(const [a,b] of portions(poly[i],poly[(i+1)%poly.length],[poly],cores.filter(c=>atLevel(c,z)).map(c=>c.poly)))
          add(z,a,b,'core-edge');
    }
    // Only frame those lengths of the core perimeter that abut an actual
    // modeled floor or roof. Other sides remain exposed as vertical walls.
    for(const z of unique(result.levels.concat([...floors.keys()]))) {
      const plates=rooms.filter(r=>Math.abs(r.top-z)<EPS||Math.abs(r.z-z)<EPS).map(r=>r.poly).concat(landings.get(z)||[]);
      if(!plates.length)continue;
      for(const c of cores.filter(c=>atLevel(c,z)))for(let i=0;i<c.poly.length;i++){
        const a=c.poly[i],b=c.poly[(i+1)%c.poly.length];
        for(const [p,q] of portions(a,b,plates))add(z,p,q,'core-edge');
      }
    }
    const beams=[];
    for(const [z,segments] of floors)for(const b of splitBeams(segments)){
      beams.push({kind:'beam',role:b.role,material:result.material,a:[...b.a,z],b:[...b.b,z]});
    }
    result.members=columns.concat(beams);
    result.beamCount=beams.length;result.columnCount=columns.length;
    result.coreWalls=walls;result.coreCount=cores.length;
    result.coreWallCount=walls.length;
    result.coreBearingCount=beams.filter(b=>cores.some(c=>atLevel(c,b.a[2])&&[b.a,b.b].some(p=>contains(c.poly,p)&&!contains(c.poly,p,true)))).length;
  }
  // Evaluate a projection against the preceding support interval along its
  // own continuous floor beam. A disconnected raised building has no backspan.
  function resolveOverhangs(result,rooms,cores,settings) {
    const ratio=result.cantileverRatio;
    const cols=new Map(),beamsByZ=new Map(),targets=new Map(),records=[];
    for(const m of result.members){
      if(m.kind==='column'){
        const k=key(m.a.slice(0,2));if(!cols.has(k))cols.set(k,[]);
        cols.get(k).push(m);
      }else{
        const z=m.a[2];if(!beamsByZ.has(z))beamsByZ.set(z,[]);
        beamsByZ.get(z).push(m);
      }
    }
    const inside=(room,p)=>contains(room.poly,p);
    for(const upper of rooms.filter(r=>!r.b.generated&&(r.z>EPS||r.b.id==='outside'))){
      // Open-sided covered exterior is framed at its roof. A neighboring
      // full-height interior frame can furnish an actual backspan at the eave.
      const canopy=upper.b.id==='outside' && upper.z<=EPS;
      const z=canopy?upper.top:upper.z;
      const lower=rooms.filter(r=>r!==upper&&!r.b.generated&&r.z<z-EPS&&r.top>=z-EPS);
      const supported=lower.some(r=>touch(r,upper));
      const floor=beamsByZ.get(z)||[],sameFloorUppers=rooms.filter(r=>!r.b.generated&&Math.abs(r.z-z)<EPS);
      const rays=new Map();
      function addRay(p,q){const k=key(p);if(!rays.has(k))rays.set(k,[]);rays.get(k).push(q);}
      for(const m of floor){addRay(m.a.slice(0,2),m.b.slice(0,2));addRay(m.b.slice(0,2),m.a.slice(0,2));}
      function bearing(p){
        const walls=cores.some(c=>c.z<z+EPS&&c.top>=z-EPS&&contains(c.poly,p)&&!contains(c.poly,p,true));
        if(walls)return true;
        return lower.some(r=>inside(r,p))&&cols.get(key(p))?.some(c=>Math.min(c.a[2],c.b[2])<z-EPS&&Math.max(c.a[2],c.b[2])>=z-EPS);
      }
      function traverse(tip,first) {
        const length=len(tip,first),dir=delta(first,tip).map(x=>x/length);
        const bearings=[];let p=first,steps=0;
        while(p&&steps++<=floor.length+1){
          if(bearing(p)){
            bearings.push(p);if(bearings.length===2)break;
          }
          p=(rays.get(key(p))||[]).find(q=>{
            const v=delta(q,p),l=Math.hypot(...v);
            return l>EPS && dot(v,dir)>0 && Math.abs(cross(v,dir))<EPS*l;
          });
        }
        if(bearings.length<2)return null;
        const [support,end]=bearings,projection=len(tip,support),backspan=len(support,end);
        if(backspan<EPS)return null;
        return {tip:[...tip,z],support:[...support,z],backspanEnd:[...end,z],projection,backspan,ratio:projection/backspan};
      }
      for(const [id,stack] of cols){
        const m=stack.find(c=>Math.min(c.a[2],c.b[2])<z-EPS&&Math.max(c.a[2],c.b[2])>=z-EPS);
        if(!m)continue;
        const p=m.a.slice(0,2);
        if(!inside(upper,p)||lower.some(r=>inside(r,p))||!rays.has(id))continue;
        const marker=id+'@'+z;if(targets.has(marker))continue;
        const boundary=upper.poly.some((a,i)=>{
          const b=upper.poly[(i+1)%upper.poly.length],d=delta(b,a),l=Math.hypot(...d);
          if(l<EPS||Math.abs(cross(d,delta(p,a)))>EPS*l)return false;
          const out=[p[0]+d[1]/l*.001,p[1]-d[0]/l*.001];
          return !sameFloorUppers.some(r=>r!==upper&&inside(r,out));
        });
        // A wide projection may contain several unseen rows below the
        // elevated floor. Evaluate all its exposed joints, including the
        // intermediate rows. A fully detached building has ordinary interior columns.
        if(!boundary&&(!supported||canopy))continue;
        if(canopy&&!supported)continue;
        const options=supported?(rays.get(id)||[]).map(q=>traverse(p,q)).filter(Boolean):[];
        const best=options.sort((a,b)=>a.ratio-b.ratio)[0];
        if(best) {
          best.action=best.ratio<=ratio+EPS?'cantilever':settings.keepLongCantilevers===true?'review':'post';
          best.edge=boundary;
          records.push(best);
        }
        targets.set(marker,{p,z,action:best?.action||'post'});
      }
    }
    if(!targets.size)return;
    const applies=new Map();
    for(const t of targets.values()){
      const id=key(t.p);if(!applies.has(id))applies.set(id,[]);
      applies.get(id).push(t);
    }
    // Keep the segment above the overhanging floor. It lands on that floor
    // beam, while the removed lower length becomes the clear space below.
    // If a projected post lands on a lower roof without an existing
    // vertical bearing at its plan position, keep the post continuous to
    // grade. Where there is a lower framed beam/column the segment of
    // that existing support remains ordinary framing.
    const next=[],supports=new Set();
    for(const m of result.members){
      const rules=m.kind==='column'&&applies.get(key(m.a.slice(0,2)));
      if(!rules){next.push(m);continue;}
      const lo=Math.min(m.a[2],m.b[2]),hi=Math.max(m.a[2],m.b[2]);
      const levels=unique([lo,hi,...rules.map(t=>t.z).filter(z=>z>lo+EPS&&z<hi-EPS)]);
      for(let i=1;i<levels.length;i++){
        const base=levels[i-1],top=levels[i],mid=(base+top)/2;
        const nearest=rules.filter(t=>t.z>mid).sort((a,b)=>a.z-b.z)[0];
        const p=m.a.slice(0,2);
        const lowerRoof=nearest?Math.max(0,...rooms.filter(r=>!r.b.generated&&r.top<nearest.z-EPS&&inside(r,p)&&
          (beamsByZ.get(r.top)||[]).some(b=>{
            const a=b.a.slice(0,2),d=delta(b.b,a),t=dot(delta(p,a),d)/dot(d,d);
            return t>=-EPS&&t<=1+EPS&&len(p,at(a,b.b,t))<EPS;
          })).map(r=>r.top)):-Infinity;
        if(nearest&&mid>=lowerRoof-EPS&&nearest.action!=='post')continue;
        const segment={...m,a:[...p,base],b:[...p,top]};
        if(nearest&&mid>=lowerRoof-EPS&&nearest.action==='post'){
          segment.role='overhang-support';segment.autoSupport=true;segment.projectedSupport=true;
          supports.add(key(p));
        }
        next.push(segment);
      }
    }
    result.members=next;result.columnCount=next.filter(m=>m.kind==='column').length;
    result.overhangSupportCount=supports.size;result.cantilevers=records;
  }
  function countCells(group,g,angle){
    const [u,v]=angle;
    const polys=group.map(r=>{const p=r.poly.map(q=>[dot(q,u),dot(q,v)]);return {p,b:bounds(p)};});
    let count=0;
    for(let i=0;i<g.countX;i++)for(let j=0;j<g.countY;j++){
      const box=[g.gridX[i],g.gridX[i+1],g.gridY[j],g.gridY[j+1]];
      // SAT with strict overlap counts cells touched by positive area only.
      const p=[[box[0],box[2]],[box[1],box[2]],[box[1],box[3]],[box[0],box[3]]];
      if(polys.some(r=>{
        if(Math.min(box[1],r.b[1])-Math.max(box[0],r.b[0])<=EPS||Math.min(box[3],r.b[3])-Math.max(box[2],r.b[2])<=EPS)return false;
        return r.p.every((a,k)=>{const d=delta(r.p[(k+1)%r.p.length],a);return p.some(q=>cross(d,delta(q,a))>EPS*Math.hypot(...d));});
      }))count++;
    }
    return count;
  }
  function generate(boxes,settings={}) {
    const material=settings.material==='concrete'?'precast':settings.material,nominal=defaults[material];
    const manualX=Number.isFinite(settings.spanX)&&settings.spanX>0,manualY=Number.isFinite(settings.spanY)&&settings.spanY>0;
    const targets=window.ProgramTrusses?.defaults(material,settings.horizontalSystem);
    const spanX=manualX?settings.spanX:(targets?.x??nominal),spanY=manualY?settings.spanY:(targets?.y??nominal);
    const shortSpan=Math.min(spanX||0,spanY||0);
    const mergeDistance=Number.isFinite(settings.mergeDistance)?Math.max(0,Math.min(settings.mergeDistance,shortSpan/2)):Math.min(5,shortSpan*.20);
    const rooms=boxes.map(geometry).filter(Boolean),angle=Number.isFinite(settings.angle)?settings.angle:layoutAngle(rooms);
    const result={material,spanX,spanY,mergeDistance,angle,components:[],members:[],levels:[],notices:[],bayCount:0,maxClearSpan:0,columnCount:0,columnLineCount:0,beamCount:0,sharedSupportCount:0,sharedColumnCount:0,coreCount:0,coreWalls:[],coreWallCount:0,coreBearingCount:0,cantilevers:[],overhangSupportCount:0,
      cantileverRatio:Number.isFinite(settings.cantileverRatio)&&settings.cantileverRatio>0?settings.cantileverRatio:1/3};
    if(!nominal||!rooms.length)return result;
    const directions=axes(angle),[u,v]=directions,notices=new Set(),groups=connected(rooms);
    const work=[];
    let complexity=0,transfers=false,hallConflict=false;
    for (const group of groups) {
      const programs=group.filter(r=>!r.b.generated),id=programs.map(r=>r.b.id).sort().join('+');
      if(!programs.length)continue;
      const pts=group.flatMap(r=>r.poly);
      const [x0,x1]=extents(pts.map(p=>dot(p,u))),[y0,y1]=extents(pts.map(p=>dot(p,v)));
      const edits=settings.lineOffsets?.[id],x=stations(x0,x1,spanX,manualX,edits?.x),y=stations(y0,y1,spanY,manualY,edits?.y);
      const levels=unique(group.flatMap(r=>r.z>EPS?[r.z,r.top]:[r.top]));
      complexity+=x&&y?x.count*y.count*levels.length:Infinity;
      if(complexity>budget){
        result.notices=['This grid would exceed the interactive framing limit. Increase the target spans or shorten the longest program footprint.'];return result;
      }
      const g={id,programNames:programs.map(r=>r.b.name||r.b.id),baseZ:Math.min(0,...group.map(r=>r.z)),angle,countX:x.count,countY:y.count,spacingX:x.spacing,spacingY:y.spacing,
        baseGridX:x.base,baseGridY:y.base,gridX:x.grid,gridY:y.grid,mergeDistance,hallStep:Math.min(spanX,spanY)};
      for(const [axis,values,manual,target] of [['X',x.grid,manualX,spanX],['Y',y.grid,manualY,spanY]]) {
        if(!manual||values.length<3)continue;
        const end=Math.min(values[1]-values[0],values.at(-1)-values.at(-2));
        if(end<target/4)notices.add('A fixed '+axis+' target leaves a '+Number(end.toFixed(2))+' ft end bay. Adjust the target or move the adjoining grid line.');
      }
      work.push({group,g,levels});
    }
    for (const {group,g,levels} of work) {
      result.components.push(g);result.levels.push(...levels);result.bayCount+=countCells(group,g,directions);
      const halls=group.filter(r=>r.hall);
      for(const h of halls){
        const own=axes(h.b.rotation||0);
        h.longAxes=h.b.length>=h.width?own:[own[1],own[0]];
        h.longBounds=extents(h.poly.map(p=>dot(p,h.longAxes[0])));h.shortBounds=extents(h.poly.map(p=>dot(p,h.longAxes[1])));
        const clear=h.shortBounds[1]-h.shortBounds[0];result.maxClearSpan=Math.max(clear,result.maxClearSpan);
        if(clear>Math.min(spanX,spanY)+EPS)notices.add((h.b.name||'Event hall')+' uses a '+Number(clear.toFixed(2))+' ft clear span across its short direction. Review a long-span system for the selected material.');
      }
      const directGirders=new Map(),vertical=new Map();
      for(const level of levels.slice().reverse()){
        const profile=segmentsAtLevel(group,halls,level,g,directions,directGirders);
        const beams=splitBeams(profile);
        const nodes=new Map();
        for(const b of beams){
          result.members.push({kind:'beam',material,role:b.role,a:[...b.a,level],b:[...b.b,level]});
          nodes.set(key(b.a),b.a);nodes.set(key(b.b),b.b);
        }
        result.beamCount+=beams.length;
        for (const p of nodes.values()){
          const activeHalls=halls.filter(h=>contains(h.poly,p,true));
          if(activeHalls.some(h=>h.z<level-EPS&&h.top>=level-EPS))continue;
          const under=group.filter(r=>contains(r.poly,p));
          // Grade is the schematic bearing plane. Where a lower program exists
          // under this joint, carry the same column down to its lowest base.
          let bottom=Math.min(0,...under.map(r=>r.z)),roof=null;
          for(const h of activeHalls)if(h.top<level-EPS && h.top>bottom+EPS){bottom=h.top;roof=h;}
          if(roof){
            if(!directGirders.has(roof))directGirders.set(roof,[]);
            directGirders.get(roof).push(p);transfers=true;
          }
          if(level<=bottom+EPS)continue;
          const k=key(p);
          if(!vertical.has(k))vertical.set(k,{p,spans:[]});
          vertical.get(k).spans.push([bottom,level]);
        }
      }
      // Keep columns continuous and split only at actual framing nodes or bearings.
      for(const {p,spans} of vertical.values()){
        const ends=unique(spans.flat());
        for(let i=1;i<ends.length;i++){
          const z=ends[i-1],t=ends[i],mid=(z+t)/2;
          if(!spans.some(([a,b])=>a<mid&&b>mid))continue;
          result.members.push({kind:'column',material,role:'column',a:[...p,z],b:[...p,t]});result.columnCount++;
        }
      }
      for(const h of halls)for(const r of group){
        if(h===r||r.b.generated||Math.min(h.top,r.top)-Math.max(h.z,r.z)<=EPS)continue;
        const inward=r.poly.map(p=>at(p,[r.b.x,r.b.y],1e-5)),hr={poly:inward,bb:bounds(inward)};
        if(touch(h,hr))hallConflict=true;
      }
    }
    if(rooms.some(r=>r.b.id==='architectural'))notices.add('Architectural spaces are shown as one volume. Locate the open-to-sky area before developing the roof framing.');

    if(transfers)notices.add('Columns above an event hall land on schematic clear-span roof girders. Review these transfer loads and girder depths.');
    if(hallConflict)notices.add('Program volumes overlap an event zone. Framing through its reserved clear volume is omitted. Review the conflicting floor and roof levels.');
    shareColumnLines(result,rooms,false,[],settings);
    const cores=(settings.cores||[]).map(c=>geometry({...c,height:c.top-c.z})).filter(Boolean);
    integrateCores(result,cores,rooms);
    const cutFrame=result.members;
    // Unifying columns can make two formerly skewed edge beams nearly parallel.
    // Reconcile those final bearings before computing overhang reactions.
    for(let pass=0;pass<2;pass++){
      const before=result.members;
      consolidateFrame(result,rooms,cores,settings);
      shareColumnLines(result,rooms,true,cores,settings);
      if(result.members===before)break;
    }
    // A shared exterior post can now land exactly on a shaft wall. Reclip
    // only edited framing so the wall takes that reaction and doors stay open.
    if(cores.length&&result.members!==cutFrame)integrateCores(result,cores,rooms);
    // Overhang evaluation removes or relabels existing column intervals. All
    // surviving edge supports therefore inherit the same consolidated axes.
    resolveOverhangs(result,rooms,cores,settings);
    if(result.overhangSupportCount)notices.add(result.overhangSupportCount+' exposed edge support'+(result.overhangSupportCount===1?'':'s')+' under elevated program. Review the bearing and open space below.');
    if(result.cantilevers.some(r=>r.action==='review'))notices.add('Long cantilevers were retained for design review. Check the beam, backspan and connection for these projections.');
    result.columnLineCount=new Set(result.members.filter(m=>m.kind==='column').map(m=>key(m.a.slice(0,2)))).size;
    if (result.sharedSupportCount) notices.add(result.sharedSupportCount===1?
      'One shared column line carries framing from adjoining program blocks.':
      result.sharedSupportCount+' shared column lines carry framing from adjoining program blocks.');
    result.levels=unique(result.levels);result.notices=[...notices];
    window.ProgramRoofs?.conformFrame?.(result,boxes);
    window.ProgramTrusses?.apply(result,boxes,settings);
    return result;
  }
  window.generateProgramBays=generate;
})();
