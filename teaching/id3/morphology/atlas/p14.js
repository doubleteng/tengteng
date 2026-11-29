window.ATLAS[14] = {
  "name": "1111 Lincoln Road",
  "initialYaw": -2.33,
  "architect": "Herzog & de Meuron",
  "location": "Miami Beach, United States",
  "material": "Precast concrete",
  "summary": "The garage was cast in place. Concrete blades change width and divide between post-tensioned decks. The western row carries a fork across a tall parking level, then narrows through two compressed levels. Vehicles turn on sloping mezzanines while pedestrians take the open stair within the central void.",
  "scaleNote": "The architect’s ten registered plans and original sections control the footprint, two turning mezzanines, retail island and roof residence. Original sections A-621, A-625 and A-626 control the western blade profiles, differing deck heights and the two sloping vehicle turns. The exposed edge is 10 in deep in the Level 2 detail A-721. Other slab thicknesses, intermediate blade sections and local crossfalls are schematic. The upper private-stair bearings are diagrammatic. The original drawings also include the neighboring bank and office building.",
  "sourceNotes": [
    "UBS Engineering identifies post-tensioned flat slabs, inclined non-prismatic columns and coupled shear walls. The internal plan and section establish the stair opening, ramped floor areas and variable headroom.",
    "Model Perspectives, p. 140, identifies the polygonal slab-like columns as resisting both gravity and lateral loads. Their individual share of the lateral load is unquantified.",
    "The highlighted western V is drawn in the plane of section A-621. The original plans locate it relative to the ramp wells. Level 4 and Level 6 project farther south and pull back to the north compared with neighboring decks. The course conversion drawings investigate precast double tees as a separate design exercise. The as-built model shows the cast-in-place structure."
  ],
  "references": [
    {
      "title": "Model Perspectives · structural analysis of 1111 Lincoln Road, p. 140",
      "url": "https://www.routledge.com/rsc/downloads/temp_file_Chapter_3_-_Model_Perspectives1.pdf"
    },
    {
      "title": "UBS Engineering · Structural design",
      "url": "https://www.ubseng.com/projects/1111-lincoln-road"
    },
    {
      "title": "Mies Crown Hall Americas Prize · 1111 Lincoln Road",
      "url": "https://www.mchap.co/mchap-2014-projects/1111-lincoln-road"
    },
    {
      "title": "ARCHITECTURAL RECORD · June 2010, 1111 Lincoln Road",
      "url": "https://www.usmodernist.org/AR/AR-2010-06.pdf"
    },
    {
      "title": "ID3 course drawings and readings",
      "url": "https://drive.google.com/drive/folders/1k4Z5nVr1Z0rFZ_bd6bZhYpoNSyjFEHMT"
    }
  ],
  "chapters": [
    {
      "title": "Parking as an occupied public section",
      "body": "The ground level addresses retail frontage. Drivers use a ramp while people take a freestanding stair. Taller open decks can accommodate gatherings, and a private residence occupies the upper portion of the project.",
      "look": "Compare a lower parking clearance with the open upper deck. Which spaces can accommodate a group on foot?",
      "source": "section.persp.png · stair.court.jpg · course conversion study, p. 23"
    },
    {
      "title": "Cast-in-place blades and slabs",
      "body": "Broad, thin supports lean or divide between floor plates. Slabs project past these supports by varying distances. At a fork the vertical reactions from two upper contacts converge at a displaced lower position.",
      "look": "On the main building, trace two upper slab contacts into one base. Compare the direction with a vertical blade.",
      "source": "A-621 section · LV2 and LV3 plans · A-721 slab edge · construction photographs"
    },
    {
      "title": "A tributary strip across one parking bay",
      "body": "One tributary sector lies between non-equally spaced blade positions. Identify two adjacent rows on the upper plan and the associated patch of continuous post-tensioned floor.",
      "look": "Follow a blade to the deck above, then count how many adjacent support positions share that deck.",
      "source": "plan.upper.png · section.persp.png · UBS Engineering"
    },
    {
      "title": "Continuous deck and central stair void",
      "body": "The typical parking plan places supports on differently spaced rows around the mid-building stair, lift core and vehicle lanes. The circulation core continues vertically. Some perimeter blades fork or incline visibly in the exterior photographs.",
      "look": "Read the floor in section. Where does the level change and where can a person see through successive decks?",
      "source": "plan.upper.png · section.persp.png"
    },
    {
      "title": "Changing deck edges and headroom",
      "body": "Several levels are compressed beneath a tall open event terrace. The verified central parking ramps connect the closely spaced intermediate decks, between openings and wider landing areas.",
      "look": "Use the side view to find a slab projection and a tall gathering deck. Are the exceptions in the same bay?",
      "source": "street.view.jpg · ATLAS-OF-PLACES-HERZOG-DE-MEURON-1111-LINCOLN-ROAD-IMG-9.jpg"
    },
    {
      "title": "Model the pour and the changing section",
      "body": "Cut each continuous floor from card, fold its sloping portion and remove the opening for the open stair. Fit the inclined blades to the individual deck heights before stacking the next floor.",
      "look": "Compare blade dimensions at the lower and upper contacts of the tallest deck.",
      "source": "v.strut.jpg · section.persp.png · UBS Engineering"
    }
  ],
  "focus": {
    "bay": [
      10,
      10.5,
      9,
      13
    ],
    "joint": [
      5,
      16.2,
      12.52,
      3.3
    ]
  },
  "callouts": [
    {
      "at": [
        26,
        14,
        27.4
      ],
      "title": "Event deck",
      "body": "The upper open level has the greatest clearance.",
      "chapter": 0
    },
    {
      "at": [
        5,
        16.2,
        8.4
      ],
      "title": "Inclined blade",
      "body": "The lower and upper slab contacts occupy different positions.",
      "chapter": 1
    },
    {
      "at": [
        12,
        8,
        12.77
      ],
      "title": "Tributary strip",
      "body": "The continuous floor spans adjacent blade locations.",
      "chapter": 2
    },
    {
      "at": [
        28.4296,
        24.271,
        16.7128
      ],
      "title": "Open stair",
      "body": "A deck opening receives the stair beside the central core.",
      "chapter": 3
    },
    {
      "at": [
        9.5,
        1.68,
        12.77
      ],
      "title": "Projecting deck",
      "body": "The floor extends past its perimeter support.",
      "chapter": 4
    },
    {
      "at": [
        5,
        5.3,
        27.4
      ],
      "title": "Blade head",
      "body": "Follow the blade into the continuous post-tensioned deck at this plan station.",
      "chapter": 5
    }
  ],
  build(g) {
    // The published 1:200 upper-deck plan is a 650 mm sheet. Coordinates below
    // follow its linework, left to right and south to north. The adjoining
    // building begins at the east edge and belongs to a different structure.
    const level=[0,5.21,12.77,15.38,18.10,24.80,27.40,37.57];
    const garden=34.03;
    // All drawing coordinates below use the architect’s registered
    // north-up 2300 px publication sheets, in the same frame as the blades.
    const pt=(x,y,z)=>[4.96+(x-674.5)*.0924,5.33+(1119-y)*.094,z];
    // Lower, intermediate and roof floors have different outlines in the registered plans.
    // Each record preserves the boundary, every opening and an interior triangulation.
    // Only the two teaching storeys are cut into a western bay, the adjacent strip and the rest.
    const floors=[
      [[[[632.0,648.0],[903.0,648.0],[903.0,658.0],[1150.0,658.0],[1175.0,661.0],[1194.0,669.0],[1208.0,686.0],[1214.0,705.0],[1214.0,1177.0],[632.0,1177.0]],[[0,1,2,3,4,5,6,7,8,9]],[[2,8,7],[4,7,6],[6,5,4],[7,3,2],[2,1,0],[8,2,9],[7,4,3],[9,2,0]]]],
      [[[[621.0,1177.0],[839.0,1177.0],[839.0,1010.0],[790.0,1010.0],[790.0,956.0],[621.0,956.0]],[[0,1,2,3,4,5]],[[3,1,2],[3,4,5],[1,3,0],[3,5,0]]],[[[888.0,1010.0],[839.0,1010.0],[839.0,1177.0],[1104.0,1177.0],[1104.0,1010.0],[1055.0,1010.0],[1055.0,956.0],[943.787,956.0],[928.0,1030.0],[889.0,1030.0],[889.0,956.0],[888.0,956.0]],[[0,1,2,3,4,5,6,7,8,9,10,11]],[[9,1,2],[5,3,4],[5,6,7],[0,10,11],[8,3,5],[5,7,8],[10,0,9],[3,8,2],[1,9,0],[2,8,9]]],[[[1150.0,658.0],[903.0,658.0],[903.0,647.0],[621.0,647.0],[621.0,956.0],[790.0,956.0],[790.0,810.0],[888.0,810.0],[888.0,956.0],[889.0,956.0],[889.0,870.0],[963.0,903.0],[944.0,955.0],[943.787,956.0],[1055.0,956.0],[1055.0,810.0],[1152.0,810.0],[1152.0,1010.0],[1104.0,1010.0],[1104.0,1177.0],[1214.0,1177.0],[1214.0,705.0],[1208.0,686.0],[1194.0,669.0],[1175.0,661.0],[1024.0,951.0],[990.0,951.0],[990.0,869.0],[1024.0,869.0],[903.0,663.0],[1152.0,663.0],[1152.0,715.0],[906.0,715.0],[903.0,712.0]],[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24],[25,26,27,28],[29,30,31,32,33]],[[0,1,29],[1,2,3],[6,4,5],[10,8,9],[10,11,27],[26,27,11],[26,12,13],[17,18,19],[31,24,30],[31,23,24],[30,0,29],[29,1,3],[4,6,3],[8,10,7],[12,26,11],[17,19,20],[23,31,22],[0,30,24],[6,29,3],[33,6,7],[7,10,27],[14,26,13],[21,17,20],[22,31,21],[29,6,33],[15,7,27],[26,14,25],[16,21,31],[33,7,32],[28,25,14],[17,21,16],[7,15,32],[28,14,15],[15,16,31],[27,28,15],[32,15,31]]]],
      [[[[632.0,1160.0],[839.0,1160.0],[839.0,1010.0],[790.0,1010.0],[790.0,956.0],[632.0,956.0]],[[0,1,2,3,4,5]],[[3,1,2],[3,4,5],[1,3,0],[3,5,0]]],[[[888.0,1010.0],[839.0,1010.0],[839.0,1160.0],[1104.0,1160.0],[1104.0,1010.0],[1055.0,1010.0],[1055.0,956.0],[946.655,956.0],[946.0,958.0],[905.0,1006.0],[889.0,1006.0],[889.0,956.0],[888.0,956.0]],[[0,1,2,3,4,5,6,7,8,9,10,11,12]],[[0,1,2],[5,3,4],[8,6,7],[10,11,12],[9,3,5],[6,8,5],[10,12,0],[3,9,2],[5,8,9],[9,10,0],[2,9,0]]],[[[790.0,956.0],[790.0,810.0],[888.0,810.0],[888.0,956.0],[889.0,956.0],[889.0,870.0],[964.0,903.0],[946.655,956.0],[1055.0,956.0],[1055.0,810.0],[1152.0,810.0],[1152.0,1010.0],[1104.0,1010.0],[1104.0,1160.0],[1172.0,1160.0],[1172.0,642.0],[632.0,642.0],[632.0,956.0],[1024.0,869.0],[1024.0,951.0],[990.0,951.0],[990.0,869.0]],[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],[18,19,20,21]],[[5,3,4],[5,6,21],[20,21,6],[11,12,13],[1,17,0],[3,5,2],[20,6,7],[11,13,14],[17,1,16],[2,5,21],[8,20,7],[10,11,14],[2,16,1],[9,21,18],[20,8,19],[10,14,15],[16,2,15],[18,19,8],[9,10,15],[18,8,9],[9,15,2],[21,9,2]]]],
      [[[[1172.0,662.0],[632.0,662.0],[632.0,1180.0],[1172.0,1180.0],[909.0,952.0],[889.0,953.0],[889.0,870.0],[963.0,903.0],[937.0,923.0],[1024.0,951.0],[990.0,951.0],[990.0,869.0],[1024.0,869.0],[888.0,810.0],[888.0,1010.0],[790.0,1010.0],[790.0,810.0]],[[0,1,2,3],[4,5,6,7,8],[9,10,11,12],[13,14,15,16]],[[15,1,2],[13,14,6],[6,7,11],[10,11,7],[10,8,4],[5,6,14],[1,15,16],[13,1,16],[13,6,11],[8,10,7],[4,5,14],[14,15,2],[1,13,0],[13,11,12],[14,10,4],[14,2,3],[0,13,12],[10,14,9],[9,0,12],[9,14,3],[0,9,3]]]],
      [[[[632.0,642.0],[632.0,1160.0],[1172.0,1160.0],[1172.0,642.0],[889.0,954.0],[889.0,870.0],[964.0,903.0],[948.0,924.0],[909.0,952.0],[990.0,951.0],[990.0,869.0],[1024.0,869.0],[1024.0,951.0],[888.0,1010.0],[790.0,1010.0],[790.0,810.0],[888.0,810.0],[1152.0,810.0],[1152.0,1010.0],[1055.0,1010.0],[1055.0,810.0]],[[0,1,2,3],[4,5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]],[[0,1,15],[16,13,5],[5,6,10],[11,12,20],[19,20,12],[9,10,6],[4,5,13],[14,15,1],[16,0,15],[16,5,10],[10,11,20],[19,12,9],[9,6,7],[8,4,13],[13,14,1],[0,16,3],[16,10,20],[8,9,7],[9,8,13],[13,1,2],[3,16,20],[9,13,19],[3,20,17],[19,13,2],[2,3,17],[18,19,2],[2,17,18]]]],
      [[[[1172.0,662.0],[632.0,662.0],[632.0,1180.0],[1172.0,1180.0],[909.0,956.0],[889.0,951.0],[889.0,870.0],[962.0,903.0],[941.0,936.0],[1043.0,951.0],[990.0,951.0],[990.0,869.0],[1043.0,869.0],[1152.0,810.0],[1152.0,1010.0],[1055.0,1010.0],[1055.0,810.0]],[[0,1,2,3],[4,5,6,7,8],[9,10,11,12],[13,14,15,16]],[[5,1,2],[6,7,11],[12,9,16],[15,16,9],[10,11,7],[1,5,6],[16,1,6],[11,12,16],[15,9,10],[10,7,8],[4,5,2],[16,6,11],[4,10,8],[15,4,2],[1,16,0],[10,4,15],[0,16,13],[3,15,2],[14,0,13],[15,3,14],[0,14,3]]]],
      [[[[1172.0,642.0],[632.0,642.0],[632.0,1160.0],[1172.0,1160.0],[889.0,919.0],[889.0,871.0],[967.0,877.0],[967.0,919.0],[1024.0,951.0],[990.0,951.0],[990.0,869.0],[1024.0,869.0],[1152.0,810.0],[1152.0,1010.0],[1055.0,1010.0],[1055.0,810.0]],[[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15]],[[4,1,2],[6,7,10],[11,8,15],[14,15,8],[9,10,7],[1,4,5],[15,1,5],[5,6,10],[10,11,15],[14,8,9],[9,7,4],[14,2,3],[15,5,10],[14,9,4],[1,15,0],[2,14,4],[0,15,12],[13,14,3],[3,0,12],[12,13,3]]]],
      [[[[632.0,1160.0],[1172.0,1160.0],[1172.0,642.0],[632.0,642.0],[669.15,865.985],[678.437,855.414],[690.378,850.129],[699.666,851.45],[1097.7,905.625],[1114.948,910.91],[1125.563,921.481],[1130.87,934.694],[1130.87,961.121],[1125.563,976.977],[1114.948,986.226],[1099.027,990.19],[694.359,990.19],[678.437,986.226],[669.15,976.977],[665.17,963.763],[665.17,883.162]],[[0,1,2,3],[4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]],[[2,7,8],[19,20,0],[3,0,20],[18,19,0],[3,20,4],[17,18,0],[3,4,5],[16,17,0],[3,5,6],[15,16,0],[7,3,6],[1,15,0],[3,7,2],[15,1,14],[2,8,9],[13,14,1],[2,9,10],[12,13,1],[2,10,11],[11,12,1],[1,2,11]]]],
    ];
    const gardenPlate=[[[1170.0,996.0],[1170.0,693.0],[886.0,693.0],[886.0,996.0],[989.0,941.0],[929.0,941.0],[929.0,926.0],[989.0,926.0],[1024.0,869.0],[1024.0,896.0],[990.0,896.0],[990.0,869.0]],[[0,1,2,3],[4,5,6,7],[8,9,10,11]],[[8,1,2],[2,3,6],[9,7,4],[6,11,2],[5,6,3],[10,6,7],[7,9,10],[4,5,3],[11,6,10],[4,3,0],[2,11,8],[9,4,0],[1,8,0],[8,9,0]]];
    const thickness=.254; // Ten inches at the exposed Level 2 edge on A-721.
    function solidPlate(top,rings,triangles,name,stage,bottomOffsets){
      const n=top.length;
      const below=top.map(([x,y,z],i)=>[x+(bottomOffsets?.[i]||0),y,z-thickness]);
      const sides=rings.flatMap(r=>r.map((a,i)=>{const b=r[(i+1)%r.length];return [a,b,b+n,a+n];}));
      const faces=[...triangles,...triangles.map(t=>t.map(k=>k+n).reverse()),...sides];
      g.mesh([...top,...below],faces,'plate',name,stage);
    }
    function levelPlate(record,z,stage,name,bevelWest){
      const [xy,rings,facets]=record;
      const points=xy.map(([x,y])=>pt(x,y,z));
      // The A-721 section shows the concrete projecting at the underside of the retail edge.
      const offset=bevelWest?xy.map(([x])=>x===621?-thickness:0):null;
      solidPlate(points,rings,facets,name,stage,offset);
    }
    function rampPlate(quad,name,stage=4){
      solidPlate(quad,[[0,1,2,3]],[[0,1,2],[0,2,3]],name,stage);
    }
    const stairs=[
      null,
      [[889,870],[963,903],[944,955],[928,1030],[889,1030]],
      [[889,870],[964,903],[946,958],[905,1006],[889,1006]],
      [[889,870],[963,903],[937,923],[909,952],[889,953]],
      [[889,870],[964,903],[948,924],[909,952],[889,954]],
      [[889,870],[962,903],[941,936],[909,956],[889,951]],
      [[889,871],[967,877],[967,919],[889,919]]
    ];
    const west=[790,888],east=[1055,1152],north=810,south=1010;
    for(let j=0;j<8;j++){
      const z=level[j];
      for(const record of floors[j])
        levelPlate(record,z,j?4:1,'Continuous cast-in-place deck, analysis patch',j===1);
      if(j===7)break;
      const z1=level[j+1];
      // Three separate cars appear at parking levels. Only the north
      // car is present on the private mezzanine. Doors face the west.
      const liftStorey=(y0,y1,za,zb,privateCar=false)=>{
        const name=privateCar?'Single lift at private roof garden':'Parking lift bank';
        const doors=privateCar?[[y0,y0+6],[y1-6,y1]]:[[y0,y0+5],[890,902],[919,931],[y1-5,y1]];
        const wall=(x,a,b)=>g.beam(pt(x,a,(za+zb)/2),pt(x,b,(za+zb)/2),.22,zb-za,'core',name+' shaft wall',1);
        wall(1024,y0,y1);
        for(const [a,b] of doors)wall(990,a,b);
        for(const y of privateCar?[y0,y1]:[y0,896,925,y1])
          g.beam(pt(990+.11/.0924,y,(za+zb)/2),pt(1024-.11/.0924,y,(za+zb)/2),.20,zb-za,'core',name+' transverse shaft wall',1);
      };
      if(j<6)liftStorey(869,951,z,z1);
      else{
        // The seventh-level plan still cuts three shafts at the event floor.
        // The two public cars have a low head above their last landing.
        liftStorey(869,951,z,z+3.0);
        liftStorey(869,896,z+3.0,z1,true);
        g.box(pt(1007,923.5,z+3.03),[3.30,5.17,.18],'plate','Head of public lifts above event level',4);
      }
      if(j<6){
        const opening=stairs[Math.max(1,j)],mouth=opening.at(-1)[1];
        const route=[[896,mouth],[910,mouth-25],[947,907],[900,872]].map(([x,y])=>pt(x,y,0));
        const runs=route.slice(1).map((p,k)=>Math.hypot(p[0]-route[k][0],p[1]-route[k][1]));
        const total=runs.reduce((sum,v)=>sum+v,0),risers=Math.round((z1-z)/.17);
        let station=0,first=0;
        for(let k=0;k<runs.length;k++){
          station+=runs[k];
          const last=Math.round(station/total*risers),count=last-first;
          const steps=Array.from({length:count},(_,i)=>z+(first+i+1)*(z1-z)/risers);
          g.stairWaist(route[k],route[k+1],1.18,steps,.18,'Open pedestrian stair');
          if(k<2)g.box([route[k+1][0],route[k+1][1],steps.at(-1)-.09],[1.41,1.52,.18],'secondary','Stair landing',3);
          first=last;
        }
      }else{
        const half=(z+garden)/2;
        for(const [ax,ay,bx,by,za,zb] of [[925,914,982,914,z,half],[982,933,931,933,half,garden]]){
          const count=Math.round((zb-za)/.175);
          const a=pt(ax,ay,za),b=pt(bx,by,zb);
          // Express each rise and the continuous flight soffit between the
          // two landings; the published plans establish the run, not its fabrication.
          for(let n=0;n<count;n++){
            const x0=a[0]+(b[0]-a[0])*n/count,x1=a[0]+(b[0]-a[0])*(n+1)/count;
            const z0=za+(zb-za)*n/count,z1=za+(zb-za)*(n+1)/count;
            const section=[[x0,z0-.14],[x1,z1-.14],[x1,z1],[x0,z1]];
            const points=[a[1]-.59,a[1]+.59].flatMap(y=>section.map(([x,z])=>[x,y,z]));
            g.mesh(points,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'secondary','Private stair to residential garden',3,{closed:true});
          }
        }
        // Land on the solid side of the cut in each of the two plans.
        g.box(pt(925,919.5,z-.08),[1.20,1.17,.16],'secondary','Private stair entrance landing',3);
        g.box(pt(929,933,garden-.08),[.92,1.20,.16],'secondary','Private stair arrival at garden',3);
        g.box(pt(982,923.5,half),[1.40,2.98,.16],'secondary','Private stair turning landing',3);
      }
      if(j>0)for(const [py,depth] of [[724,7.0],[1088,6.7]])g.zone(pt(906,py,(z+z1)/2),[44.2,depth,z1-z-.58],j===6?'Tall event and parking deck':'Parking terrace');
    }
    // The two horseshoe mezzanine plans turn at opposite ends. Their
    // intermediate elevations are scaled from the original N–S sections.
    const ground=(x,y,z)=>pt(x-13,y+55,z);
    // Vehicle and pedestrian thresholds are separately numbered 1, 2 and
    // 9 on the architect's published ground-floor plan. Only the level
    // portion of the exit is shown: its concealed grade changes are unknown.
    const footWest=[[900,1099],[900,951],[934,945],[939,891],[949,842],[962,807],[981,775],[1007,750],[1044,733],[1053,725]];
    const footEast=[[968,1099],[968,941],[973,894],[985,860],[1000,828],[1024,800],[1059,780],[1112,756],[1163,736],[1202,723],[1246,713]];
    const exitNorth=[[852,745],[859,725],[871,704],[890,689],[914,678],[938,672],[965,670],[989,665],[1011,654],[1033,636]];
    const exitSouth=[[900,759],[905,746],[916,734],[931,726],[945,723],[987,723],[1046,723],[1076,719],[1100,708]];
    function routeFloor(a,b,name,color){
      const points=[...a,...b.slice().reverse()].map(([x,y])=>ground(x,y,.035));
      g.mesh(points,[points.map((_,i)=>i)],'plate',name,1,{color});
    }
    routeFloor(footWest,footEast,'Public pedestrian passage from Lincoln Road plaza','#a69d84');
    routeFloor(exitNorth,exitSouth,'Garage exit to the service court at grade','#858d8c');
    // Grade-level storefront fields on either side of the public route. The
    // irregular rear service partitions are outside these program volumes.
    function retailField(outline){
      const n=outline.length;
      const bottom=outline.map(([x,y])=>ground(x,y,.08)),top=outline.map(([x,y])=>ground(x,y,level[1]-.33));
      const ring=Array.from({length:n},(_,i)=>i);
      g.mesh([...bottom,...top],[ring.slice().reverse(),ring.map(i=>i+n),...ring.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],'program','Street retail beside the public passage',4);
    }
    retailField([[649,662],[806,662],[806,730],[829,730],[829,794],[784,794],[784,879],[737,879],[737,1098],[674,1098],[649,1050]]);
    retailField([[737,879],[784,879],[784,843],[900,843],[900,1098],[737,1098]]);
    retailField([[970,947],[1057,947],[1057,1098],[970,1098]]);
    // A-623.0 controls the rise; these stations sample its upper line at
    // the toe, changes in grade and the eastern landing. LV2 controls width.
    const entryProfile=[[634,0],[663,0],[717,.46],[786,1.14],[852,1.94],[908,2.54],[973,3.34],[1046,4.20],[1097,4.74],[1123,5.01],[1148,level[1]],[1152,level[1]]];
    const laneNorth=663,laneSouth=715;
    for(let i=1;i<entryProfile.length;i++){
      const [x0,z0]=entryProfile[i-1],[x1,z1]=entryProfile[i];
      const deck=[pt(x0,laneNorth,z0),pt(x0,laneSouth,z0),pt(x1,laneSouth,z1),pt(x1,laneNorth,z1)];
      const underside=deck.map(([x,y,z])=>[x,y,z-.25]);
      g.mesh([...deck,...underside],[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],'plate','Alton Road entry ramp to Level 2',3,{closed:true});
    }
    function ramp(x,from,to,z0,z1){
      rampPlate([pt(x[0],from,z0),pt(x[1],from,z0),pt(x[1],to,z1),pt(x[0],to,z1)],'Continuous interlevel parking ramp');
    }
    function turningDeck(y0,y1,westLevel,eastLevel,name){
      // Opposite N–S sections cut the two ramp mouths at different elevations.
      // The turn is level at each rectangular mouth; the crossfall connects them.
      for(const [a,b,za,zb] of [[west[0],west[1],westLevel,westLevel],
        [west[1],east[0],westLevel,eastLevel],[east[0],east[1],eastLevel,eastLevel]])
        rampPlate([pt(a,y0,za),pt(b,y0,zb),pt(b,y1,zb),pt(a,y1,za)],name);
    }
    const lowerWest=8.32,lowerEast=9.55,upperWest=20.95,upperEast=21.85;
    ramp(west,north,south,level[1],lowerWest);
    turningDeck(south,1101,lowerWest,lowerEast,'Level two mezzanine turning deck');
    ramp(east,south,north,lowerEast,level[2]);
    ramp(west,south,north,level[2],level[3]);
    ramp(west,south,north,level[3],level[4]);
    ramp(west,south,north,level[4],upperWest);
    turningDeck(695,north,upperWest,upperEast,'Level five mezzanine turning deck');
    ramp(east,north,south,upperEast,level[5]);
    ramp(east,north,south,level[5],level[6]);
    // The fifth-floor retail island has a skew east edge and a separate
    // ceiling. The high event level and lower levels remain open here.
    const shop=[[645,828],[774,828],[746,991],[645,991]],shopTop=level[4]+3.96;
    g.face(shop.map(([x,y])=>pt(x,y,shopTop)),'plate','Roof of fifth-floor retail island',4);
    for(let i=0;i<shop.length;i++)g.beam(pt(...shop[i],level[4]),pt(...shop[i],shopTop),.16,.18,'secondary','Glazed shop perimeter mullion',3);
    g.zone(pt(698,908,(level[4]+shopTop)/2),[8.9,14.5,shopTop-level[4]-.15],'Fifth-floor retail island');
    // Original EW-621 shows the private terrace below the thin upper roof,
    // descending from the west before flattening at the residence.
    const westEdge=665,knee=886,eastEdge=1170;
    rampPlate([pt(westEdge,693,37.17),pt(knee,693,garden),pt(knee,996,garden),pt(westEdge,996,37.17)],'Private terrace above the high parking floor');
    levelPlate(gardenPlate,garden,4,'Private terrace above the high parking floor');
    const home=[[723,702],[1128,702],[1128,735],[1168,724],[1168,850],[1060,803],[723,849]];
    const floorAt=x=>x>knee?garden:37.17+(garden-37.17)*(x-westEdge)/(knee-westEdge);
    for(let i=0;i<home.length;i++){
      const a=home[i],b=home[(i+1)%home.length];
      g.face([pt(...a,floorAt(a[0])),pt(...b,floorAt(b[0])),pt(...b,level[7]-.18),pt(...a,level[7]-.18)],'secondary','Penthouse outline from level 7 mezzanine',4);
    }
    g.zone(pt(984,761,35.77),[27.0,6.8,2.85],'Private roof residence');
    // Measured rectangular cut footprints on the ten registered architect plans.
    // Each row is one station from north to south; entries are [x, y, width, depth] in metres.
    // Some cuts intercept two arms. A blank records a masked or absent support on that drawing.
    const bladeSections = {
      A1: [
        [[4.96,48.05,0.65,0.47],[4.91,43.02,0.92,0.38]],
        [[4.87,47.21,0.55,1.03],[4.87,43.31,0.55,1.13]],
        [[4.91,44.25,0.55,2.44]],
        [[4.96,44.9,0.46,3.2]],
        [[4.96,44.62,0.46,2.63]],
        [[4.96,44.76,0.46,2.91]],
        [[4.96,44.2,0.46,1.41]],
        [[4.96,44.62,0.46,2.63]],
        [[4.96,43.92,0.46,2.16]],
        [[4.96,46.03,0.46,1.13]]
      ],
      B1: [
        [[15.59,48.05,0.65,0.47],[15.54,43.02,0.92,0.38]],
        [[15.54,47.21,0.46,1.03],[15.54,43.35,0.46,1.03]],
        [[15.49,44.25,0.46,2.44]],
        [[15.54,44.9,0.37,3.2]],
        [[15.54,44.62,0.37,2.63]],
        [[15.59,44.76,0.46,2.91]],
        [[15.54,44.2,0.37,1.41]],
        [[15.54,44.62,0.37,2.63]],
        [[15.54,43.92,0.55,2.16]],
        [[15.59,46.03,0.46,1.13]]
      ],
      C1: [
        [[24.83,48.1,0.65,0.38]],
        [[24.83,47.21,0.55,1.03],[24.83,43.31,0.55,1.13]],
        [[24.78,44.25,0.55,2.44]],
        [[24.73,44.9,0.46,3.2]],
        [[24.73,44.62,0.46,2.63]],
        [[24.73,44.06,0.46,1.32]],
        [[24.73,44.48,0.46,1.79]],
        [[24.73,44.62,0.46,2.63]],
        [[24.73,43.92,0.46,2.16]],
        [[24.73,46.03,0.46,1.13]]
      ],
      D1: [
        [],
        [[31.11,42.93,0.55,1.13]],
        [[31.06,43.31,0.55,2.07]],
        [[31.02,44.9,0.46,3.2]],
        [[31.02,44.62,0.46,2.63]],
        [[31.02,44.06,0.46,1.32]],
        [[31.02,44.43,0.46,1.69]],
        [[31.02,44.62,0.46,2.63]],
        [[31.02,44.25,0.46,1.5]],
        [[31.06,46.03,0.55,1.13]]
      ],
      E1: [
        [[39.93,43.02,2.03,0.38]],
        [[40.07,42.93,0.55,1.13]],
        [[39.93,43.31,0.55,2.07]],
        [[39.93,44.9,0.37,3.2]],
        [[39.98,44.62,0.46,2.63]],
        [[39.98,44.06,0.46,1.32]],
        [[39.98,44.43,0.46,1.69]],
        [[39.93,44.62,0.37,2.63]],
        [[39.89,44.25,0.46,1.5]],
        [[39.93,46.03,0.55,1.13]]
      ],
      F1: [
        [],
        [[49.31,42.93,0.55,1.13]],
        [[49.17,43.31,0.55,2.07]],
        [[49.13,44.9,0.46,3.2]],
        [[49.17,44.62,0.37,2.63]],
        [[49.13,44.76,0.46,2.91]],
        [[49.13,44.2,0.46,1.41]],
        [[49.17,44.62,0.37,2.63]],
        [[49.17,44.25,0.55,1.5]],
        [[49.22,46.03,0.46,1.13]]
      ],
      A2: [
        [[4.96,33.48,0.65,0.66]],
        [[4.59,33.53,2.22,0.56]],
        [[3.2,33.53,1.02,0.56],[6.39,33.53,0.92,0.56]],
        [[2.93,33.58,0.46,1.41],[6.62,33.53,0.46,1.5]],
        [[2.93,33.58,0.46,2.35],[6.62,33.53,0.46,1.5]],
        [[3.34,33.58,0.92,0.47],[6.44,33.58,0.83,0.47]],
        [[5.1,33.58,1.48,0.47]],
        [[5.14,33.58,1.57,0.47]],
        [[5.42,33.58,2.13,0.47]],
        [[3.48,33.58,1.02,0.47]]
      ],
      B2: [
        [[15.59,32.87,0.46,0.94]],
        [[15.49,32.87,0.55,1.69]],
        [[15.45,32.4,0.55,2.63]],
        [[15.54,33.01,0.55,1.97]],
        [[15.59,32.97,0.46,2.07]],
        [[15.59,33.11,0.46,1.79]],
        [[15.54,33.48,0.37,2.54]],
        [[15.54,33.01,0.37,1.97]],
        [[15.54,33.06,0.55,1.69]],
        []
      ],
      C2: [
        [],
        [[24.83,32.83,0.55,1.22]],
        [[24.78,32.35,0.55,2.16]],
        [[24.73,32.97,0.46,1.5]],
        [[24.73,32.97,0.46,1.5]],
        [[24.73,32.87,0.46,1.13]],
        [[24.73,32.45,0.46,1.97]],
        [[24.73,32.97,0.46,1.5]],
        [[24.73,33.2,0.46,1.41]],
        []
      ],
      D2: [
        [],
        [[31.11,33.11,0.55,1.22]],
        [[31.06,33.58,0.55,2.16]],
        [[31.02,32.97,0.46,1.5]],
        [[31.02,32.97,0.46,1.5]],
        [[31.02,33.3,0.46,1.41]],
        [[31.02,33.11,0.46,1.22]],
        [[31.02,32.97,0.46,1.5]],
        [[31.02,33.34,0.46,1.13]],
        []
      ],
      E2: [
        [],
        [[40.07,33.11,0.55,1.79]],
        [[40.03,33.53,0.55,2.63]],
        [[39.93,33.01,0.37,1.97]],
        [[39.98,33.01,0.46,1.97]],
        [[39.98,32.92,0.46,1.79]],
        [[39.98,32.45,0.46,2.54]],
        [[39.98,33.01,0.46,1.97]],
        [[39.89,33.62,0.46,1.13]],
        []
      ],
      F2: [
        [[49.36,32.97,0.37,0.94]],
        [[49.31,33.11,0.55,1.22]],
        [[49.17,33.58,0.55,2.16]],
        [[49.13,32.97,0.46,1.5]],
        [[49.17,32.97,0.37,1.5]],
        [[49.13,33.15,0.46,1.13]],
        [[49.13,33.53,0.46,2.07]],
        [[49.13,32.97,0.46,1.5]],
        [[49.17,33.2,0.55,1.41]],
        []
      ],
      A3: [
        [[4.96,24.46,0.65,0.66]],
        [[3.94,24.51,4.62,0.56]],
        [[4.68,24.55,2.86,0.47]],
        [[4.96,24.55,1.94,0.47]],
        [[4.96,24.55,0.46,1.41]],
        [[4.96,24.6,0.46,2.07]],
        [[4.96,24.55,0.46,3.29]],
        [[4.96,24.55,1.39,0.47]],
        [[4.64,24.55,0.55,1.41]],
        [[3.16,24.6,0.55,4.14]]
      ],
      B3: [
        [[15.59,24.79,0.46,0.94]],
        [[15.49,24.84,0.55,1.22]],
        [[15.45,24.88,0.55,1.69]],
        [[15.49,24.88,0.46,1.5]],
        [[15.59,24.84,0.46,1.41]],
        [[15.59,24.88,0.46,1.69]],
        [[15.54,24.88,0.37,1.13]],
        [[15.54,24.84,0.37,1.41]],
        [[15.54,24.88,0.55,1.32]],
        []
      ],
      C3: [
        [],
        [],
        [[24.73,28.45,0.46,0.94],[24.73,21.26,0.46,0.85]],
        [[24.73,28.45,0.46,0.94],[24.73,22.44,0.46,3.2]],
        [[24.73,27.37,0.46,3.1],[24.73,21.31,0.46,0.94]],
        [[24.78,24.88,0.55,8.08]],
        [[24.78,24.88,0.55,8.08]],
        [[24.73,24.88,0.46,8.08]],
        [[24.73,24.88,0.46,8.08]],
        []
      ],
      E3: [
        [[40.07,24.79,0.46,0.94]],
        [[40.07,24.84,0.55,1.22]],
        [[40.03,24.88,0.55,1.69]],
        [[39.93,24.88,0.37,1.5]],
        [[39.98,24.84,0.46,1.41]],
        [[39.98,24.88,0.46,1.69]],
        [[39.93,24.84,0.37,1.22]],
        [[39.1,26.95,0.74,1.13]],
        [[39.93,24.84,0.55,1.22]],
        []
      ],
      F3: [
        [[49.36,24.79,0.37,0.94]],
        [[49.31,24.84,0.55,1.22]],
        [[49.17,24.88,0.55,1.69]],
        [[49.13,24.84,0.46,1.41]],
        [[49.17,24.84,0.37,1.41]],
        [[49.13,24.88,0.46,1.13]],
        [[49.13,24.88,0.46,1.69]],
        [[49.13,24.88,0.46,1.5]],
        [[49.17,24.84,0.55,1.22]],
        []
      ],
      A4: [
        [[4.96,16.05,0.65,0.75]],
        [[4.59,16.14,2.22,0.56]],
        [[3.2,16.14,1.02,0.56],[6.39,16.14,0.92,0.56]],
        [[6.62,16.19,0.46,1.6],[2.93,16.19,0.46,1.41]],
        [[2.93,16.19,0.46,2.35],[6.62,16.19,0.46,1.6]],
        [[3.34,16.19,0.92,0.47],[6.48,16.19,0.92,0.47]],
        [[5.1,16.19,1.48,0.47]],
        [[5.14,16.19,1.57,0.47]],
        [[5.1,16.19,1.48,0.47]],
        [[3.48,16.19,1.02,0.47]]
      ],
      B4: [
        [[15.59,16.66,0.46,1.03]],
        [[15.49,16.56,0.55,1.79]],
        [[15.45,16.19,0.55,2.73]],
        [[15.59,16.75,0.46,1.97]],
        [[15.59,16.75,0.46,1.97]],
        [[15.59,16.7,0.46,1.69]],
        [[15.54,16.23,0.55,2.63]],
        [[15.54,16.75,0.37,1.97]],
        [[15.54,17.03,0.55,2.16]],
        [[15.59,15.01,0.46,1.13]]
      ],
      C4: [
        [],
        [],
        [[24.73,17.36,0.46,2.07]],
        [[24.73,16.75,0.46,1.6]],
        [[24.73,16.75,0.46,1.6]],
        [[24.73,16.66,0.46,1.22]],
        [[24.73,16.19,0.46,1.97]],
        [[24.73,16.75,0.46,1.6]],
        [[24.73,16.7,0.46,1.5]],
        [[24.73,15.01,0.46,1.13]]
      ],
      D4: [
        [],
        [[31.11,16.42,0.55,1.5]],
        [[31.06,16.56,0.55,1.22]],
        [[31.02,16.75,0.46,1.6]],
        [[31.02,16.75,0.46,1.6]],
        [[31.02,16.66,0.46,1.22]],
        [[31.02,16.19,0.46,1.97]],
        [[31.02,16.75,0.46,1.6]],
        [[31.02,16.7,0.46,1.5]],
        [[31.06,15.01,0.55,1.13]]
      ],
      E4: [
        [[40.07,16.61,0.46,0.94]],
        [[40.07,16.75,0.55,1.79]],
        [[40.03,17.31,0.55,2.73]],
        [[39.93,16.75,0.37,1.97]],
        [[39.98,16.75,0.46,1.97]],
        [[39.98,16.89,0.46,1.69]],
        [[39.98,17.27,0.46,2.63]],
        [[39.98,16.75,0.46,1.97]],
        [[39.89,16.7,0.46,1.5]],
        [[39.93,15.01,0.55,1.13]]
      ],
      F4: [
        [[49.36,16.61,0.37,0.94]],
        [[49.31,16.56,0.55,1.22]],
        [[49.17,16.14,0.55,2.07]],
        [[49.13,16.75,0.46,1.6]],
        [[49.17,16.75,0.37,1.6]],
        [[49.13,16.94,0.46,1.22]],
        [[49.13,17.31,0.46,1.97]],
        [[49.13,16.75,0.46,1.6]],
        [[49.17,17.03,0.55,2.16]],
        [[49.22,15.01,0.46,1.13]]
      ],
      A5: [
        [[4.96,5.33,0.65,0.75]],
        [[4.87,4.16,0.55,3.85]],
        [[4.91,5.28,0.55,1.6]],
        [[4.96,4.95,0.46,2.63]],
        [[4.96,4.67,0.46,3.2]],
        [[4.96,5.42,0.46,1.5]],
        [[4.96,4.86,0.46,3.01]],
        [[4.96,4.67,0.46,3.2]],
        [[4.96,5.38,0.46,1.22]],
        [[4.96,4.62,0.46,2.73]]
      ],
      B5: [
        [[15.59,5.28,0.46,1.03]],
        [[15.49,4.16,0.55,3.85]],
        [[15.49,5.28,0.65,1.6]],
        [[15.54,4.95,0.37,2.63]],
        [[15.54,4.67,0.37,3.2]],
        [[15.59,5.52,0.46,1.69]],
        [[15.54,5.47,0.37,1.22]],
        [[15.54,4.67,0.37,3.2]],
        [[15.54,5.47,0.55,1.41]],
        [[15.59,3.78,0.46,1.03]]
      ],
      C5: [
        [[24.27,5.33,0.65,0.75]],
        [[24.36,5.38,0.55,1.22]],
        [[24.69,5.09,0.55,1.79]],
        [[24.73,4.95,0.46,2.63]],
        [[24.73,4.67,0.46,3.2]],
        [[24.73,5.52,0.46,1.69]],
        [[24.73,5.47,0.46,1.22]],
        [[24.73,4.67,0.46,3.2]],
        [[24.78,5.0,1.48,0.47]],
        [[24.78,3.5,4.07,0.47]]
      ],
      D5: [
        [[31.71,5.33,0.74,0.75]],
        [[31.57,5.38,0.55,1.22]],
        [[31.06,5.09,0.55,1.79]],
        [[31.02,4.95,0.46,2.63]],
        [[31.02,4.67,0.46,3.2]],
        [[31.02,5.52,0.46,1.69]],
        [[31.02,5.47,0.46,1.22]],
        [[31.02,4.67,0.46,3.2]],
        [[31.02,5.47,0.46,1.41]],
        [[31.06,3.78,0.55,1.03]]
      ],
      E5: [
        [[40.07,5.33,0.46,0.94]],
        [[40.07,5.38,0.55,1.22]],
        [[39.93,5.09,0.55,1.79]],
        [[39.93,4.95,0.37,2.63]],
        [[39.98,4.67,0.46,3.2]],
        [[39.98,5.52,0.46,1.69]],
        [[39.93,5.47,0.37,1.22]],
        [[39.93,4.67,0.37,3.2]],
        [[39.89,5.47,0.46,1.41]],
        [[39.93,3.78,0.55,1.03]]
      ],
      F5: [
        [[49.36,5.33,0.37,0.94]],
        [[49.31,4.2,0.55,3.95]],
        [[49.17,5.28,0.55,1.6]],
        [[49.13,4.95,0.46,2.63]],
        [[49.17,4.67,0.37,3.2]],
        [[49.13,5.42,0.46,1.5]],
        [[49.13,4.86,0.46,3.01]],
        [[49.17,4.67,0.37,3.2]],
        [[49.17,5.38,0.55,1.22]],
        [[49.22,4.62,0.46,2.73]]
      ],
    };
    const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
    function corners(section,z){
      const [x,y,w,d]=section;
      return [[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]];
    }
    function segment(lower,upper,z0,z1,name){
      g.mesh([...corners(lower,z0),...corners(upper,z1)],faces,'support',name,2,{closed:true});
    }
    function interpolate(a,b,t){
      return a.map((v,i)=>i<2?v+t*(b[i]-v):Math.max(.34,v+t*(b[i]-v)));
    }
    function divided(section,axis){
      const half=section[axis+2]/2;
      return [-1,1].map(sign=>{
        const part=[...section];
        part[axis]+=sign*half/2;
        part[axis+2]=half;
        return part;
      });
    }
    function pairs(low,high){
      if(low.length===1 && high.length===1)return [[low[0],high[0]]];
      const forks=low.length===2?low:high;
      const axis=Math.abs(forks[0][0]-forks[1][0])>Math.abs(forks[0][1]-forks[1][1])?0:1;
      const sort=items=>[...items].sort((a,b)=>a[axis]-b[axis]);
      const a=low.length===2?sort(low):divided(low[0],axis);
      const b=high.length===2?sort(high):divided(high[0],axis);
      return a.map((x,i)=>[x,b[i]]);
    }
    // A record is a horizontal slice of the blade field, not a new floor.
    // Within tall parking intervals the published mezzanine plans provide
    // an independent slice. The plane of each architectural plan is estimated.
    const cuts=[
      [1,level[1]+1.1],[2,level[1]+4.25],
      [3,level[2]+1.1],[4,level[3]+1.1],
      [5,level[4]+1.1],[6,level[4]+4.1],
      [7,level[5]+1.1],[8,level[6]+1.1],[9,34.65]
    ];
    for(const [station,samples] of Object.entries(bladeSections)){
      const grade=samples[0];
      for(const [x,y,w,d] of grade){
        if(station[0]==='A' && Math.abs(w-d)<.12){
          const ring=z=>Array.from({length:16},(_,i)=>{
            const angle=i*Math.PI/8;
            return [x+.5*w*Math.cos(angle),y+.5*d*Math.sin(angle),z];
          });
          const ends=Array.from({length:16},(_,i)=>i);
          g.mesh([...ring(0),...ring(level[1]-thickness)],[ends.slice().reverse(),ends.map(i=>16+i),...ends.map(i=>[i,(i+1)%16,(i+1)%16+16,i+16])],'support','Circular street-level concrete column',1,{closed:true});
        }else segment([x,y,w,d],[x,y,w,d],0,level[1]-thickness,'Ground-floor plan support');
      }
      const measured=cuts.filter(([i])=>samples[i].length);
      if(!measured.length)continue;
      const last=measured.at(-1);
      // A–621 cuts the strip in the plane of the western broad blades.
      // At A2 and A4 the registered plans confirm matching forks below Level 7.
      // Trace the solid between the two profile lines, including each re-entrant fork.
      const westPair=station==='A2'||station==='A4';
      const sectionY=westPair?samples[1][0][1]:null;
      function sectionBlade(profile,za,zb){
        const width=.48;
        const outline=profile.map(([px,t])=>[4.96+(px-66)*.0924,za+t*(zb-za)]);
        const n=outline.length,idx=outline.map((_,i)=>i);
        const points=[-.5,.5].flatMap(side=>outline.map(([x,z])=>[x,sectionY+side*width,z]));
        const sides=idx.map((i)=>[i,(i+1)%n,(i+1)%n+n,i+n]);
        g.mesh(points,[idx,idx.map(i=>i+n).reverse(),...sides],'support','Plan-traced concrete blade',2);
      }
      function sampleAt(z){
        let index=measured.findIndex(r=>r[1]>=z);
        if(index===0)return samples[measured[0][0]];
        if(index<0&&last[0]<9)return samples[last[0]];
        if(index<0)index=measured.length-1;
        const [i,za]=measured[index-1],[j,zb]=measured[index];
        const t=(z-za)/(zb-za);
        if(t<.00001)return samples[i];
        if(Math.abs(t-1)<.00001)return samples[j];
        return pairs(samples[i],samples[j]).map(([a,b])=>interpolate(a,b,t));
      }
      function castStorey(z0,z1,name){
        if(z1-z0<.04)return;
        const stations=[z0,...measured.map(r=>r[1]).filter(z=>z>z0+.001&&z<z1-.001),z1];
        let profiles=stations.map(sampleAt);
        if(profiles.some(row=>row.length===2)){
          const fork=profiles.find(row=>row.length===2);
          const axis=Math.abs(fork[0][0]-fork[1][0])>Math.abs(fork[0][1]-fork[1][1])?0:1;
          profiles=profiles.map(row=>(row.length===1?divided(row[0],axis):[...row]).sort((a,b)=>a[axis]-b[axis]));
        }
        for(let arm=0;arm<profiles[0].length;arm++){
          const verts=profiles.flatMap((row,i)=>corners(row[arm],stations[i]));
          const n=verts.length,faces=[[3,2,1,0],[n-4,n-3,n-2,n-1]];
          for(let start=0;start<n-4;start+=4)for(let k=0;k<4;k++)
            faces.push([start+k,start+(k+1)%4,start+4+(k+1)%4,start+4+k]);
          g.mesh(verts,faces,'support',name,2);
        }
      }
      for(let j=1;j<7;j++){
        const z0=level[j],z1=level[j+1]-thickness;
        if(westPair&&j<=5){
          if(j===1)sectionBlade([[55,0],[76,0],[94,1],[85,1],[68,.29],[51,1],[42,1]],z0,z1);
          if(j===2||j===3){
            sectionBlade([[42,0],[51,0],[51,1],[42,1]],z0,z1);
            sectionBlade([[85,0],[94,0],[94,1],[85,1]],z0,z1);
          }
          if(j===4)sectionBlade([[40,0],[51,0],[71,.74],[82,0],[94,0],[78,1],[69,1]],z0,z1);
          if(j===5)sectionBlade([[67,0],[80,0],[80,1],[59,1]],z0,z1);
          continue;
        }
        if(j<6){castStorey(z0,z1,'Plan-traced concrete blade');continue;}
        if(station==='A2'){
          // The shorter east arm stops under the inclined garden. The west arm reaches the high roof.
          sectionBlade([[65,0],[80,0],[52,1],[39,1]],z0,z1);
          const x=4.96+(93-66)*.0924;
          const sheetX=674.5+(x-4.96)/.0924;
          const seat=floorAt(sheetX)-thickness;
          sectionBlade([[77,.02],[80,0],[101,1],[90,1]],z0,seat);
          continue;
        }
        if(last[0]===9){castStorey(z0,z1,'Plan-traced upper blade to roof');continue;}
        // The private mezzanine has openings and a west ramped garden soffit.
        // Terminate only on the portion actually above this station.
        const p=samples[last[0]][0],sx=674.5+(p[0]-4.96)/.0924,sy=1119-(p[1]-5.33)/.094;
        if(sx>=665&&sx<=1170&&sy>=693&&sy<=996)
          castStorey(z0,floorAt(sx)-thickness,'Blade below residential terrace');
      }
    }
  }
};
