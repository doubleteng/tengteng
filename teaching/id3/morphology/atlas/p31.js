window.ATLAS[31] = {
  "name": "Te Whare Nui o Tuteata · Scion Innovation Hub",
  "architect": "RTA Studio and Irving Smith Architects",
  "location": "Rotorua, New Zealand",
  "material": "Mass timber",
  "summary": "The edges of the floor plates are supported and braced by a timber diagrid. Inside, the same network frames a tall atrium where the public can see how the research building stands.",
  "scaleNote": "The case reconstructs the perimeter, the three inner edges of the atrium and the three entrance triangles. The U-shaped upper floor and outer steel frame follow the structural axon and level 2 plan. Member sizes, roof glazing and diamond spacing are approximate. The manufacturer records 88 diamond and triangle units. The upper-floor cuts show the CLT-to-LVL bearing and the room-side seats. Collector sections, joist-end profiles and corbel outlines are schematic. The external link ends at a cut through the adjoining building’s floor. The receiving support inside that building lies beyond the drawing.",
  "sourceNotes": [
    "14149-diagrams1.jpg reveals diagrids at the outside and along the atrium. Compare the timber frame with the separate steelwork indicated in red in the source axon.",
    "The callout distinguishes the timber dovetail within a prefabricated section from the replaceable steel energy-dissipation device between sections. The plates are identified at their interface without detailed profiles."
  ],
  "references": [
    {
      "title": "Studio precedent folder",
      "url": "https://drive.google.com/drive/folders/1GuZmZJXwLymLBl6_8aG2avnjXbJjsRzH"
    },
    {
      "title": "Cattanach & Clarke · seismic design and tested connections",
      "url": "https://repo.nzsee.org.nz/bitstream/handle/nzsee/1744/Cattanach0150.pdf?sequence=1"
    },
    {
      "title": "XLam · material systems and assembly",
      "url": "https://assets.architectureanddesign.com.au/XLAM-Case-Study-Scion-Innovation-Hub.pdf"
    }
  ],
  "chapters": [
    {
      "title": "Locate the public threshold",
      "body": "Three entrance triangles signal the way into the public exhibition and atrium. Upper workplaces overlook that shared interior. The atrium interrupts the floor plate and exposes the diagrid along an internal edge.",
      "look": "Follow the line from the canopy to the atrium, then locate a workplace looking into the void.",
      "source": "Studio 14149-plans-and-elevations2.jpg and 4 XLAM-Case-Study-Scion-Innovation-Hub.pdf."
    },
    {
      "title": "Distinguish floor and bracing materials",
      "body": "CLT forms floors and the lift shaft. LVL floor beams carry gravity loads toward the supporting lines. The perimeter LVL diagrid carries gravity and supplies lateral resistance in both directions.",
      "look": "Follow one floor beam to the edge beam, its seat and the inclined member below.",
      "source": "Scion, TWNoT_infosheet.pdf. Cattanach & Clarke, §§1 and 4."
    },
    {
      "title": "Assemble a diamond from inclined members",
      "body": "A repeating triangle or diamond is the bracing unit. Adjacent units meet at nodes. A second bay scale is the floor strip between edge supports, which performs a different task from the visible diamond.",
      "look": "Outline one full diamond across two levels and compare its width with the adjoining floor strip.",
      "source": "Studio 14149-diagrams4.jpg. XLam, Design & Structure."
    },
    {
      "title": "Follow the floor edge to a ductile interface",
      "body": "Floor edge beams bear on corbels on the inner face of the diagrid. Selected interfaces between timber units contain ductile U-shaped steel plates. They accommodate relative movement and dissipate seismic energy.",
      "look": "Identify a corbel and a unit interface. Which carries the floor vertically and which allows controlled relative movement?",
      "source": "Cattanach & Clarke, figures 5–6 and text on floor-beam corbels."
    },
    {
      "title": "Turn the grid around a void",
      "body": "The outer rectangular block and the edge of the atrium expose the diagonals on different faces. A separate portal uses three intersecting triangles, with a taller central peak and two lower sides.",
      "look": "Compare the canopy frame with an atrium diamond. Does each support the upper office floor?",
      "source": "Studio 14149-diagrams1.jpg and XLam entrance-canopy account."
    },
    {
      "title": "Read two levels of joining",
      "body": "Machined timber dovetail nodes join and glue members within prefabricated diagrid units. Flexible steel devices connect adjacent units at designated locations. A physical study can separate a single timber unit from the joint shared with its neighbour.",
      "look": "Build two adjacent units and mark the timber-to-timber and unit-to-unit connections in different colours.",
      "source": "XLam case study and Cattanach & Clarke, figures 5–6."
    }
  ],
  "focus": {
    "bay": [
      -6,
      5,
      4,
      7.9
    ],
    "joint": [
      -4,
      .22,
      3.1,
      1.8
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        -15.2,
        8
      ],
      "title": "Three-peak entrance",
      "body": "The tallest central frame crosses the lower entrance triangles.",
      "chapter": 4
    },
    {
      "at": [
        0,
        -3.5,
        4
      ],
      "title": "Atrium void",
      "body": "An internal edge of the floor plate faces the public atrium.",
      "chapter": 0
    },
    {
      "at": [
        -4,
        .22,
        3.06
      ],
      "title": "Floor beam corbel",
      "body": "The inside seat supports the floor edge beam.",
      "chapter": 3
    },
    {
      "at": [
        -6,
        0,
        4.0
      ],
      "title": "Unit interface",
      "body": "The interface marks the scale at which neighbouring diagrid units are connected.",
      "chapter": 5
    },
    {
      "at": [
        -7,
        8,
        7
      ],
      "title": "CLT shaft",
      "body": "The lift shaft demonstrates a different use of engineered timber.",
      "chapter": 1
    }
  ]
,
  build(g) {
    const x0=-18,x1=18,y0=-10,y1=8,storey=4;
    const sides=[[[x0,y0],[x1,y0],18],[[x1,y0],[x1,y1],10],[[x1,y1],[x0,y1],18],[[x0,y1],[x0,y0],10],[[-10,0],[10,0],10],[[-10,0],[-10,-10],5],[[10,0],[10,-10],5]];
    for(const [a,b,n] of sides){
      const p=(i,z)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,z];
      const atriumLine=a[1]===0&&b[1]===0;
      for(let i=0;i<n;i++){
        const mid=atriumLine?-.65:-.25,depth=atriumLine?.40:.50;
        g.beam(p(i,mid),p(i+1,mid),.56,depth,'support',
          atriumLine?'Concrete ground beam under atrium diagrid':'Concrete foundation wall under diagrid',1);
      }
      if(atriumLine)for(let i=0;i<=n;i+=2)
        g.box(p(i,-.225),[.92,.50,.45],'support','Concrete plinth below atrium diagrid foot',1);
      for(let k=0;k<3;k++){
        const bot=k*storey,top=bot+storey;
        for(let i=0;i<n;i++){
          const h0=(i+k)%2===0?bot:top, h1=h0===bot?top:bot;
          g.beam(p(i,h0),p(i+1,h1),.31,.36,'brace','LVL diagonal of a repeated triangular unit',2);
          g.beam(p(i,top),p(i+1,top),.25,.38,'primary','Horizontal tie within LVL diagrid',2);
          if(i%2===1&&k===1)g.box(p(i,bot),[.43,.43,.5],'joint','Interface between prefabricated diagrid units',3);
        }
      }
    }
    // The architect's red steel frame sits outboard of the timber at the entrance.
    for(const x of [-18,18])g.beam([x,-10.8,0],[x,-10.8,12],.19,.24,'support','Outboard entrance-face steel frame',2);
    for(const z of [4,8,12])g.beam([-18,-10.8,z],[18,-10.8,z],.19,.28,'primary','Outboard entrance-face steel rail',2);
    for(const x of [-18,18])for(const y of [-10,8])g.beam([x,y,0],[x,y,12],.31,.43,'support','End post in perimeter bracing line',2);
    // Structural floor surface, joist soffit and collector seating share datums.
    // At this scale the joist-to-collector bearing is an unprofiled contact.
    for(const z of [4.1,8.1]){
      const depth=z<6?.60:.45,joistBottom=z-depth,collectorBottom=joistBottom-.34;
      for(const [boundary,sign] of [[0,1],[8,-1]]){
        const y=boundary+sign*.31;
        for(let x=-18;x<18;x+=2)
          g.beam([x,y,joistBottom-.17],[x+2,y,joistBottom-.17],.29,.34,'primary','Edge beam at floor plate',2);
        // Nodes of each level alternate along the wall. Corbels sit on the
        // workplace face, below the collector. At the end returns the timber
        // continues to a different support line outside the teaching cut.
        const phase=z<6?0:2;
        for(let x=-16+phase;x<=18;x+=4){
          if(boundary===0&&(x< -10||x>10))continue;
          g.box([x,boundary+sign*.22,collectorBottom-.105],[1.34,.47,.21],'joint','Corbel at floor edge, schematic',3);
        }
      }
      // At each U-return the floor is carried out to its exterior wall.
      for(const [start,stop] of [[-18,-10],[10,18]]){
        for(let x=start;x<stop;x+=2){
          g.beam([x,-9.69,joistBottom-.17],[x+2,-9.69,joistBottom-.17],.29,.34,'primary','End-return collector on exterior wall',2);
          g.beam([x,-9.84,collectorBottom],[x,-9.55,collectorBottom],.35,.29,'joint','End-return collector seat, schematic',3);
        }
        for(const x of [start,stop])g.beam([x,0,joistBottom-.17],[x,8,joistBottom-.17],.29,.34,'primary','Collector at side-return junction',2);
      }
      // Figure 7 shows intermediate framing between the major diagrid axes
      // and two returns beside the lift opening. Preserve the shaft void.
      for(const x of [-18,-16,-14,-12,-10,-8,-6,-4,-2,-1.36,1.32,2,4,6,8,10,12,14,16,18]){
        g.beam([x,.17,z-depth/2],[x,7.83,z-depth/2],.15,depth,'secondary','LVL floor beam',3);
        if(Math.abs(x)>=10)g.beam([x,-9.83,z-depth/2],[x,.17,z-depth/2],.15,depth,'secondary','LVL floor beam at end return',3);
      }
      for(let x=-18;x<18;x+=4){
        const deck=(ya,yb,name)=>g.face([[x,ya,z],[x+4,ya,z],[x+4,yb,z],[x,yb,z]],'plate',name,4);
        if(x===-2){
          const tile=(xa,xb,ya,yb)=>g.face([[xa,ya,z],[xb,ya,z],[xb,yb,z],[xa,yb,z]],'plate','CLT workplace floor around atrium',4);
          // The floor ends at the outer face of all four shaft walls.
          tile(-2,2,0,4.29);tile(-2,2,6.75,8);
          tile(-2,-1.28,4.29,6.75);tile(1.24,2,4.29,6.75);
        }else deck(0,8,'CLT workplace floor around atrium');
        if(x< -10 || x>=10)deck(-10,0,'CLT end-return floor around atrium');
      }
    }
    // The route labelled Link Bridge appears on Levels 0 and 1 and stops at the adjoining building.
    for(const z of [0,4.1]){
      g.box([21.78,-.9,z-.08],[7.56,1.8,.16],'plate','Link bridge to adjoining research building',4);
      g.box([26.01,-.9,z-.12],[.90,2.4,.24],'plate','Receiving floor edge of adjoining research building · section cut',4);
    }
    // Both published sections crown above the eaves. Keep the roof skin distinct
    // from the flat U-shaped workplace floors below.
    const roofPoint=(x,y)=>[x,y,12.13+.84*Math.max(0,Math.min(1,(18-Math.abs(x))/6,(y+10)/9,(8-y)/9))];
    for(let x=-18;x<=18;x+=4){
      for(const [a,b] of [[-10,-1],[-1,8]]){
        const u=roofPoint(x,a),v=roofPoint(x,b);
        g.beam(u,v,.16,.24,'primary','LVL top chord below shallow roof',2);
        g.beam([x,a,11.83],[x,b,11.83],.16,.22,'primary','LVL bottom chord of roof truss',2);
        for(let n=0;n<4;n++){
          const ya=a+(b-a)*n/4,yb=a+(b-a)*(n+1)/4;
          const p=n%2===0?[x,ya,11.83]:roofPoint(x,ya),q=n%2===0?roofPoint(x,yb):[x,yb,11.83];
          g.beam(p,q,.11,.13,'secondary','Representative timber roof-truss web',3);
        }
        if(x<18){
          const raised=p=>[p[0],p[1],p[2]+.14],c=roofPoint(x+4,b),d=roofPoint(x+4,a);
          g.face([u,v,c].map(raised),'plate','Shallow roof envelope',4);
          g.face([u,c,d].map(raised),'plate','Shallow roof envelope',4);
        }
      }
    }
    // The external walkway inside the double facade braces the entrance diagrid in plan.
    for(const z of [4.1,8.1]){
      g.face([[-18,-10.8,z],[18,-10.8,z],[18,-10,z],[-18,-10,z]],'plate','External diaphragm walkway at entrance diagrid',4);
    }
    // The two cantilevered stairs carry gravity on individual posts. The landings tie to the floors.
    for(const sign of [-1,1]){
      const x=sign*7.7;
      g.beam([x,-1.05,0],[x,-1.05,8.15],.32,.38,'support','Independent stair post inside atrium',1);
      for(const z of [4,8])g.beam([x,-1.05,z-.12],[x,.10,z-.12],.28,.35,'joint','Stair landing tie to workplace floor',3);
    }
    for(const sign of [-1,1])for(const base of [0,4]){
      const x=sign*7.7,run=5.25;
      for(let n=0;n<12;n++){
        const y=-1.1-(n+.5)*run/12,z=base+(n+1)*2/12;
        g.box([x-.66,y,z],[1.29,run/12,.085],'plate','Atrium stair, first flight',4);
        g.box([x+.66,y,base+4-n*2/12],[1.29,run/12,.085],'plate','Atrium stair, return flight',4);
      }
      g.beam([x-.66,-1.1,base+.02],[x-.66,-6.35,base+1.89],.26,.29,'primary','Hybrid stair flight carrier',2);
      g.beam([x+.66,-6.35,base+1.91],[x+.66,-1.1,base+3.89],.26,.29,'primary','Hybrid stair return carrier',2);
      g.beam([x,-1.05,base+3.85],[x,-6.75,base+1.86],.16,.22,'secondary','Cantilevered landing support in stair plane',3);
      g.box([x,-6.91,base+2],[2.62,1.12,.1],'plate','Half-level stair landing',4);
      g.box([x,-.54,base+4],[2.62,1.14,.1],'plate','Workplace stair landing at void edge',4);
    }
    // The engineer distinguishes end hold-downs from grouted intermediate shear keys.
    for(const x of [-10,10]){
      g.beam([x,0,.36],[x,0,12],.31,.38,'support','End chord of interior atrium diagrid',2);
      g.box([x,0,.19],[.48,.38,.34],'joint','End hold-down at interior diagrid line',2);
      for(const dx of [-.15,.15])g.beam([x+dx,0,-.44],[x+dx,0,.20],.055,.055,'joint','Hold-down anchor at bracing line end',2);
    }
    for(const x of [-6,-2,2,6])g.box([x,0,-.015],[.27,.23,.34],'joint','Intermediate diagrid shear-key zone',2);
    // Rear workplace core. The lift opens toward the breakout and the atrium.
    const shaft={left:-1.21,right:1.17,front:4.36,back:6.68,height:11.55,wall:.14};
    const {left,right,front,back,height,wall}=shaft,xc=(left+right)/2;
    for(const x of [left,right])g.box([x,(front+back)/2,height/2],[wall,back-front+wall,height],'core','CLT lift-shaft side wall',2);
    g.box([xc,back,height/2],[right-left-wall,wall,height],'core','CLT lift-shaft rear wall',2);
    const door=1.12,side=(right-left-wall-door)/2;
    for(const x of [left+wall/2+side/2,right-wall/2-side/2])g.box([x,front,height/2],[side,wall,height],'core','CLT lift doorway jamb',2);
    for(const base of [0,4,8]){
      const from=base+2.15,to=Math.min(base+4,height);
      g.box([xc,front,(from+to)/2],[door,wall,to-from],'core','CLT lift doorway head',2);
    }
    // The entry photograph shows a shared valley between each small gable
    // and the tall projecting middle gable. The roof skin ends at these valleys.
    const gables=[[-3.2,5.7,3.3],[0,8,4.6],[3.2,5.7,3.3]];
    const leftValley=(5.7+5.7*(-3.2)/3.3-8)/(8/4.6+5.7/3.3);
    const vz=8*(1+leftValley/4.6);
    const outline=[[-6.5,0],[-3.2,5.7],[leftValley,vz],[0,8],[-leftValley,vz],[3.2,5.7],[6.5,0]];
    for(let i=1;i<outline.length;i++){
      const [a,h]=outline[i-1],[c,k]=outline[i];
      g.face([[a,-15.075,h],[c,-15.075,k],[c,-10,k],[a,-10,h]],'plate','Faceted CLT entrance canopy',4);
    }
    // In elevation four legs meet in two visible crossing zones. Fit the
    // shorter gable's timber to the two faces of the continuous central leg.
    const depth=.43,frontY=-15.2;
    function clipAtFace(poly,distance){
      const result=[];
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length],da=distance(a),db=distance(b);
        if(da>=0)result.push(a);
        if(da*db<0)result.push(a.map((v,k)=>v+(b[k]-v)*da/(da-db)));
      }
      return result;
    }
    for(const [cx,h,wide] of gables)for(const sign of [-1,1]){
      const apex=[cx,h],foot=[cx+sign*wide,0];
      if(cx===0||Math.sign(cx)===sign){
        g.beam([apex[0],frontY,apex[1]],[foot[0],frontY,0],.25,depth,'primary','Glulam entrance triangle',2);
        continue;
      }
      const length=Math.hypot(wide,h),dx=h/length*depth/2,dz=sign*wide/length*depth/2;
      const timber=[[apex[0]-dx,h-dz],[foot[0]-dx,-dz],[foot[0]+dx,dz],[apex[0]+dx,h+dz]];
      const centerFoot=Math.sign(cx)*4.6,centerLength=Math.hypot(4.6,8);
      const signed=([x,z])=>(8*x+centerFoot*(z-8))/centerLength;
      for(const side of [-1,1]){
        const poly=clipAtFace(timber,p=>side*signed(p)-depth/2);
        if(poly.length<3)continue;
        const pts=[],m=poly.length;
        for(const y of [frontY-.125,frontY+.125])for(const [x,z] of poly)pts.push([x,y,z]);
        const face=poly.map((_,i)=>i),faces=[face,face.map(i=>i+m).reverse()];
        for(let j=0;j<m;j++){const k=(j+1)%m;faces.push([j,j+m,k+m,k]);}
        g.mesh(pts,faces,'primary','Glulam entrance triangle',2,{closed:true});
      }
    }

    g.zone([0,-3.7,2],[18,6,3.8],'Public atrium and exhibition');
    g.zone([0,4,6.1],[25,6.3,3.5],'Workplace facing the atrium');
    g.zone([0,-12,2],[6,3,3.9],'Triple-peak entrance');
  }

};
