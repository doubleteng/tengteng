window.ATLAS[16] = {
  name: "Taubman Complex", architect: "Morphosis with Albert Kahn Associates", location: "Southfield, Michigan, USA", material: "Steel",
  summary: "A long teaching bar links existing campus buildings. Compare the frame that carries the laboratories with the opening beneath the link and the composite shell around the stair.",
  scaleNote: "Section-based reconstruction of the teaching bar, its double-height strip and its raised gateway. Frame spacings, member sizes and stair geometry are schematic. The shroud’s 44-foot height and 20-foot width follow the fabricator’s account. Ring sections and fittings are diagrammatic. Adjacent existing buildings and future phases are omitted.",
  sourceNotes: ["The course longitudinal section locates the stair shell at a break in the building edge. Compare it with the transverse section to distinguish shell, stair and occupied floor.", "The longitudinal edge trusses are visible in the architect’s structural axonometric and LTU’s erection photograph. Member lengths and widths in individual panels remain proportional readings. The model does not specify the lateral system or proprietary shell attachments."],
  references: [{title:"Course drawings, models and construction photographs",url:"https://drive.google.com/drive/folders/1u8IN3826yVQ8qS2wtPIprd6YpCnjVZ55"},{title:"Morphosis project description and drawings · ArchDaily",url:"https://www.archdaily.com/798177/taubman-complex-at-lawrence-tech-morphosis-architects"}],
  chapters: [
    {title:"A hall beside the labs",body:"Two tiers of laboratories share a long edge with a taller collaborative space. Campus traffic crosses beneath the raised link. The stair gives someone arriving from the quad a route into the upper circulation strip.",look:"Follow a student arriving at grade. Where can they join the upper circulation without passing through a laboratory?",source:"2.2 plan.jpg · 2.3 plan.jpg · 4 section.jpg"},
    {title:"Steel bar and composite shell",body:"Columns and beams carry the occupied floors. The stair rises beside this rectilinear frame in a separately fabricated composite enclosure. Treat the orb’s surface and the steel carrying the laboratory deck as different components.",look:"Turn off plates. Find the lines that continue through the laboratory wing and the enclosure that interrupts the elevation.",source:"LTU_DI_EXPLODED_AXON_b-01.jpg · orb.section.jpg"},
    {title:"Lab bay, shared hall and link",body:"Across the short section a laboratory bay has an intermediate floor, while the adjoining hall retains greater clear height. At the link the upper passage continues over an opening at grade. These three conditions give one longitudinal axis three different sections.",look:"Compare a section in the teaching wing with a section through the gateway. Does the intermediate floor persist in both?",source:"transverse.section.jpg · LTU_SE_01_b-01-l.jpg · 4 section.jpg"},
    {title:"Continuity at a missing support",body:"The repeating teaching-wing frames meet on longitudinal floor and roof members. Over the open gateway a larger interval separates the support lines. A straight line in the upper elevation therefore conceals a change in the distance framing has to carry.",look:"Trace the raised floor to the inclined supports visible in the erection photograph.",source:"3.1 elevation.jpg · 4 section.jpg · CONSTRUCTION folder"},
    {title:"A bar becomes a campus entrance",body:"The bar follows the campus edge and links previously disconnected circulation. Raising its passage preserves an opening from the quad. Storey-deep trusses carry the raised upper bar. The roof has an enclosed oculus and a separate open-sided recess around the stair shell. The two openings preserve the direction of the bar while marking its entrance.",look:"Compare the roof line, the opening at grade and the lowest point of the stair enclosure in elevation.",source:"8 site plan.jpg · 3.1 elevation.jpg · 4 section.jpg"},
    {title:"Fabricate the orb separately",body:"Five molded E-glass panels form the curved shroud. The panel flanges attach to steel rings at the stair landings. At the base, the shroud seats on steel plates on either side of the stair. For a physical study model, build the repeatable frame, fit the stair landings, then make a removable shell to test their clearances.",look:"Isolate one shell strip and find its nearest stair landing. What would you need to measure before fitting the actual shell?",source:"orb.shop.jpg · orb.prefab.jpg · orb.section.jpg"}
  ],
  focus:{bay:[17,1,6,13],joint:[-10,-3,6.2,4]},
  callouts:[
    {at:[12,2,5],chapter:0,title:"Teaching wing",body:"Compare the stacked rooms here with the taller strip to their side."},
    {at:[-20,0,6.2],chapter:3,title:"Open gateway",body:"The upper passage continues over a splayed support pair. Compare the floor edge with the erection photograph."},
    {at:[8,-.3,6.2],chapter:2,title:"Shared frame line",body:"Upper floor beams terminate along the edge of the double-height strip."},
    {at:[-10,-3,6.2],chapter:1,title:"Landing interface",body:"The supported walkway meets the stair landing near the shell opening."},
    {at:[-10,-7.55,6.2],chapter:5,title:"Composite stair enclosure",body:"Faceted strips abstract the curved skin visible in the shop photographs."}
  ],
  build(g) {
    const levels=[3.1,6.2,10.3],lines=[-30,-10,-4,2,8,14,20,26,32],ys=[-6,-.3,7.3];
    const holes=[{x:-22.4,y:-1.8,rx:3.1,ry:2.6},{x:-10,y:-6,rx:3.3,ry:3.45}];
    const roof=z=>z===levels[2];
    const top=(z,y)=>z+.05+(roof(z)?.20*Math.abs(y-1.45)/(y<1.45?7.45:5.85):0);
    const column=(x,y)=>!((x< -9 && y===-.3)||(x===-10 && y===-6));
    const web=.26,postWidth=.24,postDepth=.29,rim=.15;
    // The deck, trimmers and beam ends all use this same *polygonal*
    // perimeter. Mixing a smooth ellipse with faceted edges leaves slivers.
    for(const h of holes){
      const count=h===holes[0]?32:16;
      h.outer=Array.from({length:count+1},(_,k)=>{
        const a=(h===holes[0]?2:1)*Math.PI*k/count;
        return [h.x+h.rx*Math.cos(a),h.y+h.ry*Math.sin(a)];
      });
      h.inner=Array.from({length:count+1},(_,k)=>{
        const a=(h===holes[0]?2:1)*Math.PI*k/count;
        return [h.x+(h.rx-rim)*Math.cos(a),h.y+(h.ry-rim)*Math.sin(a)];
      });
    }
    const intersections=(poly,k,at)=>{
      const hits=[];
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length],d=b[k]-a[k];
        if(Math.abs(d)<1e-8){
          if(Math.abs(at-a[k])<1e-7)hits.push(a[1-k],b[1-k]);
        }else if(at>=Math.min(a[k],b[k])-1e-7 && at<=Math.max(a[k],b[k])+1e-7){
          hits.push(a[1-k]+(at-a[k])*(b[1-k]-a[1-k])/d);
        }
      }
      return hits.length?[Math.min(...hits),Math.max(...hits)]:null;
    };
    function clearIntervals(low,high,exclusions){
      const result=[];let cursor=low;
      for(const [a,b] of exclusions.filter(Boolean).sort((a,b)=>a[0]-b[0])){
        if(b<=cursor||a>=high)continue;
        if(a>cursor+1e-7)result.push([cursor,a]);
        cursor=Math.max(cursor,b);
      }
      if(high>cursor+1e-7)result.push([cursor,high]);
      return result;
    }
    // Vertical end faces let deep members butt cleanly at a bearing or
    // raking roof edge. The upper surface is the underside of the deck.
    function member(x0,y0,x1,y1,z,w,d,role,name){
      const len=Math.hypot(x1-x0,y1-y0),nx=-(y1-y0)/len*w/2,ny=(x1-x0)/len*w/2;
      const outline=[[x0+nx,y0+ny],[x1+nx,y1+ny],[x1-nx,y1-ny],[x0-nx,y0-ny]];
      if(roof(z) && y0===y1 && y0-w/2<1.45-1e-7 && y0+w/2>1.45+1e-7){
        const low=y0-w/2,high=y0+w/2;
        member(x0,(low+1.45)/2,x1,(low+1.45)/2,z,1.45-low,d,role,name);
        member(x0,(high+1.45)/2,x1,(high+1.45)/2,z,high-1.45,d,role,name);
        return;
      }
      const upper=outline.map(([x,y])=>[x,y,top(z,y)]),lower=upper.map(([x,y,v])=>[x,y,v-d]);
      g.mesh([...lower,...upper],[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],role,name,role==="secondary"?3:2);
    }
    function columnSegment(x,y,a,b,name){
      if(b>a)g.beam([x,y,a],[x,y,b],postWidth,postDepth,"support",name,1);
    }
    for(const x of lines){
      for(const y of ys){
        if(!column(x,y))continue;
        const inset=x>=-4 && y!==-.3,supportY=inset?(y<0?-4.6:5.9):y;
        if(inset)columnSegment(x,supportY,.10,top(3.1,supportY)-.51,"Recessed ground-storey column");
        columnSegment(x,y,inset?top(3.1,y):.10,top(10.3,y),"Steel frame column");
        g.box([x,supportY,.05],[.6,.64,.1],"joint","Foot of column",1);
      }
      for(const z of levels){
        if(x< -9 && z<6)continue;
        const stairBay=z===3.1 && x>=-10 && x<8;
        if(stairBay && x>=-4)member(x,-6,x,-4.6,z,web,.51,"primary","Transfer from upper edge to recessed support");
        const start=(z===6.2 && x>-10)||stairBay?-.3:-6;
        const cuts=ys.filter(y=>column(x,y) && !(z===3.1 && x>=-4 && y!==-.3)).map(y=>[y-postDepth/2,y+postDepth/2]);
        if(z>=6.2)for(const h of holes){
          const ranges=[-web/2,0,web/2].map(dx=>intersections(h.outer,0,x+dx)).filter(Boolean);
          if(ranges.length)cuts.push([Math.min(...ranges.map(r=>r[0])),Math.max(...ranges.map(r=>r[1]))]);
        }
        for(const [a,b] of clearIntervals(start,7.3,cuts)){
          const splits=roof(z)&&a<1.45&&b>1.45?[a,1.45,b]:[a,b];
          for(let j=1;j<splits.length;j++)member(x,splits[j-1],x,splits[j],z,web,roof(z)?.38:.51,"primary","Transverse floor or roof beam");
        }
      }
    }
    function longMember(a,b,y,z,w,d,role,name){
      const cuts=[];
      if(z>=6.2)for(const h of holes){
        const ranges=[-w/2,0,w/2].map(dy=>intersections(h.outer,1,y+dy)).filter(Boolean);
        if(ranges.length)cuts.push([Math.min(...ranges.map(r=>r[0])),Math.max(...ranges.map(r=>r[1]))]);
      }
      const gap=(x)=>column(x,y)&&ys.includes(y)&&!(z===3.1&&x>=-4&&y!==-.3)?postWidth/2:web/2;
      for(const [left,right] of clearIntervals(a+gap(a),b-gap(b),cuts))member(left,y,right,y,z,w,d,role,name);
    }
    function deck(left,right,low,high,z,edges){
      // Floor concrete stops on the inner half of the exterior steel chord;
      // the wall truss can rise along the perimeter without passing through it.
      if(z===6.2){if(low===-6)low+=.08;if(high===7.3)high-=.08;}
      const breaks=new Set([left,right,left+postWidth/2,right-postWidth/2]);
      if(z>=6.2)for(const h of holes)for(const [x] of h.inner)if(x>left&&x<right)breaks.add(x);
      const xs=[...breaks].sort((a,b)=>a-b);
      for(let i=1;i<xs.length;i++){
        const a=xs[i-1],b=xs[i],m=(a+b)/2;
        if(b-a<1e-6)continue;
        const c=lines.find(x=>Math.abs(x-m)<postWidth/2);
        const profile=x=>{
          const cuts=[];
          for(const y of ys)if(c!==undefined&&column(c,y))cuts.push([y-postDepth/2,y+postDepth/2]);
          if(z>=6.2)for(const h of holes)if(m>h.x-h.rx+rim&&m<h.x+h.rx-rim)cuts.push(intersections(h.inner,0,x));
          return clearIntervals(low,high,cuts);
        };
        const near=Math.min(1e-6,(b-a)/1000);
        const l=profile(a+near),r=profile(b-near);
        for(let j=0;j<Math.min(l.length,r.length);j++){
          // Extend the interior edge samples back to the common break line.
          // The faceted trim and landing then share exactly the same edge.
          const adjust=near/(b-a-2*near);
          const delta=l[j].map((v,k)=>(r[j][k]-v)*adjust);
          const corners=[[a,l[j][0]-delta[0]],[b,r[j][0]+delta[0]],[b,r[j][1]+delta[1]],[a,l[j][1]-delta[1]]];
          const upper=corners.map(([x,y])=>[x,y,top(z,y)+.14]),lower=upper.map(([x,y,h])=>[x,y,h-.14]);
          g.mesh([...lower,...upper],[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],"plate",edges,4);
        }
      }
    }
    for(let i=0;i<lines.length-1;i++){
      const a=lines[i],b=lines[i+1],link=i===0;
      for(const z of levels){
        if(link&&z<6)continue;
        const lab=(!link&&z===6.2)||(!link&&z===3.1&&b<=8),bottom=lab?-.3:-6;
        for(const y of lab?[-.3,7.3]:ys)longMember(a,b,y,z,.24,link?.78:.43,"primary",link?"Raised-link edge member, schematic":"Longitudinal girder");
        for(const y of lab?[1.4,4.7]:[-4.2,1.4,4.7])longMember(a,b,y,z,.15,.28,"secondary","Deck joist");
        const name=i<2&&z>=6.2?"Gateway deck around opening":roof(z)?"Roof covering to internal valley":"Floor or roof cutaway panel";
        if(roof(z)){deck(a,b,bottom,1.45,z,name);deck(a,b,1.45,7.3,z,name);}
        else deck(a,b,bottom,7.3,z,name);
      }
    }
    for(const z of [6.2,10.3])for(const h of holes){
      for(let i=1;i<h.outer.length;i++){
        const outline=[h.inner[i-1],h.outer[i-1],h.outer[i],h.inner[i]];
        const upper=outline.map(([x,y])=>[x,y,top(z,y)]),lower=upper.map(([x,y,z])=>[x,y,z-.28]);
        g.mesh([...lower,...upper],[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],"primary","Opening edge, schematic",2);
      }
    }
    // The LTU erection photograph and Morphosis assembly axon distinguish
    // longitudinal storey-deep trusses from the posts splayed below the gateway.
    // The documented member directions are schematic within these fields.
    for(const [y,spans] of [[-6,[[-30,-13.3],[-4,2],[8,14],[14,20]]],[7.3,[[-30,-10],[14,20],[20,26]]]]){
      for(const [a,b] of spans){
        const count=Math.max(2,Math.round((b-a)/3));
        const low=top(6.2,y),high=Math.min(top(10.3,y-.08),top(10.3,y+.08))-(a< -10?.78:.43);
        if(y===-6 && a>=-4)longMember(a,b,y,6.2,.24,.43,"primary","Lower edge chord of upper wall truss");
        for(let j=0;j<count;j++){
          const x=a+(b-a)*j/count,xx=a+(b-a)*(j+1)/count;
          // Cut the solid web at horizontal chord faces and vertical post faces.
          const xa=x+(j===0&&lines.includes(a)&&column(a,y)?postWidth/2:0);
          const xb=xx-(j===count-1&&lines.includes(b)&&column(b,y)?postWidth/2:0);
          const slope=(high-low)/(xb-xa)*(j%2?-1:1),mid=(xa+xb)/2;
          const half=.095*Math.sqrt(1+slope*slope),lower=low,upper=high;
          const height=x=>(lower+upper)/2+slope*(x-mid);
          const inset=half/Math.abs(slope);
          const plan=j%2?[[xa,upper],[xa+inset,upper],[xb,height(xb)+half],[xb,lower],[xb-inset,lower],[xa,height(xa)-half]]:
                           [[xa,lower],[xa,height(xa)+half],[xb-inset,upper],[xb,upper],[xb,height(xb)-half],[xa+inset,lower]];
          const pts=[-.08,.08].flatMap(dy=>plan.map(([x,z])=>[x,y+dy,z]));
          const cap=plan.map((_,i)=>i),n=cap.length,faces=[cap.slice().reverse(),cap.map(i=>i+n),...cap.map((k)=>[k,(k+1)%n,(k+1)%n+n,k+n])];
          g.mesh(pts,faces,"primary","Upper longitudinal transfer truss web, schematic",2);
        }
      }
    }
    // Longitudinal section 01 cuts through the stepped circulation floor.
    // Two intermediate landings interrupt the rise from grade to the first lab deck.
    // The stepped public floor fits between the perimeter and laboratory frames.
    // Cut the landing only around an actual post footprint. At the upper end
    // the last tread rests on the transverse beam and ends at the floor edge.
    const stairBands=[[-1.1,1.2,.05,.99],[1.2,2.35,.99,.99],[2.35,4.6,.99,2.02],[4.6,5.9,2.02,2.02],[5.9,8,2.02,3.29]];
    const stairLow=-5.84,stairHigh=-.53;
    const hexFaces=[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
    function stringer(axis,a,b,across,width,za,zb,seat,title){
      if(Math.abs(a-b)<1e-7)return;
      const pt=(u,v,h)=>axis==='x'?[u,v,h]:[v,u,h];
      const points=[[a,za],[b,zb],[b,seat],[a,seat]].flatMap(([u,h])=>[pt(u,across-width/2,h),pt(u,across+width/2,h)]);
      g.mesh(points,[[0,2,4,6],[1,7,5,3],[0,1,3,2],[2,3,5,4],[4,5,7,6],[6,7,1,0]],"secondary",title,3);
    }
    function publicTread(a,b,z,name){
      const edges=[a,b,...lines.flatMap(x=>[x-postWidth/2,x+postWidth/2]).filter(x=>x>a&&x<b)].sort((v,w)=>v-w);
      for(let i=1;i<edges.length;i++){
        const l=edges[i-1],r=edges[i],m=(l+r)/2;
        const overPost=lines.some(x=>x>=-4&&Math.abs(x-m)<postWidth/2);
        const clear=overPost?clearIntervals(stairLow,stairHigh,[[-4.6-postDepth/2,-4.6+postDepth/2]]):[[stairLow,stairHigh]];
        for(const [y0,y1] of clear)g.box([m,(y0+y1)/2,z-.045],[r-l,y1-y0,.09],"plate",name,4);
      }
    }
    for(const [a,b,za,zb] of stairBands){
      const count=za===zb?1:6;
      for(let j=0;j<count;j++){
        const x1=a+(b-a)*j/count,x2=a+(b-a)*(j+1)/count;
        const h1=za+(zb-za)*j/count,h2=za+(zb-za)*(j+1)/count;
        publicTread(x1,x2,h2,za===zb?"Shared circulation landing":"Stepped circulation floor, schematic tread");
        const end=Math.min(x2,8-web/2),bottom=h1+(h2-h1)*(end-x1)/(x2-x1)-.34;
        for(const y of [stairLow+.12,stairHigh-.12])
          stringer('x',x1,end,y,.12,Math.max(0,h1-.34),Math.max(0,bottom),h2-.09,"Stepped floor edge, schematic");
      }
    }
    g.box([-4.5,(stairLow+stairHigh)/2,-.07],[6.8,stairHigh-stairLow,.14],"plate","Entrance-level circulation floor",4);
    // In the completed gateway photograph both inclined posts stand to one
    // side of the orb. Their heads bear on the same edge of the raised link.
    for(const [foot,head] of [[-17.8,-20.2],[-17.1,-14.5]]){
      const za=.07,zb=top(6.2,-6)-.78;
      const ends=[[foot,za],[head,zb]].flatMap(([x,z])=>[[-.19,-.145],[.19,-.145],[.19,.145],[-.19,.145]].map(([dx,dy])=>[x+dx,-6+dy,z]));
      g.mesh(ends,hexFaces,"support","Inclined gateway support",1);
      g.box([foot,-6,0],[.64,.7,.14],"joint","Gateway support base",1);
    }
    member(-6.7,-6,-4-postWidth/2,-6,6.2,.24,.53,"primary","Edge beam beyond the stair recess");
    g.zone([14,3.5,4.55],[30,7.35,2.6],"Laboratories · lower tier");
    g.zone([14,3.5,8.0],[30,7.35,3.3],"Laboratories · upper tier");
    g.zone([12,-3.15,6.7],[32,5.4,6.8],"Collaborative circulation strip");
    g.zone([-20,.5,7.8],[19,11,2.7],"Campus link");
    const cx=-10,cy=-5.3;
    // The fabricator gives 44 feet overall and 20 feet at the widest section.
    // Intermediate stations are reconstructed from the photographed silhouette.
    const rings=[[.15,1.90],[1.8,2.30],[4.4,2.60],[6.3,2.65],[7.85,3.05],[8.5,2.98],[10.55,2.35],[12.65,1.32],[13.55,.35]];
    const p=(i,t)=>[cx-.04*(rings[i][0]-5)+rings[i][1]*Math.cos(t),cy+(Math.sin(t)>0?.6:.92)*rings[i][1]*Math.sin(t),rings[i][0]];
    for(let j=0;j<14;j++)for(let i=0;i<rings.length-1;i++){
      const a=j*2*Math.PI/14,b=(j+1)*2*Math.PI/14;
      // Landings enter through the inner face of the shell.
      if(((j>=2 && j<=4 && rings[i][0]<10.55) || (j>=1 && j<=5 && i<2)))continue;
      g.face([p(i,a),p(i,b),p(i+1,b),p(i+1,a)],"plate","Faceted abstraction of composite stair skin",4);
    }
    // Section 03: four flights rise across the short axis. The outer
    // half-landings turn the stair back in to occupied levels two and three.
    const levelHeights=[.15,3.29,6.39],inside=-3.52,outside=-6.35;
    // CONSTRUCT describes tubular steel rings at the stair landings, and steel
    // side supports at the foot. A narrow ring is sectioned schematically as
    // a closed rectangular band. Its outer edge follows the actual shell facets.
    function ringStation(z){
      const i=rings.findIndex((r,j)=>j<rings.length-1 && z>=r[0] && z<=rings[j+1][0]);
      const t=(z-rings[i][0])/(rings[i+1][0]-rings[i][0]);
      const poly=Array.from({length:14},(_,j)=>{
        const a=p(i,j*Math.PI/7),b=p(i+1,j*Math.PI/7);
        return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
      });
      const center=cx-.04*(z-5);
      const inner=poly.map(([x,y])=>[center+(x-center)*.968,cy+(y-cy)*.968]);
      return {i,poly,inner};
    }
    for(const z of [(levelHeights[0]+levelHeights[1])/2,levelHeights[1],(levelHeights[1]+levelHeights[2])/2,levelHeights[2]]){
      const bounds=[z-.11,z-.03],sections=bounds.map(ringStation);
      for(let j=0;j<14;j++){
        const k=(j+1)%14,i=sections[0].i;
        if((j>=2&&j<=4&&rings[i][0]<10.55)||(j>=1&&j<=5&&i<2))continue;
        const pts=sections.flatMap(({poly,inner},m)=>[poly[j],poly[k],inner[k],inner[j]].map(([x,y])=>[x,y,bounds[m]]));
        g.mesh(pts,hexFaces,"secondary","Steel ring at composite-shroud landing, schematic",3);
      }
      if(levelHeights.includes(z))continue;
      for(const x of [cx-.70,cx+.70]){
        const a=x-.055,b=x+.055,y0=outside-.55;
        const pts=sections.flatMap(({inner},m)=>[[a,y0],[b,y0],[b,intersections(inner,0,b)[0]],[a,intersections(inner,0,a)[0]]].map(([xx,y])=>[xx,y,bounds[m]]));
        g.mesh(pts,hexFaces,"joint","Return landing to shroud ring, schematic",3);
      }
    }
    for(const angle of [0,Math.PI]){
      const [x,y,z]=p(0,angle);
      g.box([x,y,z/2],[.34,.44,z],"support","Steel shroud support plate at lower side, schematic",1);
    }
    for(let k=0;k<2;k++){
      const lo=levelHeights[k],hi=levelHeights[k+1],mid=(lo+hi)/2;
      for(const [x,y0,y1,z0,z1] of [[cx-.56,inside,outside,lo,mid],[cx+.56,outside,inside,mid,hi]]){
        const count=9;
        for(let j=0;j<count;j++){
          const a=y0+(y1-y0)*j/count,b=y0+(y1-y0)*(j+1)/count;
          const prior=z0+(z1-z0)*j/count,z=z0+(z1-z0)*(j+1)/count;
          g.box([x,(a+b)/2,z-.045],[1.02,Math.abs(b-a),.09],"secondary","Transverse stair tread in orb",3);
          for(const dx of [-.42,.42])
            stringer('y',a,b,x+dx,.08,Math.max(.01,prior-.30),Math.max(.01,z-.30),z-.09,"Transverse stair stringer in orb");
        }
      }
      g.box([cx,outside-.275,mid-.07],[2.14,.55,.14],"secondary","Outer return landing in orb",3);
      // The upper landing follows the actual polygonal slab opening. Match
      // its thickness and every change in the curve to the adjoining deck.
      const left=cx-1.07,right=cx+1.07;
      const xs=[left,right,...holes[1].inner.map(p=>p[0]).filter(x=>x>left&&x<right)].sort((a,b)=>a-b);
      const meet=x=>k===0?-.30:intersections(holes[1].inner,0,x)[1];
      for(let j=1;j<xs.length;j++){
        const a=xs[j-1],b=xs[j];
        if(b-a<1e-7)continue;
        const edge=x=>k===1&&(a+b)/2>=cx?-.30:meet(x);
        const outline=[[a,inside],[b,inside],[b,edge(b)],[a,edge(a)]];
        const points=[hi-.14,hi].flatMap(z=>outline.map(([x,y])=>[x,y,z]));
        g.mesh(points,hexFaces,"secondary","Landing to campus circulation",3);
      }
    }
  }
};
