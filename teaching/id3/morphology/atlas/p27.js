window.ATLAS[27] = {
  name:"George W. Peavy Forest Science Center",architect:"Michael Green Architecture · Equilibrium Consulting, structural engineer",location:"Corvallis, Oregon, USA",material:"Mass timber",
  summary:"The academic wing stacks glulam frames and CLT floor panels. Where a second wing meets it, the framing changes to deep glulam beams carrying mass-plywood roof panels over a tall atrium.",
  scaleNote:"Feet. Published research gives approximate wing dimensions of 249 × 72 ft (academic) and 131 × 59 ft (atrium). The engineer gives 40 ft double-beam spans and a 36 ft, 14 in deep composite panel. End bays and member breadths are approximate. The research team located seven post-tensioned walls and a separately monitored west stair wall. Their centerlines follow the monitoring plan. Wall lengths, knee clearances, foundation sizes and tendon spacing are approximate. The ground outline follows the north entry recess and the two stepped ends. The upper floor edges and timber grid remain regularized.",
  sourceNotes:["The supplied structural axonometric and plan show a roughly T-shaped assembly. The published monitoring study distinguishes the academic-wing CLT/MPP roof build-up from the atrium's MPP-on-glulam roof.","The lateral system uses post-tensioned CLT rocking walls and steel energy-dissipating elements. The model enlarges a connection to explain its function and does not reproduce a fabrication detail."],
  references:[
    {title:"Baas, Riggio and Barbosa · monitored wall locations, framing and photographs",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC7903298/"},
    {title:"Studio plan, structural axonometric and photographs",url:"https://drive.google.com/drive/folders/1e1Mw_0-xB_0lmrr0HsbtqsftiRjPm5gL"},
    {title:"Monitoring Moisture Performance · structural systems and wing dimensions",url:"https://www.mdpi.com/2075-5309/9/6/144"},
    {title:"WoodWorks · Oregon State University Forest Science Complex",url:"https://www.woodworksinnovationnetwork.org/en-ca/projects/oregon-state-university-forest-science-complex"},
    {title:"Technical Guide for the Design and Construction of Tall Wood Buildings in Canada · Peavy rocking-wall detail",url:"https://assets.cmhc-schl.gc.ca/sf/project/archive/housing_organizations3/technical-guide-for-the-design-and-construction-of-tall-wood-buildings-in-canada---sp-543e-2022.pdf"}
  ],
  chapters:[
    {title:"A tall commons meets a teaching wing",body:"Classrooms, laboratories and offices occupy repeatable floors in the longer academic wing. An intersecting wing contains the tall atrium, where a third-floor composite floor occupies one end beside the taller open commons.",look:"Stand at the junction of the two wings. Which rooms could look into the atrium across more than one level?",source:"plan 1.png · MGA_OSU-PeavyHall_Int02_JoshPartee-scaled.jpg"},
    {title:"Gravity posts and rocking walls",body:"Glulam beams and columns carry gravity loads from the participating CLT and concrete floors. The lateral system uses floor diaphragms and post-tensioned CLT walls. Steel rods help a rocking wall recenter and yielding connectors dissipate energy between adjacent panels.",look:"Trace one vertical gravity path through a column. Then trace a horizontal path across a floor to a coupled wall.",source:"Three-dimensional-view-of-the-Peavy-Hall-building.webp · Monitoring Moisture Performance, §2"},
    {title:"Change the span and change the product",body:"Academic bays stack CLT floor panels over glulam posts and beams. At the atrium, deep glulam members run across the open width and directly support mass plywood panels. The two roof systems meet at the head of the T.",look:"Compare the depth of an atrium roof beam with that of a floor beam in the neighboring teaching wing.",source:"Three-dimensional-view-of-the-Peavy-Hall-building.webp · Monitoring Moisture Performance, Fig. 1"},
    {title:"Gather loads at the wall lines",body:"The academic wing repeats a longitudinal grid while the atrium frames run across its stem. Floor diaphragms provide a horizontal path to wall lines. Repeated posts alone would leave the lateral path unresolved.",look:"Follow the atrium end wall from its foundation up to the roof diaphragm. Where does the horizontal load path turn downward?",source:"plan 1.png · Three-dimensional-view-of-the-Peavy-Hall-building.webp · technical guide, Fig. 38"},
    {title:"Read the T in section",body:"The atrium meets a stepped academic block. A north entry recess separates its two classroom groups. In section, the academic bar contains three stacked levels while the atrium stem remains tall and open. Their intersection brings a long-span room into contact with several levels of the smaller bays.",look:"Rotate along the atrium centerline until the stacked academic floors appear behind its roof frames.",source:"plan 1.png · MGA_OSU-PeavyHall_Int02_JoshPartee-scaled.jpg"},
    {title:"Model a panel joint and monitor its exposure",body:"Separate posts, beams and panels in a physical study. Use paired card wall panels with a flexible link and elastic return line to explore wall rocking. On the actual project, researchers measured changing moisture during construction, making panel protection an assembly issue.",look:"Lift off a roof panel and identify which newly exposed timber surfaces would need weather protection.",source:"Monitoring Moisture Performance, Figs. 1–4 · technical guide, Fig. 38"}
  ],
  focus:{bay:[-41,-75,31,39],joint:[24,24,13,13]},
  callouts:[
    {at:[-41,-59,15],title:"Atrium commons",body:"The open volume extends under a line of long-span roof frames.",chapter:0},
    {at:[24,24,13],title:"Office 314 · rocking-wall coupling",body:"A schematic U-shaped steel link bridges the wall-panel seam. The tensile return mechanism is drawn separately.",chapter:1},
    {at:[-41,-64,40.8],title:"Long-span glulam and MPP",body:"A deep glulam member carries the mass-plywood roof across this atrium bay.",chapter:2},
    {at:[-41,-129,42],title:"Roof diaphragm at the end wall",body:"Trace the atrium roof edge to the end-wall line.",chapter:3},
    {at:[-39,2,29],title:"Junction of the two wings",body:"Repeated academic floors meet the taller, open atrium here.",chapter:4},
    {at:[62,53,28.2],title:"Floor-panel edge",body:"A CLT panel edge and its concrete topping remain distinct at the cutaway.",chapter:5}
  ],
  build(g){
    const b=(a,c,w,d,r,n,s=2)=>g.beam(a,c,w,d,r,n,s);
    // Locations are registered to the two wing outlines in Baas et al., Fig. 1,
    // and the LC1–LC7 roof framing plan. Lengths are schematic.
    const walls=[
      {x:-38,y:-129.5,length:21,tag:'LC1 · Room 302 south'},
      {x:-27.1,y:-119.9,length:18.3,ns:true,tag:'LC2 · Room 302 east'},
      {x:-114.4,y:30.6,length:18.8,tag:'LC3 · west stair south'},
      {x:-44.6,y:63,length:18,ns:true,tag:'LC4 · Laboratory 369'},
      {x:24,y:24,length:17.2,tag:'LC5 · Office 314',coupled:true},
      {x:106.1,y:32.3,length:14.6,ns:true,tag:'LC6 · east stair west'},
      {x:122.9,y:32.3,length:14.6,ns:true,tag:'LC7 · east stair east'},
      {x:-122.9,y:37.86,length:13.6,ns:true,tag:'west stair exterior · moisture station 4',moistureOnly:true}
    ];
    const thickness=.86;
    for(const wall of walls){
      const hx=(wall.ns?thickness:wall.length)/2,hy=(wall.ns?wall.length:thickness)/2;
      wall.bounds=[wall.x-hx,wall.y-hy,wall.x+hx,wall.y+hy];
    }
    // Stop floor and roof panels at the face of each continuous shear wall.
    function floorPanel(x,y,width,depth,bottom,height,name){
      let rects=[[x-width/2,y-depth/2,x+width/2,y+depth/2]];
      for(const {bounds:[a,b,c,d]} of walls){
        rects=rects.flatMap(([l,f,r,t])=>{
          if(r<=a||l>=c||t<=b||f>=d)return [[l,f,r,t]];
          return [[l,f,Math.min(a,r),t],[Math.max(c,l),f,r,t],
            [Math.max(l,a),f,Math.min(r,c),Math.min(b,t)],
            [Math.max(l,a),Math.max(f,d),Math.min(r,c),t]].filter(q=>q[2]-q[0]>.01&&q[3]-q[1]>.01);
        });
      }
      for(const [l,f,r,t] of rects)g.box([(l+r)/2,(f+t)/2,bottom+height/2],
        [r-l,t-f,height],'plate',name,4);
    }
    function framing(a,c,w,d,role,name,stage=2){
      const along=a[0]===c[0]?1:0,across=1-along;
      let spans=[[a[along],c[along]]];
      for(const wall of walls){
        const q=wall.bounds;
        if(a[across]-w/2>=q[across+2]||a[across]+w/2<=q[across])continue;
        spans=spans.flatMap(([l,r])=>[[l,Math.min(r,q[along])],[Math.max(l,q[along+2]),r]].filter(([u,v])=>v-u>.01));
      }
      for(const [lo,hi] of spans){const p=a.slice(),q=c.slice();p[along]=lo;q[along]=hi;b(p,q,w,d,role,name,stage);}
    }
    const xs=[-125,-105,-65,-25,15,55,95,125],ys=[0,36,72];
    for(const x of xs)for(const y of ys){
      g.box([x,y,.3],[3.1,3.1,.6],"support","Column foundation",1);
      b([x,y,.6],[x,y,41.5],1.23,1.23,"support","Glulam post");
    }
    for(const z of [14,28,42]){
      // The posts are continuous. Cross members meet their faces.
      for(const x of xs)for(let j=0;j<ys.length-1;j++){
        framing([x,ys[j]+.615,z-.93],[x,ys[j+1]-.615,z-.93],1,1.9,"primary","Academic glulam girder");
      }
      for(const y of ys)for(let i=0;i<xs.length-1;i++){
        if(z===42)framing([xs[i]+.615,y,z-.725],[xs[i+1]-.615,y,z-.725],.9,1.45,"primary","Academic roof glulam beam");
        else for(const offset of [-.48,.48]){
          framing([xs[i]+.615,y+offset,z-.82],[xs[i+1]-.615,y+offset,z-.82],.73,1.65,"primary","Double glulam beam of composite floor");
        }
      }
      for(let i=0;i<xs.length-1;i++)for(let j=0;j<2;j++){
        const width=xs[i+1]-xs[i],x=(xs[i+1]+xs[i])/2;
        const bearingFace=z===42?.45:.48+.73/2;
        framing([x,ys[j]+bearingFace,z-.7],[x,ys[j+1]-bearingFace,z-.7],.65,1.4,"secondary","Intermediate glulam beam",3);
        // Occupied floors are continuous diaphragms. Limited openings belong to the roof.
        for(let k=0;k<3;k++){
          const yy=ys[j]+6+12*k;
          if(z===42 && j===1 && k===1 && [2,5].includes(i))continue;
          floorPanel(x,yy,width-.15,11.88,z,.46,"Academic CLT panel");
          floorPanel(x,yy,width-.15,11.88,z+.46,.18,z===42?"Upper mass-plywood roof skin":"Concrete floor topping");
        }
      }
    }
    // The ground plan is registered to the 250 by 72 ft academic envelope.
    // Follow its built line, not the interrupted dashed zone boundaries in Fig. 1.
    const onGround=(u,v)=>[-125+(u-80)*250/1155,(518-v)*72/340,0];
    const groundOutline=[[80,518],[1142,518],[1142,420],[1235,420],[1235,178],
      [590,178],[541,317],[450,317],[450,178],[173,178],[173,361],[80,361]];
    const academicEdge=groundOutline.map(([u,v])=>onGround(u,v));
    g.face(academicEdge,'plate','Academic ground-floor footprint',4);
    for(let i=0;i<academicEdge.length;i++){
      const a=academicEdge[i],c=academicEdge[(i+1)%academicEdge.length];
      g.face([a,c,[c[0],c[1],-.52],[a[0],a[1],-.52]],'plate','Edge of stepped academic ground floor',4);
    }
    const atriumX=[-71,-11], bays=[-130,-108,-86,-64,-42,-20,0];
    for(const y of bays){
      for(const x of atriumX){
        g.box([x,y,.3],[3.6,3.6,.6],"support","Atrium post footing",1);
        b([x,y,.6],[x,y,41],1.37,1.62,"support","Tall atrium glulam post");
      }
      framing([-71,y,40.45],[-11,y,40.45],1.34,3.8,"primary","Deep atrium glulam roof beam");
    }
    for(const x of atriumX)for(let i=0;i<bays.length-1;i++)b([x,bays[i],40],[x,bays[i+1],40],.92,1.95,"primary","Atrium perimeter beam");
    for(let i=0;i<bays.length-1;i++){
      const y=(bays[i]+bays[i+1])/2,span=bays[i+1]-bays[i];
      for(let k=0;k<5;k++){
        // The atrium roof continues across its width and bears on both transverse frames.
        floorPanel(-65+12*k,y,11.9,span-.16,42.335,.53,"Atrium MPP roof panel");
      }
    }
    // Representative third-floor end strip. The published axon locates this occupied
    // end of the wing. The engineer gives the panel span and total structural depth.
    for(const x of [-71,-11])b([x,-130,26.9],[x,-94,26.9],.92,1.9,"primary","Atrium composite floor edge beam");
    for(const y of [-130,-94]){
      framing([-71,y,26.9],[-11,y,26.9],1.32,1.95,"primary","Atrium composite floor transverse bearing");
      if(y===-94)for(const x of [-71,-11])b([x,y,0],[x,y,26.9],1.25,1.35,"support","Atrium third-floor bearing post");
    }
    for(let i=0;i<6;i++){
      floorPanel(-66+10*i,-112,9.92,36,28-7/12,14/12,"Atrium third-floor CLT–concrete composite panel");
    }
    for(const wall of walls){
      const {x,y,length,ns,tag,coupled,moistureOnly}=wall;
      const at=(u,v,z)=>ns?[x-v,y+u,z]:[x+u,y+v,z];
      const size=(w,t,h)=>ns?[t,w,h]:[w,t,h];
      const height=y<0?42.335:42;
      const label=moistureOnly?'West stair exterior CLT shear wall':
        tag.startsWith('LC1')?'Post-tensioned CLT wall':'Post-tensioned CLT wall · '+tag;
      // LC5 has photographed yielding plates at vertical edge joints.
      // Model that seam specifically; the other wall panels stay undivided.
      const count=coupled?2:1,seam=coupled?.16:0;
      for(let i=0;i<count;i++){
        const panel=(length-seam)/count;
        const center=(i+.5)*panel+i*seam-length/2;
        g.box(at(center,0,height/2),size(panel,thickness,height),'core',label,2);
      }
      g.box(at(0,0,-.35),size(length+.5,1.9,.7),'support','Wall foundation',1);
      if(moistureOnly)continue;
      const instrument=coupled?length/4:0;
      for(const offset of [-.79,-.27,.27,.79]){
        b(at(instrument+offset,0,-.25),at(instrument+offset,0,height),.085,.085,
          'joint','Post-tensioning bar inside CLT panel',3);
        g.box(at(instrument+offset,0,height+.20),size(.24,.24,.14),'joint','Exposed tendon anchorage at panel top',3);
      }
      g.box(at(instrument,0,height+.065),size(2.25,.73,.13),'joint','Tendon anchor plate on CLT end grain',3);
      if(coupled)for(const z of [7,15,24,33]){
        const v=-.49,r=.41;
        b(at(-r,v,z+.85),at(-r,v,z),.12,.14,'joint','U-shaped coupling link',3);
        b(at(r,v,z),at(r,v,z+.85),.12,.14,'joint','U-shaped coupling link',3);
        for(let i=0;i<8;i++){
          const a=Math.PI+i*Math.PI/8,c=a+Math.PI/8;
          b(at(r*Math.cos(a),v,z+r*Math.sin(a)),at(r*Math.cos(c),v,z+r*Math.sin(c)),.12,.14,'joint','U-shaped coupling link',3);
        }
      }
    }
    g.face([[-71,-130,0],[-11,-130,0],[-11,0,0],[-71,0,0]],"plate","Atrium commons ground floor",4);
    // The OSU event plan marks the lower stair on the glazed east side of
    // the atrium. The built photograph shows stepped seating beside the flight.
    const runStart=-44,runEnd=-78,steps=24;
    for(let i=0;i<steps;i++){
      const y=runStart+(runEnd-runStart)*(i+.5)/steps,z=14*(i+1)/steps;
      g.box([-18.5,y,z-.16],[6.6,(runStart-runEnd)/steps,.32],"plate","Commons stair tread",4);
      if(i%2===1){
        g.box([-26.05,y+(runStart-runEnd)/(2*steps),z-.48],
          [8.5,2*(runStart-runEnd)/steps,.96],"plate","Commons seating tier",4);
      }
    }
    g.box([-22.25,-80.3,13.79],[15.1,4.6,.42],"plate","Commons stair landing",4);
    for(const x of [-30.25,-15.2])
      b([x,runStart,-.08],[x,runEnd,13.68],.48,.86,"secondary","Commons stair edge carrier",3);
    // Major room boundaries use the same 250-foot academic bar as the
    // monitoring plan. Pixel coordinates below come from OSU's event map.
    const planAt=(u,v,z)=>[-125+(u-390)*250/475,(374-v)*72/137,z];
    const wall=(a,c,name)=>{
      const start=planAt(...a,6.35),end=planAt(...c,6.35);
      if(start[0]>end[0]||start[1]>end[1])framing(end,start,.53,12.7,'plate',name,4);
      else framing(start,end,.53,12.7,'plate',name,4);
    };
    for(const u of [618,637,654,670,687,704,720,738,754,771,794,810]){
      wall([u,374],[u,349],"Ground-floor office divider");
    }
    for(const [a,c] of [[[602,330],[617,330]],[[625,330],[653,330]],[[662,330],[691,330]],
      [[703,330],[735,330]],[[749,330],[785,330]],[[793,330],[823,330]],
      [[601,239],[601,299]],[[601,312],[707,312]],[[715,238],[715,309]],
      [[772,238],[772,309]],[[792,313],[864,313]],[[432,294],[514,294]],
      [[511,238],[511,294]],[[468,294],[468,312]],[[516,312],[546,312]],
      [[480,335],[480,371]],[[529,335],[529,372]],[[390,335],[477,335]]])
      wall(a,c,"Academic hall and classroom partitions");
    g.zone([42,18,6.4],[86,27,11],"Teaching and laboratory spaces");
    g.zone([55,53,21],[105,28,10],"Academic rooms and offices");
    g.zone([-41,-65,16],[48,112,29],"Atrium commons");
  }
};
