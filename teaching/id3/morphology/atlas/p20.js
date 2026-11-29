window.ATLAS[20] = {
  name:"New Museum", architect:"SANAA with Gensler, Guy Nordenson and Associates, Sasaki and Partners, and Simpson Gumpertz & Heger",location:"New York, New York, USA",material:"Steel",
  summary:"Seven offset boxes bring daylight into stacked galleries. Their working structure is a set of storey-deep perimeter trusses that redirect forces where the walls above and below no longer align.",
  scaleNote:"Original SANAA building completed in 2007. The core, seven exterior volumes and selected wall transfers are shown. The upper volumes shift along a single axis at most interfaces. At the third-floor gallery, the setback opens skylight strips on two sides. Truss panels and individual offsets are schematic. They are not a one-to-one count of occupied floors. The basement hall and floor plates within the upper envelopes follow the west–east section. The later adjoining extension is outside this model.",
  sourceNotes:["The framing studies from Guy Nordenson and Associates show changing truss layouts around the exterior. The continuous vertical structure is the steel elevator core.","The course Metals in Construction article, pp. 20–25, documents wide-flange chords and posts, hollow-section diagonals, and two plate shear panels at narrow bays between floors four and five. The plate exceptions are described in the reading. Their precise locations are omitted from the geometry."],
  references:[{title:"Course framing studies, construction photos and readings",url:"https://drive.google.com/drive/folders/16_rczVlT-6lWhEBJdFHEPF5gqPP423Y7"},{title:"Guy Nordenson and Associates · New Museum",url:"https://www.nordenson.com/archive/new-museum-of-contemporary-art"},{title:"Architectural Record · Behind SANAA’s Illusion of Weightlessness",url:"https://www.architecturalrecord.com/articles/6692-behind-sanaas-illusion-of-weightlessness"}],
  chapters:[
    {title:"One gallery per spatial demand",body:"The Bowery entrance, galleries, teaching spaces and event spaces ask for different clear heights and widths. Seven exterior volumes organise the building around an elevator core. Some boxes contain more than one level. Thin openings along selected setbacks admit light.",look:"Compare the plate of a middle gallery with the plate immediately above it. Which uncovered strip could admit top light?",source:"AD Classics_ New Museum _ SANAA _ ArchDaily.pdf · framing studies GIF.2 and GIF.4"},
    {title:"Use the wall depth as a truss",body:"Wide-flange chords and posts and hollow-section diagonals make the exterior wall work as a storey-deep truss. Reinforced connections move forces across selected skylight gaps. The off-centre elevator core is steel-framed and remains vertically continuous.",look:"Select a perimeter diagonal and trace its ends to the chords. Compare that path with a vertical corner of the elevator core.",source:"New.Museum_Metals.In.Construction_F2007.pdf, pp. 22–25"},
    {title:"Truss panel, narrow panel, corner",body:"A diagonalised wall panel, a tight bay and a turning corner are three members of the bay family. At two narrow fourth-to-fifth-floor bays the engineers used steel plate shear panels because the available width was unsuitable for effective diagonals.",look:"Use the engineer’s article to compare the two narrow plate bays with a wider diagonalised bay. Why does the available width change the choice?",source:"New.Museum_Metals.In.Construction_F2007.pdf, pp. 22–23 · New.Museum_Arch.Record_3.16.08_2.png"},
    {title:"Transfer at the setback",body:"A shifted perimeter interrupts a vertical load path. Storey-deep trusses wrap around the east and west façades and carry forces along a wall and around corners. They provide the setback transfers and most of the lateral resistance. At the third floor the core and tie-truss walls anchor the cantilevered street face.",look:"Start at an offset corner. Mark the first point where a line straight down would miss the wall beneath.",source:"New.Museum.Guy.Nordenson_Steel.Framing.GIF.1–6.png · Guy Nordenson and Associates"},
    {title:"Use the shift twice",body:"Moving a box creates a floating edge on one side and exposes part of the roof below on another. Selected setbacks bring top light into galleries. At the street the steel arrangement allows the storefront to stay open while the volumes above carry substantial loads.",look:"Rotate around a single setback. Identify a projecting corner, a recessed edge and the space reached by the resulting opening.",source:"New.Museum_Arch.Record_3.16.08_1.png · New.Museum_Metals.In.Construction_F2007.pdf, pp. 20–23"},
    {title:"Model the joint before the skin",body:"Construction photos reveal deck framing inside the trussed perimeter. The published connection photograph brings wide flanges, hollow diagonals and gusset plates together. In a study model, assemble each wall truss flat, connect its corner to the adjoining face and test the offset before applying the skin.",look:"At the indicated node, identify a web, chord and connector. Which component links the two wall planes at the corner?",source:"New.Museum_Metals.In.Construction_F2007.pdf, pp. 22–25 · New.Musuem.Guy.Nordenson_Construction.Photo_Flr.Decks.png"}
  ],
  focus:{bay:[5,0,14,14],joint:[-3.8,-.875,17,3.25]},
  callouts:[
    {at:[7,1,13.5],chapter:0,title:"Clear gallery interior",body:"Deep perimeter framing helps keep columns out of this room."},
    {at:[-1.4,-8.8,29.5],chapter:1,title:"Steel core",body:"Its vertical framing continues through successive shifts."},
    {at:[-3.8,1,14],chapter:2,title:"Gallery floor bay",body:"The selected gallery beams span between the steel core and the trussed perimeter. Trace the separate bearing at each end of one beam."},
    {at:[-3.8,-12.75,17],chapter:3,title:"Turning corner",body:"A truss can carry load around the corner where box edges change alignment."},
    {at:[-3.8,-.875,17],chapter:5,title:"Wall-truss node",body:"A hollow-section web meets the chords through a connection within the thin wall profile."},
    {at:[-5.2,3.5,11.1],chapter:4,title:"Setback strip",body:"Compare the edges of two plates to find an opportunity for a skylight."}
  ],
  build(model){
    // Paper-plan coordinates increase toward the north. With +Y east, model north is −X.
    // The Bowery follows the older street grid. Its front edge is oblique
    // in plan while the rear wall stays parallel to the gallery partition.
    const toModel=([north,y,z])=>{
      const x=-north,front=Math.min(1,Math.max(0,(-7-y)/1.5));
      return [x,y+(x-3.65)*.098*front,z];
    };
    function box(c,d,role,name,stage){
      const pts=[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1],[-1,-1,1],[-1,1,1],[1,1,1],[1,-1,1]].map(s=>toModel(c.map((v,k)=>v+s[k]*d[k]/2)));
      const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
      model.mesh(pts,faces,role,name,stage,{convexSolid:true});
    }
    const g={
      beam(a,b,...args){model.beam(toModel(a),toModel(b),...args);},
      box,
      face(points,...args){model.face(points.map(toModel).reverse(),...args);},
      zone(c,d,name){box(c,d,'program',name,4);}
    };
    // Each row gives edges in plan and the lower/upper limits of one exterior box.
    // Display coordinates are proportional to the west–east execution section.
    // The common lift line registers the separately printed floor plans.
    const boxes=[
      [-13.7,6.4,-14.95,17.35,0,5.1],[-13.7,6.4,-14.95,10.9,5.1,11.0],
      [-13.7,3.8,-12.75,11.0,11.0,17.0],[-13.7,3.8,-10.3,10.0,17.0,24.5],
      [-12.8,5.8,-10.3,10.0,24.5,33.25],[-11.5,5.8,-10.3,8.5,33.25,41.6],
      [-9.2,5.5,-8.5,7,41.6,52.4]
    ];
    const liftX=[-.95,1.4], liftY=[-8.8,7.9];
    const coreLevels=[-6.3,0,5.1,11,17,24.5,29.5,33.25,37.55,41.6];

    for(let j=0;j<coreLevels.length-1;j++){
      const z=coreLevels[j],h=coreLevels[j+1];
      // Separate at actual levels for the assembly reader. Segments share
      // exactly the same column axis and touch across each level plane.
      for(const x of liftX)for(const y of liftY)
        g.beam([x,y,z],[x,y,h],.23,.3,"core","Continuous steel elevator-core column",1);
      for(const y of liftY)g.beam([liftX[0],y,h],[liftX[1],y,h],.21,.29,"core","Core ring beam",2);
      // Segment the continuous core edge at the gallery bay limits so the
      // single-bay study retains the bearing lines beside its shaft opening.
      const stations=h===17?[liftY[0],-6.8125,-.875,liftY[1]]:liftY;
      for(const x of liftX){
        for(let k=1;k<stations.length;k++)g.beam([x,stations[k-1],h],[x,stations[k],h],.21,.29,"core","Core ring beam",2);
      }
      // Only the core zone is established by the architectural section.
    }
    function splitDeck(x1,x2,y1,y2,z,name){
      // The continuous vertical circulation must stay open at every level.
      const [a,b]=liftX,[c,d]=liftY;
      for(const [xx,XX,yy,YY] of [[x1,a,y1,y2],[b,x2,y1,y2],[a,b,y1,c],[a,b,d,y2]]){
        if(XX-xx<=.01 || YY-yy<=.01)continue;
        const slices=[yy,...(Math.abs(z-17.06)<.0001?[-6.8125,-.875].filter(y=>y>yy && y<YY):[]),YY];
        for(let i=1;i<slices.length;i++){
          const a=slices[i-1],b=slices[i];
          g.box([(xx+XX)/2,(a+b)/2,z],[XX-xx,b-a,.13],"plate",name,4);
        }
      }
    }
    g.box([-3.65,1.2,-6.43],[20.1,32.3,.26],"plate","Basement auditorium floor",1);
    for(const x of [-13.7,6.4])g.box([x,1.2,-3.22],[.28,32.3,6.44],"support","Basement perimeter wall",1);
    for(const y of [-14.95,17.35])g.box([-3.65,y,-3.22],[20.1,.28,6.44],"support","Basement perimeter wall",1);
    splitDeck(-13.7,6.4,-14.95,17.35,.065,"Lobby floor over basement hall");
    // The lower-ground plan places the theatre in the wide strip parallel to the
    // service core. Mechanical, clean room and storage occupy its two ends.
    const below=(u,v,z)=>[6.4-(u-66)*20.1/144,17.35-(v-595)*32.3/223,z];
    const partition=(u,v,U,V,name)=>{
      const a=below(u,v,-6.30),b=below(U,V,-6.30);
      g.box([(a[0]+b[0])/2,(a[1]+b[1])/2,-3.23],[Math.max(.14,Math.abs(b[0]-a[0])),Math.max(.14,Math.abs(b[1]-a[1])),6.14],"plate",name,4);
    };
    for(const seg of [[147,663,205,663],[205,663,205,768],[205,768,151,768],[147,663,147,687],[147,697,147,758],[151,768,151,758]])
      partition(...seg,"Basement theatre enclosure");
    for(const seg of [[102,626,205,626],[147,655,205,655],[102,628,102,651],[147,626,147,647],[70,778,127,778],[147,768,147,807]])
      partition(...seg,"Basement service and storage partition");
    const rear=below(149,668,0),front=below(204,768,0);
    g.zone([(rear[0]+front[0])/2,(rear[1]+front[1])/2,-3.18],[Math.abs(front[0]-rear[0]),Math.abs(front[1]-rear[1]),6.04],"Below-grade auditorium");
    // Read the entrance from the ground plan. The shop line and the gallery
    // screen are fit-out elements, separate from the structural core.
    const point=(u,v,z)=>[-(-6.4+(u-22)*20.1/218),17.35-(v-40)*32.3/325,z];
    const wall=(a,b,height,name)=>g.face([point(...a,.13),point(...b,.13),point(...b,height),point(...a,height)],"plate",name,4);
    wall([25,106],[235,106],4.9,"Rear ground-gallery enclosure");
    for(const [a,b] of [[[61,142],[62,359]],[[113,144],[113,280]],[[62,145],[114,145]],[[62,207],[112,207]],[[62,249],[112,249]],[[63,280],[113,280]]]){
      wall(a,b,4.8,"Ground-floor service and stair enclosure");
    }
    const shop=[[214,185],[190,191],[185,195],[184,201],[201,253],[203,263],[202,273],[195,291],[197,297],[202,300],[216,302]];
    for(let i=1;i<shop.length;i++)wall(shop[i-1],shop[i],1.45,"Low shop display, schematic");
    const frontLevel=-14.95;
    for(const [u,U] of [[22,191],[215,240]]){
      const a=point(u,0,0)[0],b=point(U,0,0)[0];
      g.face([[a,frontLevel,.13],[b,frontLevel,.13],[b,frontLevel,4.93],[a,frontLevel,4.93]],"plate","Bowery storefront beside entrance",4);
    }
    const sharedEdges=new Set(),sharedNodes=new Set();
    const pointKey=p=>p.map(v=>v.toFixed(4)).join(",");
    function edge(a,b,name){
      const key=[pointKey(a),pointKey(b)].sort().join("/");
      if(sharedEdges.has(key))return;
      sharedEdges.add(key);
      g.beam(a,b,.23,.42,"primary",name,2);
    }
    // Work in the wall elevation. Chords, posts and the central gusset
    // occupy their own material in the 203 mm thick structural wall.
    function clip(vertices,axis,bound,sign){
      const pieces=[];
      vertices.forEach((a,i)=>{
        const b=vertices[(i+1)%vertices.length],u=(a[axis]-bound)*sign,v=(b[axis]-bound)*sign;
        if(u>=0)pieces.push(a);
        if(u*v<0){const t=u/(u-v);pieces.push(a.map((n,j)=>n+(b[j]-n)*t));}
      });
      return pieces;
    }
    function removeZone(verts,box){
      let inside=verts;const outside=[];
      for(const [axis,at,dir] of [[0,box[0],1],[0,box[1],-1],[1,box[2],1],[1,box[3],-1]]){
        const strip=clip(inside,axis,at,-dir);
        if(strip.length>2)outside.push(strip);
        inside=clip(inside,axis,at,dir);if(inside.length<3)break;
      }
      return outside;
    }
    // Cope a meeting web to the face of one unbroken member. The narrow
    // tips at a post or a floor chord can touch before their axes meet.
    function cope(poly,prior){
      const signed=prior.reduce((n,a,i)=>{const b=prior[(i+1)%prior.length];return n+a[0]*b[1]-a[1]*b[0];},0);
      const sign=Math.sign(signed),result=[];let inside=poly;
      for(let i=0;i<prior.length;i++){
        const a=prior[i],b=prior[(i+1)%prior.length];
        const distance=p=>sign*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));
        const ins=[],out=[];
        inside.forEach((p,k)=>{
          const q=inside[(k+1)%inside.length],u=distance(p),v=distance(q);
          if(u>=-1e-9)ins.push(p);if(u<=1e-9)out.push(p);
          if(u*v< -1e-14){const t=u/(u-v),vtx=p.map((f,j)=>f+(q[j]-f)*t);ins.push(vtx);out.push(vtx);}
        });
        if(out.length>2)result.push(out);
        inside=ins;if(inside.length<3)break;
      }
      return result;
    }
    function wallBrace(x,a,b,depth,exclusions,earlier){
      const dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dy,dz);
      const uy=-dz*depth/(2*len),uz=dy*depth/(2*len);
      const poly=[[a[1]+uy,a[2]+uz],[a[1]-uy,a[2]-uz],[b[1]-uy,b[2]-uz],[b[1]+uy,b[2]+uz]];
      let pieces=[poly];
      for(const box of exclusions)pieces=pieces.flatMap(v=>removeZone(v,box));
      for(const prior of earlier)pieces=pieces.flatMap(v=>cope(v,prior));
      earlier.push(poly);
      for(const v of pieces){
        const area=v.reduce((sum,[y,z],i)=>{const n=v[(i+1)%v.length];return sum+y*n[1]-z*n[0];},0);
        if(Math.abs(area)<1e-7)continue;
        const n=v.length,cap=v.map((_,i)=>i),verts=[-.1015,.1015].flatMap(dx=>v.map(([y,z])=>toModel([x+dx,y,z])));
        model.mesh(verts,[cap.slice().reverse(),cap.map(i=>i+n),...cap.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],"brace","Hollow-section diagonal",2);
      }
    }
    function crossing(a,b,c,d){
      const dy=b[1]-a[1],dz=b[2]-a[2],dy2=d[1]-c[1],dz2=d[2]-c[2],den=dy*dz2-dz*dy2;
      if(Math.abs(den)<1e-6)return null;
      const yy=c[1]-a[1],zz=c[2]-a[2],t=(yy*dz2-zz*dy2)/den,u=(yy*dz-zz*dy)/den;
      return t>1e-5&&t<1-1e-5&&u>1e-5&&u<1-1e-5?[a[1]+dy*t,a[2]+dz*t]:null;
    }
    for(let k=0;k<boxes.length;k++){
      const [x1,x2,y1,y2,z,h]=boxes[k];
      // y runs from the Bowery storefront to the rear. Returns vary by level.
      const depth=y2-y1,width=x2-x1;
      if(k===6){
        for(const x of [x1,x2])for(const y of [y1,y2]){
          g.beam([x,y,z],[x,y,h],.14,.15,"secondary","Rooftop screen corner, schematic",3);
        }
        for(const zz of [z+5,h]){
          for(const x of [x1,x2])g.beam([x,y1,zz],[x,y2,zz],.16,.22,"secondary","Rooftop screen rail, schematic",3);
          for(const y of [y1,y2])g.beam([x1,y,zz],[x2,y,zz],.16,.22,"secondary","Rooftop screen rail, schematic",3);
        }
        g.zone([(x1+x2)/2,(y1+y2)/2,z+1.5],[width-.5,depth-.5,3],"Screened mechanical roof");
        continue;
      }
      // The engineer's rotating frame study distinguishes wide X panels,
      // chevrons and open fields on the two long faces. Stations and member
      // centre-lines below are read in proportion from those views.
      const lines=[0,.18,.25,.5,.68,.82,1];
      const south=[
        [[0,0,.18,1],[.18,0,0,1],[.82,1,1,0]],
        [[0,0,.18,1],[.18,1,.25,0],[.25,0,.5,1],[.5,1,.68,0],[.68,0,.82,1],[.82,1,1,0]],
        [[0,1,.18,0],[.18,0,.25,1],[.25,1,.5,0],[.25,0,.5,1],[.5,0,.68,1],[.68,1,.82,0],[.82,0,1,1]],
        [[0,0,.25,1],[0,1,.25,0],[.25,1,.68,0],[.25,0,.68,1],[.68,0,1,1]],
        [[0,0,.25,1],[0,1,.25,0],[.68,0,1,1],[.68,1,1,0]],
        [[.18,0,.82,1],[.18,1,.82,0]]
      ];
      const north=[
        [[.25,0,.68,1],[.25,1,.68,0]],
        [[0,0,.25,.45],[.25,.45,.68,1],[.25,1,.68,0]],
        [[.18,0,.5,1],[.25,1,.68,0]],
        [[.18,0,.68,1],[.18,1,.68,0],[.68,0,1,.54]],
        [[0,0,.25,.5],[.25,.5,.68,0],[.25,.5,.68,1],[.25,0,.68,.5],[.68,.5,1,0]],
        [[.18,0,.68,1],[.18,1,.68,0]]
      ];
      for(const side of [0,1]){
        const x=side?x2:x1;
        const post=(u,v)=>[x,y1+u*depth,z+(h-z)*v];
        const web=(side?north:south)[k];
        const anchors=web.flatMap(([u,,v])=>[u,v]);
        const panelLines=[...new Set([0,1,...(k===2?lines:[]),...anchors])].sort((a,b)=>a-b);
        for(let i=1;i<panelLines.length;i++)for(const level of [0,1]){
          edge(post(panelLines[i-1],level),post(panelLines[i],level),"Perimeter truss chord");
        }
        const mid=k===4?29.5:k===5?37.55:null;
        const yPosts=panelLines.map(u=>post(u,0)[1]);
        const zones=yPosts.map(y=>[y-.14,y+.14,z-.5,h+.5]);
        for(const zz of [z,h,...(mid?[mid]:[])])zones.push([y1-.5,y2+.5,zz-.21,zz+.21]);
        for(const y of yPosts)for(const [a,b] of mid?[[z+.21,mid-.21],[mid+.21,h-.21]]:[[z+.21,h-.21]])
          g.beam([x,y,a],[x,y,b],.24,.28,"primary","Storey-deep truss post",2);
        const members=web.map(([u,lo,v,hi])=>[post(u,lo),post(v,hi)]);
        const HSS=k===0?.203:k===1?.508:.28;
        for(let j=0;j<members.length;j++)for(let l=0;l<j;l++){
          const at=crossing(...members[j],...members[l]);
          if(!at)continue;
          const [y,zz]=at;
          if(yPosts.some(yy=>Math.abs(yy-y)<.32)||(mid&&Math.abs(mid-zz)<.42))continue;
          const pitch=([a,b])=>(b[2]-a[2])/(b[1]-a[1]);
          const m=pitch(members[j]),n=pitch(members[l]);
          const halfWidth=.08+HSS*(Math.hypot(1,m)+Math.hypot(1,n))/(2*Math.abs(m-n));
          const halfHeight=.08+Math.max(Math.abs(m),Math.abs(n))*halfWidth+HSS/2;
          zones.push([y-halfWidth,y+halfWidth,zz-halfHeight,zz+halfHeight]);
          g.box([x,y,zz],[.203,2*halfWidth,2*halfHeight],"joint","Wall-brace crossing gusset, schematic",2);
        }
        const earlier=[];
        for(const [a,b] of members){
          wallBrace(x,a,b,HSS,zones,earlier);
          for(const node of [a,b]){
            const key=pointKey(node);
            if(sharedNodes.has(key))continue;
            sharedNodes.add(key);
            // The gusset is shown on the wall face at the connection.
            const plateThickness=.032,chordHalfWidth=.23/2;
            g.box([node[0]+(side?1:-1)*(chordHalfWidth+plateThickness/2),node[1],node[2]],
              [plateThickness,.32,.49],"joint","Gusset interface, schematic",3);
          }
        }
        if(k===4 || k===5){
          const zMid=k===4?29.5:37.55;
          edge([x,y1,zMid],[x,y2,zMid],"Intermediate perimeter floor chord");
        }
      }
      for(const y of [y1,y2]){
        for(const e of [z,h])edge([x1,y,e],[x2,y,e],"Front or rear edge chord");
        if(k===0)continue;
        const rear=y===y2;
        // A local return illustrates corner transfer. The glazing at street level remains clear.
        const fromNorth=(k%2===0)===rear;
        const corner=fromNorth?x2:x1,tip=corner+(fromNorth?-1:1)*width*.3;
        g.beam([corner,y,z],[tip,y,h],.19,.24,"brace","Corner-return truss diagonal, schematic",2);
      }
      function floorBeams(level){
        for(let i=1;i<8;i++){
          const y=y1+depth*i/8;
          const beamDepth=k>=1 && k<=3?.6096:.48;
          const beamZ=level-.005-beamDepth/2;
          if(y>liftY[0] && y<liftY[1]){
            g.beam([x1,y,beamZ],[liftX[0],y,beamZ],.2,beamDepth,"secondary","Composite floor beam",3);
            g.beam([liftX[1],y,beamZ],[x2,y,beamZ],.2,beamDepth,"secondary","Composite floor beam",3);
          }else g.beam([x1,y,beamZ],[x2,y,beamZ],.2,beamDepth,"secondary","Composite floor beam",3);
        }
      }
      // The upper screen surrounds open plant. There is no occupied floor at its top.
      if(k<6)floorBeams(h);
      if(k===4 || k===5){
        const level=k===4?29.5:37.55;
        floorBeams(level);
        splitDeck(x1,x2,y1,y2,level+.06,k===4?"Office floor over education":"Mechanical floor over multipurpose room");
      }
      if(k===1){
        const [,thirdNorth,thirdWest]=boxes[2];
        splitDeck(x1,thirdNorth,thirdWest,y2,h+.06,"Floor or roof deck");
        g.face([[x1,y1,h+.1],[x2,y1,h+.1],[x2,thirdWest,h+.1],[x1,thirdWest,h+.1]],"plate","Gallery skylight strip at west setback",4,{finish:'glass'});
        g.face([[thirdNorth,thirdWest,h+.1],[x2,thirdWest,h+.1],[x2,y2,h+.1],[thirdNorth,y2,h+.1]],"plate","Gallery skylight strip at north setback",4,{finish:'glass'});
      }else if(k<6){
        splitDeck(x1,x2,y1,y2,h+.06,"Floor or roof deck");
      }
      if(k===2){
        // The engineer described a tie to the core at the floating street wall.
        for(const x of liftX)g.beam([x,liftY[0],h],[x,y1,h],.21,.38,"primary","Core tie to cantilevered street wall, indicative",2);
      }
      if(k<boxes.length-1){
        const [nx1,nx2,ny1,ny2]=boxes[k+1];
        const overlapStart=Math.max(y1,ny1),overlapEnd=Math.min(y2,ny2);
        for(const [oldX,newX] of [[x1,nx1],[x2,nx2]]){
          if(Math.abs(oldX-newX)<.1)continue;
          for(const f of [.25,.75]){
            const y=overlapStart+(overlapEnd-overlapStart)*f;
            g.beam([oldX,y,h],[newX,y,h],.24,.47,"primary","Local transfer across offset, schematic",2);
          }
        }
      }
      const programs=["Entry and public space","Lower gallery volume","Exhibition gallery","Exhibition gallery","Education and work spaces","Upper public and event spaces","Upper service volume"];
      const zone=(lo,hi,name)=>g.zone([(x1+x2)/2,(y1+y2)/2,(lo+hi)/2],[width-.5,depth-.5,hi-lo-.35],name);
      if(k===4){zone(z,29.5,"Education centre");zone(29.5,h,"Offices");}
      else if(k===5){zone(z,37.55,"Multipurpose room");zone(37.55,h,"Mechanical floor");}
      else if(k===6)zone(z,z+3,"Screened mechanical roof");
      else zone(z,h,programs[k]);
    }
  }
};
