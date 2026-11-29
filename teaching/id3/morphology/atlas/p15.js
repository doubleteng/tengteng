window.ATLAS[15] = {
  "initialYaw": -1.07,
  "name": "35 Green Corner Building",
  "architect": "Studio Anne Holtrop",
  "location": "Muharraq, Bahrain",
  "material": "Precast concrete",
  "summary": "A shallow archive has two equal rooms with a core between them. Sand-cast concrete wall pieces give the long facade both its bearing thickness and its relief. Large hollow aluminum shutters use a related casting process.",
  "scaleNote": "Construction detail 04-BC-01 specifies 3.56 × 6.55 m precast floor pieces with a 150–350 mm relief and a site-cast topping. The north elevation gives 11.90 / 9.15 / 11.90 m axis intervals and 3.45 m levels. The model follows the actual four rows of façade joints and openings. Surface relief and the stair geometry are interpreted.",
  "sourceNotes": [
    "Elevations.jpg locates stacked structural pieces, floor edges and full-height window zones. PLAN.SECTION.gif shows the shallow depth and the relation between a solid rear wall and the more open main facade.",
    "Stacking Stones_PRECAST.CONC..pdf describes ground-cast structural concrete and the off-site foundry work on the hollow aluminum shutters. Other folders or comparison projects in the archive do not supply details for this building."
  ],
  "references": [
    {
      "title": "Studio Anne Holtrop · architect’s project description",
      "url": "https://hicarquitectura.com/2021/05/studio-anne-holtrop-green-corner-building/"
    },
    {
      "title": "ID3 course drawings and readings",
      "url": "https://drive.google.com/drive/folders/11QQlGball-_mQelrk5VXizzGHsrn4D3j"
    }
  ],
  "chapters": [
    {
      "title": "Two rooms and a central core",
      "body": "Four levels repeat a shallow plan with equal rooms on each side of the central core. Because the facade is only one room away from the rear wall, each opening affects the working room’s light and view.",
      "look": "Compare a room against the middle core and trace the shortest route from one room to the other.",
      "source": "PLAN.SECTION.gif · Stacking Stones_PRECAST.CONC..pdf"
    },
    {
      "title": "A wall as thick as its casting",
      "body": "The exposed concrete facade pieces carry structural loads. Casting them against the ground leaves deep variations in the outer surface. Aluminum shutters and the entrance door are hollow castings made by a foundry.",
      "look": "At one window distinguish the solid cut face of a concrete wall from the movable metal frame.",
      "source": "Detail.Section.jpg · cast door.jpg · Stacking Stones_PRECAST.CONC..pdf"
    },
    {
      "title": "One room bay contains several castings",
      "body": "The elevation dimensions an 11.90 m outer axis interval on either side of a 9.15 m center interval. Several wall units form the frontage of a room. Their spacing and widths change from floor to floor.",
      "look": "Compare a room interval with the joints in the course elevation. Which dimensions repeat at both scales?",
      "source": "Elevations.jpg · PLAN.SECTION.gif"
    },
    {
      "title": "A level floor ties unlike facade pieces together",
      "body": "The drawing marks floors at 3.45 m intervals. Slab edges run past vertical panel joints and windows whose positions change between levels. The sectional drawing shows the shallow cross-building relationship to the rear support line.",
      "look": "Follow one slab edge across an opening and compare its support positions on the level above.",
      "source": "Elevations.jpg · cs02anneholtropgreencornerbuildingdrawingsarchitecturalreview_944690825.gif"
    },
    {
      "title": "A narrow body and a deep relief",
      "body": "The rectangular body follows the repeated room–core–room plan. Differences occur at the facade thickness, at corners where the rough cut is exposed and at the edges of the picture windows.",
      "look": "Orbit the short end and inspect the difference between room depth and casting depth.",
      "source": "Elevations.jpg · facade.jpg · Detail.Section.jpg"
    },
    {
      "title": "The ground acts as a mold",
      "body": "The team cast structural concrete pieces on the ground next to the building. Each lift records a different patch of sand. A hand model can repeat this operation with small plaster units, recording the ground face and lifting orientation of each one.",
      "look": "Choose a panel, identify its cast face and mark which way it must rotate to enter the facade.",
      "source": "cast.lift.jpg · 35GC-003M-model-1-10-CF001827-1200x1500.jpg · Stacking Stones_PRECAST.CONC..pdf"
    }
  ],
  "focus": {
    "bay": [
      6,
      2.55,
      3.45,
      7.1
    ],
    "joint": [
      11.9,
      0.1,
      3.4,
      1.3
    ]
  },
  "callouts": [
    {
      "at": [
        5.95,
        2.58,
        5.15
      ],
      "title": "Archive room",
      "body": "The same room interval occurs on the other side of the core.",
      "chapter": 0
    },
    {
      "at": [
        6.8,
        -0.1,
        5.1
      ],
      "title": "Wall thickness at the facade",
      "body": "The concrete relief is integral to the cast piece.",
      "chapter": 1
    },
    {
      "at": [
        5.95,
        2.6,
        3.45
      ],
      "title": "Outer axis interval",
      "body": "The elevation dimensions each outer interval at 11.90 m.",
      "chapter": 2
    },
    {
      "at": [
        11.9,
        0,
        6.9
      ],
      "title": "Continuous floor level",
      "body": "The wall-unit widths can change above and below the slab.",
      "chapter": 3
    },
    {
      "at": [
        0,
        1,
        9.3
      ],
      "title": "Exposed return at the end",
      "body": "The corner reveals the shallow section and the depth of the facade.",
      "chapter": 4
    },
    {
      "at": [
        11.9,
        0.05,
        3.38
      ],
      "title": "Panel and slab edge",
      "body": "A ground-cast piece must be turned and fitted into the assembly.",
      "chapter": 5
    }
  ],
  build(g) {
    const W=32.95,D=5.15,F=3.45;
    // Joint and opening stations traced along the architect's issued north elevation.
    const station=px=>(px-89)*W/(693-89);
    const rows=[
      {j:[72,105,160,215,270,314,369,468,512,589,632,710], apertures:[1,3,5,8]},
      {j:[72,127,204,303,347,424,468,567,622,677,710], apertures:[1,4,8]},
      {j:[72,171,226,303,358,402,501,578,611,710], apertures:[6]},
      {j:[72,149,204,281,336,435,490,545,600,632,710], apertures:[2,6]}
    ];
    // The archive-room section gives a separate strip footing under each wall.
    for(const [a,b] of [[-.75,11.9],[11.9,21.05],[21.05,W+.75]]){
      for(const [y,width] of [[D,1.25],[0,2.0]]){
        g.box([(a+b)/2,y,-.95],[b-a,width,.3],'support','Strip footing beneath bearing wall',1);
        g.box([(a+b)/2,y,-.54],[b-a,y===0?1:.25,.52],'support','Stem between footing and structural slab',1);
      }
      const l=a<0?-1.3:a,r=b>W?W+1.3:b;
      g.box([(l+r)/2,D/2,-.14],[r-l,D+1.55,.28],'plate','Building base',1);
    }
    g.box([W/2,D,4*F+.58],[W,.25,1.16],'support','Raised rear roof wall in section A–A',2);
    g.box([W/2,.05,4*F+.58],[W,.25,1.16],'support','North roof parapet behind projecting floor edge',2);
    function archiveFloor(a,b,z){
      const count=Math.ceil((b-a)/3.56);
      for(let j=0;j<count;j++){
        const lo=a+j*3.56,hi=Math.min(b,lo+3.56),top=z-.12;
        // The drawing gives a 150–350 mm floor element. The low points of the
        // irregular underside are illustrative; the cantilever edge is 150 mm.
        const profile=[[-1.3,top],[5.25,top],[5.25,top-.15],[4.7,top-.23],[3.8,top-.32],[3.1,top-.25],[2.7,top-.33],[2,top-.35],[1.3,top-.23],[.6,top-.26],[.2,top-.16],[-1.3,top-.15]];
        const pts=[lo+.004,hi-.004].flatMap(x=>profile.map(([y,h])=>[x,y,h]));
        const n=profile.length,cap=profile.map((_,i)=>i);
        const faces=[cap.slice().reverse(),cap.map(i=>i+n),...cap.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])];
        g.mesh(pts,faces,'plate','Precast sand-cast floor unit',4);
      }
      g.box([(a+b)/2,2.63,z-.06],[b-a,5.24,.12],'plate','Site-cast topping on floor units',4);
    }
    for(let k=0;k<4;k++){
      const z=k*F,h=F-.17;
      const row=rows[k];
      for(let i=0;i+1<row.j.length;i++){
        const a=station(row.j[i])+.014,b=station(row.j[i+1])-.014,x=(a+b)/2;
        if(row.apertures.includes(i)){
          if(k===0 && i===3){
            // The ground plan shows the cast door swung about a vertical jamb.
            g.box([a+.08,-(b-a)/2,z+h/2],[.16,b-a,h],'secondary','Hollow cast-aluminum entrance leaf shown open',3);
            continue;
          }
          g.box([x,-.025,z+.085],[b-a,.16,.17],'secondary','Aluminum window sill',3);
          if(k===0 && i===8)
            g.box([b+(b-a)*.22,-.28,z+h/2],[b-a,.13,h-.11],'secondary','Sliding aluminum shutter W-1, illustrative open position',3);
          continue;
        }
        const cast=k===0 && (i===4||i===9)?'A':k===0&&i===7?'C':null;
        g.box([x,cast?.171:.125,z+h/2],[b-a,cast?.158:.25,h],'support','Sand-cast load-bearing concrete wall piece',2);
        const seam=.012,heights=[0,.11,.28,.47,.69,.86,1];
        let leftDepth,rightDepth;
        if(cast){
          // WA24gf.A, WA24gf.C-r and WA24gf.A-r are named on the
          // ground-floor plan. The catalogue gives two edge sections
          // for each cast. 0.25 m is the model's inner wall plane.
          const sections=cast==='A'
            ? [[.295,.305,.364,.458,.655,.483,.350],[.250,.343,.408,.432,.505,.435,.350]]
            : [[.335,.435,.408,.394,.400,.440,.440],[.390,.525,.485,.555,.600,.580,.600]];
          if(i===7||i===9)sections.reverse();
          [leftDepth,rightDepth]=sections.map(t=>t.map(depth=>depth-.25));
        }else{
          leftDepth=[.06,.12,.21,.27,.24,.17,.09];
          rightDepth=leftDepth.map(depth=>depth*(.82+.12*((i+k)%3)));
        }
        const left=heights.map((v,n)=>[a+seam,-leftDepth[n],z+h*v]);
        const right=heights.map((v,n)=>[b-seam,-rightDepth[n],z+h*v]);
        for(let n=1;n<heights.length;n++)
          g.face([left[n-1],right[n-1],right[n],left[n]],'support',cast?'Sand-cast WA24 '+cast+' profiled face':'Representative sand relief on outer face',2);
        const backing=cast?.092:0;
        for(const edge of [left,right])for(let n=1;n<edge.length;n++)
          g.face([edge[n-1],edge[n],[edge[n][0],backing,edge[n][2]],[edge[n-1][0],backing,edge[n-1][2]]],'support','Sand-cut reveal at panel edge',2);

      }
      for(const [a,b] of [[0,11.9],[11.9,21.05],[21.05,W]])g.box([(a+b)/2,D,z+h/2],[b-a,.25,h],'support','Rear support wall, analysis segment',2);
      // The two return elevations have different full-height openings on each storey.
      for(const [x,ranges] of [[0,[[[0,1.62]],[[0,D]],[[0,1.62]],[[3.42,D]]][k]],[W,[[[0,D]],[[3.54,D]],[[0,D]],[[0,1.72]]][k]]]){
        for(const [a,b] of ranges)g.box([x,(a+b)/2,z+h/2],[.24,b-a,h],'support','Short end wall',2);
      }
      // Detailed plan BC-02b: 2750 / 3650 / 2750 mm subdivisions
      // contain wet-room block, three-run stair and lift. The passage
      // between this compact core and the north facade stays clear.
      const front=1.9, rear=D-.125, liftX=19.66;
      for(const x of [11.90,14.65,18.30,21.05])g.box([x,(front+rear)/2,z+h/2],[.25,rear-front,h],'core','Transverse wall of central service block',1);
      for(const [l,r] of [[11.9,12.36],[13.28,14.65],[14.65,15.22],[16.15,18.30],[18.3,18.82],[20.47,21.05]])
        g.box([(l+r)/2+(l===11.9||l===14.65||l===18.3?.0625:-.0625),front,z+h/2],[r-l-.125,.22,h],'core','Service or lift wall beside clear passage',1);
      g.box([(18.30+21.05)/2,4.20,z+h/2],[21.05-18.30-.25,.18,h],'core','Rear wall of lift enclosure',1);
      for(const [a,b] of [[station(72),11.9],[11.9,21.05],[21.05,station(710)]]){
        if(a===11.9 && k<3){
          for(const [l,r,y0,y1] of [[a,b,-1.3,front],[a,b,4.38,5.40],[a,14.65,front,4.38],[18.08,18.48,front,4.38],[20.88,b,front,4.38]])
            g.box([(l+r)/2,(y0+y1)/2,z+F-.09],[r-l,y1-y0,.18],'plate','Site-cast slab around stair and lift openings',4);
        } else archiveFloor(a,b,z+F);
      }
      if(k<3){
        const h1=F*.33,h2=F*.66;
        const path=[[17.75,2.51,z],[16.18,2.51,z+h1],[15.62,3.07,z+h1],[15.62,3.92,z+h2],[16.19,4.47,z+h2],[17.75,4.47,z+F]];
        for(const n of [1,3,5])g.beam(path[n-1],path[n],.88,.14,'secondary','Stair within the middle core',3);
        for(const [x,y,zz] of [[15.65,2.53,z+h1],[15.65,4.45,z+h2]])g.box([x,y,zz],[1.02,.97,.14],'secondary','Quarter-turn landing in middle core',3);
      }
      for(const x of [0,11.9,21.05,W])g.box([x,.07,z+F-.09],[.34,.43,.18],'joint','Facade panel meets floor edge',3);
      for(const x of [5.95,27])g.zone([x,D/2,z+F/2],[11,D-.7,2.88],'Archive and conservation room');
    }
  }
};
