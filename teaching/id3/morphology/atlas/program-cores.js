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
  function candidates(rooms,levels,byFloor,plan){
    const results=[],seen=new Set();
    // Sampling the floor with the fewest corridor pieces also covers edges at
    // corridor mouths, where a narrow hall can open into an attached core.
    const source=[...byFloor].sort((a,b)=>a.length-b.length)[0];
    const cellEdges=source.flatMap(cell=>cell.poly.map((a,i)=>[a,cell.poly[(i+1)%cell.poly.length]]));
    for(const [a,b] of cellEdges){
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(len<EPS)continue;
      const u=[(b[0]-a[0])/len,(b[1]-a[1])/len],n=[-u[1],u[0]];
      const positions=new Set([0,len/2,len,2,len-2]);
      const steps=Math.min(32,Math.ceil(len/7));
      for(let j=1;j<steps;j++)positions.add(len*j/steps);
      for(const pos of positions)for(const shift of [0,4,-4])for(const toward of [1,-1])for(const flip of [1,-1]){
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
          if(index<0)break;
          pads.push(index);
        }
        if(pads.length!==levels.length)continue;
        const reserved=byFloor.reduce((sum,floor)=>sum+floor.reduce((s,cell)=>s+overlap(p.face,cell),0),0);
        results.push({...p,padSides:pads,reserved});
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
  function detail(p,plan,levels,top,i){
    const offset=plan.doorX;
    const rect=(a,b,y0,y1)=>local(p,a-offset,b-offset,y0,y1);
    const xy=(x,y)=>point(p.c,p.u,p.v,x-offset,y);
    const xyz=(x,y,z)=>[...xy(x,y),z];
    const flights=[],stairLandings=[];
    const right=plan.stairLength-.5-landingDepth;
    const atFloor=z=>stairLandings.push({z,footprint:rect(right,plan.stairLength-.5,.5,depth-.5)});
    atFloor(levels[0]);
    for(const r of plan.runs){
      const middle=(r.top+r.bottom)/2,left=right-r.run;
      flights.push({a:xyz(right,2.5,r.bottom),b:xyz(left,2.5,middle),width:stairWidth,risers:r.risers,riser:r.rise,tread});
      flights.push({a:xyz(left,7.5,middle),b:xyz(right,7.5,r.top),width:stairWidth,risers:r.risers,riser:r.rise,tread});
      stairLandings.push({z:middle,footprint:rect(left-landingDepth,left,.5,depth-.5)});
      atFloor(r.top);
    }
    const entries=[],landings=levels.map((z,j)=>{
      const side=p.padSides[j],y=side?depth:0;
      const a=point(p.c,p.u,p.v,-approach/2,y),b=point(p.c,p.u,p.v,approach/2,y);
      entries.push({z,a,b});
      return {z,footprint:p.pads[side].poly,contact:[a,b]};
    });
    const shaft=plan.length-shaftLength;
    return {id:'core-'+(i+1),name:'Core '+(i?'B':'A'),footprint:p.face.poly,z:levels[0],top,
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
  window.generateProgramCores=function(boxes,circulation){
    const rooms=boxes.filter(b=>!b.generated&&b.id!=='outside').map(b=>({...polygon(footprint(b)),z:b.z,top:b.z+b.height}));
    const levels=unique(rooms.map(r=>r.z));
    const top=rooms.length?Math.max(0,...rooms.map(r=>r.top)):0;
    // A complete vertical route needs a real approach at its grade arrival.
    if(levels.length&&!levels.some(z=>Math.abs(z)<EPS))levels.push(0);
    levels.sort((a,b)=>a-b);
    const cells=circulation?.cells||[];
    const byFloor=levels.map(z=>cells.filter(c=>Math.abs(c.z-z)<EPS&&c.height>=80/12-EPS).map(c=>polygon(c.footprint)));
    const notices=[],plan=planStair(unique([...levels,top]));
    let chosen=[];
    const missing=levels.filter((z,i)=>!byFloor[i].length);
    if(missing.length)notices.push('Make a continuous circulation approach at Z '+missing.map(z=>Number(z.toFixed(2))+' ft').join(', ')+'. Each entrance needs a clear 4 × 4 ft landing.');
    else if(!plan)notices.push('Review the floor heights. The return stair needs two flights with even risers, landings and 80 in of headroom where flights repeat.');
    else if(levels.length){
      const seats=candidates(rooms,levels,byFloor,plan);
      chosen=choosePair(seats).map((p,i)=>detail(p,plan,levels,top,i));
      if(chosen.length<2)notices.push('Align circulation on all occupied levels and leave room for two separate '+Number(plan.length.toFixed(1))+' × '+depth+' ft core footprints. A corridor end can open into a core.');
    }
    const horizontalCells=cutCells(cells,chosen),horizontalArea=horizontalCells.reduce((s,c)=>s+c.area,0);
    const floorArea=chosen.reduce((s,c)=>s+area(c.footprint)*levels.length,0);
    return {cores:chosen,complete:chosen.length===2,levels,top,notices,horizontalCells,horizontalArea,floorArea,
      totalArea:horizontalArea+floorArea,reservedArea:Math.max(0,(circulation?.area||0)-horizontalArea)};
  };
})();
