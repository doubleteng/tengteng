window.ATLAS[23] = {
  name:"Francis A. Gregory Neighborhood Library",architect:"Adjaye Associates with Wiencek + Associates",location:"Washington, DC, USA",material:"Steel",
  summary:"A steel-framed reading pavilion, its deep diamond curtain wall and a louvered aluminum canopy occupy three distinct layers. A single reading seat gives students a way to examine all three.",
  scaleNote:"Feet. The published pavilion and canopy heights are about 24 and 35 feet. The south overhang is 20 feet. Sections AA and BB show a raised inner roof behind the lower diamond perimeter, and a taller rectangular roof volume through the canopy. The wall section and lobby photos locate the south skylight. Steel sizes, concealed connections and the enclosed rooftop use are unverified.",
  sourceNotes:["The course wall section, elevations and canopy plan distinguish three scales of framing. Architectural Record identifies a steel-framed building, a steel curtain-wall diagrid with a plywood lining, and an aluminum canopy.","Adjaye Associates describes the perimeter structure as supporting the curtain wall and roof. Interior floor framing and canopy attachments are schematic. The south wall section and built lobby photographs show the glazed strip at the perimeter."],
  references:[
    {title:"Studio elevations, canopy plan and wall section",url:"https://drive.google.com/drive/folders/1sQlaM-5hlLU66z9ACpo9Hymp6T7GJmL5"},
    {title:"Architectural Record · structure and canopy materials",url:"https://www.architecturalrecord.com/articles/7426-francis-gregory-library-by-adjaye-associates"},
    {title:"Building Performance Advisors · construction review",url:"https://www.buildingperformanceadvisors.com/project/francis-gregory-library/"}
  ],
  chapters:[
    {title:"Reading across a double-height void",body:"The south entrance leads into a tall hall. A cut in the upper floor allows the teen reading room to share visual connections with the conference room above. Children's reading areas reach the windows at the perimeter.",look:"At the edge of the upper floor, trace a view across a void and a second view outward through the diamonds.",source:"FGL_Ground_Floor.jpg · FGL_Second_Floor.jpg · FGL_Section_AA.jpg"},
    {title:"Three frames at a reading seat",body:"The building has a steel gravity frame. At the wall, steel diagonals and vertical supports sit inside a diamond-patterned plywood lining behind the glass. Higher up, the louvered shade canopy has an aluminum frame.",look:"Follow the wall diagonals to their crossover, then turn upward. Which assembly stands above the glazed volume?",source:"AA_FGL_Wall_Section.jpg · cross bracing.jpg · Architectural Record"},
    {title:"Room bay and glazing module",body:"A single floor bay holds several diamond openings. The diamonds vary in width across an elevation while the occupied floors remain level. The upper-floor edge can meet the curtain wall or pull back to make a taller room.",look:"Count the smaller glazing intervals across one modeled floor bay. Find a bay with an interrupted upper floor.",source:"FGL_South_Elevation.jpg · FGL_Section_CC.jpg"},
    {title:"What continues through the void?",body:"The roof frame crosses spaces where the upper floor stops. Around the perimeter a continuous band of glazing encloses both single- and double-height rooms. The canopy introduces a second plan grid that projects beyond the wall.",look:"Trace an upper-floor beam to the opening, then follow the roof at the same location.",source:"FGL_Second_Floor.jpg · FGL_Canopy.jpg · FGL_Section_BB_RT.jpg"},
    {title:"A shadow larger than the pavilion",body:"The south canopy projects roughly 20 feet over the entrance. Its thin horizontal outline extends the pavilion into the park while the perimeter diamonds frame views in changing proportions.",look:"Switch to a side view and measure the overhang against the floor-to-floor height by eye.",source:"FGL_Canopy.jpg · FGL_South_Elevation.jpg · Architectural Record"},
    {title:"Layer the façade sample",body:"Make one removable sample with a paper glass plane, crossed strips for the concealed steel and a deeper surround for the plywood reveal. Position it beside a larger model of the building and a raised removable canopy mesh.",look:"Pull the layers apart. At what depth could a reading ledge fit within the reveal?",source:"AA_FGL_Wall_Section.jpg · Architectural_Detail_of_Francis_Gregory_Library-128594.jpg"}
  ],
  focus:{bay:[16.25,-30,13,28],joint:[-32.5,-39,12.4,6]},
  callouts:[
    {at:[12,-32,9],title:"Double-height reading space",body:"A missing upper-floor panel opens a view between levels.",chapter:0},
    {at:[-32.5,-39,12.4],title:"Curtain-wall crossover",body:"Steel diagonals cross behind the glass and sit within a deeper plywood reveal.",chapter:1},
    {at:[0,0,13],title:"Interior steel bay",body:"Several smaller façade diamonds fit alongside one gravity bay.",chapter:2},
    {at:[21,-58,35],title:"Canopy overhang",body:"The south shade plane extends beyond the entrance façade.",chapter:4},
    {at:[-32.5,-38.25,12.4],title:"Plywood-lined reveal",body:"The close-up separates the lining from the narrower steel member.",chapter:5}
  ],
  build(g){
    const b=(a,c,w,d,r,n,s=2)=>g.beam(a,c,w,d,r,n,s);
    const xx=[-65,-32.5,0,32.5,65],yy=[-39,-19.5,0,19.5,39];
    const upper=[[-60,-27,-29,18],[-27,59,-21,32]];
    for(const x of xx)for(const y of [-39,0,39]){
      g.box([x,y,.2],[1.7,1.7,.4],"support","Column base",1);
      b([x,y,.4],[x,y,24],.6,.6,"support","Steel gravity post");
    }
    for(let i=0;i<xx.length;i++)for(const y of [-39,0]){
      const a=xx[i];
      b([a,y,23.6],[a,y+39,23.6],.65,1.05,"primary","Pavilion roof girder");
      const south=y<0?-39:0, north=y<0?0:39;
      const plate=upper.find(([l,r])=>a>=l&&a<=r);
      if(plate)b([a,Math.max(south,plate[2]),12.75],[a,Math.min(north,plate[3]),12.75],.63,.95,"primary","Pavilion cross girder");
    }
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const a=xx[i],c=xx[i+1],d=yy[j],e=yy[j+1];
      b([a,d,23.7],[c,d,23.7],.43,.72,"secondary","Pavilion roof beam",3);
      for(const [u,v,w,h] of [[-65,-59,-39,39],[59,65,-39,39],[-59,59,34,39]]){
        const l=Math.max(a,u),r=Math.min(c,v),s=Math.max(d,w),t=Math.min(e,h);
        if(l<r&&s<t)g.face([[l,s,24.06],[r,s,24.06],[r,t,24.06],[l,t,24.06]],"plate","Pavilion roof deck",4);
      }
      for(const [u,v,w,h] of upper){
        const l=Math.max(a,u),r=Math.min(c,v),s=Math.max(d,w),t=Math.min(e,h);
        if(l>=r||s>=t)continue;
        g.box([(l+r)/2,(s+t)/2,13.33],[r-l,t-s,.34],"plate","Upper reading floor",4);
        if(s===d)b([l,s,12.8],[r,s,12.8],.43,.72,"secondary","Longitudinal floor beam",3);
      }
    }
    // The south wall section and lobby photograph expose a glazed strip above
    // the circulation slot, with glazing bars between the low roof and the wall.
    const glazingX=[-59,...Array.from({length:21},(_,i)=>(i-10)*32.5/6),59];
    const glazingY=[-39,-33.2,-27.4,-21.5];
    const glazingLevel=y=>24.155-(y+39)*.22/17.5;
    for(const x of glazingX)
      b([x,-39,glazingLevel(-39)],[x,-21.5,glazingLevel(-21.5)],.21,.25,"secondary","South skylight glazing bar",3);
    for(let k=1;k<glazingX.length;k++){
      const a=glazingX[k-1],c=glazingX[k];
      for(const y of glazingY)
        b([a+.105,y,glazingLevel(y)],[c-.105,y,glazingLevel(y)],.15,.25,"secondary","South skylight transom",3);
      for(let m=1;m<glazingY.length;m++){
        const u=glazingY[m-1],v=glazingY[m];
        g.face([[a,u],[c,u],[c,v],[a,v]].map(([x,y])=>[x,y,glazingLevel(y)+.125]),"plate","South lobby skylight pane",4,{finish:'glass'});
      }
    }
    for(let k=1;k<xx.length;k++){
      const a=Math.max(-59,xx[k-1]),c=Math.min(59,xx[k]);
      b([a,-21.5,glazingLevel(-21.5)-.125-.36],[c,-21.5,glazingLevel(-21.5)-.125-.36],.55,.72,"primary","South skylight inner header");
    }
    for(const x of [-32.5,0,32.5])for(const y of [-19.5,19.5]){
      b([x,y,23.7],[x,y,28.1],.34,.39,"support","Raised roof framing support · schematic");
    }
    // The architects’ second-floor plan distinguishes the west meeting room,
    // central services and east enclosure from the open children's reading floor.
    const planPoint=(u,v)=>[-65+(u-201)*130/618,39-(v-44)*78/361,18.25];
    const wall=(u,v,w,t,name)=>b(planPoint(u,v),planPoint(w,t),.38,9.5,"plate",name,4);
    for(const [a,c] of [[[236,147],[318,147]],[[318,147],[318,201]],[[318,201],[301,201]],[[281,201],[236,201]]])wall(...a,...c,"Meeting storage enclosure");
    for(const [a,c] of [[[345,172],[345,342]],[[345,172],[372,172]],[[390,172],[431,172]],[[431,172],[431,249]],[[345,263],[404,263]],[[431,270],[431,303]],[[345,303],[431,303]],[[455,208],[455,302]],[[455,302],[497,302]],[[497,301],[497,172]],[[455,172],[479,172]]])wall(...a,...c,"Central service partition");
    for(const [a,c] of [[[739,197],[783,197]],[[739,197],[739,301]],[[739,301],[781,301]]])wall(...a,...c,"East service enclosure");
    // Section A–A shows the west end of the upper conference room projecting
    // above the teen services area. Its glazed opening overlooks the void.
    wall(377,82,497,82,"Conference room north wall");
    wall(377,147,475,147,"Conference room south wall");
    wall(497,82,497,126,"Conference room east partition");
    for(const [v,t] of [[82,95],[122,147]])wall(377,v,377,t,"Conference wall beside overlook");
    for(const z of [15.4,21.6]){
      const a=planPoint(377,95),c=planPoint(377,122);a[2]=c[2]=z;
      b(a,c,.34,.43,"secondary","Conference-room overlook frame",4);
    }
    // The upper rooms project past their primary interior posts on local edge framing.
    for(const [u,v,w,h] of upper)for(const y of [w,h])b([u,y,12.8],[v,y,12.8],.47,.71,"secondary","Upper-floor edge carrier",3);
    // Section AA shows an intermediate landing between two inclines. Built
    // photographs show continuous solid sides enclosing the flight and landing.
    const stair=[[39,-29,0],[32,-27.15,3.2],[26.2,-25.6,3.2],[5,-20,13.5]];
    for(let i=0;i<stair.length-1;i++){
      const a=stair[i],c=stair[i+1],rise=c[2]-a[2],treads=rise?Math.round(rise/.55):1;
      const dx=c[0]-a[0],dy=c[1]-a[1],run=Math.hypot(dx,dy);
      const cross=[-dy/run*2.15,dx/run*2.15];
      const at=(t,side,z)=>[a[0]+dx*t+side*cross[0],a[1]+dy*t+side*cross[1],z];
      for(let n=0;n<treads;n++){
        const f=n/treads,t=(n+1)/treads,z=a[2]+rise*t;
        g.face([at(f,-1,z),at(t,-1,z),at(t,1,z),at(f,1,z)],
          "plate",rise?"Stair across south hall":"South stair intermediate landing",4);
      }
      for(const side of [-1,1]){
        const q=[at(0,side,a[2]-.55),at(1,side,c[2]-.55),at(1,side,c[2]+3.35),at(0,side,a[2]+3.35)];
        g.mesh(q,[[0,1,2,3]],"plate","Solid balustrade of the south stair",4,{color:"#637077"});
        b(at(0,side,a[2]-.35),at(1,side,c[2]-.35),.32,.48,"secondary","Hall stair stringer",3);
      }
    }
    g.box([15,0,-11],[96,72,.6],"plate","Partial basement floor",4);
    for(const x of [-33,63])g.box([x,0,-5.55],[.55,72,10.9],"core","Basement perimeter wall",1);
    for(const y of [-36,36])g.box([15,y,-5.55],[96,.55,10.9],"core","Basement perimeter wall",1);
    g.box([0,0,-.25],[130,78,.5],"plate","Ground floor at grade",4);
    // The north reading field is open. South of it the first-floor drawing
    // locates a staff suite, two service cores, and a separate conference room.
    const groundAt=(u,v,z)=>[-65+(u-249)*130/761,39-(v-52)*78/447,z];
    const groundWall=(a,c,name,height=10.8)=>
      b(groundAt(...a,height/2),groundAt(...c,height/2),.46,height,"plate",name,4);
    for(const [a,c] of [[[280,238],[359,238]],[[382,238],[463,238]],[[281,238],[281,269]],
      [[281,269],[358,269]],[[330,238],[330,267]],[[358,238],[358,251]],
      [[280,311],[280,369]],[[291,312],[291,370]],[[291,370],[357,370]],
      [[357,324],[441,324]],[[465,269],[465,371]],[[441,324],[451,312]]])
      groundWall(a,c,"Ground staff workroom and service counter");
    for(const [a,c] of [[[466,238],[546,238]],[[562,238],[613,238]],[[613,238],[613,371]],
      [[466,371],[613,371]],[[466,323],[518,323]],[[518,248],[518,360]],
      [[520,279],[549,279]],[[568,264],[568,321]],[[519,323],[612,323]],
      [[922,238],[978,238]],[[976,238],[976,266]],[[918,246],[918,371]],
      [[918,371],[975,371]],[[969,288],[969,370]],[[920,352],[969,352]]])
      groundWall(a,c,"Service core around enclosed stair");
    for(const [a,c] of [[[780,240],[852,240]],[[780,371],[852,371]],
      [[852,266],[852,340]],[[885,240],[917,240]],[[885,273],[916,273]],
      [[885,305],[916,305]],[[885,338],[916,338]],[[885,371],[916,371]]])
      groundWall(a,c,"Conference and individual study rooms");
    // The studio photograph of a glazed meeting room shows a steel chevron
    // with a single upper node. Place its profile at a representative glazed
    // ground-floor conference edge; the photograph does not locate every frame.
    const glazedEndA=groundAt(780,242,.12),glazedEndB=groundAt(780,368,.12);
    const mid=(glazedEndA[1]+glazedEndB[1])/2,top=10.65;
    for(const foot of [glazedEndA,glazedEndB]){
      const run=mid-foot[1],rise=top-foot[2],section=.68;
      const zOffset=section/2*Math.hypot(run,rise)/Math.abs(run);
      const yOffset=zOffset*run/rise;
      const contour=[[foot[1]+yOffset,foot[2]],[mid,top-zOffset],[mid,top+zOffset],[foot[1]-yOffset,foot[2]]];
      const pts=[];
      for(const x of [foot[0]-.31,foot[0]+.31])for(const [y,z] of contour)pts.push([x,y,z]);
      g.mesh(pts,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'brace','Steel chevron in glazed meeting-room bay',2,{closed:true});
    }
    const curved=[[904,108],[915,92],[931,83],[946,82],[959,89],[969,105],[976,132],
      [979,162],[976,185],[969,204],[957,216],[941,220],[924,216],[914,206],
      [907,192],[904,171],[908,149],[916,130],[923,123],[904,108]];
    // Low work enclosure in the adult learning area, keyed 10 on the plan.
    // Leave a doorway on the southwest flank of its curved perimeter.
    for(let i=1;i<curved.length;i++)if(i!==17)
      groundWall(curved[i-1],curved[i],"Curved adult-learning enclosure",5.8);
    for(const [a,c] of [[[313,498],[313,538]],[[394,498],[394,538]],[[394,538],[438,538]],[[438,538],[438,498]]])
      groundWall(a,c,"Entry vestibule and book-drop return",8.4);
    g.box([-46.9,-42.4,-.18],[21.5,7,.36],"plate","Entrance threshold outside the south curtain wall",4);
    for(const y of [-39,39])for(let i=1;i<xx.length;i++)
      b([xx[i-1],y,23.75],[xx[i],y,23.75],.49,.56,"primary","Perimeter roof head");
    for(const x of [-65,65])b([x,-39,23.75],[x,39,23.75],.49,.56,"primary","Perimeter roof head");
    // Vary the row heights as drawn, shifting successive rows by half a diamond.
    const levels=[0,2.75,5.9,9.2,12.4,16.6,20.2,24];
    function elevation(from,to,count,point,door,warp=0,south=false){
      const coord=t=>from+(to-from)*(t+warp*t*(1-t));
      for(let j=0;j<levels.length-1;j++)for(let k=-1;k<=count;k++)for(const sign of [-1,1]){
        const phase=(j+(south?1:0))%2;
        const ta=(k+phase/2)/count,tc=ta+sign*.5/count;
        if(ta<0||ta>1||tc<0||tc>1)continue;
        const a=coord(ta),c=coord(tc);
        if(door&&levels[j]<8&&Math.min(a,c)>=door[0]-.35&&Math.max(a,c)<=door[1]+.35)continue;
        b(point(a,levels[j]),point(c,levels[j+1]),.27,.43,"support","Curtain-wall steel diagonal",3);
        if(south){
          // Architectural Record specifies a 15-inch plywood reveal behind the steel.
          const start=point(a,levels[j]),end=point(c,levels[j+1]);
          start[1]+=.76;end[1]+=.76;
          b(start,end,1.25,.22,"secondary","Plywood reveal behind south-wall diagrid",4);
        }
      }
      if(door){
        for(const a of door){
          const foot=point(a,0);
          if(xx.includes(foot[0])&&[-39,0,39].includes(foot[1]))continue;
          b(foot,point(a,8.4),.36,.46,"secondary","Entry jamb",3);
        }
        b(point(door[0],8.4),point(door[1],8.4),.39,.5,"secondary","Entry head",3);
      }
    }
    elevation(-65,65,12,(u,z)=>[u,-39,z],[-54.2,-32.5],0,true);
    // The shaded rhombi on the south elevation are mirrored insulated
    // panels. Their clear neighbours admit light to the circulation slot.
    const panelPitch=130/12;
    for(let k=0;k<12;k++){
      const l=-65+k*panelPitch,r=l+panelPitch,c=(l+r)/2;
      for(let j=0;j<7;j+=2){
        const aboveEntry=l>=-54.3&&r<=-32.4;
        const outline=[[c,levels[j]],[r,levels[j+1]]];
        if(j+2<levels.length)outline.push([c,levels[j+2]]);
        outline.push([l,levels[j+1]]);
        const kept=[];
        for(let i=0;i<outline.length;i++){
          const a=outline[i],c=outline[(i+1)%outline.length];
          if(!aboveEntry||a[1]>=8.4)kept.push(a);
          if(aboveEntry&&(a[1]-8.4)*(c[1]-8.4)<0)
            kept.push([a[0]+(c[0]-a[0])*(8.4-a[1])/(c[1]-a[1]),8.4]);
        }
        if(kept.length>=3)
          g.face(kept.map(([x,z])=>[x,-39.13,z]),"plate","Mirrored south curtain-wall panel",4);
      }
    }
    elevation(-65,65,12,(u,z)=>[u,39,z],null,.12);
    elevation(-39,39,12,(u,z)=>[-65,u,z],[-4,15],-.17);
    elevation(-39,39,12,(u,z)=>[65,u,z],[-17,3],.17);
    g.box([-32.5,-39,12.4],[.55,.55,.62],"joint","Steel crossover zone",3);
    const L=-71,R=71,B=-59,T=43,hole=[-28,-5,-18,18];
    // Sections AA–CC set the setback between the lower glazed perimeter and the upper roof.
    // The canopy aperture contains a tall rooftop volume visible above the shade plane in AA.
    const curb=[hole[0]+.45,hole[1]-.45,hole[2]+.45,hole[3]-.45];
    const roofBounds=[-59,59,-21.5,34];
    for(const x of [-32.5,0,32.5]){
      for(const [a,c] of [[-21.5,-19.5],[-19.5,0],[0,19.5],[19.5,34]])
        b([x,a,27.9],[x,c,27.9],.41,.64,"primary","Raised inner-roof girder",3);
    }
    for(const y of [-21.5,0,34])for(const [a,c] of [[-59,-32.5],[-32.5,0],[0,32.5],[32.5,59]]){
      if(y===0&&a===-32.5){
        b([a,y,27.95],[curb[0],y,27.95],.29,.52,"secondary","Raised inner-roof beam",3);
        b([curb[1],y,27.95],[c,y,27.95],.29,.52,"secondary","Raised inner-roof beam",3);
      }else b([a,y,27.95],[c,y,27.95],.29,.52,"secondary","Raised inner-roof beam",3);
    }
    function roofZone(x0,x1,y0,y1,z,name){
      // Separate each roof field at the structural axes for an accurate bay isolation.
      const sx=[x0,...xx.filter(v=>v>x0&&v<x1),x1];
      const sy=[y0,...yy.filter(v=>v>y0&&v<y1),y1];
      for(let i=1;i<sx.length;i++)for(let j=1;j<sy.length;j++){
        const x=sx[i-1],a=sx[i],y=sy[j-1],c=sy[j];
        g.face([[x,y,z],[a,y,z],[a,c,z],[x,c,z]],"plate",name,4);
      }
    }
    roofZone(-59,curb[0],-21.5,34,28.21,"Raised inner roof");
    roofZone(curb[1],59,-21.5,34,28.21,"Raised inner roof");
    roofZone(curb[0],curb[1],-21.5,curb[2],28.21,"Raised inner roof");
    roofZone(curb[0],curb[1],curb[3],34,28.21,"Raised inner roof");
    // The roof enclosure bears on the edge of the opening in the lower
    // roof. The shade deck above has a separate, larger opening.
    for(const y of [curb[2],curb[3]])
      b([-32.5,y,27.89],[0,y,27.89],.41,.64,"primary","Rooftop curb header · schematic",3);
    for(const x of [curb[0],curb[1]])
      b([x,curb[2],27.95],[x,curb[3],27.95],.29,.52,"secondary","Rooftop curb trimmer · schematic",3);
    function upstand(bounds,low,high,name){
      const [l,r,bottom,top]=bounds;
      const points=[[l,bottom],[r,bottom],[r,top],[l,top]];
      for(let i=0;i<4;i++){
        const a=points[i],b=points[(i+1)%4];
        g.face([[...a,low],[...b,low],[...b,high],[...a,high]],"plate",name,4);
      }
    }
    upstand(roofBounds,24.06,28.21,"Set-back roof upstand");
    upstand(curb,28.21,38.5,"Roof volume through canopy opening");
    roofZone(...curb,38.5,"Top of enclosed roof volume");
    function rim(x0,x1,y0,y1,name){
      for(const y of [y0,y1])b([x0,y,35],[x1,y,35],.73,.95,"primary",name,3);
      for(const x of [x0,x1])b([x,y0,35],[x,y1,35],.73,.95,"primary",name,3);
    }
    rim(L,R,B,T,"Aluminum canopy perimeter"); rim(...hole,"Canopy opening rim");
    for(const sign of [-1,1])for(let offset=-142;offset<=142;offset+=10.8){
      const at=x=>sign*x+offset;
      // Use the inside face of the perimeter member and the outer face of the curb.
      const edge=.73/2, clearance=.41/(2*Math.SQRT2);
      const left=L+edge, right=R-edge, bottom=B+edge, top=T-edge;
      const [hl,hr,hb,ht]=[hole[0]-edge,hole[1]+edge,hole[2]-edge,hole[3]+edge];
      const cuts=[left,right,hl,hr,(bottom-offset)/sign,(top-offset)/sign,(hb-offset)/sign,(ht-offset)/sign];
      const nodes=[];
      if(sign===-1)for(let rail=-142;rail<=142;rail+=10.8){
        const x=(offset-rail)/2;
        nodes.push(x); cuts.push(x-clearance,x+clearance);
      }
      cuts.sort((a,c)=>a-c);
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],c=cuts[j],x=(a+c)/2,y=at(x);
        if(c-a<.005||x<left||x>right||y<bottom||y>top||x>hl&&x<hr&&y>hb&&y<ht)continue;
        // Opposing rails meet at right angles. Their cut ends land on the carrier faces.
        if(sign===-1&&nodes.some(node=>Math.abs(x-node)<clearance))continue;
        b([a,at(a),35],[c,at(c),35],.41,.65,"secondary","Aluminum canopy diagonal",3);
      }
    }
    // Trace the louver limits on the canopy drawing. Its south shaded apron is
    // deeper than its north edge. The open diamonds change the blade lengths.
    const clear=[];
    for(let j=0;j<=19;j++)clear.push([244+j*24.7,j%2?68:96]);
    clear.push([720,119],[710,145],[722,174],[710,201],[722,229],[710,257]);
    for(let j=19;j>=0;j--)clear.push([244+j*24.7,j%2?287:260]);
    clear.push([256,231],[245,203],[257,174],[245,146],[257,117]);
    function lineInterval(poly,u){
      const cuts=[];
      for(let j=0;j<poly.length;j++){
        const a=poly[j],c=poly[(j+1)%poly.length];
        if((a[0]>u)===(c[0]>u))continue;
        cuts.push(a[1]+(c[1]-a[1])*(u-a[0])/(c[0]-a[0]));
      }
      return cuts.sort((a,c)=>a-c);
    }
    const island=(u,v)=>[[u-24.5,v],[u,v-27.5],[u+24.5,v],[u,v+27.5]];
    const islands=[island(509,119),island(582,93),island(680,146),island(655,232)];
    for(let x=L+.85;x<R;x+=.94){
      const u=165+(x-L)*640/(R-L);
      const toY=v=>T-(v-5)*(T-B)/459;
      const c=lineInterval(clear,u);
      const runs=c.length?[[5,c[0]],[c.at(-1),464]]:[[5,464]];
      for(const region of islands){
        const q=lineInterval(region,u);
        if(q.length&&c.length)runs.push([Math.max(c[0],q[0]),Math.min(c.at(-1),q.at(-1))]);
      }
      // The architect's canopy plan shades complete diamond panels. Its
      // raster boundary is a locator. Cut the physical ends of each blade
      // to the enclosing rails of the modeled diamond, including the curb.
      const stops=[B,T];
      for(let k=-142;k<=142;k+=10.8)for(const dir of [-1,1]){
        const y=dir*x+k;
        if(y>B&&y<T)stops.push(y);
      }
      const crossesOpening=x>=hole[0]&&x<=hole[1];
      if(crossesOpening)stops.push(hole[2],hole[3]);
      stops.sort((a,b)=>a-b);
      const shaded=[];
      for(let j=1;j<stops.length;j++){
        const a=stops[j-1],d=stops[j],mid=(a+d)/2;
        if(d-a<1e-5 || crossesOpening&&mid>hole[2]&&mid<hole[3])continue;
        if(!runs.some(([v,w])=>mid>=toY(w)&&mid<=toY(v)))continue;
        const last=shaded.at(-1);
        if(last&&Math.abs(last[1]-a)<1e-5)last[1]=d;
        else shaded.push([a,d]);
      }
      for(const [a,d] of shaded){
        const trim=.41/(2*Math.SQRT2);
        const start=a+(a===B?.365:trim),end=d-(d===T?.365:trim);
        if(end>start)b([x,start,35.12],[x,end,35.12],.115,.42,"plate","Sunshade louver cut at diamond edge",4);
      }
    }
    for(const x of [-32.5,0,32.5])for(const y of [-19.5,19.5]){
      b([x,y,28.1],[x,y,34.75],.42,.48,"support","Canopy roof support · schematic");
      b([x-2.9,y,34.75],[x+2.9,y,34.75],.4,.52,"secondary","Canopy support head · schematic",3);
    }
    g.zone([8,-32,10],[97,11,18],"Tall south reading hall");
    g.zone([14,14,6],[82,36,10],"Ground floor collections");
    g.zone([14,11,18.4],[75,32,9],"Upper children's reading areas");
  }
};
