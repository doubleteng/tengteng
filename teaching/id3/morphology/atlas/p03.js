window.ATLAS[3] = {
  "name": "Wohnregal",
  "architect": "FAR frohn&rojas",
  "location": "Berlin, Germany",
  "summary": "Six levels of live/work ateliers borrow a warehouse floor system. Each double tee spans between facade frames, so the location of an interior partition can change from one floor to the next.",
  "scaleNote": "The typical TT unit is 2.20 m wide with stems at 1.20 m centres on the annotated course detail. FAR’s two published plans scale to about 11.05 m between facade column axes. The surveyed six-storey footprint measures 16.72 × 11.94 m overall. DBZ’s 13.5 m figure exceeds this transverse envelope. A TT shop drawing would establish its fabricated length. Detail 4 at 1:20 gives a 60 mm flange, 300 mm ribs and 100 mm topping. The typical edge beam is 300 × 400 mm and the column is 300 × 300 mm. The south wall bearing seats and irregular end strip are schematic. FAR’s drawings locate the bracing walls. Their concealed reinforcement and connections are unresolved.",
  "sourceNotes": [
    "The FAR exploded axonometry separates the concrete columns, projecting corbels, edge beams, TT floor units, stairs and walls.",
    "Compare the ground-floor through fifth-floor axonometries. The changes in plan occur within the repeated floor system."
  ],
  "material": "Precast concrete",
  "chapters": [
    {
      "title": "Different ateliers on the same shelf",
      "body": "Work and domestic activities share an open floor between two facades. Stairs and the lift occupy the north edge. The stair and south party wall stay fixed throughout the building. Lightweight partitions divide the ateliers differently on each floor.",
      "look": "Compare the colored volumes on successive floors with the floor-by-floor axonometries. Find a partition that does not stack.",
      "source": "FAR_wohnregal_Iso_EG and Iso_4OG · FAR floor plans"
    },
    {
      "title": "Two stems and one flange",
      "body": "The precast double tee combines two deep stems with a common top flange. Its ends arrive at perimeter beams. Those beams sit on corbels projecting from the columns.",
      "look": "Start at the center of a tee and name each contact on the route to a column.",
      "source": "FAR_wohnregal_TT-Decke.jpg · precast joint.jpg"
    },
    {
      "title": "A slab module is smaller than an atelier",
      "body": "The opposite facade frames define the transverse span. The calibrated plans give roughly 11.05 m between their axes within the surveyed 11.94 m outer width. Several neighboring TT units can floor one wide atelier, or a partition can divide that same field.",
      "look": "Isolate a floor strip. Does the next stem belong to the same tee or the next precast unit?",
      "source": "FAR_wohnregal_Explo1.jpg · FAR_Wohnregal_Schnitt_quer.jpg"
    },
    {
      "title": "An edge frame on each side",
      "body": "The TT units deliver loads across the floor. The facade beams collect those ends along the building and deliver them to continuous column lines. At right angles to the glazed facades, the stepped south concrete party wall and north stair walls brace the building. Trace the floor to each end wall in plan.",
      "look": "Follow one stem to a facade beam. Then switch to Lateral and locate the two wall systems at opposite ends.",
      "source": "FAR_wohnregal_Explo1 and Explo2 · constructional-drawing-image.jpg"
    },
    {
      "title": "Six inhabited levels",
      "body": "Stacking the same structural floor produces a regular envelope. Movable sliding facade panels open an atelier to the city, and the external circulation marks one end of the stack.",
      "look": "Compare a long glazed elevation with the stair end. Which elevation reveals the depth of the floor span?",
      "source": "FAR_Wohnregal_Ansicht_Emdener_Str.jpg · FAR_Wohnregal_Schnitt_laengs.jpg"
    },
    {
      "title": "Assemble a facade-to-facade slice",
      "body": "Fit the edge beams onto model column corbels, then test one 2.20 m double tee in the regular interval. Add a removable floor partition last. Inspect the course joint photograph for the concrete contact faces.",
      "look": "Remove the partition. Next remove the edge beam: what now lacks a seat?",
      "source": "precast joint.jpg · FAR_wohnregal_Explo1.jpg"
    }
  ],
  "focus": {
    "bay": [
      1.1,
      0,
      8.1,
      8
    ],
    "joint": [
      2.2,
      6.55,
      9.18,
      1.75
    ]
  },
  "callouts": [
    {
      "chapter": 0,
      "at": [
        -2,
        0,
        4.75
      ],
      "title": "A changing subdivision",
      "body": "The atelier boundary can shift across a common structural span."
    },
    {
      "chapter": 1,
      "at": [
        2.2,
        6.55,
        9.18
      ],
      "title": "Perimeter corbel",
      "body": "The corbel carries the perimeter beam beside the TT ends."
    },
    {
      "chapter": 2,
      "at": [
        1.7,
        0,
        9.32
      ],
      "title": "TT stems",
      "body": "Read the two stems against the flange above."
    },
    {
      "chapter": 3,
      "at": [
        -3.3,
        -6.65,
        6.17
      ],
      "title": "Edge beam",
      "body": "This beam collects several adjacent floor units."
    },
    {
      "chapter": 4,
      "at": [
        7.7,
        2.15,
        10.2
      ],
      "title": "North stair",
      "body": "Circulation occupies the perimeter of the stacked ateliers."
    },
    {
      "chapter": 5,
      "at": [
        2.2,
        5.37,
        9.5
      ],
      "title": "Slab-to-beam contact",
      "body": "Model the bearing contact before inserting room dividers."
    }
  ],
  "references": [
    {
      "title": "Original studio precedent packet",
      "url": "https://drive.google.com/drive/folders/1pigVj2B1-DLiCFoIDdOyabrZebY121b_"
    },
    {
      "title": "FAR frohn&rojas · drawings and exploded structure",
      "url": "https://www.f-a-r.net/projects/en_projects/119_wohnregal/"
    },
    {
      "title": "Betoni · drawings and 13 m span",
      "url": "https://betoni.com/lehti/wp-content/uploads/sites/4/2021/09/BET2103_46-55.pdf"
    }
  ],
build(g){
const step=3.18, edge=5.525, north=6.6, stairEdge=8.8;
 const grid=[-4.4,-2.2,0,2.2,4.4,6.6,8.8];
 // Cut the first casting to the room face of the stepped party wall. Its
 // offset half joins a separately drawn infill in the recess.
 function firstFloorStrip(xmin,xmax,z,height,name){
   const innerFace=-6.65+.115, corner=1.12+.115;
   const plan=[[innerFace,-edge],[xmax,-edge],[xmax,edge],[xmin,edge],[xmin,corner],[innerFace,corner]];
   const ring=plan.map((_,i)=>i),n=ring.length;
   const faces=[ring.slice().reverse(),ring.map(i=>i+n),...ring.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])];
   g.mesh([...plan.map(([x,y])=>[x,y,z]),...plan.map(([x,y])=>[x,y,z+height])],faces,'plate',name,4);
 }
    // ALKIS surveyed outer walls, building DEBE01AL41P00008. Register the
    // north facade midpoint to the stair/lift wall on FAR's ground-floor plan.
    const surveyedGround=[[8.96,-4.111],[8.96,4.111],[6.704,4.114],[6.668,5.711],[6.59,5.711],[6.582,5.918],[-6.819,5.842],[-6.825,5.774],[-7.755,5.76],[-7.76,5.345],[-7.583,5.348],[-7.571,0.731],[-6.68,0.74],[-6.686,-5.527],[-6.758,-5.528],[-6.755,-6.027],[-6.687,-6.027],[6.651,-5.941],[6.657,-5.711],[6.744,-5.712],[6.75,-4.116]];
    g.face(surveyedGround.map(([x,y])=>[x,y,-.02]),'plate','Ground floor inside surveyed outer walls',1);
    // Open entrance aprons reach the two outside column positions. Their
    // paving is separate from the enclosed footprint recorded by the survey.
    g.face([[6.72,4.12,0],[8.96,4.12,0],[8.96,5.92,0],[6.72,5.92,0]],'plate','Paved north entrance apron at stair',1);
    g.face([[6.69,-5.94,0],[8.96,-5.94,0],[8.96,-4.12,0],[6.69,-4.12,0]],'plate','Paved north entrance apron at lift',1);
 for(const side of [-1,1]){
   const y=side*edge;
   for(const x of grid){
     for(let f=0;f<6;f++)g.box([x,y,(f+.5)*step],[.30,.30,step],'support','Precast facade column / analytical floor interval',1);
     for(let f=1;f<=6;f++)for(const dir of x===grid.at(-1)?[-1]:[-1,1])
       g.box([x+dir*.255,y,f*step-.57],[.21,.30,.22],'joint','Column corbel beneath edge beam',2);
   }
 }
 // The opaque south party wall steps in plan. It takes the first irregular floor strip.
 for(let floor=0;floor<6;floor++){
   const cz=(floor+.5)*step;
   for(const [y,depth,x] of [[(-edge+1.235)/2,edge+1.235,-6.65],[(edge+1.005)/2,edge-1.005,-7.45]]){
     g.box([x,y,cz],[.23,depth,step],'core','Stepped south party wall',1);
   }
   g.box([-7.05,1.12,cz],[.57,.23,step],'core','South party-wall return',1);
 }
 for(let f=1;f<=6;f++){
   const z=f*step;
   for(const side of [-1,1]){
     const y=side*edge,starts=[side===1?-7.45:-6.65,...grid];
     for(let i=0;i<starts.length-1;i++){
       const a=starts[i],b=starts[i+1];
       g.box([(a+b)/2,y,z-.35],[b-a-.72,.30,.40],'primary','Facade edge beam',2);
       const start=a+(i===0?.115:.15);
       g.box([(start+a+.36)/2,y,z-.305],[a+.36-start,.30,.31],'primary','Edge beam / notched end',2);
       g.box([b-.255,y,z-.305],[.21,.30,.31],'primary','Edge beam / notched end',2);
       if(i===0){
         // FAR's exploded assembly locates the south end bearings. The
         // projecting seat is a schematic contact, not a fabrication detail.
         g.box([(start+a+.36)/2,y,z-.57],[a+.36-start,.30,.22],'joint','South wall bearing seat, schematic',2);
       }
     }
   }
   for(let i=-3;i<3;i++){
     const x=(i+.5)*2.2;
     for(const dx of [-.60,.60]){
       g.box([x+dx,0,z-.15],[.21,2*edge-.70,.30],'secondary','Double-tee stem',3);
       for(const side of [-1,1]){
         g.box([x+dx,side*(edge-.175),z-.0725],[.21,.35,.145],'secondary','Double-tee end above bearing',3);
         g.box([x+dx,side*(edge-.07),z-.1475],[.21,.14,.005],'joint','Elastomer bearing, nominal location',3);
       }
     }
     if(i===-3){
       firstFloorStrip(x-1.095,x+1.095,z,.06,'Shared double-tee flange');
       firstFloorStrip(x-1.10,x+1.10,z+.06,.10,'Cast-in-place concrete topping');
     }else{
       g.box([x,0,z+.030],[2.19,2*edge,.060],'plate','Shared double-tee flange',4);
       g.box([x,0,z+.110],[2.20,2*edge,.100],'plate','Cast-in-place concrete topping',4);
     }
   }
   const wallFace=-7.45+.115,corner=1.12+.115;
   for(const [end,cz,height,name] of [[-6.595,z+.03,.06,'Nonstandard south-edge infill'],[-6.60,z+.11,.10,'South-edge topping infill']]){
     g.box([(wallFace+end)/2,(edge+corner)/2,cz],[end-wallFace,edge-corner,height],'plate',name,4);
   }
   const cx=(north+stairEdge)/2;
   for(const side of [-1,1]){
     const y=side*4.77;
     for(const dx of [-.91,.91])g.box([cx+dx,y,z-.13],[.14,1.47,.24],'secondary','North loggia floor rib',3);
     g.box([cx,y,z+.035],[2.20,1.47,.09],'plate','Open north loggia floor',3);
     if(f<6){
       g.box([cx,side*5.44,z+.57],[2.09,.12,.98],'plate','Precast loggia parapet',4);
       g.box([8.74,y,z+.57],[.12,1.48,.98],'plate','North loggia parapet return',4);
     }
   }
   g.box([cx,0,z],[2.20,1.62,.18],'secondary','North stair landing',3);
   if(f<6){
     const half=step/2,treads=9,run=2.39;
     for(const [xx,y0,sgn,z0] of [[cx-.51,.77,1,z-step],[cx+.51,3.16,-1,z-half]]){
       g.beam([xx,y0,z0-.08],[xx,y0+sgn*run,z0+half-.08],.96,.15,'secondary','Precast stair waist',3);
       for(let t=0;t<treads;t++){
         const mid=y0+sgn*run*(t+.5)/treads,zz=z0+half*(t+1)/treads;
         g.box([xx,mid,zz-half/(2*treads)],[.96,run/treads,half/treads],'secondary','Precast stair tread and riser',3);
       }
       g.beam([xx+.47,y0,z0+.86],[xx+.47,y0+sgn*run,z0+half+.86],.033,.041,'secondary','Open stair inner handrail',4);
       for(const t of [.08,.50,.92]){
         const y=y0+sgn*run*t,z=z0+half*t;
         g.box([xx+.46,y,z+.40],[.035,.035,.92],'secondary','Inner handrail post, indicative spacing',4);
       }
     }
     g.box([cx,3.47,z-step/2],[2.12,.68,.18],'secondary','Stair half landing',3);
   }
   if(f===1)g.zone([0,0,z-1.58],[12.7,10.45,2.75],'Ground-floor workspace');
   else{
     // FAR plans 1–5 place the common entrance on the same landing while the demising wall changes course.
     const level=f-1,centre=-.22;
     const strips=level<3?[[-6.65,6.60,centre]]:
       level<5?[[-6.65,-2.2,-edge],[-2.2,6.60,centre]]:
       [[-6.65,-2.2,-edge],[-2.2,2.2,-2.78],[2.2,6.60,centre]];
     let last=-edge;
     for(const [xa,xb,division] of strips){
       for(const [ya,yb,name] of [[-edge,division,'Left atelier'],[division,edge,'Right atelier']]){
         if(yb-ya>.25)g.zone([(xa+xb)/2,(ya+yb)/2,z-1.55],[xb-xa-.09,yb-ya-.12,2.69],name);
       }
       if(division>-edge)g.box([(xa+xb)/2,division,z-step/2],[xb-xa,.115,step-.25],'secondary','Nonbearing atelier division',4);
       if(xa>-6.65&&division!==last)g.box([xa,(last+division)/2,z-step/2],[.115,Math.abs(division-last),step-.25],'secondary','Return in the nonbearing atelier division',4);
       last=division;
     }
   }
 }
 // The arched enclosure stands on a limited part of the terrace in FAR’s two perpendicular sections.
 const terrace=6*step+.16,arc=(x,t)=>[x,3.35*Math.cos(t),terrace+3.25*Math.sin(t)];
 for(let j=0;j<7;j++){
   const x=-1.15+j*.72;
   for(let k=0;k<12;k++){
     const a=Math.PI*k/12,b=Math.PI*(k+1)/12;
     g.beam(arc(x,a),arc(x,b),.07,.09,'secondary','Rooftop enclosure arch shown in FAR section',4);
     if(j<6)g.face([arc(x,a),arc(x+.72,a),arc(x+.72,b),arc(x,b)],'plate','Rooftop enclosure skin',4);
   }
 }
 // The north plan pairs the stair with an L-shaped supporting wall. At each end of the strip a loggia stays open.
 for(let floor=0;floor<5;floor++){
   const cz=(floor+.5)*step;
   g.box([6.7,(.775+3.94)/2,cz],[.19,3.94-.775,step],'core','North stair support wall',1);
   g.box([7.73,4.03,cz],[2.23,.18,step],'core','North stair support-wall return',1);
 }
 for(const y of [-4.10,-1.35])g.box([7.7,y,3*step],[2.11,.2,6*step],'core','North lift enclosure');
 g.box([8.67,-2.725,3*step],[.20,2.75,6*step],'core','North lift enclosure',1);
}
};
