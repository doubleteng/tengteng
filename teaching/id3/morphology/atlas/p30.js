window.ATLAS[30] = {
  "name": "Vennesla Library and Culture House",
  "architect": "Helen & Hard",
  "location": "Vennesla, Norway",
  "material": "Mass timber",
  "summary": "Twenty-seven differentiated timber ribs span the library. Along the edge, the space between ribs becomes a seat, a shelf or a reading cave.",
  "scaleNote": "The rib count follows the architect. The angled footprint, variable sections and furniture are diagrammatic. The cutaway concentrates on the new above-ground library hall.",
  "sourceNotes": [
    "The supplied lodge.axon.jpg separates structure, furniture and envelope. Helen & Hard’s sections distinguish the primary glulam from the fitted birch-plywood pieces.",
    "A typical ledge is modelled between adjacent frames. Service ducts, concealed fastenings, full basement and adjoining existing buildings are outside this cutaway."
  ],
  "references": [
    {
      "title": "Studio precedent folder",
      "url": "https://drive.google.com/drive/folders/1miNb8NdwuZVt9BePVBubmxTc-tPyQz5m"
    },
    {
      "title": "Helen & Hard · plans, sections and rib details",
      "url": "https://cdn.archilovers.com/projects/523e2654-1088-4628-816c-60866798ec92.pdf"
    },
    {
      "title": "Architecture Norway · project and rib system",
      "url": "https://architecturenorway.no/projects/culture/vennesla-cultural-centre-2011/"
    }
  ],
  "chapters": [
    {
      "title": "Find the public room and the personal room",
      "body": "The library connects the square, café and existing cultural facilities. The ground-floor plan locates larger collections in the shared hall. Along its edges, shelving and seats give an individual reader a smaller enclosure.",
      "look": "Trace a route through the open floor, then turn into one reading niche. How many ribs bound it?",
      "source": "Helen & Hard, Ground Floor Plan and Diagram & Detail: Rib."
    },
    {
      "title": "Separate carrier from add-on",
      "body": "A glulam beam and upright form the structural rib. Birch-plywood fittings attach to it to shape shelves and seats. A service zone within the rib assembly carries air, lighting and other technical components.",
      "look": "Isolate the roof carrier, then find the smaller fitted pieces adjacent to the reading ledge.",
      "source": "Helen & Hard, Diagrams: Rib Principles and Detail Section: Rib."
    },
    {
      "title": "Keep the interval, alter the section",
      "body": "Each pair of successive ribs brackets a strip of floor and roof. The architect varied the section over 27 frames, adapting the hall to its surroundings and to the activities along its edge.",
      "look": "Compare a rib at a narrow end and one at the wider bend. Identify which geometric dimensions change.",
      "source": "Architecture Norway project account. Studio lodge.axon.jpg."
    },
    {
      "title": "Connect the changing rib planes",
      "body": "The glulam frames span crosswise. Roof elements cross the interval along the building. The same interval at hand height receives fitted shelves or a seat that joins neighbouring rib faces.",
      "look": "Follow a roof edge along three ribs, then repeat the same movement along a reading ledge.",
      "source": "Helen & Hard, The Design Levels and Rib Principles."
    },
    {
      "title": "Bend the sequence around its neighbours",
      "body": "The new hall changes direction and width between existing buildings. At the square the structural section opens the public entrance. Along the opposite edge its profile brings the ceiling down towards a seated reader.",
      "look": "Turn to plan view and trace the bend. Where do the changes in span and direction occur together?",
      "source": "Helen & Hard, Ground Floor Plan, Elevations and Sections."
    },
    {
      "title": "Build the chassis and fit the reading place",
      "body": "The ribs combine prefabricated glulam with CNC-cut plywood. An architectural study model can expose the order by erecting two adjacent ribs, adding the furniture profiles, then inserting the continuous ledge between them.",
      "look": "Compare the modelled ledge with the photograph of the physical detail model. Identify a piece that can be removed while the roof remains supported.",
      "source": "Studio model.detail.jpg and wall.section.detail.jpg. Helen & Hard reading-cave detail."
    }
  ],
  "focus": {"bay":[-1.3,2.9,3.4,7.3],"joint":[-1.3,7.36,.52,1.9]},
  "callouts": [
    {"at":[10.5,-5.3,1.5],"title":"Square and shared floor","body":"The angled hall opens toward the town square.","chapter":0},
    {"at":[-.85,7.45,1.18],"title":"Occupied rib edge","body":"Ledges fit within the interval between adjacent rib planes.","chapter":2},
    {"at":[-1.25,7.38,.52],"title":"Fitted shelf","body":"The furniture bears between successive rib faces.","chapter":5},
    {"at":[3.4,1.4,6.5],"title":"Changing section","body":"As the two plan edges turn at different stations, the spanning section changes length and orientation.","chapter":4},
    {"at":[-.75,7.65,2.7],"title":"Plywood profile","body":"The fitted plywood curves down into the occupied edge.","chapter":1}
  ],
  build(g) {
    // Paired endpoints sampled from the ground plan. Left and right bearings turn
    // at different stations; the span fans through the elbow and narrows at the end.
    const stations=[
      [0,137,24,310,24],[6,137,120,310,120],[12,137,222,310,222],
      [14,134,253,281,263],[17,90,286,279,310],[20,46,319,274,349],
      [22,18,342,245,379],[24,18,385,180,413],[26,18,439,74,473]
    ];
    const section=i=>{
      const j=stations.findIndex((r,k)=>k>0 && i<=r[0]);
      const a=stations[j-1],b=stations[j],t=(i-a[0])/(b[0]-a[0]);
      const val=k=>a[k]+(b[k]-a[k])*t;
      const left=[(val(2)-235)/17.2,(val(1)-172)/17.2], right=[(val(4)-235)/17.2,(val(3)-172)/17.2];
      const span=Math.hypot(right[0]-left[0],right[1]-left[1]), half=span/2;
      const P=(d,z)=>[left[0]+(right[0]-left[0])*(d+half)/span,left[1]+(right[1]-left[1])*(d+half)/span,z];
      const side=half*.08,low=4.1,crest=6.1+.55*Math.sin(i/26*Math.PI);
      return {P,half,side,low,crest,index:i};
    };
    const roofPts=s=>{
      const h=s.half,P=s.P;
      if(s.index<4)return [P(-h,s.low),P(-h*.42,s.low),P(-h*.28,s.crest-.36),P(s.side,s.crest),P(h,s.low+.47)];
      // The issued rib elevation sets the rising knee, offset crown and unequal eaves.
      const z=s.crest;
      return [P(-h,z*.40),P(-h*.74,z*.73),P(-h*.26,z*.87),P(h*.30,z),P(h,z*.81)];
    };
    const mix=(a,b,t)=>a.map((q,k)=>q+(b[k]-q)*t);
    const prism=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
    // Rib center lines fan at the plan elbow. Each section has its own transverse axis.
    function sectionOffset(s,p,d){
      const a=s.P(-s.half,0),b=s.P(s.half,0);
      return [p[0]-(b[1]-a[1])*d/(2*s.half),p[1]+(b[0]-a[0])*d/(2*s.half),p[2]];
    }
    function edgeRing(s,p,w,bottom,top){
      return [[-w/2,bottom],[w/2,bottom],[w/2,top],[-w/2,top]].map(([offset,lift])=>{
        const point=sectionOffset(s,p,offset);point[2]+=lift;return point;
      });
    }
    function upright(s,u,z,name){
      const vertices=[];
      for(const top of [0,z])for(const [du,dw] of [[-.23,-.11],[.23,-.11],[.23,.11],[-.23,.11]])
        vertices.push(sectionOffset(s,s.P(u+du,top),dw));
      g.mesh(vertices,prism,'support',name,1,{closed:true});
    }
    function endPanel(s,profile,name){
      const vertices=[];
      for(const dw of [-.025,.025])for(const [u,z] of profile)vertices.push(sectionOffset(s,s.P(u,z),dw));
      const n=profile.length,face=profile.map((_,i)=>i);
      const faces=[face,face.map(i=>i+n).reverse()];
      for(let j=0;j<n;j++){const k=(j+1)%n;faces.push([j,k,k+n,j+n]);}
      g.mesh(vertices,faces,'joint',name,3);
    }
    for(let i=0;i<27;i++){
      const s=section(i),h=s.half;
      const tag=(kind,name)=>name+' · '+kind+' '+(i+1);
      const strip=(a,b,w,d,r,n,k)=>g.beam(a,b,w,d,r,tag('interval',n),k);
      const surface=(a,r,n,k)=>g.face(a,r,tag('interval',n),k);
      const u=roofPts(s),a=s.P(-h,0),b=u[0],d=u[u.length-1],e=s.P(h,0);
      upright(s,-h,b[2]-.28,tag('rib','Glulam rib, outer upright'));
      upright(s,h,d[2]-.28,tag('rib','Glulam rib at occupied edge'));
      for(let k=0;k<u.length-1;k++){
        const rings=[u[k],u[k+1]].flatMap(p=>edgeRing(s,p,.24,-.28,.28));
        g.mesh(rings,prism,'primary',tag('rib',k===0&&i<4?'Sloping glulam rib, low shoulder':'Sloping glulam rib, articulated roof beam'),2,{closed:true});
      }
      if(i===11 || i===12){
        const side=[-(e[1]-a[1])/(2*h),(e[0]-a[0])/(2*h)];
        const plate=(points,name)=>g.face(points.map(([u,z])=>{
          const q=s.P(u,z);return [q[0]+side[0]*.109,q[1]+side[1]*.109,q[2]];
        }),'joint',tag('rib',name),3);
        for(const base of [-h,h]){
          for(const offset of [-.13,.13])plate([[base+offset-.055,.03],[base+offset+.055,.03],[base+offset+.055,.35],[base+offset-.055,.35]],'Base plate tongue at rib foot, cutaway');
        }
        const y=s.crest*.73,k=-h*.74;
        plate([[k-.27,y-.26],[k-.09,y+.12],[k+.33,y+.20],[k+.30,y+.06],[k+.03,y],[k-.14,y-.32]],'Concealed knee plate zone, cutaway');
      }
      if(i>=6&&i<=23){
        // Plywood return at each end of the shelf interval. In the cave
        // intervals the profile extends to the projecting, floor-seated bench.
        const reach=i>=14&&i<=16?5.14:1.08;
        const profile=[[h-.16,0],[h-.16,3.48],[h-.38,2.70],[h-.80,2.41],[h-1.06,2.18],
          [h-1.06,.65],[h-reach,.65],[h-reach,0]];
        endPanel(s,profile,tag('rib','Plywood furniture end profile on floor'));
      }
      if(i===26)continue;
      const v=section(i+1),w=roofPts(v);
      // The upper rib face, rafter seats and covering are produced from the
      // same end sections, including where successive frames fan in plan.
      const lift=(p,z)=>[p[0],p[1],p[2]+z];
      for(let k=0;k<u.length-1;k++){
        const samples=[0,.15,.65,1];
        for(let j=1;j<samples.length;j++){
          const l=samples[j-1],r=samples[j];
          const c=[mix(u[k],u[k+1],l),mix(w[k],w[k+1],l),mix(w[k],w[k+1],r),mix(u[k],u[k+1],r)];
          surface(c.map(p=>lift(p,.58)),'plate','Roof battens between rafters',4);
        }
        for(const t of [.15,.65]){
          const points=[];
          for(const [a,b] of [[u[k],u[k+1]],[w[k],w[k+1]]]){
            const half=.04/Math.hypot(b[0]-a[0],b[1]-a[1]);
            for(const [dt,z] of [[-half,.28],[half,.28],[half,.58],[-half,.58]])points.push(lift(mix(a,b,t+dt),z));
          }
          g.mesh(points,prism,'secondary',tag('interval','Roof rafter seated on glulam'),3,{closed:true});
        }
      }
      surface([a,e,v.P(v.half,0),v.P(-v.half,0)],'plate','Library floor strip',4);
      if(i===14 || i===15){
        // Sheet 10 gives the furniture levels, R100/R200 bends, and 9 mm top cover.
        // Distances below are measured inward from the vertical back of the cavity.
        function roundedSection(corners){
          const out=[],count=corners.length;
          for(let j=0;j<count;j++){
            const [u,z,r]=corners[j];
            if(!r){out.push([u,z]);continue;}
            const prev=corners[(j+count-1)%count],next=corners[(j+1)%count];
            const pa=[prev[0]-u,prev[1]-z],pb=[next[0]-u,next[1]-z];
            const la=Math.hypot(...pa),lb=Math.hypot(...pb);
            const a=pa.map(k=>k/la),b=pb.map(k=>k/lb);
            const theta=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1])));
            const tangent=r/Math.tan(theta/2),bis=[a[0]+b[0],a[1]+b[1]];
            const factor=r/(Math.sin(theta/2)*Math.hypot(...bis));
            const cu=u+factor*bis[0],cz=z+factor*bis[1];
            const start=Math.atan2(z+a[1]*tangent-cz,u+a[0]*tangent-cu);
            const end=Math.atan2(z+b[1]*tangent-cz,u+b[0]*tangent-cu);
            const sweep=Math.atan2(Math.sin(end-start),Math.cos(end-start));
            for(let m=0;m<=6;m++){
              const angle=start+sweep*m/6;
              out.push([cu+r*Math.cos(angle),cz+r*Math.sin(angle)]);
            }
          }
          return out;
        }
        function lining(corners,loop,thickness,name){
          const section=roundedSection(corners),n=section.length;
          const offset=section.map(([u,z],j)=>{
            const a=section[loop?(j+n-1)%n:Math.max(0,j-1)];
            const b=section[loop?(j+1)%n:Math.min(n-1,j+1)];
            const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
            return [u-thickness*dz/length,z+thickness*dx/length];
          });
          const points=[];
          for(const rib of [s,v])for(const layer of [section,offset]){
            for(const [u,z] of layer)points.push(rib.P(rib.half-.31-u,z));
          }
          const faces=[];
          for(let j=0;j<(loop?n:n-1);j++){
            const k=(j+1)%n;
            faces.push([j,k,2*n+k,2*n+j],[n+k,n+j,3*n+j,3*n+k],
              [n+j,n+k,k,j],[2*n+j,2*n+k,3*n+k,3*n+j]);
          }
          if(!loop)for(const j of [0,n-1])faces.push([j,2*n+j,3*n+j,n+j]);
          g.mesh(points,faces,'joint',tag('interval',name),3);
        }
        // A single returned inner lining surrounds the cavity. The two inclined
        // returns connect the 500 mm seats to a footwell 150 mm above the floor.
        lining([[0,.50,.10],[0,1.89,.20],[1.925,1.64,.20],[2.65,.50,.105],
          [1.68,.50,.10],[1.52,.15,.10],[.71,.15,.10],[.565,.50,.10]],
          true,.012,'Continuous reading cave lining, seats and footwell');
        // The outer cover passes over the cavity and forms a distinct 635 mm bench.
        const toe=4.44+.635/Math.tan(57.2*Math.PI/180);
        lining([[-.18,2.80],[-.18,2.045,.48],[1.99,1.79,.20],
          [2.76,.635,.20],[4.44,.635,.20],[toe,0]],
          false,-.009,'Outer plywood cover and projecting reading bench');
        // Published underside profile leaves an open bay for book bins.
        lining([[2.65,0],[2.65,.55,.10],[4.39,.55,.10],[toe-.10,0]],
          false,.012,'Storage recess beneath projecting reading bench');
      }else if(i>5&&i<23){
        for(const z of [.24,.59,.94,1.29,1.64]) {
          surface([s.P(h-.16,z),s.P(h-1.04,z),v.P(v.half-1.04,z),v.P(v.half-.16,z)] ,'joint','Shelving or reading ledge between ribs',3);
        }
        strip(s.P(h-.35,.51),v.P(v.half-.35,.51),.12,.22,'joint','Furniture ledge bearing between rib faces',3);
      }
    }
    // The mezzanine plan marks a narrow gallery along the existing theatre flank.
    // Its inside edge withdraws as the public entrance widens.
    for(let i=4;i<14;i++){
      const a=section(i),b=section(i+1),width=index=>Math.min(2.65,.65+(index-4)*.40);
      g.face([a.P(a.half-width(i),3.15),a.P(a.half,3.15),b.P(b.half,3.15),b.P(b.half-width(i+1),3.15)],'plate','Mezzanine gallery alongside the theatre',4);
    }
    g.zone([-9.6,1.5,1.45],[4.6,4.7,2.8],'Town-square entry and café');
    g.zone([9.8,-5.4,1.45],[3.6,3.0,2.8],'Youth collection in the tapered wing');
    g.zone([-5,2.5,2],[12,5,3.8],'Open public library floor');
    g.zone([-3.5,6.6,1.18],[4.8,1.7,2.2],'Reading niches alongside circulation');
  }

};
