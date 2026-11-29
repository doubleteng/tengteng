/* Rotated rectangular program volumes. Coordinates and tolerances are in feet. */
(function () {
  'use strict';
  const EPS=1e-7, RAD=Math.PI/180;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const diff=(a,b)=>[a[0]-b[0],a[1]-b[1]];
  const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
  const turn=(a,b)=>((a-b+540)%360+360)%360-180;
  const same=(a,b)=>Math.abs(a-b)<=EPS;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const volumeSlack=v=>Math.max(1e-9,1e-10*v);
  function shape(b) {
    // The canopy's study volume may enclose rooms. Its indoor descendants
    // participate individually when moving or repairing a stack.
    if(b.id==='outside'||b.generated)return null;
    const length=b.length,width=b.width??b.area/length,angle=b.rotation||0;
    // Reserve clearance over the full footprint up to its highest roof point.
    const h=window.ProgramRoofs?.peak(b)??b.height;
    if(!(length>0&&width>0&&h>0) || ![b.x,b.y,b.z,length,width,h,angle].every(Number.isFinite))return null;
    const c=Math.cos(angle*RAD),s=Math.sin(angle*RAD);
    return {id:b.id,x:b.x,y:b.y,z:b.z,h,l:length/2,w:width/2,angle,u:[c,s],v:[-s,c]};
  }
  function shapes(boxes){return new Map(boxes.map(shape).filter(Boolean).map(b=>[b.id,b]));}
  const axes=(a,b)=>[a.u,a.v,b.u,b.v];
  const radius=(r,n)=>r.l*Math.abs(dot(r.u,n))+r.w*Math.abs(dot(r.v,n));
  const separation=(a,b,n)=>Math.abs((a.x-b.x)*n[0]+(a.y-b.y)*n[1])-radius(a,n)-radius(b,n);
  const zGap=(a,b)=>Math.max(a.z-(b.z+b.h),b.z-(a.z+a.h));
  function corners(r){return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[
    r.x+x*r.l*r.u[0]+y*r.w*r.v[0],r.y+x*r.l*r.u[1]+y*r.w*r.v[1]]);}
  function volume(a,b) {
    const h=-zGap(a,b);
    if(h<=EPS||axes(a,b).some(n=>separation(a,b,n)>=-EPS))return 0;
    const clip=corners(a);
    let poly=corners(b);
    for(let i=0;i<4&&poly.length;i++) {
      const p=clip[i],edge=diff(clip[(i+1)%4],p),out=[];
      for(let j=0;j<poly.length;j++){
        const q=poly[j],r=poly[(j+1)%poly.length];
        const dq=cross(edge,diff(q,p)),dr=cross(edge,diff(r,p));
        if(dq>=0)out.push(q);
        if((dq<0)!==(dr<0)){
          const f=dq/(dq-dr);out.push([q[0]+(r[0]-q[0])*f,q[1]+(r[1]-q[1])*f]);
        }
      }
      poly=out;
    }
    let sum=0;
    for(let i=1;i+1<poly.length;i++)sum+=cross(diff(poly[i],poly[0]),diff(poly[i+1],poly[0]));
    const depth=Math.min(a.z+a.h,b.z+b.h)-Math.max(a.z,b.z);
    return Math.abs(sum)*depth/2;
  }
  function overlaps(boxes) {
    const all=[...shapes(boxes).values()],out=[];
    for(let i=0;i<all.length;i++)for(const b of all.slice(i+1)){
      const a=all[i],value=volume(a,b);
      if(value>0)out.push({a:a.id,b:b.id,volume:value});
    }
    return out;
  }
  const pairKey=(a,b)=>JSON.stringify([a,b].sort());
  function allowed(before,after){
    const old=new Map(overlaps(before).map(p=>[pairKey(p.a,p.b),p.volume]));
    return overlaps(after).every(p=>{const was=old.get(pairKey(p.a,p.b));
      return was!==undefined&&p.volume<=was+volumeSlack(was);});
  }
  function translated(a,b,c,d) {
    // Time-window intersection of the four planar SAT axes and the vertical axis.
    const shift=[a.x-b.x,a.y-b.y],speed=[(c.x-a.x)-(d.x-b.x),(c.y-a.y)-(d.y-b.y)];
    let lo=-Infinity,hi=Infinity,normal=[0,0,0];
    const tests=axes(a,b).map(n=>[dot(shift,n),dot(speed,n),radius(a,n)+radius(b,n),[...n,0]]);
    tests.push([a.z+a.h/2-b.z-b.h/2,(c.z-a.z)-(d.z-b.z),(a.h+b.h)/2,[0,0,1]]);
    for(const [s,v,r,n] of tests){
      if(Math.abs(v)<1e-12){if(Math.abs(s)>=r-EPS)return null;continue;}
      const t0=(-r-s)/v,t1=(r-s)/v,entry=Math.min(t0,t1);
      if(entry>lo){lo=entry;normal=n.map(q=>q*(v>0?-1:1));}
      hi=Math.min(hi,Math.max(t0,t1));
      if(hi<=lo+1e-13)return null;
    }
    return Math.min(1,hi)>Math.max(0,lo)+1e-13 ? {t:Math.max(0,lo),normal} : null;
  }
  function geometryUnchanged(a,b) {
    return same(a.l,b.l)&&same(a.w,b.w)&&same(a.h,b.h)&&Math.abs(turn(a.angle,b.angle))<1e-8;
  }
  function unchanged(a,b){return geometryUnchanged(a,b)&&dist(a,b)<EPS&&same(a.z,b.z);}
  const poseAt=(p,q,t)=>({...p,x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t});
  function legacyMove(a,b,c,d,old) {
    // Intersection volume under relative translation is unimodal along a line.
    // Find its maximum to catch a deeper overlap between two acceptable endpoints.
    const value=t=>volume(poseAt(a,c,t),poseAt(b,d,t));
    let l=0,r=1;
    for(let i=0;i<42;i++){
      const p=(2*l+r)/3,q=(l+2*r)/3;
      if(value(p)<value(q))l=p;else r=q;
    }
    let peak=(l+r)/2;
    if(value(1)>value(peak))peak=1;
    const threshold=old+volumeSlack(old);
    if(value(peak)<=threshold)return null;
    l=0;r=peak;
    for(let i=0;i<42;i++){const m=(l+r)/2;if(value(m)>threshold)r=m;else l=m;}
    return {t:l,normal:null};
  }
  function relativeStatic(a,b,c,d){
    if(!same(a.h,c.h)||!same(a.w,c.w)||!same(a.l,c.l)||!same(b.h,d.h)||!same(b.w,d.w)||!same(b.l,d.l))return false;
    if(Math.abs(turn(a.angle-b.angle,c.angle-d.angle))>1e-8||!same(a.z-b.z,c.z-d.z))return false;
    const rel=(p,q)=>[dot([q.x-p.x,q.y-p.y],p.u),dot([q.x-p.x,q.y-p.y],p.v)];
    const x=rel(a,b),y=rel(c,d);return same(x[0],y[0])&&same(x[1],y[1]);
  }
  function curved(a,b,c,d,sample,opts,old) {
    const angleTravel=Math.abs(opts.turns||0)*RAD;
    const maxDepth=25;
    let visited=0;
    function walk(t0,t1,aa,bb,cc,dd,depth) {
      if(++visited>12000)return {t:t0,normal:null};
      const tm=(t0+t1)/2,mid=sample(tm),m=mid.get(a.id),n=mid.get(b.id);
      if(!m||!n)return null;
      const span=t1-t0;
      // A point on an offset rotating child describes a circle, and its
      // corners move with it. A chord inflated by the arc bound encloses
      // the centre sweep for subarcs of at most 90 degrees.
      function travel(x,y,z){
        const signed=Math.max(Math.abs(turn(x.angle,y.angle)),Math.abs(turn(z.angle,y.angle)))*RAD;
        const half=Math.max(signed,(!unchanged(x,y)||!unchanged(z,y))?angleTravel*span/2:0);
        const centre=Math.max(dist(x,y),dist(z,y))*1.42;
        const arm=Math.hypot(Math.max(x.l,y.l,z.l),Math.max(x.w,y.w,z.w));
        const size=Math.max(Math.abs(x.l-y.l),Math.abs(z.l-y.l))+Math.max(Math.abs(x.w-y.w),Math.abs(z.w-y.w));
        return centre+Math.min(2,half)*arm+size;
      }
      const vertical=Math.max(Math.abs(aa.z-m.z),Math.abs(cc.z-m.z),Math.abs(aa.z+aa.h-m.z-m.h),Math.abs(cc.z+cc.h-m.z-m.h))+
        Math.max(Math.abs(bb.z-n.z),Math.abs(dd.z-n.z),Math.abs(bb.z+bb.h-n.z-n.h),Math.abs(dd.z+dd.h-n.z-n.h));
      if(zGap(m,n)>=vertical-EPS)return null;
      if(!old && angleTravel*span<=Math.PI/2+EPS){
        const bound=travel(aa,m,cc)+travel(bb,n,dd);
        if(axes(m,n).some(v=>separation(m,n,v)>=bound-EPS))return null;
        if(opts.kind==='rotate' && Number.isFinite(opts.turns)) {
          // The world projection of each corner of a rigidly rotating
          // stack is constant + A*cos(t) + B*sin(t), even when the
          // column of rotation is far from a child's own centroid.
          const phi=angleTravel*span/2, f=Math.cos(phi)-1, s=Math.sin(phi);
          if(Math.abs(f)>1e-7&&s>EPS) {
            function envelope(x,y,z,v) {
              let lo=Infinity,hi=-Infinity;
              const start=corners(x),mid=corners(y),end=corners(z);
              for(let i=0;i<4;i++){
                const p=dot(start[i],v),q=dot(mid[i],v),r=dot(end[i],v);
                const A=((p-q)+(r-q))/(2*f),B=(r-p)/(2*s);
                lo=Math.min(lo,p,q,r);hi=Math.max(hi,p,q,r);
                const extremum=Math.atan2(B,A);
                for(const theta of [extremum-Math.PI,extremum,extremum+Math.PI])if(Math.abs(theta)<phi){
                  const value=q+A*(Math.cos(theta)-1)+B*Math.sin(theta);
                  lo=Math.min(lo,value);hi=Math.max(hi,value);
                }
              }return [lo,hi];
            }
            if(axes(m,n).some(v=>{
              const p=envelope(aa,m,cc,v),q=envelope(bb,n,dd,v);
              return p[1]<=q[0]+EPS||q[1]<=p[0]+EPS;
            }))return null;
          }
        }
        // For fixed axes, projections vary monotonically with each local
        // dimension. Enclose each rectangle along a candidate axis using
        // its maximum half lengths, enabling exact tangential sliding.
        if(opts.kind!=='rotate'&&geometryAnglesFixed(aa,cc,bb,dd,m,n)){
          const possible=axes(m,n).some(v=>{
            function interval(x,z){const p=x.x*v[0]+x.y*v[1],q=z.x*v[0]+z.y*v[1];
              const extent=Math.max(x.l,z.l)*Math.abs(dot(x.u,v))+Math.max(x.w,z.w)*Math.abs(dot(x.v,v));
              return [Math.min(p,q)-extent,Math.max(p,q)+extent];}
            const i=interval(aa,cc),j=interval(bb,dd);return i[1]<=j[0]+EPS||j[1]<=i[0]+EPS;
          });
          if(possible)return null;
        }
      }
      const max=old+volumeSlack(old);
      if(depth===maxDepth || span<1e-9){
        if(old){
          if(volume(m,n)<=max&&volume(cc,dd)<=max)return null;
        }
        return {t:t0,normal:null};
      }
      // Legacy collision repair remains practical even when the two
      // volumes touch over a long range of orientations.
      if(old&&depth>=4&&angleTravel*span<Math.PI/32&&[volume(aa,bb),volume(m,n),volume(cc,dd)].every(v=>v<=max))return null;
      const first=walk(t0,tm,aa,bb,m,n,depth+1);
      return first||walk(tm,t1,m,n,cc,dd,depth+1);
    }
    return walk(0,1,a,b,c,d,0);
  }
  function geometryAnglesFixed(...list){return Math.abs(turn(list[0].angle,list[1].angle))<1e-10&&Math.abs(turn(list[2].angle,list[3].angle))<1e-10&&Math.abs(turn(list[0].angle,list[4].angle))<1e-10&&Math.abs(turn(list[2].angle,list[5].angle))<1e-10;}
  function sweep(before,sample,options={}) {
    const orig=shapes(before),cache=new Map([[0,orig]]);
    function get(t){if(!cache.has(t))cache.set(t,shapes(sample(t)));return cache.get(t);}
    const end=get(1),items=[...orig.values()];
    const middle=options.kind==='translate'?null:get(.5);
    let t=1,hits=[];
    for(let i=0;i<items.length;i++)for(const b of items.slice(i+1)){
      const a=items[i],c=end.get(a.id),d=end.get(b.id);
      if(!c||!d)continue;
      const m=middle?.get(a.id),n=middle?.get(b.id);
      const bigTurn=options.kind==='rotate' && Math.abs(options.turns||0)>=359.999;
      const unchangedRelative=(!m||relativeStatic(a,b,m,n))&&relativeStatic(a,b,c,d);
      if(unchangedRelative){
        if(!bigTurn)continue;
        // A complete turn can produce identical beginning, middle and end
        // poses. Probe after a small angle to distinguish the moving
        // assembly from a static obstacle, including on a second turn.
        const probe=get(Math.min(.25,37/Math.abs(options.turns)));
        if(relativeStatic(a,b,probe.get(a.id),probe.get(b.id)))continue;
      }
      if(m&&unchanged(a,c)&&unchanged(a,m)&&unchanged(b,d)&&unchanged(b,n)&&!options.turns)continue;
      const old=volume(a,b);
      const linear=geometryUnchanged(a,c)&&geometryUnchanged(b,d)&&options.kind!=='rotate'&&(!m||(unchanged(poseAt(a,c,.5),m)&&unchanged(poseAt(b,d,.5),n)));
      const hit=linear?(old?legacyMove(a,b,c,d,old):translated(a,b,c,d)):curved(a,b,c,d,get,options,old);
      if(!hit || hit.t>=1-1e-12)continue;
      if(hit.t<t-1e-8){t=hit.t;hits=[];}
      if(hit.t<=t+1e-8)hits.push({a:a.id,b:b.id,normal:hit.normal});
    }
    return {t,blocked:hits.length>0,hits};
  }
  function repair(boxes) {
    const copy=boxes.map(b=>({...b})),placed=[],pending=new Set(copy.filter(b=>!b.generated));
    const moved=[],byId=new Map(copy.map(b=>[b.id,b]));
    function family(root){
      const out=[root];pending.delete(root);
      for(const p of out)for(const q of pending)if(q.parent===p.id){out.push(q);pending.delete(q);}
      return out;
    }
    while(pending.size){
      const next=[...pending].find(b=>!pending.has(byId.get(b.parent)))||pending.values().next().value;
      const group=family(next),internal=overlaps(group);
      if(internal.length){
        // A corrupted stack may contain overlapping descendants. Preserve
        // absolute poses and detach only its constituents that must move.
        for(const child of group.slice(1))pending.add(child);
        group.splice(1);
      }
      const own=group.map(shape).filter(Boolean),others=placed.map(shape).filter(Boolean);
      const candidates=[[0,0]],crossPairs=[];
      for(const a of own)for(const b of others)if(zGap(a,b)<-EPS){
        crossPairs.push([a,b]);
        for(const n of axes(a,b)){
          const dx=a.x-b.x,dy=a.y-b.y,offset=dx*n[0]+dy*n[1],size=radius(a,n)+radius(b,n);
          for(const sign of [-1,1]){
            const shift=sign*size-offset;candidates.push([n[0]*shift,n[1]*shift]);
          }
        }
      }
      if(crossPairs.length){
        const [x,y]=[Math.max(...others.flatMap(r=>corners(r).map(p=>p[0])))-Math.min(...own.flatMap(r=>corners(r).map(p=>p[0]))),
          Math.max(...others.flatMap(r=>corners(r).map(p=>p[1])))-Math.min(...own.flatMap(r=>corners(r).map(p=>p[1])))];
        candidates.push([x,0],[0,y]);
      }
      candidates.sort((p,q)=>Math.hypot(...p)-Math.hypot(...q));
      const best=candidates.find(([x,y])=>crossPairs.every(([a,b])=>!volume({...a,x:a.x+x,y:a.y+y},b)))||[0,0];
      if(Math.hypot(...best)>EPS){
        if(next.parent&&!group.some(p=>p.id===next.parent))next.parent=null;
        for(const b of group){b.x+=best[0];b.y+=best[1];moved.push(b.id);}
      }
      placed.push(...group);
    }
    const remaining=overlaps(copy);
    return {boxes:copy,moved,remaining,ok:!remaining.length};
  }
  window.ProgramCollisions={overlaps,allowed,sweep,repair};
})();
