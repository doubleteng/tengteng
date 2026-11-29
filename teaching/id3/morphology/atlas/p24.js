window.ATLAS[24] = {
  name:"Future Stitch Smart Factory",architect:"AZL Architects",location:"Haining, Zhejiang, China",material:"Steel",
  summary:"Exterior stairs and verandas redistribute people along the factory edge. A row of V-shaped steel frames supports this deep circulation zone while the workshops retain uninterrupted production space.",
  scaleNote:"Feet. Plan bars set a footprint of approximately 348 × 230 ft. Sections locate the visitor gallery, perimeter roof and lower open court. Individual stair bearings, the gallery stair soffit and steel sections are schematic. The architects identify the exterior steelwork. The interior frame is shown as a support diagram with material unspecified.",
  sourceNotes:["The supplied written account locates the exterior circulation on the east and south. Its physical-model photographs establish the tall crossed members, stair landings and recessed upper roof.","The second-floor visitor platforms turn into the gallery. Section 1–1 shows an uninterrupted double-height western workshop where an eastern intermediate floor continues. The section and route drawing distinguish staff circulation from a visitor sequence through workshops and a triple-height gallery. Floor positions are approximate."],
  references:[
    {title:"Studio section, route diagram and physical models",url:"https://drive.google.com/drive/folders/1d_QRnwA7ftZmm0gM74CKNhSAMCuFHetZ"},
    {title:"AZL Architects · Future Stitch Smart Factory project account",url:"https://www.archdaily.com/915654/future-stitch-smart-factory-azl-architects"}
  ],
  chapters:[
    {title:"A route for workers and a route for visitors",body:"Workers enter on the south and reach workshops via external stairs and verandas. Visitors enter on the east, move through the production sequence and encounter the central gallery. The visitor route extends to the roof court and garden.",look:"Trace one external ascent and identify where it re-enters a level workshop. Then locate the gallery inside the block.",source:"10_visting_route_-1.jpg · 1 Future Stitch Smart Factory_AZL Architects.docx"},
    {title:"What holds up a stair landing?",body:"From the workshop wall a landing projects across the exterior circulation strip. The photograph shows horizontal steel ties around the stairs and tall steel profiles meeting concrete pads outside them. The architect describes these supports as linked V-shaped frames.",look:"Zoom to a foot of the V and follow one inclined member past the nearest landing.",source:"11_V-shaped_steel_frames_©️Yao_Li.jpg · 13_physical_model__south.jpg"},
    {title:"Two bay families share an edge",body:"Inside, a repeated floor bay keeps the workshop layout adaptable. Outside, successive Vs form a deeper, taller frame within which a flight can slope and a landing can stay level. The stair pitch and the angle of the support are independent.",look:"Trace the inclined stair stringer and then the inclined outer frame. Do they end at the same height?",source:"09_perspective_section.jpg · 06_south_elevation__east_elevation.jpg"},
    {title:"Turn the circulation around the corner",body:"Level verandas join adjacent work bays along the east and south elevations. Stairs connect these horizontal strips across floors. The outer frame continues around the corner while the roof and workshop floors bridge interior bays.",look:"Track one veranda to the corner and find the next perpendicular support plane.",source:"12_physical_model__north-east.jpg · 01_1F_plan.jpg · 04_3F_plan.jpg"},
    {title:"Place the exception inside the block",body:"The repeating workshop floors stop at a central triple-height exhibition space. Taking the stairs outside preserves larger workshop plates. From the street the regular envelope is framed by moving people and crossing diagonals.",look:"Compare a section through the gallery with one through the exterior stair. Which floors are interrupted in each?",source:"08_section.jpg · 09_perspective_section.jpg · 05_4F_plan.jpg"},
    {title:"Build the routes as removable parts",body:"The architects' physical model uses contrasting stair and frame pieces. Make the factory block first, set out the two perimeter lines and fit one long flight between landings before repeating the outer Vs. Photograph the stair separately to check its continuity.",look:"Remove a single stair flight in your study. Which bays can the remaining level veranda still reach?",source:"13_physical_model__south.jpg · 12_physical_model__north-east.jpg"}
  ],
  focus:{bay:[-40,-122,30,43],joint:[-55,-129,1,8]},
  callouts:[
    {at:[-39,0,30],title:"Gallery void",body:"A long, narrow gallery starts at mezzanine level and rises between two fields of workshop floors.",chapter:0},
    {at:[-55,-129,1],title:"V-frame bearing",body:"A steel incline starts at an individual concrete pad. Anchors and welds are concealed in the source image.",chapter:1},
    {at:[-55,-124,13],title:"External landing",body:"The flat deck serves a workshop floor while the stringer changes level.",chapter:2},
    {at:[178,-120,28],title:"Turn onto the east veranda",body:"Perpendicular exterior frame lines allow people to circulate around the corner.",chapter:3},
    {at:[38,15,58],title:"Roof court and garden level",body:"The visitor sequence culminates on the roof.",chapter:4}
  ],
  build(g){
    const b=(a,c,w,d,r,n,s=2)=>g.beam(a,c,w,d,r,n,s);
    const xs=[-174,-144,-114,-85,-55,-23,9,42,75,108,140,174], ys=[-116,-83,-50,-17,16,49,82,116];
    const gallery=[-55,-23,-65,67],court=[-110,99,-73,72];
    const isInside=(x,y,hole)=>x>hole[0]&&x<hole[1]&&y>hole[2]&&y<hole[3];
    function deck(a,c,d,e,z,name,hole){
      if(c<=a||e<=d)return;
      if(hole&&a<hole[1]&&c>hole[0]&&d<hole[3]&&e>hole[2]){
        deck(a,Math.min(c,hole[0]),d,e,z,name);
        deck(Math.max(a,hole[1]),c,d,e,z,name);
        const l=Math.max(a,hole[0]),r=Math.min(c,hole[1]);
        deck(l,r,d,Math.min(hole[2],e),z,name); deck(l,r,Math.max(hole[3],d),e,z,name); return;
      }
      g.box([(a+c)/2,(d+e)/2,z],[c-a,e-d,.62],"plate",name,4);
    }
    for(const x of xs)for(const y of ys){
      g.box([x,y,.3],[2.4,2.4,.6],"support","Column footprint",1);
      b([x,y,.6],[x,y,isInside(x,y,court)?58:74],.76,.88,"support","Workshop frame post · schematic");
    }
    for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
      const a=xs[i],c=xs[i+1],d=ys[j],e=ys[j+1],cx=(a+c)/2,cy=(d+e)/2;
      for(const z of [28,43,58,74]){
        // The upper production section is double-height west of the gallery; 3F occupies the eastern workshop.
        if(z===43&&c<=gallery[0])continue;
        const hole=z===74?court:gallery;
        deck(a,c,d,e,z,z===74?"Upper perimeter roof":z===58?"Roof court and fourth-floor deck":"Workshop floor",hole);
        if(!isInside(cx,d,hole))b([a,d,z-.65],[c,d,z-.65],.58,.9,"primary","Workshop floor girder");
        if(!isInside(a,cy,hole))b([a,d,z-.65],[a,e,z-.65],.44,.73,"secondary","Workshop cross beam",3);
      }
    }
    // The visitor gallery starts on the local mezzanine. Production continues at grade.
    // Color-keyed first-floor mezzanine. White fields expose the production
    // floor. The east edge separates two platforms with a narrower stair.
    const mezzPoint=(u,v)=>[-174+(u-14)*348/930,116-(v-38)*232/613];
    function mezz(a,c,d,e,name){
      const [x0,y1]=mezzPoint(a,d),[x1,y0]=mezzPoint(c,e);
      deck(x0,x1,y0,y1,13,name);
    }
    mezz(335,415,175,518,"Visitor gallery floor");
    mezz(415,852,474,498,"Visitor route mezzanine");
    mezz(328,852,518,652,"South mezzanine");
    mezz(852,944,432,518,"East visitor landing");
    mezz(852,944,218,304,"East workshop landing");
    mezz(902,944,304,345,"East mezzanine");
    mezz(904,944,129,218,"East mezzanine");
    mezz(852,944,518,652,"East mezzanine");
    mezz(852,872,347,432,"East stair-side walkway");
    mezz(872,900,347,365,"Upper return across east stair");
    const mezzWall=(a,c,name)=>{
      const p=mezzPoint(...a),q=mezzPoint(...c);
      b([...p,19.8],[...q,19.8],.44,13.0,"plate",name,4);
    };
    for(const [a,c] of [[[810,566],[851,566]],[[810,566],[810,652]],
      [[810,605],[851,605]],[[328,602],[396,602]],[[396,603],[396,651]],
      [[851,518],[851,559]],[[905,517],[905,651]],[[904,129],[904,216]],
      [[852,219],[852,291]],[[852,305],[902,305]]])
      mezzWall(a,c,"Mezzanine workshop, office and service partition");
    const route=mezzPoint(415,497),routeEnd=mezzPoint(852,497);
    b([...route,12.5],[...routeEnd,12.5],.6,.83,"primary","Visitor bridge edge girder");
    for(const x of [-55,-23])for(const z of [28,43,58])b([x,-65,z-.6],[x,67,z-.6],.65,.94,"primary","Gallery edge beam");
    for(const y of [-65,67])for(const x of [-55,-23])b([x,y,58],[x,y,71],.45,.53,"support","Gallery lantern post");
    for(const x of [-55,-23]){
      g.face([[x,-65,71],[-39,-65,71],[-39,67,71],[x,67,71]],"plate","Gallery roof lantern",4);
      b([x,-65,71],[x,67,71],.47,.59,"primary","Gallery lantern edge");
    }
    // AZL's 2F plan marks an L-shaped visitor route at each end of the elongated gallery.
    // Adjacent runs meet along edges, leaving the atrium open between the two strips.
    deck(-55,-23,45,55,28,"North gallery return");
    deck(-55,-47,10,45,28,"North gallery return");
    deck(-55,-23,-5,4,28,"South gallery return");
    deck(-31,-23,-31,-5,28,"South gallery return");
    // The gallery section shows daylight beneath the stair. The folded flight
    // rises beside the north walkway and bears on the two gallery landings.
    const stairStart=26.875, stairEnd=45, tiers=9, width=[-46.9,-40.5];
    for(let k=0;k<tiers;k++){
      const along=t=>stairStart+(stairEnd-stairStart)*t;
      const underside=t=>13.31+(27.0-13.31)*t;
      const t0=k/tiers,t1=(k+1)/tiers,top=13.31+15*t1;
      const tread=(x)=>[[x,along(t0),underside(t0)],[x,along(t1),underside(t1)],
        [x,along(t1),top],[x,along(t0),top]];
      g.mesh([...tread(width[0]),...tread(width[1])],
        [[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],
        "plate","Gallery stepped approach",4,{closed:true});
    }
    // Solid upper parapet rises above the perimeter room roof; the lower court stays open to sky.
    for(const pair of [[[-174,-116],[174,-116]],[[174,-116],[174,116]],[[174,116],[-174,116]],[[-174,116],[-174,-116]]]){
      const [a,c]=pair;
      g.face([[...a,74],[...c,74],[...c,83.5],[...a,83.5]],"plate","Upper perimeter parapet",4);
    }
    // Ground-floor plan and fourth-floor plan use the same rectangular datum.
    g.box([0,0,-.23],[348,232,.46],"plate","Ground production floor",1);
    // Roof-plan edges distinguish the occupied ring from the court even at a
    // cut below the upper canopy. A continuous sill and glazing posts bound it.
    const ring=[[court[0],court[2]],[court[1],court[2]],[court[1],court[3]],[court[0],court[3]]];
    for(let j=0;j<4;j++){
      const a=ring[j],c=ring[(j+1)%4],intervals=Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/10);
      for(const z of [59.05,72.8])b([...a,z],[...c,z],.45,.66,"secondary","Roof court enclosure rail",4);
      for(let k=0;k<intervals;k++){
        const pt=a.map((v,i)=>v+(c[i]-v)*k/intervals);
        b([...pt,58.31],[...pt,73.69],.35,.4,"secondary","Roof court glazing post",4);
      }
    }
    for(const x of [-55,-23])b([x,-65,59.1],[x,67,59.1],.37,.49,"secondary","Lantern sill above roof court",4);
    const toPlan=(u,v,z)=>[-174+(u-183)*348/600,116-(v-144)*232/397,z];
    function wall(u,v,w,t,name,z,height){
      b(toPlan(u,v,z+height/2),toPlan(w,t,z+height/2),.4,height,"plate",name,4);
    }
    // Room subdivisions follow the photographic plan's sectioned walls. The
    // long north/south strips borrow light from the central open roof court.
    for(const u of [237,263,288,312,363,388,442,458,500,598,640])
      wall(u,145,u,u===237||u===263?189:204,"North roof-floor partition",58.3,15.2);
    for(const u of [212,238,263,287,312,337,389,442,555,666,695,722])
      wall(u,482,u,540,"South roof-floor partition",58.3,15.2);
    for(const [a,c] of [[184,233],[290,307],[316,358],[366,382],[459,496],[503,593],[600,636]])
      wall(a,204,c,204,"North roof-room corridor wall",58.3,15.2);
    for(const [a,c] of [[184,232],[266,284],[312,334],[340,385],[459,549],[559,662],[670,691],[698,720]])
      wall(a,482,c,482,"South roof-room corridor wall",58.3,15.2);
    wall(666,145,666,260,"Kitchen edge above east workshop",58.3,15.2);
    wall(666,260,745,260,"Kitchen edge above east workshop",58.3,15.2);
    for(const [u,v,w,t] of [[500,145,500,260],[500,260,660,260],[666,145,666,260],[672,260,747,260],[721,261,721,421],[460,453,688,453],[461,481,722,481]])
      wall(u,v,w,t,"Ground-floor production division",0,12.1);
    g.zone([-140,0,65],[48,171,12],"Open office on the west side of the roof");
    g.zone([139,0,65],[64,89,12],"Canteen on the east side of the roof");
    function facade(start,end,point,spacing,south){
      const n=Math.round((end-start)/spacing),pitch=(end-start)/n;
      for(let j=0;j<=n;j++){
        const q=start+j*pitch;
        if(!(point(q,0)[0]===187&&j===0))g.box(point(q,.38),[2.2,2.2,.76],"support","Individual exterior foot",1);
        if(j<n)b(point(q,.76),point(q+pitch,56),.6,.81,"support","Tall V-frame leg");
        if(j>0)b(point(q,.76),point(q-pitch,56),.6,.81,"support","Opposing V-frame leg");
        if(j===n)continue;
        // Transverse framing is visible above the south landing in the built
        // photograph. Stop both roof strips at the projecting corner square.
        for(const f of [.25,.75]){
          const out=point(q+f*pitch,69.5),inside=[...out];
          if(south){if(out[0]>174)continue;inside[1]=-116;}
          else {if(out[1]<-116)continue;inside[0]=174;}
          b(out,inside,.37,.57,"secondary","Veranda roof cross tie",3);
        }
        for(const z of [56,69.5])b(point(q,z),point(q+pitch,z),.55,.7,"primary","Outer circulation header");
        for(let k=0;k<4;k++)b(point(q+k*pitch/4,k%2?69.5:56),point(q+(k+1)*pitch/4,k%2?56:69.5),.3,.4,"secondary","Upper veranda truss web",3);
      }
    }
    facade(-55,187,(q,z)=>[q,-129,z],16.4,true);
    facade(-129,49,(q,z)=>[187,q,z],16.4,false);
    const southLine=xs.filter(x=>x>=-55),eastLine=ys.filter(y=>y<=49);
    for(let i=1;i<southLine.length;i++)b([southLine[i-1],-116,69.5],[southLine[i],-116,69.5],.55,.70,"primary","Inner veranda roof carrier");
    for(let i=1;i<eastLine.length;i++)b([174,eastLine[i-1],69.5],[174,eastLine[i],69.5],.55,.70,"primary","Inner veranda roof carrier");
    // Plate 15 shows a separate upright beneath the corridor edge, with the
    // red landing projecting beyond it and the V frame standing farther out.
    const southLandings=new Map([[13,[-55,42]],[28,[9]],[43,[75]],[58,[140]]]);
    for(const x of southLine){
      g.box([x,-121,.3],[1.9,1.9,.6],"support","Veranda post base",1);
      b([x,-121,.6],[x,-121,57.77],.52,.55,"support","Veranda-edge post · schematic");
    }
    for(const z of [13,28,43,58]){
      const south=[...xs.filter(x=>x>=-55),187];
      for(let j=1;j<south.length;j++)deck(south[j-1],south[j],-121,-116,z,"South external veranda");
      const east=[-121,...ys.filter(y=>y<=49)];
      for(let j=1;j<east.length;j++)deck(174,180,east[j-1],east[j],z,"East external veranda");
      for(const x of southLine){
        const outer=southLandings.get(z).includes(x)?-129:-121.28;
        b([x,-116,z-.55],[x,outer,z-.55],.43,.65,"primary","Horizontal landing support",3);
      }
      for(const y of ys.filter(y=>y<=49))b([174,y,z-.42],[187,y,z-.42],.43,.65,"secondary","East landing support",3);
    }
    const landings=new Set();
    function flight(p1,p2,across,id){
      const major=across===1?0:1, len=Math.abs(p2[major]-p1[major]),count=Math.round((p2[2]-p1[2])/.57);
      for(const d of [-2.8,2.8]){
        const a=[...p1],c=[...p2]; a[across]+=d;c[across]+=d;a[2]-=.40;c[2]-=.40;b(a,c,.38,.7,"secondary",id+" stringer");
      }
      for(let j=0;j<count;j++){
        const f=(j+.5)/count,pt=p1.map((v,k)=>v+f*(p2[k]-v));
        const size=[5.65,5.65,.25]; size[major]=len/count;
        g.box(pt,size,"plate",id+" tread",4);
      }
      if(!landings.has(p2.join(","))){
        landings.add(p2.join(","));
        g.box(p2,[8,8,.45],"plate","Stair landing",4);
      }
      if(p1[2]===0){
        const size=across===1?[3,6.8,.46]:[6.8,3,.46];
        g.box([p1[0],p1[1],-.23],size,"support","Grade landing at foot of exterior stair",1);
      }
    }
    // The architect's south elevation shows staggered flights in more than one direction.
    flight([-23,-125,0],[-55,-125,13],1,"West south entry stair");
    flight([-55,-125,13],[9,-125,28],1,"West ascending stair");
    flight([75,-125,0],[42,-125,13],1,"East south entry stair");
    flight([42,-125,13],[9,-125,28],1,"East return stair");
    flight([9,-125,28],[75,-125,43],1,"South upper stair");
    flight([75,-125,43],[140,-125,58],1,"South upper stair");
    flight([183,-50,0],[183,-83,13],0,"East stair");
    flight([183,-83,13],[183,-17,28],0,"East stair");
    flight([183,-17,28],[183,49,43],0,"East stair");
    flight([183,49,43],[183,-17,58],0,"East stair");
    // Two detached-looking stair stacks on the north elevation are shown on
    // the roof plan. Both connect back to the workshop at each occupied level.
    for(const x0 of [-51,131]){
      const x1=x0+21.5,mid=x1-1.5;
      // The north elevation shows four full-floor returns at the east
      // stack. The western stack continues to the upper perimeter roof.
      const levels=x0<0?[0,13,28,43,58,74]:[0,13,28,43,58];
      const high=levels.at(-1),lastHalf=(high+levels.at(-2))/2;
      g.box([x0+2,119.8,-.23],[2.2,4.9,.46],"support","Grade landing at north escape stair",1);
      for(const x of [x0+2,mid])for(const y of [117.65,127.15]){
        g.box([x,y,-.20],[1,1,.40],"support","North stair base",1);
        b([x,y,0],[x,y,x===mid?lastHalf-.175:high-.20],.36,.42,"support","North escape stair landing post · schematic",3);
      }
      for(const [base,top] of levels.slice(1).map((v,i)=>[levels[i],v])){
        const half=(base+top)/2;
        function exteriorRun(a,c,y,z0,z1){
          const count=Math.ceil((z1-z0)/.59);
          for(const d of [-2.15,2.15])
            b([a,y+d,z0-.18],[c,y+d,z1-.18],.27,.41,"secondary","North escape stair stringer",3);
          for(let i=0;i<count;i++){
            const t=(i+.5)/count;
            g.box([a+t*(c-a),y,z0+(i+1)*(z1-z0)/count],[Math.abs(c-a)/count,4.45,.2],"plate","North escape stair tread",4);
          }
        }
        exteriorRun(x0+2,mid,119.8,base,half);
        exteriorRun(mid,x0+2,125,half,top);
        g.box([x1+.8,122.4,half],[5.0,10,.35],"plate","North stair half landing",4);
        g.box([x0,121.8,top],[4.2,11.6,.4],"plate","North stair return landing",4);
        b([x0+1.5,116,top-.43],[x0+1.5,127.4,top-.43],.36,.58,"secondary","North stair landing carrier",3);
      }
    }
    g.box([-55,-129,.83],[1.4,1.3,.25],"joint","Frame foot contact",2);
    g.zone([-115,0,41],[102,206,26],"Double-height western workshop");
    g.zone([52,0,35],[122,209,13],"Eastern second-floor production");
    g.zone([52,0,50],[122,209,13],"Eastern third-floor production");
    g.zone([-39,1,34],[29,126,41],"Triple-height gallery");
    g.zone([65,-120,31],[115,6,4],"Exterior employee route");
    g.zone([36,0,60],[114,127,3],"Roof-level outdoor activity");
  }
};
