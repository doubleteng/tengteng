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
      stations.push(...ab,...bearings.map(p=>dot(p,long)));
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
  const priority={'secondary':0,'primary':1,'edge':2,'clear-span':3};
  function splitBeams(segments) {
    for(let i=0;i<segments.length;i++)for(let j=i+1;j<segments.length;j++){
      const s=segments[i],t=segments[j];if(!overlap(s.bb,t.bb))continue;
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
    const spanX=manualX?settings.spanX:nominal,spanY=manualY?settings.spanY:nominal;
    const rooms=boxes.map(geometry).filter(Boolean),angle=Number.isFinite(settings.angle)?settings.angle:layoutAngle(rooms);
    const result={material,spanX,spanY,angle,components:[],members:[],levels:[],notices:[],bayCount:0,maxClearSpan:0,columnCount:0,beamCount:0};
    if(!nominal||!rooms.length)return result;
    const directions=axes(angle),[u,v]=directions,notices=new Set(),groups=connected(rooms);
    const work=[];
    let complexity=0,projected=false,transfers=false,hallConflict=false;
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
        baseGridX:x.base,baseGridY:y.base,gridX:x.grid,gridY:y.grid,hallStep:Math.min(spanX,spanY)};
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
          if(under.every(r=>r.z>EPS) && bottom<=EPS)projected=true;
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
    if(projected)notices.add('Some elevated program edges have no box beneath them. Their proposed columns continue to grade. Check the open space and footing locations below.');
    if(transfers)notices.add('Columns above an event hall land on schematic clear-span roof girders. Review these transfer loads and girder depths.');
    if(hallConflict)notices.add('Program volumes overlap an event zone. Framing through its reserved clear volume is omitted. Review the conflicting floor and roof levels.');
    result.levels=unique(result.levels);result.notices=[...notices];
    return result;
  }
  window.generateProgramBays=generate;
})();
