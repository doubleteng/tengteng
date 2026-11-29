window.ATLAS[10] = {
  "name": "Lion-Feuchtwanger-Straße 61",
  "architect": "FAR frohn&rojas",
  "location": "Berlin, Germany",
  "material": "Precast concrete",
  "summary": "The two six-storey apartment buildings share a semi-sunken mobility floor beneath a raised garden. The architects led visitors through the completed buildings in May 2025. Industrial double tees span the depth of each bar. Their projecting ribs carry courtyard access galleries that change width from bay to bay.",
  "scaleNote": "Bars are approximately 60 m long. The 2.50 m tees, 3.75 m column grid and about 18 m court are published. The plan gives about 11.6 m between the street and court rows and six broad curves at garden level and twelve smaller projections in the typical upper-gallery plan. Local edge radii, stair angles and terminal core dimensions are proportional. The continuous stair soffits represent the flight between landings. Their concealed construction is unverified.",
  "sourceNotes": [
    "The structural axonometry shows columns, support beams, double tees and projecting gallery pieces. The floor plans show how multiple apartment types occupy that kit.",
    "The completed courtyard shows projecting ribs across the two end lightwells and a curved stair down through the middle opening. The upper galleries begin above the two-storey maisonettes.",
    "The project uses a 1.25 m coordination module. Three tees and two 3.75 m column bays share one 7.50 m repetition."
  ],
  "references": [
    {
      "title": "FAR frohn&rojas · project record",
      "url": "https://www.f-a-r.net/projects/155_lfs61/"
    },
    {
      "title": "Deutsche BauZeitschrift · member dimensions and support rhythm",
      "url": "https://www.dbz.de/artikel/lion-feuchtwanger-strasse-berlin-4321907.html"
    },
    {
      "title": "ARCH+ · visit to the completed building with Marc Frohn, May 2025",
      "url": "https://www.archplus.net/de/archplus-features-127-wohnungsbau-lion-feuchtwanger-strasse/"
    },
    {
      "title": "ID3 course drawings and readings",
      "url": "https://drive.google.com/drive/folders/11fJX73Va0rxWZ2OjyN_WEgaBHlkifu77"
    }
  ],
  "chapters": [
    {
      "title": "A dwelling crosses the bar",
      "body": "Through-apartments connect a more private outer elevation to kitchens and living areas near the common access gallery. Two bars enclose a raised communal landscape above cycle and car parking.",
      "look": "Trace a route from the court through an apartment to its opposite facade.",
      "source": "far-lfs-floor-plan-2nd-level-24.jpg · far-lfs-cross-section-20.jpg"
    },
    {
      "title": "Double tees project beyond the carrier",
      "body": "Precast columns carry longitudinal beams. The twin ribs of each floor unit span across the apartment and project past the courtyard carrier, supporting access-deck components outside the facade.",
      "look": "Inside, trace the flange sideways to the two stems of the same casting. Outside, trace the separate gallery slab to their projecting ends. Both paths continue along the stems to the carriers.",
      "source": "far-lfs-axonometry-precast-elements-19.jpg · balcony cantilever 3.jpg"
    },
    {
      "title": "Two rhythms share a 7.50 m repeat",
      "body": "The 2.50 m-wide tee meets a support system whose columns repeat every 3.75 m. Two column intervals accept three units. Their common 1.25 m planning module lets room widths and access projections vary.",
      "look": "Count tees and column gaps over the same length. Where do their edges realign?",
      "source": "precast elements 1.jpg · Deutsche BauZeitschrift, Industrial fabrication"
    },
    {
      "title": "Structure and partitions have different intervals",
      "body": "The columns and carriers continue across apartment boundaries. Light partitions allocate different apartment sizes within the open frame. The common gallery remains continuous where adjoining apartments change layout.",
      "look": "Compare the structural axon with apartment types 01a and 05 and locate a partition that can shift.",
      "source": "far-lfs-apartment-type-01a-12.jpg · far-lfs-apartment-type-05-14.jpg"
    },
    {
      "title": "An inhabited edge faces the shared garden",
      "body": "The bars present straight, closed edges toward neighboring blocks and undulating access galleries toward the court. Variations in the rib projections produce wider and narrower places to pause along the route.",
      "look": "Look along the inner elevation and follow one gallery through its narrowest and widest parts.",
      "source": "far-lfs-elevation-north-22.jpg · BALCONIES.jpg · two sides.jpg"
    },
    {
      "title": "Lay out the kit before dividing rooms",
      "body": "For a physical model, set the supports at three planning modules, lay two-module-wide folded tees transversely and add the court deck pieces. Non-load-bearing partitions can follow once those spans are fixed.",
      "look": "Assemble one 7.50 m repeat and test which pieces remain shared by the apartment next door.",
      "source": "Construction 1.jpg · precast detail 2.jpg · far-lfs-axonometry-precast-elements-19.jpg"
    }
  ],
  "focus": {
    "bay": [
      9.4,
      4.2,
      5.8,
      6.5
    ],
    "joint": [
      7.5,
      8.3,
      5.65,
      1.65
    ]
  },
  "callouts": [
    {
      "at": [
        12,
        4.2,
        7.2
      ],
      "title": "Through dwelling",
      "body": "The apartment reaches both elevations.",
      "chapter": 0
    },
    {
      "at": [
        8.1,
        8.7,
        5.66
      ],
      "title": "Projecting tee rib",
      "body": "The floor structure continues past the court-side carrier.",
      "chapter": 1
    },
    {
      "at": [
        7.5,
        11.55,
        5.8
      ],
      "title": "Two rhythms realign",
      "body": "At 7.5 m, three tee widths equal two column intervals.",
      "chapter": 2
    },
    {
      "at": [
        15,
        0,
        8.7
      ],
      "title": "Longitudinal carrier",
      "body": "The carrier crosses more than one apartment subdivision.",
      "chapter": 3
    },
    {
      "at": [
        10,
        10.3,
        5.84
      ],
      "title": "Gallery bulge",
      "body": "Extra projection makes the access route locally wider.",
      "chapter": 4
    },
    {
      "at": [
        7.5,
        11.55,
        5.6
      ],
      "title": "Column–carrier–tee",
      "body": "These three pieces give the assembly its two span directions.",
      "chapter": 5
    }
  ],
  build(g) {

    const bay=3.75, length=60, depth=11.55, hs=2.9;
    // A continuous flight body conveys the support between landings;
    // the published stair plan does not resolve the underside construction.
    function flightTread(x,width,y0,y1,z0,z1,name){
      const section=[[y0,z0-.10],[y1,z1-.10],[y1,z1],[y0,z1]];
      const pts=[x-width/2,x+width/2].flatMap(a=>section.map(([b,c])=>[a,b,c]));
      g.mesh(pts,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'secondary',name,3,{closed:true});
    }
    for(const [edge,sign] of [[0,1],[41.9,-1]]){
      const outer=edge, court=edge+sign*depth, dir=sign;
      for(let k=0;k<=16;k++)for(const y of [outer,court]){
        for(let j=0;j<6;j++)g.beam([k*bay,y,j*hs-.40],[k*bay,y,(j+1)*hs-.85],.35,.4,'support','Precast column on 3.75 m rhythm',2);
      }
      for(let j=0;j<=6;j++){
        const z=j*hs;
        for(const y of [outer,court])for(let k=0;k<16;k++)g.beam([k*bay,y,z-.625],[(k+1)*bay,y,z-.625],.40,.45,'primary','Longitudinal precast carrier',2);
        for(let k=0;k<24;k++){
          const x=k*2.5;
          // The two-storey courtyard maisonette has no access deck at its mezzanine.
          // At the podium six broad curves follow the paving; the typical upper plan has twelve.
          const projection=s=>j===1?0:j===0?1.28+1.58*(1-Math.cos(s*Math.PI/5)):1.28+1.01*(1-Math.cos(s*2*Math.PI/5));

          // Five mirrored pairs of private stairs appear on the maisonette
          // plans. Only the intermediate floor opens above those flights.
          const nearStair=j===1 && (x>0&&x%10===0 || x+2.5<60&&(x+2.5)%10===0);
          const atLeft=x%10===0;
          const roomY=t=>outer+dir*t, shaftNear=5.04,shaftFar=8.68;
          const flange=(a,b,c,d)=>{
            g.box([(a+b)/2,roomY((c+d)/2),z+.055],[b-a,d-c,.13],'plate','2.5 m double-tee flange',4);
          };
          for(const dx of [.625,1.875]){
            const trimmed=nearStair && (atLeft?dx<1.1:dx>1.4);
            for(const [from,to] of trimmed?[[0,shaftNear],[shaftFar,depth]]:[[0,depth+projection(x+dx)]])
              g.beam([x+dx,roomY(from),z-.205],[x+dx,roomY(to),z-.205],.17,.39,'secondary','TT stem with walking-deck projection',3);
          }
          if(nearStair){
            const a=atLeft?x:x+1.38,b=atLeft?x+1.12:x+2.5;
            flange(x+.02,x+2.48,0,shaftNear);
            flange(x+.02,x+2.48,shaftFar,depth);
            flange(atLeft?b:x+.02,atLeft?x+2.48:a,shaftNear,shaftFar);
            // Closed stair run supported between the two levels. Each tread has
            // a flat upper surface and an inclined soffit; adjacent risers meet.
            const count=16;
            for(let t=0;t<count;t++){
              const y0=roomY(shaftFar-(shaftFar-shaftNear)*t/count),y1=roomY(shaftFar-(shaftFar-shaftNear)*(t+1)/count);
              flightTread((a+b)/2,b-a-.07,y0,y1,t*hs/count,(t+1)*hs/count,'Private maisonette stair tread');
            }
          }else flange(x+.02,x+2.48,0,depth);
          if(j!==1){
            // One curved precast gallery unit sits on the two exposed stems.
            const run=Array.from({length:7},(_,i)=>x+i*2.5/6);
            const rim=[[x,court],[x+2.5,court],...run.reverse().map(u=>[u,court+dir*projection(u)])];
            if(dir<0)rim.reverse();
            const n=rim.length;
            const layers=[z-.01,z+.12].flatMap(h=>rim.map(([u,v])=>[u,v,h]));
            const faces=[rim.map((_,i)=>n-1-i),rim.map((_,i)=>n+i)];
            for(let i=0;i<n;i++){const k=(i+1)%n;faces.push([i,k,k+n,i+n]);}
            g.mesh(layers,faces,'plate','Splayed courtyard access slab',4);
          }
        }

      }
      for(let j=0;j<6;j++){
        // The architects' elevation counts seventeen 3.75 m bays,
        // including a half-bay beyond each end column. Solid street panels
        // and windows exchange positions on successive residential floors.
        for(let k=0;k<17;k++){
          if((k+j)%2!==1)continue;
          const cx=k*bay;
          g.box([cx,outer-dir*.12,(j+.5)*hs],[bay-.035,.19,hs-.19],'secondary','Opaque street facade panel',4);
        }
        if(j<2){
          if(j===0)for(let k=0;k<10;k++)g.zone([4.95+k*5.55,(court+outer)/2,hs],[5.3,depth-.55,2*hs-.34],'Courtyard-access maisonette');
        }else for(let k=0;k<8;k++)g.zone([3.75+k*7.5,(court+outer)/2,(j+.5)*hs],[7.2,depth-.55,hs-.36],'Upper through-apartment field');
        if(j>=2)g.zone([30,court+dir*1.05,(j+.5)*hs],[58.0,1.5,hs-.36],'Common access gallery');
        for(const x of [-1.15,61.15]){
          const z=j*hs;
          const y=t=>outer+dir*t;
          // FAR's typical floor plan shows one straight stair and a parallel passage on the inboard side.
          const outward=x<0?-1:1, flightX=x+outward*.48, walkX=x-outward*.68;
          const near=6.63,far=11.32,steps=17,stepRun=(far-near)/steps;
          for(let tread=0;tread<steps;tread++){
            flightTread(flightX,1.28,y(near+tread*stepRun),y(near+(tread+1)*stepRun),z+tread*hs/steps,z+(tread+1)*hs/steps,'Corner access stair tread');
          }
          g.box([walkX,y((near+far)/2),z-.095],[1.04,far-near,.19],'plate','Passage alongside open corner stair',4);
          for(const [a,b] of [[3.26,near],[far,12.325]])g.box([x,y((a+b)/2),z-.095],[2.30,b-a,.19],'plate','Landing to courtyard gallery',4);
          if(j===5)g.box([x,y((far+12.325)/2),z+hs-.095],[2.30,12.325-far,.19],'plate','Top corner stair landing',4);
          if(j===0){
            for(const offset of [-.88,.88])g.box([x+offset,y(2.3),-1.15],[.16,1.92,2.30],'core','Lift shaft below entry at mobility level',2);
            g.box([x,y(2.3-.9),-1.15],[1.6,.14,2.30],'core','Lift shaft return at mobility level',2);
          }
          for(const offset of [-.88,.88])g.box([x+offset,y(2.3),z+hs/2],[.16,1.92,hs],'core','Corner lift shaft',2);
          g.box([x,y(2.3-.9),z+hs/2],[1.6,.14,hs],'core','Corner lift return',2);

        }
      }
    }
    g.box([30,20.95,-2.45],[64.6,42.5,.30],'plate','Shared mobility level',1);
    // Ground/mobility plan: the exterior and court-side support lines
    // continue down into the shared storey. The four recessed groups
    // follow the diagonally set workshop/parking partitions of the plan.
    for(const y of [0,11.55,30.35,41.9])for(let k=0;k<=16;k++){
      g.beam([k*bay,y,-2.30],[k*bay,y,0],.37,.42,'support','Lower column at the mobility floor',2);
    }
    // Wall centrelines from the final mobility-level drawing. Register the
    // published sheet to the sixteen 3.75 m intervals and outer rows.
    const basementPoint=([u,v])=>[(395+u*.546-264)*60/805,(783-355-v*286/524)*41.9/567,-1.22];
    const wallRuns=[
      [[36,30],[84,74],[129,30],[174,74],[221,30],[267,74],[313,30],[395,108],[257,246],[227,216]],
      [[157,54],[106,100],[131,122]],[[157,148],[199,190]],
      [[775,206],[638,69],[680,29],[726,73]],[[702,98],[772,29],[845,99]],
      [[819,73],[864,29],[907,69],[790,187]],
      [[197,353],[86,465],[129,503],[221,411]],[[175,458],[221,503],[267,457]],
      [[239,430],[313,503],[357,461],[221,326],[210,337]],
      [[768,316],[736,284],[599,422],[680,503],[726,458],[772,503],[819,458],[865,503],[910,459],[957,503]],
      [[793,342],[837,385]],[[862,410],[886,435]],[[838,478],[883,433]]
    ];
    for(const run of wallRuns)for(let i=1;i<run.length;i++)
      g.beam(basementPoint(run[i-1]),basementPoint(run[i]),.17,2.16,'core','Oblique partitions opening onto the mobility hall',3);
    // A radial fan from each planted opening to its surrounding rectangular field
    // keeps the shared podium continuous while leaving the mobility level open to daylight.
    for(let k=0;k<3;k++){
      const cx=10+20*k, cy=20.95;
      const rim=(j,outer)=>{
        const a=j*Math.PI/12,dx=Math.cos(a),dy=Math.sin(a);
        const scale=outer?Math.min(10/Math.max(1e-9,Math.abs(dx)),9.4/Math.max(1e-9,Math.abs(dy))):1;
        return [cx+dx*(outer?scale:4.0),cy+dy*(outer?scale:4.0),-.02];
      };
      for(let j=0;j<24;j++){
        const a=rim(j,false),b=rim(j+1,false);
        g.face([a,rim(j,true),rim(j+1,true),b],'plate','Raised communal landscape, openings abstracted',4);
        g.face([a,b,[b[0],b[1],-.33],[a[0],a[1],-.33]],'plate','Podium opening edge',4);
      }
    }
    // Six supports around the main circular opening are visible in the mobility plan.
    // David Hiepler's courtyard and stair photographs distinguish its steel flight
    // from the exposed concrete ribs across the outer halves of the two end lightwells.
    const cy=20.95,ground=-2.30,deck=-.02,steps=14;
    const stairPoint=(angle,r,z)=>[30+r*Math.cos(angle),cy+r*Math.sin(angle),z];
    for(let i=0;i<6;i++){
      const a=Math.PI/2+i*Math.PI/3;
      g.beam(stairPoint(a,4.17,ground),stairPoint(a,4.17,deck-.16),.27,.27,'support','Podium support at central lightwell',2);
    }
    for(let i=0;i<steps;i++){
      const a=(-3+i*78/steps)*Math.PI/180,b=(-3+(i+1)*78/steps)*Math.PI/180;
      const z=ground+(deck-ground)*(i+1)/steps;
      g.face([stairPoint(a,2.70,z),stairPoint(a,3.94,z),stairPoint(b,3.94,z),stairPoint(b,2.70,z)],'secondary','Curved steel stair tread to garden plateau',3);
      for(const r of [2.7,3.94])g.beam(stairPoint(a,r,z-(deck-ground)/steps-.047),stairPoint(b,r,z-.047),.085,.15,'secondary','Courtyard stair stringer',3);
    }
    for(const [cx,toward] of [[10,-1],[50,1]])for(const offset of [-3,-2,-1,0,1,2,3]){
      const reach=Math.sqrt(4*4-offset*offset);
      g.beam([cx,cy+offset,-.28],[cx+toward*reach,cy+offset,-.28],.18,.46,'secondary','Exposed precast rib at end lightwell',3);
    }
    g.zone([30,20.95,-1.2],[56,13,1.9],'Semi-sunken parking and cycle storage');
  }
};
