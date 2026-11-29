window.ATLAS[26] = {
  name:"New Foundry, Royal Thai Naval Dockyard",architect:"Naksit Wisetmora · Naval Public Works Department",location:"Samut Prakan, Thailand",material:"Steel",
  summary:"A shallow gabled steel truss spans the working hall. Along its two long walls a second, smaller bay folds out into a triangular daylight and ventilation opening.",
  scaleNote:"Feet. The scale bars on plans and sections give about 16.4 ft per longitudinal bay, 98.4 ft between main supports, and 7.5 ft between the column line and the fold tip in the floor plan. The two pit outlines follow the melting-area plan. Steel sections, individual louver blades, roof joints and pit lining thicknesses are schematic.",
  sourceNotes:["Section A distinguishes the roof truss from the high-level traveling crane. Floor Plan 1 places enclosed service space against the perimeter and leaves a clear work floor.","The architect describes site assembly and coated steel envelope sheets. The model breaks the building into study stages. The site erection sequence and exact steel connection types are unverified."],
  references:[
    {title:"Studio drawings, diagram and field photographs",url:"https://drive.google.com/drive/folders/1_09v9tpGw3qbdgfCg0xwhl39lVGZIIxR"},
    {title:"Industrialized Steel Construction · interview with Naksit Wisetmora",url:"https://www.archdaily.com/1182129/industrialized-steel-construction-lessons-from-a-naval-foundry-in-thailand"}
  ],
  chapters:[
    {title:"Set the rooms beside the hall",body:"The taller volume accommodates an open working floor. Two upper-floor pockets occupy opposite edges. The larger pocket contains a meeting room. The transverse section places the crane beam below the roof truss, leaving separate clearances for the two systems.",look:"Trace a path across the main floor and compare the height above it with the height below the meeting room.",source:"Floor Plan 1.jpg · Floor Plan 2.jpg · Sections 1.jpg"},
    {title:"Trace the two load paths",body:"Roof sheeting bears on smaller purlins that link transverse steel trusses. Their triangulated webs connect the upper and lower chords over the clear width. The crane bridge sits lower and reaches longitudinal runways at the sides.",look:"At the wall, compare the bearing heights of the roof truss and the runway.",source:"Sections 1.jpg · interior 1.jpg"},
    {title:"Fit a wall bay to a truss bay",body:"Between neighboring main frames, a folded side-wall panel creates a sheltered triangular opening. A small louvered frame fits within that fold. It serves daylight and airflow while the roof truss above spans the width of the hall.",look:"Rotate looking along the wall. Where does one folded plate end and the next opening begin?",source:"diagram 1.jpg · Floor Plan 1.jpg · interior 4.jpg"},
    {title:"Connect frames along the hall",body:"The gabled truss repeats along the length. Longitudinal purlins cross from one truss to the next, tying together the roof surface. Four raised strips in longitudinal section admit light and provide high-level openings.",look:"Follow one purlin across three trusses. Identify the points where the roof surface steps up.",source:"Sections 1.jpg · diagram 1.jpg · interior 1.jpg"},
    {title:"Fold one bay out of a rectangle",body:"The concept diagram begins with a rectangular hall under a low gable. It raises selected roof strips and cuts and folds the side walls. This gives the long elevation a rhythm while preserving the usable width at floor level.",look:"Compare the long folded elevation with the short gable end. Which repeats with the structural grid?",source:"diagram 1.jpg · Elevations 1.jpg · exterior 3.jpg"},
    {title:"Build the frame and fold a second skin",body:"The architect records that the assembly took place on site using adjacent staging space. For the study model, jig two matching roof trusses, link them with purlins and fit a removable folded paper panel. Cut its triangular return before adding the louvers.",look:"Remove the wall panel from the study bay. Which members still hold the roof up?",source:"1 Naval Foundry Building_ArchDaily.pdf · diagram 1.jpg · Sections 1.jpg"}
  ],
  focus:{bay:[8,-24,30,47],joint:[0,-49.2,41,8]},
  callouts:[
    {at:[-63,6,-4],title:"Melting floor below grade",body:"Plan 1 locates the rectangular melting areas and Section B shows separate depressions beneath the level shop floor. The linings are simplified.",chapter:0},
    {at:[50,21,13.2],title:"Local mezzanine",body:"Storage and enclosed rooms sit inside one edge of the much larger volume.",chapter:0},
    {at:[0,-49.2,41],title:"Truss seat at the eave",body:"The low truss chord terminates at the support. The model marks the bearing region.",chapter:1},
    {at:[8,-50,24],title:"Folded side-wall module",body:"The angled skin opens a louvered return within the distance between two frames.",chapter:2},
    {at:[7,7,49],title:"Purlin and roof opening",body:"Longitudinal secondary members cross the primary transverse trusses.",chapter:3},
    {at:[82,0,49],title:"Shallow gable end",body:"The roof keeps its low transverse profile while strips rise along the length.",chapter:4}
  ],
  build(g){
    const b=(a,c,w,d,r,n,s=2)=>g.beam(a,c,w,d,r,n,s);
    const xs=Array.from({length:11},(_,i)=>(i-5)*16.4);
    const half=49.2, top=y=>46+3*(1-Math.abs(y)/half), bottom=y=>41+3*(1-Math.abs(y)/half);
    for(const x of xs){
      for(const y of [-half,half]){
        g.box([x,y,.3],[2.7,2.7,.6],"support","Column base",1);
        g.box([x,y,17.15],[1.92,2.15,33.1],"support","Lower runway pier",2);
        b([x,y,33.7],[x,y,top(y)],.92,1.15,"support","Main steel column");
        // The interior photograph shows a short rectangular bracket under the
        // runway. Its visible end is deeper than the rail on top.
        const inside=y*.94;
        g.box([x,(y+inside)/2,29.7],[1.82,Math.abs(y-inside)+.7,1.65],"secondary","Projecting runway seat",3);
      }
      for(const y of [-half,half]){
        b([x,y,bottom(y)],[x,0,bottom(0)],.7,.82,"primary","Transverse truss lower chord");
        b([x,y,top(y)],[x,0,top(0)],.7,.82,"primary","Upper truss chord");
      }
      for(let j=0;j<24;j++){
        const a=-half+2*half*j/24,c=-half+2*half*(j+1)/24;
        b([x,a,j%2?top(a):bottom(a)],[x,c,j%2?bottom(c):top(c)],.36,.36,"brace","Truss web");
      }
    }
    for(let i=0;i<10;i++){
      const a=xs[i],c=xs[i+1],lift=[1,3,5,7].includes(i)?3.55:0;
      // The sheeting and purlin seats follow the same two sloping planes.
      // In monitors the raised edge frame carries the purlins; elsewhere
      // each seat bears on the upper chord of the main transverse truss.
      const seatRise=(lift?.30:.41)*Math.hypot(1,3/half);
      const roofHeight=y=>top(y)+lift+seatRise+.65;
      for(let j=0;j<=12;j++){
        const y=-half+2*half*j/12;
        const stations=[y-.18,y,y+.18],pts=[];
        for(const x of [a,c])for(const dz of [-.65,0])for(const u of stations)
          pts.push([x,u,roofHeight(u)+dz]);
        const faces=[[0,6,7,1],[1,7,8,2],[3,4,10,9],[4,5,11,10],[0,1,4,3],[1,2,5,4],[6,9,10,7],[7,10,11,8],[0,3,9,6],[2,8,11,5]];
        g.mesh(pts,faces,"secondary","Roof purlin",3,{closed:true});
      }
      for(const sign of [-1,1]){
        const y=sign*half;
        g.face([[a,0,roofHeight(0)],[c,0,roofHeight(0)],[c,y,roofHeight(y)],[a,y,roofHeight(y)]],"plate","Gabled roof strip",4);
        if(lift)for(const x of [a,c]){
          b([x,y,top(y)+lift],[x,0,top(0)+lift],.45,.6,"secondary","Raised strip edge",3);
          for(let j=0;j<=3;j++){const py=y*(1-j/4); b([x,py,top(py)],[x,py,top(py)+lift],.32,.4,"secondary","Raised light-strip frame",3);}
        }
        b([a,y*.94,31.1],[c,y*.94,31.1],.7,1.3,"primary","Independent crane runway");
        // In longitudinal section the two banks of wall vents are stacked.
        for(const [lower,upper] of [[12,25],[25.4,39.3]]){
          // Floor plan 1: each fold projects at the first frame and returns to the next post.
          const out=y+sign*7.45;
          g.face([[a,out,lower],[c,y,lower],[c,y,upper],[a,y,upper]],"plate","Faceted steel side cladding",4);
          b([a,out,lower],[a,y,upper],.2,.24,"secondary","Folded wall opening edge",4);
          for(let z=lower+.65;z<upper;z+=1.15)
            b([a,y,z],[a,y+(out-y)*(upper-z)/(upper-lower),z],.18,.29,"secondary","Louver at triangular return",4);
        }
      }
    }
    // The longitudinal section resolves Xs in the raised strips and two stacked
    // tiers in the end wall bays. Divide the second diagonal at the first one's
    // faces. The section establishes the pattern but does not resolve fasteners.
    function cross(i,y,low,high,name,width,depth){
      const a=xs[i],c=xs[i+1],span=c-a,rise=high-low,length=Math.hypot(span,rise);
      const ux=span/length,uz=rise/length,mid=(a+c)/2,zm=(low+high)/2;
      b([a,y,low],[c,y,high],width,depth,'brace',name,3);
      const normalOffset=depth/2;
      const point=(t,face)=>[mid+ux*t+uz*normalOffset*face,zm-uz*t+ux*normalOffset*face];
      const separationT=2*uz*ux,normalDot=ux*ux-uz*uz;
      for(const side of [-1,1]){
        const contour=[];
        for(const [end,face] of [[0,-1],[1,-1],[1,1],[0,1]]){
          const t=end ? side*length/2 : (side*normalOffset+normalDot*normalOffset*face)/separationT;
          contour.push(point(t,face));
        }
        const pts=[];
        for(const dy of [-width/2,width/2])for(const [x,z] of contour)pts.push([x,y+dy,z]);
        g.mesh(pts,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'brace',name,3,{closed:true});
      }
    }
    for(const i of [1,3,5,7])for(const sign of [-1,1]){
      const y=sign*half,low=top(y)+.45;
      cross(i,y,low,low+3.55,'Roof-monitor longitudinal cross',.16,.2);
    }
    // Only the longitudinal wall visible behind section B is documented here.
    for(const i of [0,9])for(const [low,high] of [[12.8,25.3],[25.3,38.3]]){
      cross(i,half-.72,low,high,'End-bay wall cross in longitudinal section B',.19,.24);
    }
    // Plan 1 locates the melting beds; section B shows separated recesses below the main floor.
    for(const [a,c] of [[-71.4,-55.0],[-47.5,-31.2]]){
      const near=-3.7,far=12.8,bottom=-6.4;
      g.box([(a+c)/2,(near+far)/2,bottom-.2],[c-a,far-near,.4],"plate","Melting pit bottom",1);
      const bounds=[[a,near],[c,near],[c,far],[a,far]];
      for(let j=0;j<4;j++){
        const f=bounds[j],t=bounds[(j+1)%4];
        b([...f,.075],[...t,.075],.22,.15,"joint","Melting pit rim",1);
        g.face([[...f,0],[...t,0],[...t,bottom],[...f,bottom]],"core","Melting pit retaining edge",1);
      }
    }
    // Form the floor around both rectangular recesses. Its upper surface stays
    // at the drawn datum without covering either open melting pit.
    const floor=(left,right,near,far)=>g.box([(left+right)/2,(near+far)/2,-.22],
      [right-left,far-near,.44],"plate","Foundry working floor",1);
    floor(-82,82,-half,-3.7);
    floor(-82,82,12.8,half);
    for(const [left,right] of [[-82,-71.4],[-55,-47.5],[-31.2,82]])floor(left,right,-3.7,12.8);
    // The lower cladding is straight below the two stacked folded vent banks.
    for(const y of [-half,half])for(let i=0;i<xs.length-1;i++){
      const a=xs[i],c=xs[i+1];
      g.face([[a,y,0],[c,y,0],[c,y,12],[a,y,12]],"plate","Straight base cladding below vents",4);
    }
    const pt=(u,v,z)=>[-82+(u-171)*164/508,half-(v-120)*2*half/303,z];
    function wall(a,c,height,name,z=0){
      b(pt(...a,z+height/2),pt(...c,z+height/2),.45,height,"plate",name,4);
    }
    // Floor Plan 1 distinguishes the store and depot from the locker rooms.
    // The western ground-floor meeting room has a small attached reception.
    for(const [a,c] of [
      [[575,120],[575,260]],[[575,278],[575,407]],[[575,184],[678,184]],
      [[575,273],[588,273]],[[600,273],[660,273]],[[619,121],[619,182]],
      [[249,354],[249,401]],[[249,401],[272,401]],[[273,354],[273,421]],
      [[273,354],[291,354]],[[300,354],[354,354]],[[354,354],[354,421]],
      [[354,398],[374,398]],[[374,354],[374,421]]
    ])wall(a,c,12.7,"Ground-floor room partition");
    // The gable cladding drops to the heads of the lower doors. A large opening
    // remains accessible between the jambs at the west loading end.
    const west=-82,openingLeft=-40.3,openingRight=40.1;
    const frontPanel=(x,a,c,low,high,name)=>g.face(
      [[x,a,low],[x,c,low],[x,c,high],[x,a,high]],"plate",name,4);
    for(const [a,c] of [[-half,openingLeft],[openingRight,half]])
      frontPanel(west,a,c,0,top(half),"Gable entrance jamb panel");
    for(const [a,c] of [[-half,0],[0,half]])
      g.face([[west,a,top(half)],[west,c,top(half)],[west,c,top(c)],[west,a,top(a)]],
        "plate","Gable-end cladding",4);
    // The front elevation shows two continuous lips. Their bottom edges
    // stand forward of the door line and shade the openings below.
    for(const [low,high] of [[11,23.3],[23.3,34.5]]){
      g.face([[west-3.4,openingLeft,low],[west-3.4,openingRight,low],
        [west,openingRight,high],[west,openingLeft,high]],"plate","Projecting front ventilation hood",4);
      for(const y of [openingLeft,openingRight])
        g.face([[west,y,low],[west-3.4,y,low],[west,y,high]],"plate","Hood end return",4);
      b([west-3.4,openingLeft,low],[west-3.4,openingRight,low],.32,.36,"secondary","Folded hood edge",4);
    }
    frontPanel(west,openingLeft,openingRight,34.5,top(half),"Wall above the front hoods");
    for(const y of [-3.1,3.1]){
      const z=38.2,r=1.05;
      for(let k=0;k<16;k++){
        const a=k*Math.PI/8,c=(k+1)*Math.PI/8;
        b([west-.10,y+r*Math.cos(a),z+r*Math.sin(a)],[west-.10,y+r*Math.cos(c),z+r*Math.sin(c)],
          .23,.26,"secondary","Round gable vent rim",4);
      }
    }
    for(const y of [40.5,22.4,.88,-22.16,-37.45,-40.1])
      b([west,y,0],[west,y,11],.48,.53,"secondary","Entrance door jamb",4);
    frontPanel(west,22.4,40.1,0,11,"Enclosure beside entrance shutters");
    for(const [a,c] of [[.88,22.4],[-37.45,-22.16]])
      for(const z of [2,4,6,8,10])b([west,a,z],[west,c,z],.21,.36,"secondary","Entrance shutter rail",4);
    b([20,-half*.94,31.9],[20,half*.94,31.9],1,1.6,"secondary","Traveling bridge location · illustrative",3);
    for(const [a,c,near,far,name] of [[16.4,82,0,half,"Meeting-room mezzanine"],[-69,-12,-half,-20.7,"Opposite perimeter mezzanine"]]){
      const patch=(l,r,s,t)=>g.box([(l+r)/2,(s+t)/2,13.2],[r-l,t-s,.65],"plate",name,4);
      if(near===0){
        patch(a,c,near,41.5);
        patch(46,c,41.5,far);
        patch(13.2,a,41.5,far);
      }else patch(a,c,near,far);
      for(const x of [a,(a+c)/2,c])for(const y of [near,far])b([x,y,0],[x,y,13],.52,.6,"support","Mezzanine post");
      b([a,near,12.7],[c,near,12.7],.58,.88,"primary","Mezzanine edge");
    }
    g.box([0,-half,41],[1.5,1.42,.47],"joint","Eave bearing region");
    g.zone([-7,8,10],[108,50,19],"Open working hall");
    // Relative positions of the two stair runs and upper rooms are read from plan 2.
    function stair(a,c,width,alongX){
      const length=alongX?Math.abs(c[0]-a[0]):Math.abs(c[1]-a[1]);
      for(let k=0;k<23;k++){
        const t=(k+.5)/23,point=a.map((v,j)=>v+t*(c[j]-v));
        g.box(point,alongX?[length/23,width,.2]:[width,length/23,.2],"plate","Mezzanine stair tread",4);
      }
      for(const side of [-1,1]){
        const off=alongX?[0,side*width/2,-.45]:[side*width/2,0,-.45];
        b(a.map((v,j)=>v+off[j]),c.map((v,j)=>v+off[j]),.26,.5,"secondary","Mezzanine stair stringer",3);
      }
    }
    stair([45,44,0],[14,44,13.2],4.8,true);
    // The small office stair is a dogleg. The two runs meet on a half landing.
    stair([-6.6,-44,0],[-6.6,-29,6.5],4.9,false);
    stair([-12,-29,6.5],[-12,-44,13.2],4.9,false);
    g.box([-9.3,-27.7,6.45],[10.35,3.2,.3],"plate","Office stair half landing",4);
    const upperAt=(u,v,z)=>[-82+(u-212)*164/626,half-(v-154)*2*half/368,z];
    const mezzWall=(a,c,name)=>b(upperAt(...a,18.8),upperAt(...c,18.8),.47,10.6,"plate",name,4);
    for(const [a,c] of [[[262,438],[262,520]],[[310,438],[310,520]],[[402,438],[402,520]],
      [[262,437],[271,437]],[[281,437],[316,437]],[[331,437],[372,437]],
      [[386,437],[401,437]],[[402,467],[461,467]],[[433,468],[433,520]],
      [[462,437],[462,521]]])
      mezzWall(a,c,"Executive, general office and washroom wall");
    for(const [a,c] of [[[586,176],[694,176]],[[586,176],[586,306]],
      [[586,306],[694,306]],[[694,176],[694,188]],[[694,213],[694,265]],[[694,291],[694,306]]])
      mezzWall(a,c,"Meeting-room wall at the pre-function area");
    g.zone([30.5,26,19],[27,32,10],"Meeting room");
    g.zone([63,25,19],[35,39,10],"Pre-function area");
    g.zone([-48,-37,19],[33,20,10],"Upper offices");
    g.zone([64,-22,6],[31,45,11.5],"Storage");
  }
};
