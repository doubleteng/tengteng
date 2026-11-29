/* Use the placed faces in feet; every generated footprint is a CCW convex polygon. */
(function () {
  'use strict';
  const EPS = 1e-7;
  const MIN_WIDTH = 4;
  const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1];
  const mix = (a,b,f) => [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
  function area(poly) {
    let sum=0;
    for (let i=1;i+1<poly.length;i++) sum+=cross(poly[0],poly[i],poly[i+1]);
    return sum/2;
  }
  function ccw(poly) { return area(poly)<0 ? poly.reverse() : poly; }
  function halfPlane(poly, signed) {
    const out=[];
    for (let i=0;i<poly.length;i++) {
      const a=poly[i], b=poly[(i+1)%poly.length];
      const da=signed(a), db=signed(b);
      if (da>=-EPS) out.push(a);
      if ((da < -EPS && db > EPS) || (da > EPS && db < -EPS)) out.push(mix(a,b,da/(da-db)));
    }
    return area(out)>EPS ? out : [];
  }
  function partition(poly, cutter) {
    // A piece that falls outside one half-plane never needs another cut.
    let inside=poly;
    const outside=[];
    for (let i=0;i<cutter.length && inside.length;i++) {
      const a=cutter[i], b=cutter[(i+1)%cutter.length];
      const side=p=>cross(a,b,p);
      const part=halfPlane(inside,p=>-side(p));
      if (part.length) outside.push(part);
      inside=halfPlane(inside,side);
    }
    return inside.length ? {inside,outside} : {inside:[],outside:[poly]};
  }
  function footprint(b) {
    const t=(b.rotation || 0)*Math.PI/180, c=Math.cos(t), s=Math.sin(t);
    const dx=b.length/2, dy=(b.width ?? b.area/b.length)/2;
    return [[-dx,-dy],[dx,-dy],[dx,dy],[-dx,dy]].map(([x,y])=>[b.x+c*x-s*y,b.y+s*x+c*y]);
  }
  function edge(a,b) {
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
    return {a,b,normal:[dy/d,-dx/d]};
  }
  function faces(poly) { return poly.map((a,i)=>edge(a,poly[(i+1)%poly.length])); }
  function band(a,b,limit,slit) {
    // Measure between two outward faces on their common angular bisector.
    const opposition=dot(a.normal,b.normal);
    if (opposition>-.5) return;
    const dx=a.normal[0]-b.normal[0],dy=a.normal[1]-b.normal[1],d=Math.hypot(dx,dy);
    const n=[dx/d,dy/d], t=[n[1],-n[0]], cosine=dot(n,a.normal);
    const profile=e=>{
      const ends=[e.a,e.b].map(p=>[dot(p,t),dot(p,n)]).sort((p,q)=>p[0]-q[0]);
      const [p,q]=ends;
      return {lo:p[0],hi:q[0],at:v=>p[1]+(v-p[0])*(q[1]-p[1])/(q[0]-p[0])};
    };
    const x=profile(a), y=profile(b);
    let lo=Math.max(x.lo,y.lo),hi=Math.min(x.hi,y.hi);
    if (hi-lo<EPS) return;
    const gap=v=>(y.at(v)-x.at(v))*cosine;
    const g0=gap(lo),g1=gap(hi);
    if (Math.max(g0,g1)<=EPS || Math.min(g0,g1)>limit+EPS) return;
    if (Math.min(g0,g1)<MIN_WIDTH-EPS && Math.max(g0,g1)>EPS) slit();
    const slope=(g1-g0)/(hi-lo);
    if (Math.abs(slope)<EPS) {
      if (g0<MIN_WIDTH-EPS) return;
    } else {
      const v1=lo+(MIN_WIDTH-g0)/slope,v2=lo+(limit-g0)/slope;
      lo=Math.max(lo,Math.min(v1,v2));hi=Math.min(hi,Math.max(v1,v2));
    }
    if (hi-lo < MIN_WIDTH-EPS) { if (hi>lo+EPS) slit(); return; }
    const point=(u,v)=>[t[0]*u+n[0]*v,t[1]*u+n[1]*v];
    function section(start,end) {
      const poly=[point(start,x.at(start)),point(end,x.at(end)),point(end,y.at(end)),point(start,y.at(start))];
      return {poly,ends:[edge(poly[1],poly[2]),edge(poly[3],poly[0])]};
    }
    return {...section(lo,hi),section,t,lo,hi};
  }
  function candidates(rooms,limit,noticeSlit) {
    const lanes=[];
    for (let i=0;i<rooms.length;i++) for (const b of rooms.slice(i+1)) {
      const a=rooms[i],z=Math.max(a.z,b.z),top=Math.min(a.top,b.top);
      if (top-z<EPS) continue;
      for (const x of a.faces) for (const y of b.faces) {
        const lane=band(x,y,limit,noticeSlit);
        if (lane) lanes.push({...lane,z,top,owners:[a,b]});
      }
    }
    return lanes;
  }
  function visibleSections(lane,rooms,slit) {
    // Where a third box interrupts sight between the two candidate faces,
    // measure the smaller gaps from that box's own faces.
    const blocked=[];
    for (const room of rooms) {
      if (lane.owners.includes(room)) continue;
      const hit=partition(lane.poly,room.poly).inside;
      if (hit.length) {
        const stations=hit.map(p=>dot(p,lane.t));
        blocked.push([Math.min(...stations),Math.max(...stations)]);
      }
    }
    if (!blocked.length) return [lane];
    const visible=[];
    function keep(lo,hi) {
      if (hi-lo>=MIN_WIDTH-EPS) visible.push({...lane,...lane.section(lo,hi)});
      else if (hi-lo>EPS) slit();
    }
    let start=lane.lo;
    for (const [lo,hi] of blocked.sort((a,b)=>a[0]-b[0])) {
      keep(start,lo);start=Math.max(start,hi);
    }
    keep(start,lane.hi);
    return visible;
  }
  function junctions(lanesAtFloor,rooms,limit) {
    // Only fill a junction when two crossing directions both have real facing
    // boundaries, including a corridor end in each direction. Open courts stay open.
    const ends=lanesAtFloor.flatMap(l=>l.ends.map(e=>({...e,top:l.top,lane:l})));
    const faces=rooms.flatMap(r=>r.faces.map(e=>({...e,top:r.top})));
    const spans=[];
    for (let i=0;i<ends.length;i++) for (const target of [...ends.slice(i+1),...faces]) {
      const a=ends[i];
      if (a.lane===target.lane || dot(a.normal,target.normal)>-.99) continue;
      const span=band(a,target,limit,()=>{});
      if (span) spans.push({poly:span.poly,normal:a.normal,top:Math.min(a.top,target.top)});
    }
    const result=[];
    for (let i=0;i<spans.length;i++) for (const b of spans.slice(i+1)) {
      const a=spans[i];
      if (Math.abs(dot(a.normal,b.normal))>.35) continue;
      const overlap=partition(a.poly,b.poly).inside;
      if (area(overlap)>=MIN_WIDTH*MIN_WIDTH-EPS) result.push({poly:overlap,top:Math.min(a.top,b.top)});
    }
    return result;
  }
  function subtractObstacles(parts,obstacles,floor) {
    for (const obs of obstacles) {
      if (obs.top<=floor+EPS) continue;
      const next=[];
      for (const p of parts) {
        if (obs.z>=p.top-EPS) { next.push(p);continue; }
        const {inside,outside}=partition(p.poly,obs.poly);
        for (const poly of outside) next.push({poly,top:p.top});
        if (inside.length && obs.z>floor+EPS) next.push({poly:inside,top:obs.z});
      }
      parts=next;
    }
    return parts;
  }
  function unionByHeight(parts) {
    const unique=[];
    for (const p of parts.sort((a,b)=>b.top-a.top)) {
      let add=[p.poly];
      for (const prior of unique) {
        add=add.flatMap(poly=>partition(poly,prior.poly).outside);
        if (!add.length) break;
      }
      for (const poly of add) unique.push({poly,top:p.top});
    }
    return unique;
  }
  window.ProgramPlanPolygons={footprint,partition,area,ccw};
  window.generateProgramCirculation=function(boxes,maxGap=24) {
    const rooms=boxes.filter(b=>!b.generated).map(b=>{
      const poly=footprint(b);
      return {poly,faces:faces(poly),z:b.z,top:b.z+b.height};
    });
    let narrow=false;
    const lanes=candidates(rooms,maxGap,()=>{narrow=true;});
    const floors=lanes.map(l=>l.z).sort((a,b)=>b-a).filter((z,i,list)=>!i||list[i-1]-z>EPS);
    const occupied=rooms.slice(), cells=[],levels=[];
    for (const z of floors) {
      const here=rooms.filter(r=>r.z<=z+EPS && r.top>z+EPS);
      const group=lanes.filter(l=>Math.abs(l.z-z)<=EPS)
        .flatMap(l=>visibleSections(l,here,()=>{narrow=true;}));
      const pieces=unionByHeight(subtractObstacles([...group,...junctions(group,here,maxGap)],occupied,z));
      let total=0;
      for (const {poly,top} of pieces) {
        const sf=area(poly);
        if (sf<=EPS || top-z<=EPS) continue;
        const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
        const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
        cells.push({id:'circulation-'+(cells.length+1),name:'Circulation',generated:true,color:'#90aaa3',
          footprint:ccw(poly),area:sf,x:(xmin+xmax)/2,y:(ymin+ymax)/2,z,rotation:0,
          length:xmax-xmin,width:ymax-ymin,height:top-z});
        occupied.push({poly,z,top});
        total+=sf;
      }
      if (total>EPS) levels.unshift({z,area:total});
    }
    return {cells,levels,area:levels.reduce((s,l)=>s+l.area,0),narrow};
  };
})();
