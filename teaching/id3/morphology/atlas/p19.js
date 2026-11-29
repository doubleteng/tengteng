window.ATLAS[19] = {
  name:"The Polygon Gallery",architect:"Patkau Architects with Fast + Epp",location:"North Vancouver, British Columbia, Canada",material:"Steel",
  summary:"The floor reaches over the entry plaza while six roof teeth bring controlled light into the galleries. The cantilever and the roof repeat answer two different questions about making an unobstructed room.",
  scaleNote:"Six roof pitches follow Patkau’s section. The four large circular column symbols on the lower plan locate the recessed plaza-side support row. The model continues each floor girder into the building on schematic inboard bearings. The plans locate the lift shafts. Individual steel sections, concealed connections, foundation details and the exact framing schedule are unresolved.",
  sourceNotes:["Patkau’s section and upper plan distinguish the sawtooth galleries from the flat-roofed edge, event room and deck.","Fast + Epp documents wide-flange cantilever beams, a custom truss, steel brace bays and concrete elevator walls. The model traces a deep-beam strip. The erection photograph locates a trussed edge above the plaza. The engineer does not identify the exact division of load between this wall and the deep beams."],
  references:[{title:"Course plans, section, detail and construction photograph",url:"https://drive.google.com/drive/folders/1gs2LAI44g2w6w8pNQHqJpFNbPvwnJvLC"},{title:"Fast + Epp · Polygon Gallery structure",url:"https://www.fastepp.com/portfolio/polygon-gallery/"},{title:"Patkau Architects’ project account · ArchDaily",url:"https://www.archdaily.com/965676/polygon-gallery-patkau-architects"}],
  chapters:[
    {title:"Lift the gallery off the plaza",body:"Visitors enter through a glazed lobby at grade. Upstairs, the exhibition galleries need unobstructed walls and controllable light. Beside them an event gallery opens toward the inlet. The upper floor shelters public approach space beyond the footprint of the lobby.",look:"Align the upper plan and ground floor. Where can someone stand outdoors directly beneath the gallery?",source:"pg-ground-floor-a4-1-300-01.jpg · pg-second-floor-a4-1-300-01.jpg"},
    {title:"Two structures in one section",body:"The roof distributes lighting and suspended exhibition loads through exposed steelwork. Deep wide-flange beams and a custom floor truss carry the overhang above the entry plaza. Steel brace bays and concrete elevator walls resist lateral loads.",look:"At the upper-floor edge, trace a beam back across a support line. Then trace a roof beam and identify its different job.",source:"construction-of-the-polygon-1536x738.jpg · Fast + Epp project account"},
    {title:"Roof tooth and exhibition grid",body:"Each roof tooth pairs a sloping opaque surface with a high north-light opening. Secondary roof members follow the pitch. Below them, paired channels form a separate level grid for lights, power and temporary exhibits. The gallery floor grid below need not follow the tooth spacing.",look:"Compare a pitched roof member with the level channels beneath it. Which family locates a temporary hanging work?",source:"pg-building-section-a4-1-200-01.jpg · Patkau detail section, d13787c062de57b9d967794939321465.jpg"},
    {title:"Trace the cantilever past its support",body:"An inward ground-support line allows floor members to project out over the approach. The backspan continues inside the building. The engineer combines deep beams and a purpose-designed truss to meet floor-depth limits and checks vibration under public use.",look:"Start at the overhanging corner. Locate an inboard support and identify the part of the beam that continues beyond it.",source:"construction-of-the-polygon-1536x738.jpg · Fast + Epp project account"},
    {title:"Daylight above, public space below",body:"Six teeth in the supplied section admit indirect light, while a low flat-roofed end completes the upper volume. The floor projects out below this serrated silhouette. One edge controls how exhibitions are lit, the other controls how the plaza is occupied.",look:"Compare the sawtooth silhouette in section with the extent of the overhang in plan. Do they terminate on the same line?",source:"pg-building-section-a4-1-200-01.jpg · pg-ground-floor-a4-1-300-01.jpg"},
    {title:"Sequence floor and roof separately",body:"The construction photograph shows the gallery floor steel already spanning the entry while the roof framing is exposed. In a physical model, fit the transfer frame to the set-back supports, add the roof family, then test a removable rooflight and lighting rail.",look:"Find the paired secondary channels in the roof detail. What must stay accessible once the roof lining is in place?",source:"construction-of-the-polygon-1536x738.jpg · Patkau detail section, d13787c062de57b9d967794939321465.jpg"}
  ],
  focus:{bay:[-2.1,0,7.7,24],joint:[1.3,12,3.85,3.5]},
  callouts:[
    {at:[10,8.8,6.5],chapter:0,title:"Upper exhibition space",body:"The occupied floor spans beyond the lower lobby line."},
    {at:[1.31,12,3.85],chapter:3,title:"Set-back support",body:"The projecting floor girder crosses this plaza-side column and continues inboard. Follow its neighboring girder to a second ground-support line."},
    {at:[-2.1,0,13.5],chapter:2,title:"North-light opening",body:"The upright face admits indirect light into the gallery."},
    {at:[0,3.3,11.13],chapter:5,title:"Roof and exhibition rail",body:"The secondary grid carries both roof and exhibition equipment."},
    {at:[22,1,11.4],chapter:4,title:"Flat end bay",body:"The sawtooth series ends before the outer edge of the upper volume."}
  ],
  // In Patkau's plan the roof rows follow the oblique north boundary.
  // The south waterfront edge remains straight across the flat end area.
  planStation([x,y]){
    const shift=6.3*(20.5-y)/41;
    return x<=15.75+shift?x-shift:(x-shift*25.6/9.85)/(1-shift/9.85);
  },
  // Floor transfer and roof daylight grids do not coincide. Retain the
  // set-back plaza bearing and take the first girder past the west edges of
  // the public stair and lift. The concealed steel axis is an interpretation.
  floorX(station,y){
    const skew=6.3*(20.5-y)/41;
    const roofX=x=>x+skew*Math.min(1,Math.max(0,(25.6-x)/9.85));
    if(station>=0)return roofX(station);
    const first=-10.5+6.3*(20.5-10.3)/41+.007*(y-10.3);
    if(station<=-10.5)return roofX(-15.75)+(first-roofX(-15.75))*(station+15.75)/5.25;
    return first+(roofX(0)-first)*(station+10.5)/10.5;
  },
  build(raw){
    const x0=-15.75,pitch=5.25,end=25.6, floor=4.7, valley=11.4,peak=15.4;
    const edge=()=>20.5, back=()=>-20.5;
    const locate=([x,y,z])=>[x+6.3*(20.5-y)/41*Math.min(1,Math.max(0,(end-x)/(end-15.75))),y,z];
    const onFloor=([x,y,z])=>[this.floorX(x,y),y,z];
    const plan=(u,v,z)=>[x0+(v-10)*41.35/461,-20.5+(u-12)*41/453,z];
    // Two lift shafts and the flight beside the public foyer appear on Patkau's upper plan.
    const holes=[[218,92,248,114],[88,190,129,209],[257,88,281,141]].map(([u,v,U,V])=>[plan(u,v,0),plan(U,V,0)]);
    function splitAtHole(poly,box){
      const clip=(pts,k,at,keep)=>{
        const out=[];
        for(let i=0;i<pts.length;i++){
          const a=pts[i],b=pts[(i+1)%pts.length],da=(a[k]-at)*keep,db=(b[k]-at)*keep;
          if(da>=0)out.push(a);
          if(da*db<0){const frac=da/(da-db);out.push(a.map((v,j)=>v+frac*(b[j]-v)));}
        }
        return out;
      };
      let central=poly;const out=[];
      for(const [k,at,sign] of [[0,box[0][0],1],[0,box[1][0],-1],[1,box[0][1],1],[1,box[1][1],-1]]){
        const outer=clip(central,k,at,-sign);if(outer.length>=3)out.push(outer);
        central=clip(central,k,at,sign);if(central.length<3)break;
      }
      return out;
    }
    function interval(a,b,box){
      let lo=0,hi=1;
      for(const k of [0,1]){
        const step=b[k]-a[k];
        if(Math.abs(step)<1e-8){if(a[k]<box[0][k]||a[k]>box[1][k])return null;continue;}
        const t=(box[0][k]-a[k])/step,u=(box[1][k]-a[k])/step;
        lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));
      }
      return hi>lo?[lo,hi]:null;
    }
    const g={
      beam(start,end,...args){
        if(args[3]!=="Secondary gallery floor beam")return raw.beam(locate(start),locate(end),...args);
        const a=onFloor(start),b=onFloor(end);
        const inside=holes.map(h=>interval(a,b,h)).filter(Boolean).sort((u,v)=>u[0]-v[0]);
        const at=t=>a.map((v,i)=>v+t*(b[i]-v));let cursor=0;
        for(const [lo,hi] of inside){if(lo>cursor)raw.beam(at(cursor),at(lo),...args);cursor=Math.max(cursor,hi);}
        if(cursor<1)raw.beam(at(cursor),b,...args);
      },
      box(c,...args){raw.box(locate(c),...args);},
      face(pts,...args){
        if(args[1]!=="Gallery floor deck and topping")return raw.face(pts.map(locate),...args);
        const polygon=pts.map(onFloor);
        let pieces=[polygon];
        for(const hole of holes)pieces=pieces.flatMap(p=>splitAtHole(p,hole));
        for(const p of pieces){
          const bottom=p.map(([x,y,z])=>[x,y,z-.15]),n=p.length,cap=p.map((_,i)=>i);
          raw.mesh([...bottom,...p],[cap.slice().reverse(),cap.map(i=>i+n),...cap.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],...args,{closed:true});
        }
      }
    };
    const xs=[x0,-10.5,-5.25,0,5.25,10.5,15.75,end];
    const structLines=[-10.5,0,10.5,20];
    const girderDepth=1.58,girderCenter=floor-.06,soffit=girderCenter-girderDepth/2;
    // The engineer identifies a deep wide-flange section. Its flange, web and
    // plate dimensions here describe the I profile without implying a schedule.
    function transferGirder(x){
      const a=onFloor([x,back(x),girderCenter]),b=onFloor([x,edge(x),girderCenter]);
      const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
      const w=.195,d=girderDepth/2,web=.025,flange=.085;
      const profile=[[-w,-d],[w,-d],[w,-d+flange],[web,-d+flange],[web,d-flange],
        [w,d-flange],[w,d],[-w,d],[-w,d-flange],[-web,d-flange],[-web,-d+flange],[-w,-d+flange]];
      const ring=profile.map((_,i)=>i),n=ring.length;
      const points=[a,b].flatMap(p=>profile.map(([u,z])=>[p[0]+u*dy/length,p[1]-u*dx/length,p[2]+z]));
      raw.mesh(points,[ring,ring.map(i=>n+i).reverse(),...ring.map(i=>[i,n+i,n+(i+1)%n,(i+1)%n])],
        "primary","Deep cantilever beam and backspan",2);
    }
    for(const x of structLines){
      // Large circular symbols identify the plaza-side row. The two inboard
      // bearings on each modeled line are an interpretation of the floor system.
      const plazaY=[10.3,12.0,13.6,15.0][structLines.indexOf(x)];
      for(const y of [-17,1])raw.beam(onFloor([x,y,0]),onFloor([x,y,soffit]),.3,.4,"support","Set-back lower column",1);
      const center=onFloor([x,plazaY,0]),count=16,ring=Array.from({length:count},(_,i)=>i);
      const points=[0,soffit-.12].flatMap(z=>ring.map(i=>{
        const angle=i*2*Math.PI/count;
        return [center[0]+.2*Math.cos(angle),center[1]+.2*Math.sin(angle),z];
      }));
      raw.mesh(points,[ring.slice().reverse(),ring.map(i=>i+count),...ring.map(i=>[i,(i+1)%count,count+(i+1)%count,i+count])],
        "support","Set-back lower column",1,{closed:true});
      raw.box(onFloor([x,plazaY,soffit-.06]),[.57,.6,.12],"joint","Bearing interface, schematic",2);
      transferGirder(x);
    }
    // The concrete shaft walls already form the opening edges at the lifts.
    for(const [a,b] of holes.slice(2)){
      const xx=(a[0]+b[0])/2,yy=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];
      for(const y of [a[1],b[1]])raw.box([xx,y,floor+.435],[dx,.18,.59],"primary","Opening-side floor member, schematic",2);
      for(const x of [a[0],b[0]])raw.box([x,yy,floor+.435],[.18,dy-.18,.59],"primary","Opening-end floor member, schematic",2);
    }
    for(const [a,b] of holes.slice(0,2)){
      const high=valley-.2;
      for(const y of [a[1],b[1]])raw.box([(a[0]+b[0])/2,y,high/2],[b[0]-a[0],.21,high],"core","Concrete elevator-shaft wall",1);
      raw.box([b[0],(a[1]+b[1])/2,high/2],[.21,b[1]-a[1]-.21,high],"core","Concrete elevator-shaft wall",1);
    }
    // Fast + Epp identify steel brace bays and the concrete elevator walls.
    // No published setting-out here locates a steel brace between lower posts.
    for(const x of [x0,end])g.beam([x,back(x),floor+.235],[x,edge(x),floor+.235],.29,.99,"primary","End floor collector, schematic",2);
    // Break the continuous floor-edge member at roof-column stations. The
    // upper posts land on its flange alongside the occupied floor.
    for(const y of [back(),edge()]){
      const stations=[...new Set([...xs.map(x=>locate([x,y,0])[0]),...structLines.map(x=>this.floorX(x,y))])].sort((a,b)=>a-b);
      for(let i=1;i<stations.length;i++){
        const a=stations[i-1],b=stations[i],z=floor+(.73-.24)/2;
        if(b-a>1e-7)raw.beam([a,y,z],[b,y,z],.26,.97,"primary","Perimeter floor beam",2);
      }
    }
    const floorSupports=[x0,...structLines,end];
    for(let i=0;i<floorSupports.length-1;i++){
      const a=floorSupports[i],b=floorSupports[i+1];
      for(let k=1;k<9;k++){
        const frac=k/9, y=x=>back(x)+(edge(x)-back(x))*frac;
        g.beam([a,y(a),floor+.365],[b,y(b),floor+.365],.19,.73,"secondary","Secondary gallery floor beam",3);
      }
    }
    for(let j=0;j<xs.length-1;j++){
      const a=xs[j],b=xs[j+1];
      g.face([[a,back(a),floor+.88],[b,back(b),floor+.88],[b,edge(b),floor+.88],[a,edge(a),floor+.88]],"plate","Gallery floor deck and topping",4);
    }
    for(const x of xs){
      g.beam([x,back(x),valley],[x,edge(x),valley],.24,.45,"primary","Transverse roof beam at valley",2);
      for(const y of [back(x),edge(x)]){
        g.beam([x,y,floor+.73],[x,y,valley],.19,.23,"support","Upper perimeter column",2);
        if(x<15.75)g.beam([x,y,valley],[x,y,peak-.14],.19,.23,"support","Clerestory post above valley",2);
      }
    }
    for(let j=0;j<6;j++){
      const a=xs[j],b=xs[j+1];
      g.beam([a,back(a),peak],[a,edge(a),peak],.18,.28,"primary","Clerestory head beam",2);
      for(let k=0;k<=8;k++){
        const fraction=k/8, y=x=>back(x)+(edge(x)-back(x))*fraction;
        g.beam([a,y(a),peak],[b,y(b),valley],.14,.19,"secondary","Roof framing on pitch",3);
        if(k>0 && k<8){
          g.beam([a,y(a),valley],[a,y(a),peak],.065,.085,"secondary","North-light mullion",3);
          for(const offset of [-.06,.06])g.beam([a,y(a)+offset,valley-.27],[b,y(b)+offset,valley-.27],.055,.12,"secondary","Paired exhibit rail below roof",3);
        }
      }
      // Vertical offset to the top flange at the member centerline for a
      // 0.19-deep sloping member. The deck underside touches all nine rafters.
      const seat=.095*Math.hypot(1,(peak-valley)/(b-a));
      const base=[[a,back(a),peak+seat],[a,edge(a),peak+seat],[b,edge(b),valley+seat],[b,back(b),valley+seat]].map(locate);
      const upper=base.map(([x,y,z])=>[x,y,z+.09]);
      raw.mesh([...base,...upper],[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],
        "plate","Opaque roof slope",4,{closed:true});
    }
    // The erection elevation shows a wall-deep zigzag on the plaza-facing
    // edge: its chords coincide with floor and roof rails. The web crosses
    // both flat-end panels before continuing under the roof teeth.
    const east=20.5,girderTop=valley,girderBase=floor+.13;
    const trussStations=[x0,-10.5,-5.25,0,5.25,10.5,15.75,20.65,end];
    for(let i=0;i<trussStations.length-1;i++){
      const a=trussStations[i],b=trussStations[i+1],za=i%2?girderBase:girderTop,zb=i%2?girderTop:girderBase;
      g.beam([a,east,za],[b,east,zb],.19,.27,"primary","Plaza cantilever wall-truss diagonal, interpreted",2);
      g.beam([a,east,girderTop],[b,east,girderTop],.24,.32,"primary","Plaza cantilever wall-truss upper chord",2);
    }
    g.beam([20.65,east,girderBase],[20.65,east,girderTop],.2,.24,"support","Flat-end wall-truss post",2);
    // The plaza-edge member is already the upper chord of the wall truss.
    for(let k=0;k<7;k++){
      const f=k/7, y=x=>back(x)+(edge(x)-back(x))*f;
      g.beam([15.75,y(15.75),valley],[end,y(end),valley],.18,.26,"secondary","Flat end-roof member",3);
    }
    g.face([[15.75,back(15.75),valley+.13],[end,back(end),valley+.13],[end,edge(end),valley+.13],[15.75,edge(15.75),valley+.13]],"plate","Flat end-roof deck",4);
    const wall=(u,v,U,V)=>{
      const a=plan(u,v,floor+.88),b=plan(U,V,floor+.88);
      raw.face([a,b,[b[0],b[1],valley-.3],[a[0],a[1],valley-.3]],'plate','Gallery partition, plan trace',4);
    };
    for(const seg of [[286,31,286,164],[286,196,286,345],[286,374,286,399],[136,220,280,213],[133,222,133,432],[287,70,461,70]])wall(...seg);
    function volume(outline,lo,hi,name){
      const low=outline.map(([u,v])=>plan(u,v,lo)),top=outline.map(([u,v])=>plan(u,v,hi));
      raw.face(top,'program',name,4);raw.face([...low].reverse(),'program',name,4);
      for(let i=0;i<low.length;i++){const j=(i+1)%low.length;raw.face([low[i],low[j],top[j],top[i]],'program',name,4);}
    }
    // Lower plan, registered on the two corners of the outlined upper floor.
    // An L-shaped glazed perimeter follows the inset plaza edge and the long stair.
    const lower=(u,v,z)=>plan(12+(u-22)*453/456,10+(v-17)*461/460,z);
    const base=[[22,89],[371,89],[416,370],[22,477]];
    raw.face(base.map(([u,v])=>lower(u,v,.04)),'plate','Ground-level floor beneath cantilever',1);
    const storefrontEnds=new Set();
    const screen=(u,v,U,V,name)=>{
      const a=lower(u,v,.06),b=lower(U,V,.06),height=floor-.83;
      raw.beam(a,b,.065,.075,'secondary',name+' sill',3);
      raw.beam([a[0],a[1],height],[b[0],b[1],height],.085,.12,'secondary',name+' head',3);
      const count=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.9));
      for(let i=0;i<=count;i++){
        if(i===0||i===count){
          const end=i===0?[u,v].join(','):[U,V].join(',');
          if(storefrontEnds.has(end))continue;
          storefrontEnds.add(end);
        }
        const x=a[0]+(b[0]-a[0])*i/count,y=a[1]+(b[1]-a[1])*i/count;
        raw.beam([x,y,.06],[x,y,height],.055,.07,'secondary',name+' glazing joint',3);
      }
    };
    for(const [u,v,U,V] of [[22,89,81,89],[95,89,167,89],[184,89,300,89],[318,89,371,89],[371,89,397,252],[401,272,416,370],[416,370,187,433],[170,438,22,477]])screen(u,v,U,V,'Recessed ground-floor storefront');
    // Interior returns on the lower plan separate the shop and service block from the public entry.
    const roomWall=(u,v,U,V)=>{
      const a=lower(u,v,0),b=lower(U,V,0),h=3.76;
      raw.box([(a[0]+b[0])/2,(a[1]+b[1])/2,h/2],[Math.max(.14,Math.abs(a[0]-b[0])),Math.max(.14,Math.abs(a[1]-b[1])),h],'plate','Ground-floor room or service partition',4);
    };
    for(const seg of [[23,194,51,194],[86,194,238,194],[22,198,22,218],[22,238,22,339],[65,342,65,453],[239,216,239,332],[211,216,236,216],[211,218,211,332],[260,168,260,329],[260,329,298,329],[297,168,297,232],[298,232,306,232],[85,262,140,262],[140,262,140,357]])roomWall(...seg);
    const lobby=[[224,89],[371,89],[416,370],[67,462],[67,379],[239,332],[239,198],[257,193],[257,161],[224,161]];
    const lo=lobby.map(([u,v])=>lower(u,v,.10)),hi=lobby.map(([u,v])=>lower(u,v,3.70));
    raw.face(hi,'program','Lobby and bookstore',4);
    // Separate side faces preserve the public floor's splayed profile in plan.
    for(let i=0;i<lo.length;i++){const j=(i+1)%lo.length;raw.face([lo[i],lo[j],hi[j],hi[i]],'program','Lobby and bookstore',4);}
    volume([[289,73],[457,73],[457,388],[289,388]],5.72,11.12,'Upper exhibition gallery');
    volume([[135,224],[281,207],[281,411],[135,435]],5.72,11.12,'Flexible event gallery');
    volume([[137,436],[280,413],[381,447],[456,471],[137,469]],5.72,6.0,'Exterior waterfront deck');
    volume([[136,149],[182,149],[182,90],[206,90],[206,112],[256,112],[256,167],[281,167],[281,205],[136,220]],5.72,11.12,'Foyer gallery');
    // A floor-edge terrace belongs to the massing study even when unoccupied.
    const terrace=[[137,436],[280,413],[381,447],[456,471],[137,469]],cap=terrace.map((_,i)=>i),n=cap.length;
    const finish=[floor+.88,floor+.905].flatMap(z=>terrace.map(([u,v])=>plan(u,v,z)));
    raw.mesh(finish,[cap.slice().reverse(),cap.map(i=>i+n),...cap.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],'plate','Exterior terrace finish strip',4,{closed:true});
  }
};
