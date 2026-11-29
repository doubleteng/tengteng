window.ATLAS[21] = {
  name:"Sainsbury Centre for Visual Arts",architect:"Foster Associates with Anthony Hunt Associates",location:"Norwich, England, UK",material:"Steel",
  summary:"A series of 36 equal bays encloses the original gallery and art school. The tubular lattice has enough depth to place services inside the walls and roof, leaving the exhibition hall open to the glazed ends.",
  scaleNote:"Original 1978 hall. Thirty-six bays are retained. The 37 frame axes are about 11 ft 10 in apart. Each triangular assembly is about 5 ft 11 in wide and 7 ft 10 in deep. The structural envelope extends about 431 ft including the two half-widths beyond the end axes. The first external bridge pier follows the section. Further pier stations and bridge hardware are schematic. Tube profiles, prismatic web counts, mezzanines and individual service routes are diagrammatic. At block ends the bolted braces occupy separate lap planes. The model estimates their offsets and the roof-brace subdivisions. The model omits later extensions.",
  sourceNotes:["The supplied cross-section through the walkway shows the space between the outer skin and inner lining, a clear central floor and a narrower basement.","Historic England records one bay beyond the glazing at both ends, the 36 structural bays and the use of prismatic latticework. The original ribbed aluminium skin was replaced in 1988. The end panes span about 7 ft 10 in between glass-fin joints. Chord wall thickness is illustrative."],
  references:[{title:"Course section, plans, photographs and reading",url:"https://drive.google.com/drive/folders/1YspCEpi4zLGqY0IoO-z6aGWpyHk-S9rq"},{title:"Historic England · Listed-building description",url:"https://historicengland.org.uk/listing/the-list/list-entry/1409810?section=official-list-entry"},{title:"Dezeen · The original high-tech gallery",url:"https://www.dezeen.com/2019/11/08/norman-foster-sainsbury-centre-for-the-visual-arts-high-tech-architecture/"}],
  chapters:[
    {title:"Exhibition and teaching share one hall",body:"The gallery, reception, art school and restaurant occupy successive parts of a single clear span. Two local mezzanines make smaller rooms within that volume. A raised campus walkway enters the side and connects to the reception floor.",look:"Follow the walkway into the long space. Which parts of the plan need a second floor and which use its full height?",source:"Course section and plan, Sainsbury Centre Dezeen ss_1.jpg and col_0.jpg · Historic England"},
    {title:"A deep hollow perimeter",body:"Tubular steel chords and diagonals form prismatic lattice columns and roof beams. The structural depth places the exterior skin apart from the interior lining. This zone contains plant, services and some storage at the sides.",look:"At the roof-to-wall joint, compare the outer chord and inner chord. Where can a service pass without dropping into the gallery?",source:"sainsbury-centre-for-the-visual-arts-norman-foster-high-tech_dezeen_2364_ss_1.jpg"},
    {title:"A full-width section repeated 36 times",body:"Each bay lies between two transverse structural lines. Its roof beam spans from side to side and the two trussed columns enclose the service zones. The small cladding panel repeats within this larger frame spacing.",look:"Compare one full-width bay with one external panel. What has to repeat for the roof span to remain clear?",source:"Norman Foster's Sainsbury Centre – the first high-tech art gallery.pdf, pp. 8–10 · Historic England"},
    {title:"Connect the long enclosure",body:"The original roof and wall panels attach directly to the outer chords of the triangular steel frames. The panel width matches the chord spacing. The roof beams span between the side columns. Bracing at the block ends stabilises the long hall.",look:"Find the two upper chords under one roof panel. Compare its gravity path with the block-end bracing visible in the erection studies.",source:"Course transverse and longitudinal sections, Dezeen ss_1.jpg and ss_0.jpg · Historic England"},
    {title:"Recess the glazed end one bay",body:"At each end the frame extends one bay beyond the glazing, providing shade and exposing the full structural section on the elevation. Across the long sides the thick envelope supports the largely uninterrupted gallery interior.",look:"Look along the long axis. Count the frame intervals between the outermost structure and the end glazing.",source:"Course end elevation photograph, Dezeen hero_23.jpg · Historic England"},
    {title:"Prefabricate at two scales",body:"Seventy-four column assemblies arrived on site prefabricated. The original 5 ft 11 in by 3 ft 11 in skin panels could be installed and replaced individually. For a physical model, jig a complete trussed column before making a separate, removable sheet of panels.",look:"Compare the corner of a skin panel with the junction of the column and roof truss. Which moves independently during panel replacement?",source:"Norman Foster's Sainsbury Centre – the first high-tech art gallery.pdf, pp. 8–10 · Historic England"}
  ],
  focus:{bay:[1.8,1,5.8,21],joint:[0,15.7,8.9,4.1]},
  callouts:[
    {at:[-22,0,3],chapter:0,title:"Exhibition hall",body:"Local gallery partitions sit beneath a full-width roof span."},
    {at:[0,15.7,8.9],chapter:1,title:"Lattice corner",body:"Follow the inner and outer chords around the change from wall to roof."},
    {at:[1.8,-4.7,8.2],chapter:2,title:"One frame interval",body:"The repeating bay is bounded by two adjacent transverse lattice assemblies."},
    {at:[61.2,0,5],chapter:4,title:"Glazed end line",body:"One more bay of roof and side framing projects beyond the glazing."},
    {at:[.9,16.92,1.8],chapter:5,title:"Removable panel",body:"The original small panel module repeats within the structural bay."}
  ],
  build(raw){
    // Align the original plan with its restaurant on the left and elevated route above it.
    const toModel=([x,y,z])=>[x,-y,z];
    const tubes=new Set(["Inner tubular column chord","Outer tubular column chord","Lattice knee chord","Column lattice diagonal","Upper roof-truss chord","Lower roof-truss chord","Tubular roof lattice web","Roof-plane wind bracing, interpreted","Bolted block-end cross bracing"]);
    function tube(a,b,diameter,role,name,stage){
      const V=window.AtlasGeometry,axis=V.unit(V.sub(b,a)),side=V.unit(V.cross(Math.abs(axis[2])>.98?[0,1,0]:[0,0,1],axis)),up=V.cross(axis,side);
      const index=Array.from({length:8},(_,i)=>i);
      const ring=(p,r)=>index.map(i=>{
        const an=i*Math.PI/4;return V.add(p,V.add(V.scale(side,Math.cos(an)*r),V.scale(up,Math.sin(an)*r)));
      });
      const radius=diameter/2,outer=[...ring(a,radius),...ring(b,radius)];
      const outside=index.map(i=>[i,(i+1)%8,(i+1)%8+8,i+8]);
      if(/tubular column chord|roof-truss chord/.test(name)){
        // 8 mm is a display assumption; the analysis study is not a fabrication schedule.
        const inside=radius-.008;
        const faces=[...outside];
        for(const i of index){
          const j=(i+1)%8;
          faces.push([16+i,24+i,24+j,16+j],[i,16+i,16+j,j],[8+i,8+j,24+j,24+i]);
        }
        raw.mesh([...outer,...ring(a,inside),...ring(b,inside)],faces,role,name,stage);
      }else{
        raw.mesh(outer,[index.slice().reverse(),index.map(i=>i+8),...outside],role,name,stage,{closed:true});
      }
    }
    const g={
      beam(a,b,width,depth,role,name,stage){
        const aa=toModel(a),bb=toModel(b);
        if(tubes.has(name))tube(aa,bb,width,role,name,stage);
        else raw.beam(aa,bb,width,depth,role,name,stage);
      },
      box(c,...args){raw.box(toModel(c),...args);},
      face(pts,...args){raw.face(pts.map(toModel).reverse(),...args);},
      mesh(pts,faces,...args){raw.mesh(pts.map(toModel),faces.map(f=>f.slice().reverse()),...args);},
      zone(c,...args){raw.zone(toModel(c),...args);}
    };
    const pitch=3.6,half=18*pitch;
    const outer=16.8,inner=14.4,high=10.2,low=7.8;
    const halfTruss=pitch/4;
    for(let j=0;j<=36;j++){
      const x=-half+j*pitch;
      for(const side of [-1,1]){
        const yo=side*outer,yi=side*inner;
        g.beam([x,yi,.12],[x,yi,low],.18,.18,"support","Inner tubular column chord",1);
        for(const dx of [-halfTruss,halfTruss]){
          g.beam([x+dx,yo,.12],[x+dx,yo,high],.16,.16,"support","Outer tubular column chord",1);
          g.beam([x,yi,low],[x+dx,yo,high],.16,.16,"joint","Lattice knee chord",2);
          for(let k=0;k<4;k++){
            const za=.14+k*(low-.14)/4,zb=.14+(k+1)*(low-.14)/4;
            const a=k%2?[x,yi,za]:[x+dx,yo,za],b=k%2?[x+dx,yo,zb]:[x,yi,zb];
            g.beam(a,b,.1,.1,"support","Column lattice diagonal",1);
          }
        }
        for(let k=0;k<4;k++){
          const za=.14+k*(low-.14)/4,zb=.14+(k+1)*(low-.14)/4;
          const dx=k%2?halfTruss:-halfTruss;
          g.beam([x+dx,yo,za],[x-dx,yo,zb],.09,.09,"support","Column lattice diagonal",1);
        }
        g.box([x,(yo+yi)/2,.08],[2*halfTruss+.24,2.6,.16],"joint","Support plinth, diagrammatic",1);
      }
      for(const dx of [-halfTruss,halfTruss])g.beam([x+dx,-outer,high],[x+dx,outer,high],.17,.17,"primary","Upper roof-truss chord",2);
      g.beam([x,-inner,low],[x,inner,low],.18,.18,"primary","Lower roof-truss chord",2);
      for(let k=0;k<16;k++){
        const a=-inner+2*inner*k/16, b=-inner+2*inner*(k+1)/16;
        for(const dx of [-halfTruss,halfTruss]){
          g.beam(k%2?[x+dx,a,high]:[x,a,low],k%2?[x,b,low]:[x+dx,b,high],.1,.1,"primary","Tubular roof lattice web",2);
        }
        const edge=k%2?halfTruss:-halfTruss;
        g.beam([x+edge,a,high],[x-edge,b,high],.09,.09,"primary","Tubular roof lattice web",2);
      }
    }
    for(let j=0;j<36;j++){
      const a=-half+j*pitch,b=a+pitch;
      const braced=[0,12,14,24,26,35].includes(j);
      if(braced){
        const xa=a+halfTruss,xb=b-halfTruss;
        // The flattened tube ends lap the chord tabs. Separate the two
        // brace planes at midspan; the offsets are a display approximation.
        for(const y of [-outer,outer])for(const z of [0,low/2]){
          g.beam([xa,y-.054,z+.12],[xb,y-.054,z+low/2],.1,.1,"brace","Bolted block-end cross bracing",3);
          g.beam([xb,y+.054,z+.12],[xa,y+.054,z+low/2],.1,.1,"brace","Bolted block-end cross bracing",3);
        }
      }
      if(braced){
        // Wind trussing ties the outer roof chords together at both ends of each block.
        for(let k=0;k<14;k++){
          const y=-16.8+k*2.4,yy=y+2.4;
          g.beam([a+halfTruss,y,high-.052],[b-halfTruss,yy,high-.052],.09,.09,"brace","Roof-plane wind bracing, interpreted",3);
          g.beam([a+halfTruss,yy,high+.052],[b-halfTruss,y,high+.052],.09,.09,"brace","Roof-plane wind bracing, interpreted",3);
        }
      }

    }
    for(const side of [-1,1]){
      g.zone([0,side*(outer+inner)/2,4.1],[125,2.1,7.35],"Wall service zone");
    }
    for(const sx of [-1,1]){
      const x=sx*(half-pitch);
      // Twelve 2.4 m sheets fill the 28.8 m clear end. Glass fins brace
      // the joints inward, and short hangers suspend the head from frame two.
      for(let j=0;j<12;j++){
        const y=-14.4+2.4*j;
        g.box([x,y+1.2,3.81],[.015,2.394,7.5],"plate","Glazed end panel",4,{finish:'glass'});
        if(j>0)g.box([x-sx*.19,y,3.81],[.38,.025,7.5],"secondary","Perpendicular glass fin at end-wall joint",3);
        g.beam([x,y+1.2,7.56],[x,y+1.2,low],.065,.07,"joint","End-glass head hanger, schematic",3);
      }
      g.beam([x,-14.4,.06],[x,14.4,.06],.085,.09,"secondary","Continuous base channel for end glazing",3);
    }
    // The original skin bears on chord lines spaced 1.8 m apart. A sample
    // panel can sit between the two upper chords of one truss, or bridge
    // across the gap to the upper chord of the next truss. No purlins intervene.
    const skinWidth=1.8,panelHeight=1.2,skinDepth=.08;
    const topOfTube=high+.17/2;
    for(let i=-4;i<=8;i++){
      const x=i*skinWidth;
      for(let k=0;k<2;k++){
        g.box([x,-(k+.5)*panelHeight,topOfTube+skinDepth/2],
          [skinWidth,panelHeight-.02,skinDepth],"plate","Original roof panel on upper chords",4);
      }
    }
    for(let i=-2;i<4;i++)for(let k=0;k<6;k++)
      g.box([i*skinWidth,-(outer+.16/2+skinDepth/2),(k+.5)*panelHeight],
        [skinWidth,skinDepth,panelHeight-.02],"plate","Original interchangeable wall panel",4);
    // The two parts of each roof-light band terminate along primary chord
    // lines. The shallow proprietary glazing edges are simplified as one pane.
    for(const y of [-10.8,-3.6,3.6,10.8]){
      for(const [a,b] of [[-60.3,8.1],[22.5,35.1]]){
        g.box([(a+b)/2,y,topOfTube+.035],[b-a,2.39,.07],"plate","Longitudinal roof glazing strip",4,{finish:'glass'});
      }
    }
    for(const [a,b] of [[-47.7,-40.5],[-13.5,-6.3],[29.7,36.9],[49.5,56.7]])
      g.box([(a+b)/2,0,topOfTube+skinDepth/2],[b-a,4.55,skinDepth],"plate","Roof skin cutaway",4);
    for(const [x,width] of [[14.3,14.8],[42.5,13.5]]){
      g.box([x,-.8,3.55],[width,25.1,.24],"plate","Mezzanine deck",4);
      const columnOffset=width/2-.45;
      for(const y of [-11.6,10.1])for(const dx of [-columnOffset,columnOffset])g.beam([x+dx,y,0],[x+dx,y,3.43],.21,.21,"support","Mezzanine column",2);
    }
    // The original site plan runs diagonally toward the Gallery stair. The
    // short threshold passes between, and clear of, the two lattice columns.
    // The section and underside photographs show an independent line of piers.
    const landingZ=4.43,near=7.35,throat=-45,width=1.55;
    const routeY=[near,13.85,14.15,17.05,17.35,19.1,27.35,35.6,36.35];
    function route(y){
      const slope=y<14.15?-1.33:y>17.05?-1.07:0;
      const x=throat+slope*(y<14.15?y-14.15:y>17.05?y-17.05:0);
      const w=width*(y>=14.15&&y<=17.05?1:Math.hypot(1,slope));
      return {x,w};
    }
    const deckFaces=[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
    for(let j=1;j<routeY.length;j++){
      const a=routeY[j-1],b=routeY[j],A=route(a),B=route(b);
      const outline=[[A.x-A.w/2,a],[A.x+A.w/2,a],[B.x+B.w/2,b],[B.x-B.w/2,b]];
      const slab=[landingZ-.11,landingZ+.11].flatMap(z=>outline.map(([x,y])=>[x,y,z]));
      g.mesh(slab,deckFaces,"secondary",j===1?"Entrance turning landing":j<=4?"Campus walkway":"Elevated approach from campus",3);
      for(const side of [-1,1]){
        const edge=(r,y)=>[r.x+side*r.w/2,y];
        const l=edge(A,a),r=edge(B,b),inset=.12;
        const profile=[l,r,[r[0]-side*inset,r[1]],[l[0]-side*inset,l[1]]];
        const steel=[landingZ-.38,landingZ-.11].flatMap(z=>profile.map(([x,y])=>[x,y,z]));
        g.mesh(steel,deckFaces,"primary","Walkway edge girder, schematic",3);
      }
    }
    for(const y of [19.1,27.35,35.6]){
      const {x,w}=route(y),postTop=landingZ-.53;
      g.beam([x,y,0],[x,y,postTop],.26,.26,"support","Elevated approach pier, schematic station",1);
      g.box([x,y,(postTop+landingZ-.38)/2],[w,.22,.15],"primary","Approach pier crosshead, schematic",2);
    }
    const stair=[route(near).x,near],sweep=1.4*Math.PI,steps=28;
    for(let i=0;i<steps;i++){
      const a=-sweep+sweep*i/steps,b=a+sweep/steps,z=(landingZ+.11)*(i+1)/steps;
      // The tread root ends on the two faces of the schematic square spindle.
      // Keep each intervening spindle corner when the tread crosses it.
      const inner=t=>.075/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)));
      const ts=[a,...Array.from({length:12},(_,j)=>-2*Math.PI+Math.PI/4+j*Math.PI/2).filter(t=>t>a&&t<b),b];
      const outline=[[1.20,a],[1.20,b],...ts.reverse().map(t=>[inner(t),t])];
      const points=[z-.055,z].flatMap(h=>outline.map(([r,t])=>[stair[0]+r*Math.cos(t),stair[1]+r*Math.sin(t),h]));
      const n=outline.length,cap=outline.map((_,j)=>j);
      g.mesh(points,[cap.slice().reverse(),cap.map(j=>j+n),...cap.map(j=>[j,(j+1)%n,(j+1)%n+n,j+n])],"plate","Entry spiral tread, schematic",4);
    }
    g.beam([stair[0],stair[1],0],[stair[0],stair[1],landingZ+.11],.15,.15,"support","Spiral stair spindle",2);
    for(const y of [1.15,9.6])g.box([0,y,-2.12],[116,.23,4.24],"support","Below-grade concrete wall, interpreted extent",1);
    g.box([0,5.375,-4.24],[116,8.68,.23],"plate","Concrete basement floor, interpreted extent",1);
    g.box([0,.0,-.14],[122,28.8,.28],"plate","Main gallery floor",1);
    g.zone([-30,.1,3],[50,26.2,5.6],"Exhibition and living area");
    g.zone([28,0,1.65],[40,23,2.95],"Art school accommodation");
    g.zone([51,.4,2.2],[18,24,3.9],"Restaurant");
    g.zone([0,5.375,-2.0],[115,8.0,3.55],"Narrow basement stores and workshop");
  }
};
