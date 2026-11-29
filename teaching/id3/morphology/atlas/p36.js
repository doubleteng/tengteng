window.ATLAS[36] = {
  "name": "The Kendeda Building for Innovative Sustainable Design",
  "architect": "Lord Aeck Sargent with The Miller Hull Partnership",
  "location": "Atlanta, Georgia, USA",
  "material": "Mass timber",
  "summary": "A repeated glulam frame and nail-laminated deck accommodate teaching spaces. Longer bays use two steel queen posts and a tension tie beneath the beam.",
  "scaleNote": "Upper wing outlines and the commons opening are traced from the architects’ second-floor plan. Classroom and auditorium dimensions check the plan scale. The ground and basement plans locate the foyer and cistern beneath the approach to the roof garden. The classroom-side cross-braces at the commons are registered approximately from the stair, gallery and doors in the interior photographs. Additional braced lines, exact anchor details, auditorium roof framing and stair stringer sections are unresolved.",
  "sourceNotes": [
    "The atrium framing section and long section establish the relationship between the two teaching wings, shared space, fitted floor plates and broad canopy.",
    "The course photographs show the distinct timber beam and two steel posts. NLT board spacing is magnified in the exposed sample."
  ],
  "references": [
    {
      "title": "Studio precedent folder · drawings and photographs",
      "url": "https://drive.google.com/drive/folders/1lcJ22zRrCgT5gBKFFbWiAE43GwnTbq4g"
    },
    {
      "title": "Kendeda Fund · construction and framing",
      "url": "https://livingbuilding.kendedafund.org/2018/11/20/job-site-structural-timber-construction-aesthetic-practical-advantages/index.html"
    },
    {
      "title": "WoodWorks · Kendeda Building",
      "url": "https://www.woodworks.org/award-gallery/the-kendeda-building-for-innovative-sustainable-design/"
    }
  ],
  "chapters": [
    {
      "title": "Program and spatial organization",
      "body": "Teaching and shared spaces occupy two levels linked through a central circulation space. A covered west porch extends the threshold towards the landscape.",
      "look": "Read the long section with the program layer. Find the gap in the upper floor at the shared space.",
      "source": "Long-Section-1.jpg · 161129-atrium_framing_sectionSM3_800_383.jpg"
    },
    {
      "title": "Materials, members and supports",
      "body": "Nail-laminated timber panels bear on glulam framing. Longer spans add two steel queen posts below the timber beam and a tension tie anchored near its ends. The steel X-braces beside the commons stabilize timber frames against horizontal loads. The floor and roof trusses carry gravity to glulam columns on concrete foundations.",
      "look": "Read the timber beam, short vertical steel elements and lower tie as one assembly.",
      "source": "queen-post-trusses-edited.jpg · Kendeda Fund construction account"
    },
    {
      "title": "Structural bay and type family",
      "body": "A simple beam-and-column bay can repeat wherever columns fit. The queen-post version increases the effective depth of the longer teaching-room spans.",
      "look": "Compare the hybrid beam over a teaching room with the higher hybrid beam over the commons. Find the two lower nodes in each.",
      "source": "queen-post-trusses-edited.jpg · 161129-atrium_framing_sectionSM3_800_383.jpg"
    },
    {
      "title": "Grid and building continuity",
      "body": "Repeated beam lines provide panel bearings. Floor openings interrupt the plate locally. The exterior canopy has a separate steel support system at the porch.",
      "look": "Rotate to plan. Trace successive deck panels, then follow the outside canopy line back down to grade.",
      "source": "the-kendeda-building-g-09.jpg · Long-Section-1.jpg"
    },
    {
      "title": "From bay to building form",
      "body": "The projecting photovoltaic canopy shelters the porch and gives the teaching building a larger environmental footprint than its enclosed floor area. Its thin outer edge belongs to a different structural system.",
      "look": "Compare the outline of the roof with the enclosing line and look for the supports beyond it.",
      "source": "02-Andropogon_SouthSiteSection.jpg · kbisd_brochure_downloadable_2.0.pdf"
    },
    {
      "title": "Prefabrication, assembly and physical model",
      "body": "NLT panels combine salvaged two-by-fours with new two-by-sixes. Edge-nailed boards build a panel before it is lifted onto the frame. A removable deck sample reveals both the grain direction and the truss below.",
      "look": "Make a short panel from two board depths and rest it across two parallel beams.",
      "source": "20181206_153455_2.jpg · Kendeda Fund construction account"
    }
  ],
  "focus": {
    "bay": [
      9.25,
      -1.59,
      4.9,
      7.4
    ],
    "joint": [
      7.35,
      0,
      2.61,
      1.5
    ]
  },
  "callouts": [
    {
      "at": [
        -1,
        0,
        2
      ],
      "title": "Commons",
      "body": "An upper-level opening connects the teaching floors.",
      "chapter": 0
    },
    {
      "at": [
        7.35,
        0,
        2.61
      ],
      "title": "Queen-post foot",
      "body": "The bottom tie changes direction at the steel post.",
      "chapter": 1
    },
    {
      "at": [
        5.8,
        -1.59,
        3.8
      ],
      "title": "NLT sample",
      "body": "Parallel boards build a deck unit resting on neighboring beams.",
      "chapter": 5
    },
    {
      "at": [
        -18,
        4,
        9.3
      ],
      "title": "Porch canopy",
      "body": "The canopy continues beyond the enclosed wing.",
      "chapter": 4
    },
    {
      "at": [
        6.7,
        5,
        3.8
      ],
      "title": "Typical teaching bay",
      "body": "Two neighboring frame lines carry a panel field and leave the room open.",
      "chapter": 2
    }
  ],
  build(g) {
    // Upper-plan tracing coordinates (architects' Drawing 6). Scale checked
    // against the two published classroom dimensions in Georgia Tech's manual.
    const x=v=>(v-397)*.076-7.5, y=u=>(u-371)*.076;
    const beam=(...args)=>g.beam(...args);
    const columns=Array.from({length:11},(_,i)=>162+41.8*i);
    const west=x(278), westIn=x(397), eastIn=x(556), east=x(677);
    const upper=3.65, lowerRoof=7.12, highRoof=8.91;
    const deck=(v0,v1,u0,u1,z,name,role='plate',depth=.18)=>{
      if(role==='plate' && (z===upper+.32 || z===lowerRoof+.32 || z===highRoof+.32))z+=.06;
      g.box([(x(v0)+x(v1))/2,(y(u0)+y(u1))/2,z],[(v1-v0)*.076,(u1-u0)*.076,depth],role,name,4);
    };
    const zone=(v0,v1,u0,u1,lo,hi,name)=>g.zone([(x(v0)+x(v1))/2,(y(u0)+y(u1))/2,(lo+hi)/2],[(v1-v0)*.076,(u1-u0)*.076,hi-lo],name);
    function queen(a,b,line,z,name='Teaching wing · glulam queen-post beam'){
      const u=a+(b-a)*.30,v=b-(b-a)*.30, low=z-1.04;
      beam([a+.165,line,z],[b-.165,line,z],.27,.58,'primary',name,2);
      for(const k of [u,v]){
        beam([k,line,z-.29],[k,line,low+.095],.1,.1,'secondary','Steel queen post',3);
        g.box([k,line,low],[.22,.18,.19],'joint','Steel tie saddle',3);
      }
      const pts=[[a+.13,line,z-.17],[u,line,low],[v,line,low],[b-.13,line,z-.17]];
      for(let i=1;i<4;i++)beam(pts[i-1],pts[i],.066,.066,'brace','Steel tension tie',3);
    }
    function post(k,u,h){
      const line=y(u);
      g.box([k,line,.12],[.73,.76,.24],'support','Concrete footing',1);
      beam([k,line,.24],[k,line,h],.33,.34,'support','Glulam post',2);
    }
    for(const u of columns){
      const line=y(u);
      const commonsRoof=u>=columns[2] && u<=columns[8]?highRoof:lowerRoof;
      for(const k of [west,westIn,eastIn,east])post(k,u,k===eastIn || k===westIn?commonsRoof:lowerRoof);
      for(const z of [upper,lowerRoof]){queen(west,westIn,line,z);queen(eastIn,east,line,z);}
      queen(westIn,eastIn,line,commonsRoof,'Commons glulam queen-post beam');
    }
    // The stair and classroom door positions register the photographed X-braces
    // to the west commons wall. Only the braces visible in plates 31–32 are shown.
    function commonsBracing(first,last,lo,hi){
      const a=y(columns[first])+.14,b=y(columns[last])-.14;
      const name='Steel cross-brace at west commons wall';
      for(const [offset,from,to] of [[.035,lo,hi],[-.035,hi,lo]]){
        beam([westIn+offset,a,from],[westIn+offset,b,to],.043,.043,'brace',name,3);
      }
    }
    commonsBracing(2,4,upper+.09,lowerRoof-.12);
    commonsBracing(6,8,upper+.09,lowerRoof-.12);
    commonsBracing(6,8,.27,upper-.12);
    // The east lab wing continues past the ends of the west classroom bar.
    for(const u of [78.4,120.2]){
      for(const k of [eastIn,east])post(k,u,lowerRoof);
      for(const z of [upper,lowerRoof])queen(eastIn,east,y(u),z);
    }
    for(let i=0;i<columns.length-1;i++){
      const a=columns[i],b=columns[i+1];
      for(const k of [west,westIn,eastIn,east])for(const z of [upper,lowerRoof])
        beam([k,y(a)+.17,z],[k,y(b)-.17,z],.23,.46,'primary','Longitudinal wing beam',2);
      for(const z of [upper+.32,lowerRoof+.32]){
        deck(255,397,a+.14,b-.14,z,'West classroom NLT panel');
        if(i!==4 || z>5)deck(556,680,a+.14,b-.14,z,'East teaching wing NLT panel');
      }
    }
    deck(556,680,63,162,upper+.32,'East laboratory extension');
    deck(556,680,63,162,lowerRoof+.32,'East laboratory extension roof');
    // The operations axonometric shows a six-field clerestory with two individual rooflights.
    const monitorStart=columns[2],monitorEnd=columns[8];
    deck(397,555,158,monitorStart,lowerRoof+.32,'Low commons roof end');
    deck(397,555,monitorEnd,584,lowerRoof+.32,'Low commons roof end');
    deck(397,494,monitorStart,monitorEnd,highRoof+.32,'Raised central roof');
    deck(510,556,monitorStart,monitorEnd,highRoof+.32,'Raised central roof');
    for(const [a,b] of [[monitorStart,298],[314,430],[446,monitorEnd]])
      deck(494,510,a,b,highRoof+.32,'Raised central roof');
    for(const a of [298,430]){
      for(const v of [494,510])beam([x(v),y(a),highRoof+.48],[x(v),y(a+16),highRoof+.48],.11,.16,'secondary','Rooflight side curb',3);
      for(const u of [a,a+16])beam([x(494),y(u),highRoof+.48],[x(510),y(u),highRoof+.48],.11,.16,'secondary','Rooflight end curb',3);
    }
    for(const v of [397,556]){
      for(let j=2;j<8;j++)beam([x(v),y(columns[j])+.17,lowerRoof+.45],[x(v),y(columns[j+1])-.17,lowerRoof+.45],.13,.16,'secondary','Clerestory sill rail',3);
      for(let i=0;i<=12;i++){
        const u=monitorStart+(monitorEnd-monitorStart)*i/12;
        const foot=i%2===0?highRoof:lowerRoof+.45;
        beam([x(v),y(u),foot],[x(v),y(u),highRoof+.29],.075,.09,'secondary','Clerestory mullion',3);
      }
    }
    for(const u of [monitorStart,monitorEnd]){
      beam([westIn+.165,y(u),lowerRoof+.45],[eastIn-.165,y(u),lowerRoof+.45],.13,.16,'secondary','Clerestory sill rail',3);
      for(let i=1;i<6;i++){
        const xx=westIn+(eastIn-westIn)*i/6;
        beam([xx,y(u),lowerRoof+.45],[xx,y(u),highRoof+.25],.075,.09,'secondary','Clerestory mullion',3);
      }
    }
    // Upper galleries surround one cut-out on all four sides.
    for(const [a,b,c,d] of [[397,430,158,584],[523,555,158,584],[430,523,158,247],[430,523,496,584]])
      deck(a,b,c,d,upper+.32,'Upper gallery alongside central void');
    const a=columns[4], b=columns[5];
    for(let i=0;i<52;i++){
      const k=eastIn+(i+.5)*(east-eastIn)/52;
      g.box([k,(y(a)+y(b))/2,upper+.38-(i%2)*.03],[(east-eastIn)/52-.015,y(b)-y(a)-.025,i%2?.12:.18],'secondary','Magnified exposed NLT board sample',3);
    }
    for(const u of [79,162,246,329,413,496,580,663]){
      const k=x(159),line=y(u),mid=4.95,top=9.42,delta=.46;
      g.box([k,line,.18],[.60,.64,.36],'support','Porch mast concrete pedestal',1);
      beam([k,line,.36],[k,line,top],.105,.105,'support','Steel porch mast',2);
      for(const sign of [-1,1]){
        beam([k,line,.65],[k+sign*delta,line,mid],.04,.04,'brace','Porch mast tie',3);
        beam([k+sign*delta,line,mid],[k,line,top-.2],.04,.04,'brace','Porch mast tie',3);
        beam([k,line,mid],[k+sign*delta,line,mid],.055,.055,'brace','Porch mast spreader',3);
      }
      beam([x(92),line,top],[x(397),line,top],.16,.23,'secondary','Photovoltaic canopy beam',3);
      if(u>=162 && u<=580){
        beam([west,line,lowerRoof+.47],[west,line,top],.16,.18,'support','Porch canopy roof upstand',2);
        for(const k of [x(560),east])beam([k,line,lowerRoof+.47],[k,line,top],.14,.16,'support','East array roof upstand',2);
        beam([x(560),line,top],[x(685),line,top],.16,.23,'secondary','East array carrier',3);
      }
    }
    for(const u of [79,663])for(const v of [278,397]){
      beam([x(v),y(u),0],[x(v),y(u),9.4],.13,.15,'support','Return canopy steel post',2);
    }
    for(let i=0;i<16;i++){
      const a=38+(698-38)*i/16,b=38+(698-38)*(i+1)/16;
      deck(93,390,a+1,b-1,9.795,'Porch photovoltaic canopy');
      if(i>=2 && i<=13)deck(560,684,a+1,b-1,9.795,'Laboratory photovoltaic canopy');
    }
    // Grid beams collect the PV carriers between widely spaced canopy masts.
    for(const v of [95,159,280,386,562,677]){
      const limits=v<500?[39,697]:[121.5,614.5];
      beam([x(v),y(limits[0]),9.62],[x(v),y(limits[1]),9.62],.13,.17,'secondary','Solar field longitudinal rail',3);
    }
    // The auditorium shares its north wall with the foyer. Trace the ground
    // floor through the garden wing, including the east service landing.
    for(const [v0,v1,u0,u1] of [[255,397,155,585],[397,555,157,395],[555,678,63,458]])
      deck(v0,v1,u0,u1,-.03,'Occupied ground slab', 'plate',.22);
    for(const [v0,v1,u0,u1,z] of [[397,555,395,480,-.43],[397,555,480,585,-.88],[397,555,585,706,-1.31],[555,679,458,585,-.88],[555,679,585,706,-1.31],[390,679,706,924,-1.31]])
      deck(v0,v1,u0,u1,z,'Stepped commons or auditorium ground slab','plate',.22);
    for(const [v0,v1,u0,u1] of [[397,555,585,702],[555,679,627,702]])
      zone(v0,v1,u0,u1,-1.10,3.57,'Auditorium arrival foyer');
    for(const v of [395,555]){
      for(const u of [585,643,702]){
        g.box([x(v),y(u),-1.32],[.68,.69,.27],'support','Foyer column footing',1);
        beam([x(v),y(u),-1.18],[x(v),y(u),4.00],.28,.29,'support','Foyer and terrace post',2);
      }
      beam([x(v),y(585),3.94],[x(v),y(702),3.94],.24,.36,'primary','Foyer terrace edge beam',2);
    }
    for(const u of [585,643,702])beam([x(395),y(u),3.94],[x(555),y(u),3.94],.24,.36,'primary','Garden approach transverse beam',2);
    // The south auditorium carries the occupied roof garden on its own roof.
    // The measured clear room is 71 ft 3 5/8 in by 52 ft 9 1/4 in.
    zone(391,677,707,919,-1.15,3.97,'Auditorium below garden');
    deck(391,677,702,924,4.24,'Auditorium garden roof');
    // Room 152 admits light at the corners. Opaque bays alternate with full-height glazing.
    function auditoriumEdge(a,b,open){
      const [ax,ay]=a,[bx,by]=b,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
      const wall=(lo,hi,name)=>g.box([(ax+bx)/2,(ay+by)/2,(lo+hi)/2],[Math.max(.22,Math.abs(dx)),Math.max(.22,Math.abs(dy)),hi-lo],'core',name,2);
      if(!open){wall(-1.30,4.18,'Auditorium opaque wall bay');return;}
      wall(-1.30,-1.04,'Auditorium glazing sill');wall(3.1,4.18,'Auditorium glazing head');
      const panels=Math.max(1,Math.round(len/1.5));
      for(let i=0;i<=panels;i++){
        const q=i/panels;
        beam([ax+q*dx,ay+q*dy,-1.04],[ax+q*dx,ay+q*dy,3.10],.08,.09,'secondary','Auditorium window mullion',3);
      }
      for(const z of [.55,2.00])beam([ax,ay,z],[bx,by,z],.07,.085,'secondary','Auditorium window transom',3);
    }
    for(const v of [389,680])for(const [a,b,open] of [[702,742,true],[742,804,false],[804,840,true],[840,884,false],[884,924,true]])
      auditoriumEdge([x(v),y(a)],[x(v),y(b)],open);
    for(const [a,b,open] of [[390,455,true],[455,609,false],[609,678,true]])
      auditoriumEdge([x(a),y(924)],[x(b),y(924)],open);
    // The ground plan cuts two entrance doors from the foyer in the shared wall.
    for(const [a,b] of [[390,402],[431,520],[551,678]])
      g.box([(x(a)+x(b))/2,y(702),1.44],[x(b)-x(a),.24,5.50],'core','Shared auditorium and foyer wall',2);
    for(const [a,b] of [[402,431],[520,551]])
      g.box([(x(a)+x(b))/2,y(702),2.62],[x(b)-x(a),.24,3.12],'core','Auditorium entrance head',2);
    deck(391,553,584,702,upper+.32,'Roof lab and planting terrace');
    deck(558,710,488,627,lowerRoof+.32,'Service core roof');
    deck(562,709,488,627,upper+.32,'Service core landing');
    // Basement Drawing 4 registers to the upper plan at the projecting service
    // core. Cistern and plant occupy the strip below the foyer and part of the garden.
    for(const [v0,v1,u0,u1] of [[386,488,529,661],[386,614,661,790],[488,683,355,661],[614,683,661,923],[683,713,485,623]])
      deck(v0,v1,u0,u1,-4.12,'Cistern and service basement slab','core',.23);
    const basement=[[355,488],[529,488],[529,386],[790,386],[790,614],[923,614],[923,683],[623,683],[623,713],[485,713],[485,683],[355,683]];
    for(let i=0;i<basement.length;i++){
      const [ua,va]=basement[i],[ub,vb]=basement[(i+1)%basement.length];
      const a=[x(va),y(ua),-4.005],b=[x(vb),y(ub),-4.005];
      g.face([a,b,[b[0],b[1],-1.38],[a[0],a[1],-1.38]],'core','Stepped basement perimeter',1);
    }
    g.box([(x(386)+x(488))/2,y(661),-2.69],[x(488)-x(386),.22,2.62],'core','Cistern and mechanical room dividing wall',1);
    // The long section and completed stair show two straight flights and a level rest.
    const stairTop=upper+.41, stairMid=(.10+stairTop)/2;
    for(const [u0,u1,z0,z1] of [[369,418,.10,stairMid],[447,496,stairMid,stairTop]]){
      for(let i=0;i<12;i++){
        const a=u0+(u1-u0)*i/12,b=u0+(u1-u0)*(i+1)/12;
        deck(495,520,a,b,z0+(i+1)*(z1-z0)/12-.05,'Commons stair tread','secondary',.10);
      }
      for(const v of [495,520])beam([x(v),y(u0),z0-.14],[x(v),y(u1),z1-.14],.12,.26,'secondary','Steel stair stringer',3);
    }
    deck(495,520,418,447,stairMid-.08,'Commons stair intermediate landing','plate',.16);
    // The lower promenade follows the stepped commons alongside the upper stair.
    for(const [u0,u1,z0,z1] of [[325,395,.09,.09],[395,463,.09,-.31],[463,480,-.31,-.31],[480,558,-.31,-.76],[558,585,-.76,-.76],[585,678,-.76,-1.19],[678,702,-1.19,-1.19]]){
      g.face([[x(466),y(u0),z0],[x(490),y(u0),z0],[x(490),y(u1),z1],[x(466),y(u1),z1]],'plate','Accessible commons ramp and landing',4);
    }
    // The enclosed stair beside the north lab projects beyond the gallery.
    deck(509,555,63,158,-.03,'North stair ground slab','plate',.22);
    deck(509,555,63,158,lowerRoof+.32,'North stair enclosure roof');
    for(const [v0,v1,u0,u1] of [[509,555,63,90],[509,555,139,158],[509,520,90,139]])
      deck(v0,v1,u0,u1,upper+.32,'North stair upper landing');
    for(const [v,u0,u1] of [[509,63,158],[555,63,158]])
      g.face([[x(v),y(u0),.08],[x(v),y(u1),.08],[x(v),y(u1),lowerRoof+.25],[x(v),y(u0),lowerRoof+.25]],'plate','North stair side enclosure',4);
    for(let f=0;f<2;f++)for(let i=0;i<11;i++){
      const a=90+49*i/11,b=90+49*(i+1)/11,t=(i+1)/11;
      const z=f?stairMid+(1-i/11)*(stairTop-stairMid):.10+t*(stairMid-.10);
      deck(f?538:520,f?554:536,a,b,z-.05,'North stair returning flight','secondary',.10);
    }
    for(let flight=0;flight<2;flight++){
      const levels=Array.from({length:11},(_,i)=>(flight?stairMid+(1-i/11)*(stairTop-stairMid):.10+(i+1)/11*(stairMid-.10))-.10);
      for(const v of flight?[540,552]:[522,534])
        g.stairWaist([x(v),y(90)],[x(v),y(139)],.105,levels,.14,'North stair flight stringer · schematic');
    }
    deck(509,555,139,151,stairMid-.08,'North stair half landing','plate',.16);
    zone(430,522,247,496,.3,highRoof-.65,'Central shared space');
    for(const [a,b] of [[157,361],[382,585]])zone(260,387,a,b,upper+.48,lowerRoof-.3,'Upper classrooms');
    for(const [a,b] of [[77,202],[207,327],[364,456]])zone(562,673,a,b,upper+.48,lowerRoof-.3,'Upper teaching lab');
    zone(165,251,162,580,.35,3.30,'West porch');
  }
};
