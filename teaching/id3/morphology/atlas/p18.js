window.ATLAS[18] = {
  name:"Healdsburg SHED", architect:"Jensen Architects", location:"Healdsburg, California, USA",material:"Steel",
  summary:"A pre-engineered gabled frame houses a food market and an upstairs grange. The roof kit, the independently framed second floor and the open street edge each answer a different spatial requirement.",
  scaleNote:"Teaching reconstruction of the frames shown in the course exploded axonometric. Dimensions, haunch profiles, floor supports and balcony framing are proportional interpretations. The building is shown in its original SHED use.",
  sourceNotes:["The course exploded axonometric labels the rigid frame, girts, purlins, second-floor framing and metal panels separately.","The guide represents a portal knee by the deepened member profile. Joint fasteners, diaphragm detailing and the exact balcony connection are not given in the supplied drawings."],
  references:[{title:"Course case study, drawings and photographs",url:"https://drive.google.com/drive/folders/1z8uoAfcqVKeBWwsZkDtMpDgAMaMKY5HN"},{title:"Jensen Architects · SHED case study",url:"https://jensen-architects.com/case_studies/case-study/shed/"}],
  chapters:[
    {title:"Market below, grange above",body:"The lower plan combines retail, food preparation and eating around an open sales floor. Upstairs the grange receives workshops, talks and shared meals. A narrow front terrace projects beneath the gable. A second outdoor deck runs beside the event room.",look:"Find the upper room’s long, clear centre. Compare its use with the work counters that divide the floor below.",source:"plan with program.jpg · plan 2.jpg · assembly space 2nd floor.jpg"},
    {title:"A deep knee carries the roof",body:"A pair of steel columns and sloping rafters form a rigid frame across the building. The gabled frame deepens at the knees. Lightweight roof purlins sit across adjacent rafters and wall girts support the enclosure.",look:"Rotate to the eave. Which member follows the roof pitch and which one runs out of the plane of the portal?",source:"portal frame.jpg · axon.jpg · 1 SHED Case Study - Jensen Architects.pdf"},
    {title:"The portal is the transverse repeat",body:"Take two adjacent gables and the purlins between them. This bay gives the grange a clear cross-section. The upper floor has its own framing pattern, so the edge of a downstairs work area need not coincide with a roof frame.",look:"Compare the floor framing with the roof grid. Which axis repeats from one gable to the next?",source:"axon.jpg · cs-shed-preengineered-renderings-4-1920x1116.jpg"},
    {title:"Connect frames down the length",body:"A rafter brings roof load to its own columns. Purlins, girts and the roof and wall assemblies connect the transverse frames along the building. A purlin continuing through several bays still delivers its local reactions to individual frames.",look:"Follow a roof purlin from a central bay to the gable end. Identify every roof frame it meets.",source:"axon.jpg · shed-building-envelope-updated-1920x878.png"},
    {title:"Open a bay to the street",body:"The familiar agricultural silhouette remains legible when the front enclosure opens. Glazed openings connect the market and forecourt. Above them the terrace projects beyond the enclosure line, giving the entry a sheltered threshold.",look:"Compare the terrace edge, opening line and nearest portal. Which of the three defines the public entrance?",source:"cantilever.jpg · plan 1.jpg · plan 2.jpg"},
    {title:"Distinguish kit from fit-out",body:"The architect developed the project with local metal-building erector Soule Building Systems. The exploded axon shows a sequence of rigid frame, secondary rails and panels. For a physical model, use one reusable gable jig and add the second-floor assembly separately.",look:"Remove the enclosure and trace a panel back to the nearest rigid frame. How many different component families intervene?",source:"1 SHED Case Study - Jensen Architects.pdf · axon.jpg"}
  ],
  focus:{bay:[0,0,6,12.5],joint:[0,8,7.9,3.4]},
  callouts:[
    {at:[2,0,5.7],chapter:0,title:"Upper grange",body:"The pitched frame encloses one central assembly room."},
    {at:[0,8,7.9],chapter:1,title:"Portal knee",body:"The rafter changes direction into the column where bending demands a deeper section."},
    {at:[3,-4,8.9],chapter:2,title:"Bay between gables",body:"Roof purlins bridge along the length between these transverse frames."},
    {at:[-11.3,0,4.2],chapter:4,title:"Projecting terrace",body:"The narrow, centred platform projects past the recessed glazing and remains below the gable."},
    {at:[6,-7.98,5.8],chapter:5,title:"Wall girt",body:"This secondary rail between frames receives the enclosure."}
  ],
  build(model){
    // The sheet puts the street at the bottom and the creek terrace to its left.
    const toModel=([x,y,z])=>[x,-y,z];
    const g={
      beam(a,b,...args){model.beam(toModel(a),toModel(b),...args);},
      box(c,...args){model.box(toModel(c),...args);},
      mesh(points,faces,...args){model.mesh(points.map(toModel),faces.map(f=>f.slice().reverse()),...args);},
      face(points,...args){model.face(points.map(toModel).reverse(),...args);},
      zone(c,...args){model.zone(toModel(c),...args);}
    };
    const yEdge=8,eave=8.0,ridge=10.65, xs=[-12,-6,0,6,12];
    // Both the web and four flange edges follow the taper apparent in the erection photo.
    function taperedI(a,b,start,end,width,role,name,planeA,planeB){
      const dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dy,dz),ny=-dz/len,nz=dy/len;
      const flange=.025,web=.022;
      const ring=(pt,depth,plane)=>{
        const h=depth/2,w=width/2;
        return [[-w,-h],[w,-h],[w,-h+flange],[web/2,-h+flange],[web/2,h-flange],[w,h-flange],[w,h],[-w,h],[-w,h-flange],[-web/2,h-flange],[-web/2,-h+flange],[-w,-h+flange]].map(([x,n])=>{
          const slide=plane?-n*(ny*plane[0]+nz*plane[1])/(dy/len*plane[0]+dz/len*plane[1]):0;
          return [pt[0]+x,pt[1]+ny*n+dy/len*slide,pt[2]+nz*n+dz/len*slide];
        });
      };
      const pts=[...ring(a,start,planeA),...ring(b,end,planeB)],cap=Array.from({length:12},(_,i)=>i);
      const faces=[cap.slice().reverse(),cap.map(i=>i+12)];
      for(const i of cap){const j=(i+1)%12;faces.push([i,j,j+12,i+12]);}
      g.mesh(pts,faces,role,name,2);
    }
    for(const x of xs) {
      for(const side of [-1,1]){
        const y=side*yEdge;
        g.box([x,y,.12],[.62,.68,.24],"joint","Portal base plate, diagrammatic",1);
        const slope=Math.hypot(yEdge,ridge-eave),knee=[-y/slope,1+(ridge-eave)/slope];
        taperedI([x,y,.24],[x,y,eave],.32,.69,.27,"support","Steel portal column",null,knee);
        taperedI([x,y,eave],[x,0,ridge],.69,.29,.27,"primary","Steel portal rafter",knee,[1,0]);
        // Transverse stiffeners meet the web and share the column/rafter miter.
        for(const hand of [-1,1]){
          const section=[[-.32,-.013],[.32,-.013],[.32,.013],[-.32,.013]];
          const pts=[hand*.011,hand*.135].flatMap(dx=>section.map(([n,dz])=>[x+dx,y-n,eave+n*knee[0]/knee[1]+dz]));
          g.mesh(pts,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],"joint","Portal knee stiffener, schematic",2);
        }
      }
    }
    // Derive the bearing faces from the mitered flange, including its taper.
    const slopeLen=Math.hypot(yEdge,ridge-eave),dy=-yEdge/slopeLen,dz=(ridge-eave)/slopeLen;
    function flangePoint(y,z,n,plane){
      const off=-n*(-dz*plane[0]+dy*plane[1])/(dy*plane[0]+dz*plane[1]);
      return [y-dz*n+dy*off,z+dy*n+dz*off];
    }
    const knee=[dy,1+dz],heel=flangePoint(yEdge,eave,-.69/2,knee),crown=flangePoint(0,ridge,-.29/2,[1,0]);
    const sectionTop=y=>crown[1]+(heel[1]-crown[1])*Math.abs(y)/heel[0];
    const colBase=[yEdge+.16,.24];
    const columnFace=z=>colBase[0]+(heel[0]-colBase[0])*(z-colBase[1])/(heel[1]-colBase[1]);
    function rail(a,b,profile,name){
      const pts=[a,b].flatMap(x=>profile.map(([y,z])=>[x,y,z]));
      g.mesh(pts,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],"secondary",name,3);
    }
    for(let j=0;j<xs.length-1;j++){
      const a=xs[j],b=xs[j+1];
      for(let i=-4;i<=4;i++){
        const y=i*2,z=sectionTop(y);
        if((j===1 || j===2) && y===-6)continue;
        for(const [l,r] of y===0?[[-.07,0],[0,.07]]:[[y-.07,y+.07]]){
          rail(a,b,[[l,sectionTop(l)],[r,sectionTop(r)],[r,sectionTop(r)+.2],[l,sectionTop(l)+.2]],"Longitudinal roof purlin");
        }
      }
      for(const side of [-1,1])for(const z of [2.3,4.1,5.9,7.6]){
        const lo=z-.085,hi=z+.085,foot=columnFace(lo),head=columnFace(hi);
        rail(a,b,[[side*foot,lo],[side*(foot+.13),lo],[side*(head+.13),hi],[side*head,hi]],"Wall girt");
      }
      for(const s of [-1,1]){
        const limit=s<0 && (j===1 || j===2)?4:yEdge;
        const z=sectionTop(limit)+.2;
        g.face([[a,0,sectionTop(0)+.2],[b,0,sectionTop(0)+.2],[b,s*limit,z],[a,s*limit,z]],"plate","Insulated roof panel group",4);
      }
    }
    // ZFA records a ten-inch structural slab carried by a grade-beam grid.
    g.box([.8,0,-.127],[22.4,15.8,.254],"plate","254 mm structural concrete ground slab",1);
    for(const y of [-yEdge,0,yEdge])g.beam([-12,y,-.26],[12,y,-.26],.38,.52,"support","Foundation grade beam, schematic",1);
    for(const x of xs)g.beam([x,-yEdge,-.26],[x,yEdge,-.26],.38,.52,"support","Foundation grade beam, schematic",1);
    // The architect's street-level plan places the narrow café deck on the creek side.
    g.box([1.4,-8.85,.02],[18.5,1.7,.16],"plate","Street-level creek deck",4);
    const facade=-8.5, balcony=-11.5, floorZ=4.22;
    for(const y of [-7.8,-3.6,3.6,7.8]){
      const projects=Math.abs(y)<4;
      g.beam([projects?balcony:facade,y,3.87],[12,y,3.87],.22,.45,"primary","Upper-floor girder, schematic",2);
      if(projects)for(const x of [facade,0,9])g.beam([x,y,0],[x,y,3.645],.19,.22,"support","Interior upper-floor support, schematic",1);
    }
    for(const x of [balcony,facade,-6,-4,-2,0,2,4,6,8,10,12]){
      const lo=x<-6?-3.6:-7.8,hi=x<-6?3.6:7.8;
      // Frame into the sides of the continuous girders. The stair-end
      // header already frames the negative outer side at the -6 m station.
      const lines=lo===-3.6?[-3.6,3.6]:[-7.8,-3.6,3.6,7.8];
      for(let i=1;i<lines.length;i++){
        if(x===-6 && i===1)continue;
        g.beam([x,lines[i-1]+.11,4.02],[x,lines[i]-.11,4.02],.13,.25,"secondary","Upper-floor cross beam",3);
      }
    }
    g.box([(balcony+facade)/2,0,floorZ],[facade-balcony,7.2,.15],"plate","Terrace deck",4);
    // The upper plan leaves an open stair well on the creek side and a separate
    // overlook opposite it. Only the middle strip connects to the front terrace.
    g.box([(facade-6)/2,0,floorZ],[-6-facade,7.2,.15],"plate","Upper floor deck",4);
    for(const y of [-3.6,3.6])g.beam([facade,y,4.02],[-6,y,4.02],.16,.25,"primary","Opening edge at front-of-house circulation",2);
    for(const x of [facade,-6])g.beam([x,-7.8+.11,4.02],[x,-3.6-.11,4.02],.16,.25,"primary","Stair-well end header",2);
    // Two parallel flights read in the front corner of the upper-floor plan.
    const stairX=facade+.55,midZ=floorZ/2;
    for(const [xx,start,end,base] of [[stairX,-3.7,-7.35,0],[stairX+1.03,-7.35,-3.7,midZ]]){
      const steps=12,w=1.0,run=(end-start)/steps;
      for(let i=0;i<steps;i++){
        const y0=start+i*run,y1=y0+run,z=base+(i+1)*midZ/steps;
        g.box([xx,(y0+y1)/2,z-.035],[w,Math.abs(run),.07],"plate","Stair treads, count schematic",4);
      }
      for(const dx of [-.45,.45])g.beam([xx+dx,start,base-.07],[xx+dx,end,base+midZ-.07],.08,.18,"secondary","Stair edge stringer, schematic",3);
    }
    g.box([stairX+.51,-7.53,midZ-.05],[2.03,.5,.1],"plate","Turning landing",4);
    for(const [a,b] of [[-6,0],[0,6],[6,12]])g.box([(a+b)/2,0,floorZ],[b-a,15.6,.15],"plate","Upper floor deck",4);
    // The recessed glazed gable is structurally distinct from the white front portal.
    // The full-height outer bays frame the stair and overlook; the roll-up centre
    // begins above the balcony. The street photographs establish the subdivisions.
    const glazingHead=y=>ridge-.38-(ridge-eave)*Math.abs(y)/yEdge;
    for(const y of [-7.72,-6.1,-4.55,-3.65,-1.98,1.98,3.65,4.55,6.1,7.72]){
      g.beam([facade,y,0],[facade,y,glazingHead(y)],.085,.12,"secondary","Recessed gable glazing upright",3);
    }
    for(const side of [-1,1]){
      g.beam([facade,0,glazingHead(0)],[facade,side*7.72,glazingHead(7.72)],.13,.19,"secondary","Raking glazing head inside street portal",3);
      for(const z of [2.9,4.24,6.49])g.beam([facade,side*3.65,z],[facade,side*7.72,z],.075,.12,"secondary","Gable side-light transom",3);
    }
    // The raised door leaves a clear opening from the grange to the terrace.
    for(const z of [6.48,7.0,7.52,8.04])
      g.beam([facade,-1.98,z],[facade,1.98,z],.085,.11,"secondary","Raised glazed door rail above terrace",3);
    for(const y of [-.99,0,.99])g.beam([facade,y,6.48],[facade,y,8.04],.06,.07,"secondary","Raised glazed door subdivision",3);
    for(const y of [-3.56,3.56])g.beam([balcony,y,4.85],[facade,y,4.85],.045,.09,"secondary","Balcony side guard",3);
    g.beam([balcony,-3.56,4.85],[balcony,3.56,4.85],.045,.09,"secondary","Balcony front guard",3);
    for(const y of [-3.56,3.56])for(const x of [balcony,(balcony+facade)/2,facade])
      g.beam([x,y,floorZ+.075],[x,y,4.805],.045,.045,"secondary","Street terrace guard post, schematic",3);
    // The open timber shade seats on the glazed-edge and eave purlins.
    for(let x=-5.8;x<6;x+=.47){
      const section=[[-4,.2],[-8,.2],[-8,.36],[-4,.36]];
      const pts=[x-.0425,x+.0425].flatMap(xx=>section.map(([y,d])=>[xx,y,sectionTop(y)+d]));
      g.mesh(pts,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],"secondary","Creek-terrace timber shade slat",4);
    }
    // The upper plan sets the grange glazing back from the long creek deck.
    // Two end returns enclose the deck as a notch within the portal outline.
    for(const z of [4.34,7.68]){
      g.beam([-6,-3.98,z],[6,-3.98,z],.08,.1,"secondary","Grange glazing rail at terrace edge",3);
      for(const x of [-6,6])g.beam([x,-7.8,z],[x,-3.98,z],.08,.1,"secondary","Side terrace end return",3);
    }
    for(const x of [-6,-3,0,3,6])g.beam([x,-3.98,4.34],[x,-3.98,7.68],.08,.08,"secondary","Grange enclosure mullion, schematic",3);
    g.zone([2,-.4,1.85],[19.4,11.3,3.25],"Food sales and café");
    g.zone([8,5.9,1.8],[6.6,2.8,3.15],"Kitchen and work areas");
    g.zone([1,.2,5.95],[17.7,7.2,3.2],"Grange and assembly room");
    g.zone([0,-5.9,4.8],[11.7,3.4,.95],"Outdoor side deck");
    g.zone([(balcony+facade)/2,0,4.8],[2.8,7,.95],"Street-facing terrace");
  }
};
