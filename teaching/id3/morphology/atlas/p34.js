window.ATLAS[34] = {
  "name": "Edward J. Ray Hall",
  "architect": "SRG Partnership",
  "location": "Bend, Oregon, United States",
  "material": "Mass timber",
  "summary": "A 10 × 32 ft teaching bay coordinates CLT floor panels, glulam beams and changing room layouts. A narrow central corridor concentrates circulation and building services.",
  "scaleNote": "The classroom bay and corridor use the published dimensions in feet. The SRG four-level plan has 19 transverse grid lines. The exterior classroom bar spans all 18 intervals. The opposite wing and corridor each stop one interval inside both ends. The uphill floor sits on the campus grade shown in longitudinal section. The upper-floor recess, concealed stair construction and lateral-wall positions are approximate.",
  "sourceNotes": [
    "The supplied longitudinal and transverse cuts show the stepped campus ground, four levels and opened collaborative forum. The model studies these relationships without reconstructing every room.",
    "The WoodWorks case study documents the three-ply E-rated panel, concrete topping, concrete shear walls and absence of perimeter girders. The joint view locates bearing without assuming a concealed connector."
  ],
  "references": [
    {
      "title": "Studio precedent folder",
      "url": "https://drive.google.com/drive/folders/1Ff5Zp5IYF6bknIItj_FMZKsw2tuY9Rpo"
    },
    {
      "title": "WoodWorks · campus teaching bay and floor system",
      "url": "https://www.woodworks.org/resources/osu-cascades-new-campus-building-makes-meaningful-use-of-mass-timber/"
    },
    {
      "title": "WoodWorks Innovation Network · building profile",
      "url": "https://www.woodworksinnovationnetwork.org/projects/91"
    }
  ],
  "chapters": [
    {
      "title": "Fit several uses inside the same grid",
      "body": "The building includes seven classrooms and twelve laboratories. Rooms can combine multiple structural strips. A central corridor carries circulation and major services so that classroom ceilings can expose the timber.",
      "look": "Count how many 10 ft strips a room spans along the corridor. Which room dimension can change without moving a support line?",
      "source": "RAY.HALL.Case_studies_osu-cascades.pdf, pp. 3–4."
    },
    {
      "title": "Follow the floor’s two span directions",
      "body": "Three-ply E-rated CLT spans 10 ft to glulam beams. The glulam beams span 32 ft across a teaching room to supporting columns. A concrete topping supplies diaphragm action and helps manage floor vibration.",
      "look": "Follow one short panel span, turn through ninety degrees and trace the beam to its near and far supports.",
      "source": "WoodWorks case study, Requirements for Flexibility and Adaptability and E-Rated CLT Panels."
    },
    {
      "title": "Compare a teaching bay and corridor bay",
      "body": "The 10 × 32 ft teaching module sits beside a 10 ft wide central corridor. Repeated 10 ft intervals coordinate the design with panels up to 60 ft long. Six structural intervals can lie within one panel length.",
      "look": "Select a classroom strip and a corridor strip. Which dimension remains common across their shared support?",
      "source": "WoodWorks case study, pp. 3–4."
    },
    {
      "title": "Understand the open perimeter",
      "body": "The column and beam layout eliminates perimeter girders, allowing windows to reach the underside of the CLT panel. The floor diaphragm transfers lateral forces toward concrete shear walls. The model follows the two stair footprints in the classroom wing. The wall ends and thicknesses are schematic.",
      "look": "At the exterior column line, inspect the space between transverse beams. How does the window head meet the timber above?",
      "source": "WoodWorks case study, p. 4. Studio section.transverse.Edward-J-Ray-Hall-by-SRG-Partnership-09.jpg."
    },
    {
      "title": "Cut the stack at the forum",
      "body": "The longitudinal section shows a collaborative forum with an opening between levels and a campus slope that exposes the lowest storey at one end. The regular classroom grid is a reference for reading both exceptions.",
      "look": "Cut through the forum, then compare the exposed level count at the two ends of the building.",
      "source": "Studio SECTION.Longitudinal_Edward-J-Ray-Hall.jpg and transverse section."
    },
    {
      "title": "Align panel layout with the structural strip",
      "body": "The design team coordinated the module with long shop-fabricated panels. A study model can mark six beam intervals under one long panel and lift that panel off to expose the supporting frame. Floor services and penetrations also required coordination.",
      "look": "Use one strip of card to cross six intervals. Mark where it bears and where a service penetration would require coordination.",
      "source": "WoodWorks case study, pp. 3–5. Studio piping-diagram_3-1440x946.jpg."
    }
  ],
  "focus": {
    "bay": [
      -7.62,
      -6.4,
      11.1,
      6.5
    ],
    "joint": [
      -9.144,
      -1.524,
      7.52,
      1.7
    ]
  },
  "callouts": [
    {
      "at": [
        -11,
        -6.25,
        9.7
      ],
      "title": "Classroom",
      "body": "A room can aggregate several narrow structural bays.",
      "chapter": 0
    },
    {
      "at": [
        -9.144,
        -1.524,
        7.52
      ],
      "title": "Glulam bearing region",
      "body": "The classroom beam terminates at this interior support line.",
      "chapter": 1
    },
    {
      "at": [
        -7.62,
        -6.4,
        11.7
      ],
      "title": "10 × 32 ft teaching bay",
      "body": "The panel’s short span runs perpendicular to the classroom beam.",
      "chapter": 2
    },
    {
      "at": [
        4,
        0,
        9.7
      ],
      "title": "10 ft corridor",
      "body": "Services and circulation share this narrow band.",
      "chapter": 3
    },
    {
      "at": [
        1.2,
        6,
        3.9
      ],
      "title": "Forum opening",
      "body": "The cut-out interrupts the regular stack of floor bays.",
      "chapter": 4
    }
  ]
,
  build(g) {
    const bay=3.048, room=9.7536,halfCorr=1.524;
    const outer=room+halfCorr, ht=3.9, count=18, x0=-count*bay/2, x1=-x0;
    const xAt=i=>x0+i*bay;
    const recess=i=>i>=8 && i<11;
    const stairBays=[1,14],stairFront=-halfCorr-.32,stairBack=-halfCorr-6.43;
    const strip=(i,a,b,z,name='Three-ply CLT floor or roof strip')=>{
      const face=(lo,hi)=>{
        if(z===0){g.face([[xAt(i),lo,z],[xAt(i+1),lo,z],[xAt(i+1),hi,z],[xAt(i),hi,z]],'plate',name,4);return;}
        const voids=[];
        for(const line of [i,i+1])if(line>=8 && line<=11)voids.push([xAt(line)-.14,xAt(line)+.14,outer-3-.175,outer-3+.175]);
        const rectangles=[];
        const panel=(a,b,c,d)=>{
          let tiles=[[a,b,c,d]];
          for(const [x0,x1,y0,y1] of voids){
            tiles=tiles.flatMap(([x,w,y,h])=>{
              const u=Math.max(x,x0),v=Math.min(w,x1),k=Math.max(y,y0),l=Math.min(h,y1);
              if(u>=v || k>=l)return [[x,w,y,h]];
              return [[x,u,y,h],[v,w,y,h],[u,v,y,k],[u,v,l,h]].filter(([a,b,c,d])=>b-a>.0001 && d-c>.0001);
            });
          }
          rectangles.push(...tiles);
        };
        const lowerEdge=[-outer,-halfCorr,halfCorr].includes(lo),upperEdge=[-halfCorr,halfCorr,outer].includes(hi);
        // Each panel end bears over the beam. Leave the column footprints clear.
        const x=xAt(i),next=xAt(i+1),low=lo+(lowerEdge?.175:0),high=hi-(upperEdge?.175:0);
        panel(x,next,low,high);
        if(lowerEdge)panel(x+.14,next-.14,lo,low);
        if(upperEdge)panel(x+.14,next-.14,high,hi);
        // The rectangles describe machining at column and wall edges. Build one
        // continuous panel, with caps on the top and bottom and sides only at the cut outline.
        if(!rectangles.length)return;
        const xs=[...new Set(rectangles.flatMap(r=>r.slice(0,2)))].sort((a,b)=>a-b);
        const ys=[...new Set(rectangles.flatMap(r=>r.slice(2)))].sort((a,b)=>a-b);
        const occupied=xs.slice(1).map((_,ix)=>ys.slice(1).map((_,iy)=>{
          const x=(xs[ix]+xs[ix+1])/2,y=(ys[iy]+ys[iy+1])/2;
          return rectangles.some(([a,b,c,d])=>x>a && x<b && y>c && y<d);
        }));
        const vertices=[],faces=[],lookup=new Map();
        function vertex(ix,iy,upper){
          const key=ix+','+iy+','+upper;
          if(!lookup.has(key)){lookup.set(key,vertices.length);vertices.push([xs[ix],ys[iy],upper?z:z-.128]);}
          return lookup.get(key);
        }
        for(let ix=0;ix<occupied.length;ix++)for(let iy=0;iy<occupied[ix].length;iy++){
          if(!occupied[ix][iy])continue;
          const corners=[[ix,iy],[ix+1,iy],[ix+1,iy+1],[ix,iy+1]];
          const bottom=corners.map(([x,y])=>vertex(x,y,0)),top=corners.map(([x,y])=>vertex(x,y,1));
          faces.push([...bottom].reverse(),top);
          const neighbours=[[ix,iy-1],[ix+1,iy],[ix,iy+1],[ix-1,iy]];
          neighbours.forEach(([x,y],j)=>{
            if(!occupied[x]?.[y]){const k=(j+1)%4;faces.push([bottom[j],bottom[k],top[k],top[j]]);}
          });
        }
        g.mesh(vertices,faces,'plate',name,4);
      };
      if(z>0 && z<4*ht && a===-outer && stairBays.includes(i)){
        face(a,stairBack);face(stairFront,b);
      }else if(z===2*ht && i>=3 && i<9 && a===-outer){
        face(-outer+room/4,b);
      }else face(a,b);
    };
    for(let i=0;i<=count;i++){
      const x=xAt(i),south=i>=1&&i<=17;
      for(const y of [-outer,-halfCorr,halfCorr,outer]){
        if(y<halfCorr&&!south)continue;
        const base=y>0&&i<7?ht:0;
        for(let k=base/ht;k<4;k++){
          if(y===outer && k>=2 && i>8 && i<11)continue;
          g.beam([x,y,k*ht],[x,y,(k+1)*ht],.28,.35,'support','Glulam column, stacked grid',1);
        }
        // The roof above the recessed high-level edge bears on a set-back column line.
        if(y===outer && i>=8 && i<=11)g.beam([x,outer-3,ht],[x,outer-3,4*ht],.28,.35,'support','Glulam at recessed upper facade',1);
      }
      for(let k=1;k<=4;k++){
        const z=k*ht;
        if(south){
          g.beam([x,-outer+.175,z-.448],[x,-halfCorr-.175,z-.448],.24,.64,'primary','Glulam beam across teaching room',2);
          g.beam([x,-halfCorr+.175,z-.348],[x,halfCorr-.175,z-.348],.24,.44,'secondary','Short corridor strip',3);
        }
        if(!(k===1&&i<10) && !(k>1&&k<4&&i>8&&i<11)){
          g.beam([x,halfCorr+.175,z-.448],[x,outer-.175,z-.448],.24,.64,'primary','Glulam beam across teaching room',2);
        }else if(k>1)g.beam([x,halfCorr+.175,z-.298],[x,halfCorr+1.15,z-.298],.24,.34,'primary','Glulam trim at upper atrium',2);
        if(i===count)continue;
        if(i>=1&&i<17){strip(i,-outer,-halfCorr,z);strip(i,-halfCorr,halfCorr,z);}
        if(k===1&&i<10){
          if(i<6)g.box([x+bay/2,(halfCorr+outer)/2,z-.09],[bay,outer-halfCorr,.18],'plate','Teaching-wing slab on raised campus grade',4);
          continue;
        }
        if((k===2||k===3)&&recess(i)){
          strip(i,halfCorr,halfCorr+1.15,z);
        }else strip(i,halfCorr,outer,z);
      }
    }
    for(let i=1;i<17;i++){strip(i,-outer,-halfCorr,0,'Ground-floor teaching wing');strip(i,-halfCorr,halfCorr,0,'Ground-floor circulation');}
    for(let i=7;i<count;i++)strip(i,halfCorr,outer,0,'Lower forum and ground floor');
    function stairStep(x,width,near,far,top,underNear,underFar,name){
      const section=[[near,top],[far,top],[far,underFar],[near,underNear]];
      const vertices=[x-width/2,x+width/2].flatMap(side=>section.map(([y,z])=>[side,y,z]));
      const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
      g.mesh(vertices,faces,'plate',name,4,{closed:true});
    }
    for(const i of stairBays){
      const x=xAt(i),mid=x+bay/2,t=.20,sideInset=.121;
      const clear=bay-2*(sideInset+t),w=clear/2.08;
      const wallBase=0,wallTop=4*ht-.128;
      const xL=x+sideInset+t/2,xR=x+bay-sideInset-t/2;
      for(const cx of [xL,xR])g.box([cx,(stairFront+stairBack)/2,(wallBase+wallTop)/2],
        [t,stairFront-stairBack,wallTop-wallBase],'core','Concrete stair-core shear wall',2);
      g.box([mid,stairBack+t/2,(wallBase+wallTop)/2],[clear,t,wallTop-wallBase],
        'core','Concrete stair-core shear-wall return',2);
      const upper=stairFront-.72,turn=stairBack+1.02,going=(upper-turn)/12;
      for(let level=0;level<3;level++){
        const z=level*ht;
        for(let t=0;t<12;t++){
          const near=upper-t*going,far=near-going;
          const lower=z+ht*t/24,upperLevel=z+ht*(24-t)/24;
          stairStep(mid-w*.54,w,near,far,lower+ht/24,Math.max(0,lower-.18),lower+ht/24-.18,'Teaching-wing stair · lower flight');
          stairStep(mid+w*.54,w,near,far,upperLevel,upperLevel-.18,upperLevel-ht/24-.18,'Teaching-wing stair · return flight');
        }
        g.box([mid,stairBack+(1.02+t)/2,z+ht/2-.06],[clear,1.02-t,.12],'plate','Teaching-wing stair · half landing',4);
        g.box([mid,stairFront-.36,z+ht-.06],[clear,.72,.12],'plate','Teaching-wing stair · corridor landing',4);
      }
    }
    const stairStart=xAt(6),run=bay*2.55,steps=22,depth=run/steps;
    // Timberlab's installation photos show a narrow stair alongside a wider seating run.
    // A raking understructure leaves the lower forum visible beneath the raised flight.
    for(let k=0;k<steps;k++){
      const z=ht*(steps-k)/steps;
      g.box([stairStart+(k+.5)*depth,8.23,z-.062],[depth,1.64,.124],'plate','Forum seating stair · circulation tread',4);
      if(k%2===0){
        g.box([stairStart+(k+1)*depth,4.85,z-.09],[2*depth,5.10,.18],'plate','Forum seating stair · double-depth seat',4);
        g.box([stairStart+(k+2)*depth-.045,4.85,z-ht/steps],[.09,5.10,2*ht/steps],'plate','Forum seating stair · tall riser',4);
      }
    }
    for(const y of [2.46,5.0,7.32,8.98])g.beam([stairStart,y,ht-.27],[stairStart+run,y,-.02],.17,.30,'primary','Raking support zone beneath social stair',2);
    // A sample 60 ft panel follows six 10 ft supports. The neighbouring bay faces
    // continue to identify analytical strips for the single/repeated bay exercises.
    const panelY=[-outer,-outer+room/4],panelA=xAt(3),panelB=xAt(9),z=2*ht;
    // The long panel remains one piece. Its bearing edge is notched locally around each stacked post.
    const outline=[[panelA,panelY[1]],[panelA,panelY[0]+.175]];
    for(let i=3;i<9;i++){
      const a=xAt(i),b=xAt(i+1),v=panelY[0];
      outline.push([a+.14,v+.175],[a+.14,v],[b-.14,v],[b-.14,v+.175]);
    }
    outline.push([panelB,panelY[0]+.175],[panelB,panelY[1]]);
    const end=outline.length,faces=[outline.map((_,i)=>i).reverse(),outline.map((_,i)=>i+end)];
    for(let i=0;i<end;i++)faces.push([i,(i+1)%end,(i+1)%end+end,i+end]);
    g.mesh([...outline.map(([x,y])=>[x,y,z-.128]),...outline.map(([x,y])=>[x,y,z])],faces,'secondary','Six-bay E-rated CLT panel, specimen footprint',3);
    for(const x of [panelA,panelB])g.beam([x,panelY[0],z+.012],[x,panelY[1],z+.012],.023,.025,'joint','End of 60 ft panel specimen',3);
    const lip=.85;
    for(const [a,b,c,d] of [[x0-lip,x1+lip,outer,outer+lip],[x0-lip,x0,halfCorr-lip,outer],[x1,x1+lip,halfCorr-lip,outer],[x0,xAt(1),halfCorr-lip,halfCorr],[xAt(17),x1,halfCorr-lip,halfCorr],[xAt(1)-lip,xAt(17)+lip,-outer-lip,-outer],[xAt(1)-lip,xAt(1),-outer,halfCorr-lip],[xAt(17),xAt(17)+lip,-outer,halfCorr-lip]]){
      const z=4*ht;
      g.face([[a,c,z],[b,c,z],[b,d,z],[a,d,z]],'plate','Projecting CLT roof perimeter',4);
    }
    g.box([xAt(6),-halfCorr,7.52],[.34,.49,.55],'joint','Beam-to-column bearing zone',2);
    // The longitudinal section shows the uphill entrance at the upper floor datum.
    // Cut the terrain across the uphill bays so the slab-on-grade and column bases have a visible bearing.
    const campusEnd=xAt(6);
    g.box([(x0+campusEnd)/2,(halfCorr+outer)/2,(ht-.18)/2],[campusEnd-x0,outer-halfCorr,ht-.18],'support','Ground beneath uphill campus terrace · site section',1);
    g.face([[x0,outer,ht],[campusEnd,outer,ht],[campusEnd,outer+2.7,ht],[x0,outer+2.7,ht]],'plate','Ground at upper campus terrace',4);
    g.zone([-11,-6.25,9.7],[12,8.5,3.35],'Teaching classroom assembled across bays');
    g.zone([10,-6.25,5.7],[14,8.5,3.35],'Teaching laboratory across bays');
    g.zone([0,0,9.7],[37,2.7,3.2],'Central circulation and services');
    g.zone([.8,6,3.1],[8.5,7.3,5.9],'Open collaborative forum, cutaway');
  }

};
