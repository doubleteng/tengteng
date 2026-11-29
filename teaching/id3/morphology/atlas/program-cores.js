/* Paired stair and elevator cores in feet; every approach is tested on its actual floor. */
(function(){
  'use strict';
  const {footprint,partition,area,ccw}=window.ProgramPlanPolygons;
  const EPS=1e-6, stairWidth=4, landingDepth=4.5, tread=11/12, maxRiser=7/12;
  const depth=10, shaftLength=9, lobbyLength=5, clearDoor=3.5, approach=4;
  const unique=vs=>vs.sort((a,b)=>a-b).filter((v,i,a)=>!i||v-a[i-1]>EPS);
  const point=(c,u,v,x,y)=>[c[0]+u[0]*x+v[0]*y,c[1]+u[1]*x+v[1]*y];
  function bounds(poly){
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
    return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
  }
  function overlapBounds(a,b){return a[0]<b[1]-EPS&&b[0]<a[1]-EPS&&a[2]<b[3]-EPS&&b[2]<a[3]-EPS;}
  function polygon(poly){return {poly,bb:bounds(poly)};}
  function overlap(a,b){
    return overlapBounds(a.bb,b.bb)?area(partition(a.poly,b.poly).inside):0;
  }
  function local(p,x0,x1,y0,y1){
    return ccw([[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>point(p.c,p.u,p.v,x,y)));
  }
  function planStair(stops){
    const runs=[];
    for(let i=1;i<stops.length;i++){
      const interval=stops[i]-stops[i-1];
      // Each pair of opposite flights returns to the floor-side landing.
      if(stops.length>2 && interval<80/12-EPS)return null;
      const pairs=Math.max(1,Math.ceil(interval/24-1e-9));
      if(pairs>256)return null;
      for(let j=0;j<pairs;j++){
        const bottom=stops[i-1]+interval*j/pairs,top=stops[i-1]+interval*(j+1)/pairs;
        const risers=Math.ceil((top-bottom)/(2*maxRiser)-1e-9);
        const rise=(top-bottom)/(2*risers);
        if(risers<2||rise<4/12-EPS)return null;
        runs.push({bottom,top,risers,rise,run:(risers-1)*tread});
      }
    }
    if(!runs.length)return null;
    const run=Math.max(...runs.map(r=>r.run));
    const stairLength=1+2*landingDepth+run;
    return {runs,run,stairLength,length:stairLength+lobbyLength+shaftLength,doorX:stairLength+lobbyLength/2};
  }
  function shapeCandidate(c,u,v,plan){
    const p={c,u,v};
    const face=polygon(local(p,-plan.doorX,plan.length-plan.doorX,0,depth));
    const pads=[[-approach,0],[depth,depth+approach]].map(([a,b])=>polygon(local(p,-approach/2,approach/2,a,b)));
    return {...p,face,pads};
  }
  function candidates(rooms,levels,byFloor,plan,includePartial=false){
    const results=[],seen=new Set();
    // Sampling the floor with the fewest corridor pieces also covers edges at
    // corridor mouths, where a narrow hall can open into an attached core.
    const source=includePartial ? [...rooms,...byFloor.flat()] : [...byFloor].sort((a,b)=>a.length-b.length)[0];
    const cellEdges=source.flatMap(cell=>cell.poly.map((a,i)=>[a,cell.poly[(i+1)%cell.poly.length],rooms.includes(cell)]));
    for(const [a,b,roomEdge] of cellEdges){
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(len<EPS)continue;
      const u=[(b[0]-a[0])/len,(b[1]-a[1])/len],n=[-u[1],u[0]];
      const positions=new Set([0,len/2,len,2,len-2]);
      const steps=Math.min(32,Math.ceil(len/7));
      for(let j=1;j<steps;j++)positions.add(len*j/steps);
      for(const pos of positions)for(const shift of (roomEdge?[0]:[0,4,-4]))for(const toward of [1,-1])for(const flip of [1,-1]){
        if(pos<0||pos>len)continue;
        const c=point(a,u,n,pos,shift),x=u.map(d=>d*flip),y=n.map(d=>d*toward);
        const key=[...c,...x,...y].map(d=>Math.round(d*10000)).join('/');
        if(seen.has(key))continue;
        seen.add(key);
        const p=shapeCandidate(c,x,y,plan);
        if(rooms.some(r=>overlap(p.face,r)>EPS))continue;
        const pads=[];
        for(const floor of byFloor){
          const index=p.pads.findIndex(pad=>{
            let covered=0;
            for(const cell of floor)covered+=overlap(pad,cell);
            return covered>=approach*approach-1e-5;
          });
          if(index<0&&!includePartial)break;
          pads.push(index);
        }
        if(pads.length!==levels.length)continue;
        const served=pads.filter(i=>i>=0).length;
        // A shaft with no confirmed approach can still reserve an exterior wall
        // location. Keep a full entrance width on that face for a future landing.
        if(!served&&(!roomEdge||pos<approach/2-EPS||pos>len-approach/2+EPS))continue;
        const reserved=byFloor.reduce((sum,floor)=>sum+floor.reduce((s,cell)=>s+overlap(p.face,cell),0),0);
        results.push({...p,padSides:pads,reserved,served});
      }
    }
    return results;
  }
  function choosePair(list){
    if(!list.length)return [];
    let best=null,score=-Infinity;
    const sorted=list.sort((a,b)=>b.reserved-a.reserved);
    // Keep spatially distinct representatives before the pair search on complex plans.
    const buckets=new Map();
    for(const seat of sorted){
      const key=[Math.floor(seat.c[0]/6),Math.floor(seat.c[1]/6),
        Math.round(Math.atan2(seat.u[1],seat.u[0])*12/Math.PI),Math.sign(seat.u[0]*seat.v[1]-seat.u[1]*seat.v[0])].join('/');
      if(!buckets.has(key))buckets.set(key,seat);
    }
    const options=[...buckets.values()];
    for(let i=0;i<options.length;i++)for(let j=i+1;j<options.length;j++){
      const a=options[i],b=options[j];
      const distance=Math.hypot(a.c[0]-b.c[0],a.c[1]-b.c[1]);
      const merit=distance+.15*(Math.sqrt(a.reserved)+Math.sqrt(b.reserved));
      if(merit<=score||distance<2*approach-EPS)continue;
      if(overlap(a.face,b.face)>EPS)continue;
      if(a.padSides.some((side,k)=>overlap(a.pads[side],b.face)>EPS||overlap(b.pads[b.padSides[k]],a.face)>EPS))continue;
      score=merit;best=[a,b];
    }
    return best||[sorted[0]];
  }
  function compatible(a,b){
    if(Math.hypot(a.c[0]-b.c[0],a.c[1]-b.c[1])<2*approach-EPS||overlap(a.face,b.face)>EPS)return false;
    return !a.padSides.some((side,i)=>
      (side>=0&&overlap(a.pads[side],b.face)>EPS)||
      (b.padSides[i]>=0&&overlap(b.pads[b.padSides[i]],a.face)>EPS));
  }
  // Count coincident corridor and room floor area exactly once, and accept a
  // mixed approach only if the entire pad is covered at this entry elevation.
  function uncovered(poly,surfaces){
    let remaining=[poly.poly];
    for(const surface of surfaces){
      if(!overlapBounds(poly.bb,surface.bb))continue;
      remaining=remaining.flatMap(piece=>partition(piece,surface.poly).outside);
      if(!remaining.length)return 0;
    }
    return remaining.reduce((sum,piece)=>sum+area(piece),0);
  }
  function isPose(p){return p&&[p.x,p.y,p.rotation].every(Number.isFinite);}
  function fromPose(pose,shape){
    const angle=pose.rotation*Math.PI/180,u=[Math.cos(angle),Math.sin(angle)];
    const direction=pose.hand===-1?-1:1,v=[-u[1]*direction,u[0]*direction];
    const door=point([pose.x,pose.y],u,v,shape.doorX-shape.length/2,-depth/2);
    return shapeCandidate(door,u,v,shape);
  }
  function checkAccess(seat,corridors,programs,blockers=[],suppress=false){
    const sources=[],padSides=[];
    for(let i=0;i<corridors.length;i++){
      let side=-1,kind=null;
      for(let j=0;!suppress&&j<seat.pads.length;j++){
        const pad=seat.pads[j];if(blockers.some(other=>overlap(other.face,pad)>EPS))continue;
        if(uncovered(pad,corridors[i])<EPS){side=j;kind='circulation';break;}
        if(uncovered(pad,programs[i])<EPS){
          if(side<0){side=j;kind='program';}
        }else if(side<0 && uncovered(pad,[...corridors[i],...programs[i]])<EPS){
          side=j;kind='mixed';
        }
      }
      padSides.push(side);sources.push(kind);
    }
    return {...seat,padSides,sources,served:padSides.filter(i=>i>=0).length,
      reserved:corridors.reduce((sum,floor)=>sum+area(seat.face.poly)-uncovered(seat.face,floor),0)};
  }
  function interiorSeats(rooms,shape,corridors,programs,placed,suppress){
    const result=[];
    for(const room of rooms){
      const center=room.poly.reduce((sum,p)=>[sum[0]+p[0]/4,sum[1]+p[1]/4],[0,0]);
      const [a,b]=room.poly,angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
      for(const vertex of [center,...room.poly.map(v=>[(center[0]+v[0])/2,(center[1]+v[1])/2])])
        for(const rotation of [angle,angle+90]){
          const seat=fromPose({x:vertex[0],y:vertex[1],rotation},shape);
          if(uncovered(seat.face,[room])>EPS)continue;
          const checked=checkAccess(seat,corridors,programs,placed,suppress);
          if(placed.every(q=>compatible(q,checked)))result.push(checked);
        }
    }
    return result;
  }
  function reserveMissing(available,placed,levels){
    const grade=levels.indexOf(0),atGrade=p=>Number(grade>=0&&p.padSides[grade]>=0);
    const seats=available.filter(a=>placed.every(b=>compatible(a,b)));
    seats.sort((a,b)=>b.served-a.served||atGrade(b)-atGrade(a)||b.reserved-a.reserved);
    const max=2-placed.length;
    if(max===1){
      // Among equally connected alternatives, separate the two core entrances.
      const distance=p=>Math.hypot(p.c[0]-placed[0].c[0],p.c[1]-placed[0].c[1]);
      seats.sort((a,b)=>b.served-a.served||atGrade(b)-atGrade(a)||distance(b)-distance(a));
      return seats.slice(0,1);
    }
    if(!seats.length)return [];
    // Retain distinct entrance positions and bearings. Prefer connected floors
    // for both shafts before grading the physical separation of the pair.
    const bins=new Map();
    for(const p of seats){
      const k=[Math.floor(p.c[0]/4),Math.floor(p.c[1]/4),Math.round(Math.atan2(p.u[1],p.u[0])*180/Math.PI),
        Math.sign(p.u[0]*p.v[1]-p.u[1]*p.v[0])].join('/');
      if(!bins.has(k))bins.set(k,p);
    }
    const options=[...bins.values()];
    let best=[seats[0]],prev=[-1,-1,-1,-1];
    function higher(score){for(let k=0;k<score.length;k++)if(score[k]!==prev[k])return score[k]>prev[k];return false;}
    for(let i=0;i<options.length;i++)for(let j=i+1;j<options.length;j++){
      const a=options[i],b=options[j];
      const score=[Math.min(a.served,b.served),a.served+b.served,atGrade(a)+atGrade(b),
        Math.hypot(a.c[0]-b.c[0],a.c[1]-b.c[1])+.15*(Math.sqrt(a.reserved)+Math.sqrt(b.reserved))];
      if(higher(score)&&compatible(a,b)){prev=score;best=[a,b];}
    }
    return best;
  }
  function detail(p,plan,levels,top,i){
    const offset=plan.doorX;
    const rect=(a,b,y0,y1)=>local(p,a-offset,b-offset,y0,y1);
    const xy=(x,y)=>point(p.c,p.u,p.v,x-offset,y);
    const xyz=(x,y,z)=>[...xy(x,y),z];
    const flights=[],stairLandings=[];
    const right=plan.stairLength-.5-landingDepth;
    const atFloor=z=>stairLandings.push({z,footprint:rect(right,plan.stairLength-.5,.5,depth-.5)});
    if(plan.runs.length)atFloor(levels[0]);
    for(const r of plan.runs){
      const middle=(r.top+r.bottom)/2,left=right-r.run;
      flights.push({a:xyz(right,2.5,r.bottom),b:xyz(left,2.5,middle),width:stairWidth,risers:r.risers,riser:r.rise,tread});
      flights.push({a:xyz(left,7.5,middle),b:xyz(right,7.5,r.top),width:stairWidth,risers:r.risers,riser:r.rise,tread});
      stairLandings.push({z:middle,footprint:rect(left-landingDepth,left,.5,depth-.5)});
      atFloor(r.top);
    }
    const entries=[],landings=[];
    levels.forEach((z,j)=>{
      const side=p.padSides[j];
      if(side<0)return;
      const y=side?depth:0;
      const a=point(p.c,p.u,p.v,-approach/2,y),b=point(p.c,p.u,p.v,approach/2,y);
      const source=p.sources?.[j]||'circulation';
      entries.push({z,a,b,source});
      landings.push({z,footprint:p.pads[side].poly,contact:[a,b],source});
    });
    const shaft=plan.length-shaftLength;
    return {id:'core-'+(i+1),name:'Core '+(i?'B':'A'),footprint:p.face.poly,z:levels[0],top,
      center:xy(plan.length/2,depth/2),manual:!!p.manual,levels:levels.slice(),hand:Math.sign(p.u[0]*p.v[1]-p.u[1]*p.v[0]),
      rotation:Math.atan2(p.u[1],p.u[0])*180/Math.PI,axes:{u:p.u,v:p.v},length:plan.length,width:depth,
      entries,landings,lobbyFootprint:rect(plan.stairLength,shaft,.5,depth-.5),
      stair:{clearWidth:stairWidth,landingDepth,footprint:rect(0,plan.stairLength,0,depth),flights,landings:stairLandings,
        entrance:[xy(plan.stairLength,depth/2-stairWidth/2),xy(plan.stairLength,depth/2+stairWidth/2)]},
      elevator:{footprint:rect(shaft,plan.length,0,depth),carFootprint:rect(shaft+.5,shaft+8.5,1.5,8.5),
        clearWidth:7,clearDepth:8,doorWidth:clearDoor,shaftLength,shaftWidth:depth,
        entrance:[xy(shaft,depth/2-clearDoor/2),xy(shaft,depth/2+clearDoor/2)]}};
  }
  function cutCells(cells,cores){
    if(!cores.length)return cells;
    const out=[];
    for(const cell of cells){
      let pieces=[cell.footprint];
      for(const core of cores)pieces=pieces.flatMap(piece=>partition(piece,core.footprint).outside);
      pieces.forEach((poly,i)=>{
        const [x0,x1,y0,y1]=bounds(poly);
        out.push({...cell,id:cell.id+'-clear-'+i,footprint:poly,x:(x0+x1)/2,y:(y0+y1)/2,length:x1-x0,width:y1-y0,area:area(poly)});
      });
    }
    return out;
  }
  window.generateProgramCores=function(boxes,circulation,settings={}){
    const rooms=boxes.filter(b=>!b.generated&&b.id!=='outside').map(b=>({...polygon(footprint(b)),id:b.id,z:b.z,top:b.z+b.height}));
    const levels=unique(rooms.map(r=>r.z));
    const top=rooms.length?Math.max(0,...rooms.map(r=>r.top)):0;
    if(levels.length&&!levels.some(z=>Math.abs(z)<EPS))levels.push(0);
    levels.sort((a,b)=>a-b);
    const cells=circulation?.cells||[],suppress=!!settings.suppressAccess;
    const byFloor=levels.map(z=>suppress?[]:cells.filter(c=>Math.abs(c.z-z)<EPS&&c.height>=80/12-EPS).map(c=>polygon(c.footprint)));
    const floorRooms=levels.map(z=>suppress?[]:rooms.filter(r=>Math.abs(r.z-z)<EPS&&r.top-z>=80/12-EPS));
    const plan=planStair(unique([...levels,top])),cores=[],reservations=[],poseConflicts=[],notices=[];
    if(rooms.length&&top>levels[0]+EPS){
      // If the floor stack cannot support flights, keep a plan allowance for a
      // core without inventing a physical stair or an aligned egress route.
      const shape=plan||{...(planStair([levels[0],top])||planStair([0,14])),runs:[]};
      const seats=new Array(2),ids=['core-1','core-2'];
      for(const [i,id] of ids.entries()){
        const pose=settings.poses?.[id];
        if(isPose(pose))seats[i]={...fromPose(pose,shape),manual:true};
      }
      if(seats[0]&&seats[1]&&overlap(seats[0].face,seats[1].face)>EPS){
        poseConflicts.push(ids.slice());
        notices.push('Core A and Core B need separate shaft footprints.');
      }
      for(const [i,s] of seats.entries())if(s)
        seats[i]=checkAccess(s,byFloor,floorRooms,[seats[1-i]].filter(Boolean),suppress);
      let placed=seats.filter(Boolean);
      const authored=placed.length>0;
      if(authored){
        // A stationary automatic peer keeps its handedness and location during
        // a drag. A change in its orientation or fit can trigger fresh siting.
        for(const [i,id] of ids.entries())if(!seats[i]&&isPose(settings.preferred?.[id])){
          const preferred=checkAccess(fromPose(settings.preferred[id],shape),byFloor,floorRooms,placed,suppress);
          const fits=!rooms.some(r=>overlap(preferred.face,r)>EPS)||rooms.some(r=>uncovered(preferred.face,[r])<=EPS);
          if(fits&&placed.every(q=>compatible(q,preferred)))seats[i]=preferred;
        }
        placed=seats.filter(Boolean);
      }
      function insert(list){
        for(const s of list){
          const index=ids.findIndex((_,i)=>!seats[i]);
          if(index<0)break;
          seats[index]=s;
        }
        placed=seats.filter(Boolean);
      }
      if(placed.length<2&&plan&&byFloor.every(floor=>floor.length)){
        const list=candidates(rooms,levels,byFloor,shape);
        insert(placed.length?reserveMissing(list,placed,levels):choosePair(list));
      }
      if(placed.length<2)insert(reserveMissing(candidates(rooms,levels,byFloor,shape,true),placed,levels));
      // Where the exterior edge cannot host both cores, a candidate can claim a
      // real part of a room floor. Lack of an approach remains explicit.
      if(placed.length<2)insert(reserveMissing(interiorSeats(rooms,shape,byFloor,floorRooms,placed,suppress),placed,levels));
      for(const [i,seat] of seats.entries())if(seat){
        const core=detail(seat,shape,levels,top,i);
        const unservedLevels=levels.filter((z,j)=>seat.padSides[j]<0);
        if(plan&&!unservedLevels.length&&!poseConflicts.length){cores.push(core);continue;}
        const warnings=[];
        if(unservedLevels.length)warnings.push('Connect a clear 4 × 4 ft floor landing at Z '+unservedLevels.map(z=>Number(z.toFixed(2))+' ft').join(', ')+'.');
        if(!plan)warnings.push('Adjust floor heights to resolve stair flights and vertical headroom.');
        if(poseConflicts.length)warnings.push('Separate the two core footprints.');
        reservations.push({...core,pending:true,unservedLevels,pendingReason:warnings.join(' '),stairUnresolved:!plan});
      }
    }
    const unserved=levels.filter(z=>reservations.some(c=>c.unservedLevels.includes(z)));
    if(unserved.length)notices.push('Provide a clear 4 × 4 ft entrance landing at Z '+unserved.map(z=>Number(z.toFixed(2))+' ft').join(', ')+'.');
    if(!plan&&rooms.length)notices.push('Review the floor heights. The return stair needs two flights with even risers, landings and 80 in of headroom where flights repeat.');
    const all=[...cores,...reservations];
    if(all.length<2&&rooms.length)notices.push('Leave a clear vertical zone along a program or circulation edge for the remaining core.');
    const horizontalCells=cutCells(cells,all),horizontalArea=horizontalCells.reduce((s,c)=>s+c.area,0);
    const shaftArea=list=>list.reduce((s,c)=>s+area(c.footprint)*levels.length,0);
    const floorArea=shaftArea(cores),reservedFloorArea=shaftArea(reservations),totalArea=horizontalArea+floorArea+reservedFloorArea;
    // Keep gross room targets stable while reporting program-floor areas
    // occupied by a core, avoiding counting these areas twice in a building total.
    const embeddedFloorArea=all.reduce((sum,c)=>{
      const shaft=polygon(c.footprint);
      return sum+levels.reduce((areaSum,z)=>areaSum+area(shaft.poly)-uncovered(shaft,rooms.filter(r=>Math.abs(r.z-z)<EPS)),0);
    },0);
    return {cores,reservations,poseConflicts,complete:cores.length===2,levels,top,notices,horizontalCells,horizontalArea,floorArea,reservedFloorArea,
      totalArea,embeddedFloorArea,netAdditionalArea:totalArea-embeddedFloorArea,reservedArea:Math.max(0,(circulation?.area||0)-horizontalArea)};
  };
})();
