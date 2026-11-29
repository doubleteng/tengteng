/* Schematic steel and timber trusses. Centerlines, panel spacing and solid sections use feet. */
(function () {
  'use strict';
  const EPS=1e-5;
  const reference={precast:20,timber:30,steel:40};
  const primaryTarget={steel:60,timber:45};
  function defaults(material,system){
    const x=reference[material];
    return {x,y:system==='truss'?(primaryTarget[material]||x):x};
  }
  const key=p=>p.map(x=>Math.round(x*1e5)).join('/');
  const plan=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const mix=(a,b,t)=>a.map((n,i)=>n+t*(b[i]-n));
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const axis=(a,b)=>{const l=plan(a,b);return l>EPS?[(b[0]-a[0])/l,(b[1]-a[1])/l]:null;};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  function append(map,k,v){if(!map.has(k))map.set(k,[]);map.get(k).push(v);}

  // Both exporters use the same perpendicular sections, including vertical webs in a rotated frame.
  function rings(m){
    const d=m.b.map((x,i)=>x-m.a[i]),l=Math.hypot(...d),dir=d.map(v=>v/l);
    const uxy=axis(m.a,m.b)||m.axis||[1,0],u=[-uxy[1],uxy[0],0];
    const v=[-dir[2]*u[1],dir[2]*u[0],dir[0]*u[1]-dir[1]*u[0]];
    return [m.a,m.b].map(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      p.map((n,k)=>n+i*.5*m.width*u[k]+j*.5*m.depth*v[k])));
  }

  function footprint(box){
    if(box.footprint)return box.footprint;
    const a=(box.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),w=box.width??box.area/box.length;
    return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[
      box.x+c*i*box.length/2-s*j*w/2,box.y+s*i*box.length/2+c*j*w/2]);
  }
  function onEdge(p,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],s=dx*dx+dy*dy;
    if(s<EPS*EPS)return false;
    const t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/s,0,1);
    return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)<EPS;
  }
  // Clip a plan run against a convex room/shaft. Include walls on the footprint boundary.
  function insideInterval(a,b,poly){
    let lo=0,hi=1;
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],x=q[0]-p[0],y=q[1]-p[1];
      const first=x*(a[1]-p[1])-y*(a[0]-p[0]),z=x*(b[1]-a[1])-y*(b[0]-a[0]);
      if(Math.abs(z)<EPS){if(first < -EPS*Math.max(1,Math.hypot(x,y)))return null;continue;}
      if(z>0)lo=Math.max(lo,-first/z);else hi=Math.min(hi,-first/z);
      if(hi-lo<EPS)return null;
    }
    return [lo,hi];
  }

  function framingGraph(frame){
    const posts=new Map(),eligible=new Map(),all=new Map(),bearingCache=new Map(),candidates=[];
    const angle=(frame.angle||0)*Math.PI/180,yAxis=[-Math.sin(angle),Math.cos(angle)];
    for(const m of frame.members){
      if(m.kind==='column'){append(posts,key(m.a.slice(0,2)),m);continue;}
      if(m.kind!=='beam')continue;
      const u=axis(m.a,m.b);if(!u)continue;
      const use=m.role==='primary'||m.role==='clear-span'||(m.role==='edge'&&Math.abs(dot(u,yAxis))>.999);
      if(use)candidates.push(m);
      for(const [p,q] of [[m.a,m.b],[m.b,m.a]]){
        const k=key(p),edge={m,to:q,direction:axis(p,q)};
        append(all,k,edge);
        if(use)append(eligible,k,edge);
      }
    }
    function bearing(p){
      const k=key(p);if(bearingCache.has(k))return bearingCache.get(k);
      const found=!!posts.get(key(p.slice(0,2)))?.some(c=>Math.min(c.a[2],c.b[2])<p[2]-EPS&&Math.max(c.a[2],c.b[2])>=p[2]-EPS)
        ||(frame.coreWalls||[]).some(w=>w.a[2]<p[2]-EPS&&w.top>=p[2]-EPS&&onEdge(p,w.a,w.b));
      bearingCache.set(k,found);return found;
    }
    function panelPoint(p,d){
      return posts.has(key(p.slice(0,2)))||all.get(key(p))?.some(e=>Math.abs(dot(e.direction,d))<.9999);
    }
    const taken=new Set(),runs=[];
    for(const m of candidates)for(const [a,b] of [[m.a,m.b],[m.b,m.a]]){
      if(taken.has(m)||!bearing(a))continue;
      const points=[a,b],members=[m],d=axis(a,b);
      let p=b;
      while(!bearing(p)){
        const next=(eligible.get(key(p))||[]).filter(e=>!taken.has(e.m)&&dot(d,e.direction)>.99999);
        if(next.length!==1)break;
        const edge=next[0];members.push(edge.m);p=edge.to;points.push(p);
      }
      if(!bearing(p))continue;
      for(const e of members)taken.add(e);
      const span=plan(a,p);
      if(span>EPS)runs.push({points,members,span,axis:d,panelPoint});
    }
    return runs;
  }

  function along(run){
    const stations=[0];
    for(let i=1;i<run.points.length;i++)stations.push(stations[i-1]+plan(run.points[i-1],run.points[i]));
    function point(s){
      const i=stations.findIndex(t=>t>=s-EPS);
      if(i<=0)return i===0?run.points[0]:run.points.at(-1);
      return mix(run.points[i-1],run.points[i],clamp((s-stations[i-1])/(stations[i]-stations[i-1]),0,1));
    }
    return {stations,point,length:stations.at(-1)};
  }

  function spaceFor(run,path,depth,rooms,cores){
    // Test every changed roof plane and every point where the span enters or leaves a program.
    let down=true,up=true;
    const a=run.points[0],b=run.points.at(-1),intervals=rooms.map(({box,poly})=>({box,iv:insideInterval(a,b,poly)})).filter(r=>r.iv);
    const coreIntervals=cores.map(({box,poly})=>({box,iv:insideInterval(a,b,poly)})).filter(r=>r.iv);
    const cuts=[0,1,...path.stations.map(s=>s/path.length),...intervals.flatMap(r=>r.iv),...coreIntervals.flatMap(r=>r.iv)].sort((x,y)=>x-y);
    for(let i=1;i<cuts.length&&(down||up);i++){
      const lo=cuts[i-1],hi=cuts[i];if(hi-lo<EPS)continue;
      const t=(lo+hi)/2,low=Math.min(path.point(lo*path.length)[2],path.point(hi*path.length)[2]);
      const high=Math.max(path.point(lo*path.length)[2],path.point(hi*path.length)[2]);
      const active=intervals.filter(({iv})=>iv[0]<=t&&iv[1]>=t);
      // Keep the canopy and ordinary occupied floors usable below a downstand. A grade
      // beam may extend downward only into actual modeled below-grade space.
      const floors=active.filter(({box})=>box.z<low-EPS).map(({box})=>box.z);
      const floor=floors.length?Math.max(...floors):0;
      if(low-depth<floor+7-EPS)down=false;
      for(const {box} of active){
        const top=box.z+box.height;
        if((box.heightLocked||box.id==='large'||box.id==='small')&&box.z<high-EPS&&low-depth<top-EPS)down=false;
        if(box.z<high+depth-EPS&&top>low+EPS){
          const polyRoof=window.ProgramRoofs;
          const ownRoof=polyRoof?.profiled(box)&&[lo,t,hi].every(s=>{
            const q=path.point(s*path.length);return Math.abs(q[2]-box.z-polyRoof.heightAt(box,q[0],q[1]))<.05;
          });
          if(!ownRoof)up=false;
        }
      }
      for(const {box,iv} of coreIntervals)if(iv[0]<=t&&iv[1]>=t){
        if(box.top>low-depth+EPS&&box.z<high-EPS)down=false;
        if(box.top>low+EPS&&box.z<high+depth-EPS)up=false;
      }
    }
    return down?-1:up?1:0;
  }

  function putTruss(frame,run,path,depth,sign,sections,remaining){
    const id='truss-'+String(frame.trusses.length+1).padStart(3,'0'),n=path.length;
    const anchors=[0,...path.stations.slice(1,-1).filter((s,i)=>run.panelPoint(run.points[i+1],run.axis)),n];
    const target=Math.min(n/4,10,Math.max(5,depth*1.5)),panel=[0];
    const estimatedPanels=Math.ceil(n/target)+anchors.length-2;
    // Authoring fields allow arbitrary spans. Keep all members of a truss together
    // when a grid is too large for an interactive model.
    if(estimatedPanels>240||4*estimatedPanels+path.stations.length>remaining)return [];
    for(let i=1;i<anchors.length;i++){
      const from=anchors[i-1],to=anchors[i],count=Math.ceil((to-from)/target-1e-7);
      for(let j=1;j<=count;j++)panel.push(from+(to-from)*j/count);
    }
    const deck=panel.map(path.point),outer=deck.map(p=>[p[0],p[1],p[2]+sign*depth]);
    const role=run.members.some(m=>m.role==='clear-span')?'clear-span':run.members[0].role;
    frame.trusses.push({id,material:frame.material,role,span:run.span,depth,panels:panel.length-1,
      placement:sign<0?'downstand':'upstand',a:deck[0],b:deck.at(-1)});
    const out=[];
    function member(a,b,part,carrying=false){
      const chord=part.endsWith('chord');
      out.push({kind:carrying?'beam':'truss',role:carrying?role:'truss-'+part,material:frame.material,
        trussId:id,trussPart:part,a,b,axis:run.axis,width:chord?sections.chord[0]:sections.web[0],depth:chord?sections.chord[1]:sections.web[1]});
    }
    // Preserve every source roof breakpoint on the loaded chord. Secondary girders and
    // transferred columns meet that chord at panel points, even on a profiled roof.
    const all=[...panel,...path.stations].sort((a,b)=>a-b).filter((s,i,list)=>!i||s-list[i-1]>EPS);
    const carrying=sign<0?'top-chord':'bottom-chord',returning=sign<0?'bottom-chord':'top-chord';
    for(let i=1;i<all.length;i++)member(path.point(all[i-1]),path.point(all[i]),carrying,true);
    const last=panel.length-1;
    for(let i=1;i<last;i++){
      member(deck[i],outer[i],'vertical');
      if(i+1<last){
        member(outer[i],outer[i+1],returning);
        if((panel[i]+panel[i+1])/2<n/2)member(deck[i],outer[i+1],'diagonal');
        else member(outer[i],deck[i+1],'diagonal');
      }
    }
    // Taper the first and last panels to the actual beam-column (or wall) joint.
    member(deck[0],outer[1],'diagonal');member(outer[last-1],deck[last],'diagonal');
    return out;
  }

  function apply(frame,boxes,settings){
    const active=settings.horizontalSystem==='truss'&&!!primaryTarget[frame.material];
    frame.horizontalSystem=active?'truss':'beam';frame.trusses=[];frame.trussCount=0;frame.trussMemberCount=0;
    if(!active)return;
    const rooms=boxes.map(box=>({box,poly:footprint(box)})),cores=(settings.cores||[]).map(box=>({box,poly:footprint(box)}));
    const steel=frame.material==='steel',drop=new Set(),added=[];
    let unavailable=0,overBudget=0;
    for(const run of framingGraph(frame)){
      if(run.span<(steel?16:14))continue;
      const path=along(run),depth=run.span/(steel?10:9),sign=spaceFor(run,path,depth,rooms,cores);
      if(!sign){unavailable++;continue;}
      // Illustrative chord and web sizes; actual member/connection design remains a studio review.
      const sections=steel?{chord:[.48,.50],web:[.27,.27]}:{chord:[.72,.90],web:[.47,.52]};
      const truss=putTruss(frame,run,path,depth,sign,sections,24000-added.length);
      if(!truss.length){overBudget++;continue;}
      added.push(...truss);
      for(const m of run.members)drop.add(m);
    }
    frame.members=frame.members.filter(m=>!drop.has(m)).concat(added);
    frame.trussCount=frame.trusses.length;frame.trussMemberCount=added.length;
    frame.beamCount=frame.members.filter(m=>m.kind==='beam'&&!m.trussId).length;
    if(frame.trussCount){
      frame.trussMinSpan=Math.min(...frame.trusses.map(t=>t.span));frame.trussMaxSpan=Math.max(...frame.trusses.map(t=>t.span));
    }else frame.notices.push('No supported primary run in this layout meets the truss study criteria. Review the bay dimensions and bearings.');
    if(overBudget)frame.notices.push(overBudget+' run'+(overBudget===1?' exceeds':'s exceed')+' the interactive truss modeling limit. Shorten the longest run or simplify the grid to show its complete web.');
    if(unavailable)frame.notices.push(unavailable+' supported span'+(unavailable===1?' retains its girder':'s retain their girders')+
      ' because the truss depth would conflict with an occupied level or core. Review a transfer or adjust the section.');
  }
  window.ProgramTrusses={defaults,apply,rings};
})();
