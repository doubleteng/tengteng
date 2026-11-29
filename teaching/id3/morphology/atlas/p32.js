window.ATLAS[32] = {
  "name": "Scarborough Civic Centre Branch Library",
  "architect": "LGA Architectural Partners with Philip H. Carter Architecture + Urban Planning",
  "location": "Toronto, Canada",
  "material": "Mass timber",
  "summary": "Splayed spruce column clusters link four tilted green roofs. A single open library floor can therefore extend beneath several overhead structures and clerestories.",
  "scaleNote": "The floor plan sets the straighter street edge, curved northern wing and east courtyard notch. Four fanning strips and representative splayed column pairs follow the axon and construction photographs. The enclosed footprint is scaled to the architect’s 14,500 ft² gross area. Individual room areas, eave heights, curves and the distribution of columns are approximate.",
  "sourceNotes": [
    "The architect’s Axonometry.jpg calls the roof arrangement a reciprocal frame. Blackwell identifies three stacked framing layers and columns that frequently support two differently pitched roofs.",
    "The 3D view exposes representative framing strips. The model recesses the commons at the story courtyard between children’s and teen collections. The original plan locates the individual pavilions and court planting."
  ],
  "references": [
    {
      "title": "Studio precedent folder",
      "url": "https://drive.google.com/drive/folders/1j_HSAz96E8CCy_BvfKACH7jJ7aOhFcnL"
    },
    {
      "title": "LGA · pavilion, public rooms and clerestories",
      "url": "https://lga-ap.com/portfolio/toronto-public-library-scarborough-civic-centre-branch/"
    },
    {
      "title": "Blackwell · roof structure",
      "url": "https://blackwell.ca/portfolio/project/scarborough-civic-centre-library"
    },
    {
      "title": "Wood WORKS! · engineer on column clusters, p. 5",
      "url": "https://www.codechek.ca/wp-content/uploads/2020/03/LIBRARIES.pdf"
    }
  ],
  "chapters": [
    {
      "title": "Read a single public floor",
      "body": "The commons, collections and reading places share one accessible floor. Small enclosed program pavilions sit within that field, allowing the roof rhythm to cross the boundaries between activities.",
      "look": "Walk from the commons to a reading area and count the roof boundaries crossed without a change in floor level.",
      "source": "Studio Floor-Plan.jpg and Axonometry.jpg. LGA project account."
    },
    {
      "title": "Identify a splayed support pair",
      "body": "Splayed spruce glulam legs gather roof loads into clusters. Blackwell describes three framing layers stacked above them. Their relative heights permit members to extend beyond the supports.",
      "look": "At one head, trace an upper member down through the stack to the inclined timber leg.",
      "source": "Blackwell project account. Studio interior.1.jpg and 2A_EXPLODED_AXON.jpg."
    },
    {
      "title": "Look for a shared column cluster",
      "body": "A useful bay includes the bracketing clusters and the roof segment between them. At a typical interface, the legs of one cluster reach two roofs at different heights. The edge bay has a different overhang.",
      "look": "Compare a cluster at an internal roof boundary with one on the perimeter. Which carries two roof planes?",
      "source": "Wood WORKS! Libraries supplement, p. 5. Studio Axonometry.jpg."
    },
    {
      "title": "Trace load across the roof seam",
      "body": "The overlapping roof members feed primary beams and clustered columns. Those clusters link the four roofs and provide lateral resistance as well as supporting their weight. The clerestory occupies the height difference at a seam.",
      "look": "Follow two adjacent planes down to a shared cluster. Then find a place where daylight passes between them.",
      "source": "Wood WORKS! Libraries supplement, p. 5. Blackwell structural description."
    },
    {
      "title": "Fan the roofs over a broadening plan",
      "body": "The four roof bands vary in width and alternate their slope. Between them clerestories admit light and frame views of planting above the lower roofs. Their edges register the irregular site geometry.",
      "look": "In plan view compare the two ends of one band. In elevation identify which roof becomes visible through the adjacent opening.",
      "source": "Studio Axonometry.jpg, Floor-Plan.jpg and LGA project account."
    },
    {
      "title": "Stack the model in structural order",
      "body": "The source exploded axon separates program pavilions, column clusters, framing and roof landscape. A model can expose the stacked framing by leaving one strip of roof open. Build two adjacent roof fragments to see the shared cluster work.",
      "look": "Assemble the two roof fragments at their different heights. Record where the cluster needs distinct head elevations.",
      "source": "Studio 2A_EXPLODED_AXON.jpg and Axonometry.jpg. Blackwell project account."
    }
  ],
  "focus": {
    "bay": [0.0, 1.51, 2.6, 10.125],
    "joint": [-8.426, -0.604, 3.7, 3.24]
  },
  "callouts": [
    {
      "at": [-16.61, -7.55, 1.4],
      "title": "Library commons",
      "body": "A continuous floor spans several overhead bays.",
      "chapter": 0
    },
    {
      "at": [0.0, -0.604, 4.65],
      "title": "Roof seam",
      "body": "A change in roof height permits a clerestory.",
      "chapter": 3
    },
    {
      "at": [-6.795, 0.302, 4.2],
      "title": "Crossed column cluster",
      "body": "One group can serve two adjoining roof planes.",
      "chapter": 2
    },
    {
      "at": [24.16, 18.12, 5.5],
      "title": "Fanned roof edge",
      "body": "The footprint broadens along the roof strips.",
      "chapter": 4
    },
    {
      "at": [7.55, -9.513, 4.5],
      "title": "Stacked framing",
      "body": "The upper roof members cross the lower lines of support.",
      "chapter": 1
    }
  ]
,
  build(api) {
    // The architect publishes 14,500 ft² for the single-storey branch. The
    // enclosed teaching footprint calibrates horizontal scale; heights remain a separate estimate.
    const plan=1.51,world=p=>[p[0]*plan,p[1]*plan,p[2]];
    const g={
      face:(pts,...args)=>api.face(pts.map(world),...args),
      beam:(a,b,...args)=>api.beam(world(a),world(b),...args),
      box:(p,size,...args)=>api.box(world(p),size,...args),
      zone:(p,size,name)=>api.zone(world(p),world(size),name)
    };
    // Four adjoining roof strips fan in plan and reverse their pitch.
    // The LGA roof site plan shows four different terminal outlines, including
    // the shorter roof beside the story courtyard. The floor stops inside the west eave.
    const ends=[[20.5,20.5],[12.6,11.4],[15.6,12.8],[17.1,12.8]];
    const X=(t,j,v)=>-18+36*t+Math.max(0,(t-.65)/.35)*(ends[j][0]*(1-v)+ends[j][1]*v-18);
    const curve=[0,.0,.14,.8,1.7];
    const Y=(t,j)=>{
      const j0=Math.max(0,Math.min(3,Math.floor(j))),u=j-j0;
      const arc=curve[j0]+u*(curve[j0+1]-curve[j0]);
      return -11+j*(4.1+.55*t)+arc*4.3*t*t-.95*t;
    };
    const Z=(t,j,v)=>4.6+(j%2===0?1.15:-1.15)*(2*t-1)+.4*v+.24*(j%2);
    const P=(t,j,v=0)=>[X(t,j,v),Y(t,j+v),Z(t,j,v)];
    function levelAt(x,y,j,t,v){
      for(let n=0;n<5;n++){
        const p=P(t,j,v),dt=P(t+.00001,j,v),dv=P(t,j,v+.00001);
        const a=(dt[0]-p[0])*1e5,b=(dv[0]-p[0])*1e5,c=(dt[1]-p[1])*1e5,d=(dv[1]-p[1])*1e5,det=a*d-b*c;
        const ex=x-p[0],ey=y-p[1];t+=(d*ex-b*ey)/det;v+=(a*ey-c*ex)/det;
      }
      return Z(t,j,v);
    }
    // Bevel each bearing to the roof pitch at the actual member sides. The
    // three framing layers share one roof surface through each splayed strip.
    const roofMember=(j,ta,va,tb,vb,width,soffit,depth,role,name,stage)=>{
      const start=P(ta,j,va),end=P(tb,j,vb),dx=end[0]-start[0],dy=end[1]-start[1];
      const length=Math.hypot(dx,dy),ox=-dy/length*width/(2*plan),oy=dx/length*width/(2*plan);
      const points=[],faces=[],segments=8;
      for(let k=0;k<=segments;k++){
        const u=k/segments,t0=ta+(tb-ta)*u,v0=va+(vb-va)*u,mid=P(t0,j,v0);
        for(const [side,lift] of [[-1,0],[0,0],[1,0],[1,depth],[0,depth],[-1,depth]]){
          const x=mid[0]+side*ox,y=mid[1]+side*oy;
          points.push(world([x,y,levelAt(x,y,j,t0,v0)+soffit+lift]));
        }
        if(k)for(let q=0;q<6;q++){const i=6*(k-1),h=(q+1)%6;faces.push([i+q,i+h,i+6+h,i+6+q]);}
      }
      const endIndex=6*segments;faces.push([5,4,1,0],[4,3,2,1],[0,1,4,5].map(k=>endIndex+k),[1,2,3,4].map(k=>endIndex+k));
      api.mesh(points,faces,role,name,stage);
    };
    const cuts=[0,.07,.215,.36,.505,.65,.79,.93,1];
    for(let j=0;j<4;j++){
      const roof=n=>n+' · roof '+(j+1);
      for(let k=0;k<8;k++){

        const s=cuts[k],t=cuts[k+1], a=P(s,j),b=P(t,j),c=P(t,j,1),d=P(s,j,1);
        g.face([a,b,c,d],'plate','Planted roof plane '+(j+1),4);
        if(s>=.07 && !(j===1 && s>=.65)){
          const floor=[a,b,c,d].map(([x,y])=>[x,y,0]);
          if(j===1 && k===3){
            // Model one accessible panel removed to expose the service void at the commons.
            const sample=(u,v,z)=>{const p=P(s+(t-s)*u,j,v);return [p[0],p[1],z];};
            const patch=(u0,u1,v0,v1,z,name)=>g.face([[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>sample(u,v,z)),'plate',name,4);
            patch(0,1,0,1,-.90,'Concrete slab beneath raised public floor · sampled bay');
            const cols=8,rows=7;
            for(let m=0;m<=cols;m++)for(let l=0;l<=rows;l++){
              const u=m/cols,v=l/rows;
              g.beam(sample(u,v,-.90),sample(u,v,-.035),.045,.045,'secondary','Pedestal under access floor · sample',3);
              if(m<cols && l<rows && !(m===4 && l===3)){
                const corners=[[u,v],[(m+1)/cols,v],[(m+1)/cols,(l+1)/rows],[u,(l+1)/rows]];
                const vertices=[-.035,0].flatMap(z=>corners.map(([a,b])=>world(sample(a,b,z))));
                api.mesh(vertices,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'plate','Single public floor · removable access panel · roof 2',4,{closed:true});
              }
            }
          }else g.face(floor,'plate',roof('Single public floor'),4);
        }

        for(const f of [s,(s+t)/2])roofMember(j,f,-.07,f,1.07,.15,-.46,.28,'secondary',roof('Overlapping transverse roof member'),3);
        for(const v of [.2,.42,.64,.86])roofMember(j,s,v,t,v,.12,-.18,.18,'secondary',roof('Upper timber framing above transverse members'),3);
        if(j>0){
          const l=P(s,j-1,1);g.beam(l,a,.10,.16,'secondary',roof('Clerestory between staggered roofs'),3);
        }
      }
      const bearingStations=[.07,.36,.65,.93];
      const girderEnds=[0,...bearingStations,1];
      for(let k=1;k<girderEnds.length;k++)for(const v of [.12,.85]){
        roofMember(j,girderEnds[k-1],v,girderEnds[k],v,.24,-.93,.47,'primary',roof('Longitudinal glulam girder, lower layer'),2);
      }
      for(const f of bearingStations)for(const v of [0,1]){
        if(v===0&&j>0)continue;
        const line=j+v,targets=v===0?[[j,.12],[j,.12]]:
          (j<3?[[j,.85],[j+1,.12]]:[[j,.85],[j,.85]]);
        const xx=X(f,j,v),yy=Y(f,line);
        for(let q=0;q<targets.length;q++){
          const [r,girderV]=targets[q],direction=q===0?-1:1;
          // Interior bearings sit at the station at which each girder meets
          // its own leg. Exterior pairs spread along a single girder.
          const station=f+(line===0||line===4?direction*.012:0);
          const target=P(station,r,girderV);
          const foot=[xx-direction*.52,yy+direction*(line===0||line===4?.25:.065)];
          const points=[];
          for(const isHead of [false,true])for(const [dx,dy] of [[-.145,-.15],[.145,-.15],[.145,.15],[-.145,.15]]){
            const anchor=isHead?target:foot,x=anchor[0]+dx/plan,y=anchor[1]+dy/plan;
            points.push(world([x,y,isHead?levelAt(x,y,r,station,girderV)-.93:.134]));
          }
          const label=' carrying roof '+(r+1)+' · line '+line;
          const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
          api.mesh(points,faces,'support','Splayed spruce glulam column'+label,1,{closed:true});
          g.box([foot[0],foot[1],.067],[.31,.36,.134],'joint','Individual steel shoe'+label,2);
        }
      }
    }
    g.zone([-11,-5,1.45],[8,8,2.8],'Entry and open library commons');
    g.zone([9,-8.3,1.5],[12,3.3,2.8],'Children’s collections');
    g.zone([7,1.6,1.5],[9,3.4,2.8],'Teen collections');
    const court=[P(.65,1,0),P(1,1,0),P(1,1,1),P(.65,1,1)].map(([x,y])=>[x,y,-.03]);
    g.face(court,'program','Open story courtyard',4);
    g.zone([15.2,1.5,1.6],[3.6,3.6,3.1],'Mechanical room at end of teen wing');
    // The architects locate the community room and media lab in the band along the curved northern edge.
    function pavilion(a,b,side,name){
      const plan=[[a,.06],[b,.06],[b,side],[a,side]].map(([t,v])=>P(t,3,v));
      const bottom=plan.map(([x,y])=>[x,y,.03]),top=plan.map(([x,y])=>[x,y,3.05]);
      const cx=plan.reduce((sum,p)=>sum+p[0],0)/4,cy=plan.reduce((sum,p)=>sum+p[1],0)/4;
      const inside=plan.map(([x,y])=>[cx+(x-cx)*.982,cy+(y-cy)*.982]);
      const low=inside.map(([x,y])=>[x,y,.07]),high=inside.map(([x,y])=>[x,y,3.01]);
      g.face(high,'program',name,4);g.face(low,'program',name,4);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        g.face([low[i],low[j],high[j],high[i]],'program',name,4);
        if(i!==0)g.face([bottom[i],bottom[j],top[j],top[i]],'plate','Interior partition to '+name,3);
      }
    }
    pavilion(.22,.405,.94,'Community program room');
    pavilion(.66,.785,.92,'Media lab');
  }

};
