window.ATLAS[4] = {
  "name": "Westhaven Park Station",
  "architect": "Landon Bone Baker Architects",
  "location": "Chicago, United States",
  "summary": "This apartment building stands beside Damen station. Two offset residential bars meet at a circulation hinge. One ends after four storeys. The other rises to twelve, using hollow-core floors and load-bearing facade panels cast across three storeys.",
  "scaleNote": "The 32 ft graphic scale on LBBA’s second-floor plan sets the two residential bars at approximately 120 × 55 ft and 100 × 57 ft. The first residential floor is at +16 ft, typical floors are 10 ft apart, the roof is at +126 ft and the penthouse at +136 ft. The paired lift entrances face the lobby as drawn on sheet 25. The door heads, shaft headers, corbels, interior bearing lines and concealed facade seats are schematic. The available drawings do not identify the wind-resisting walls.",
  "sourceNotes": [
    "Plan Commission drawings, pp. 21–26, establish the offset wings, floor uses and the end of the low wing. Sections appear on pp. 30–33.",
    "The course PCI profile identifies three-storey insulated bearing panels, beams, columns, hollow-core floors and inside-out erection."
  ],
  "material": "Precast concrete",
  "chapters": [
    {
      "title": "A hinge between two bars",
      "body": "The ground floor meets the street with entries and non-residential uses. At level two, a corridor connects apartments, shared spaces and a roof deck. The short wing ends below the repeated upper tower floors.",
      "look": "Trace the corridor from one bar to the other in the second-floor plan. Where does its centerline step sideways?",
      "source": "Floor Plan_Level 2.jpg · DRAWINGS_Westhaven Park Station.pdf, pp. 21–25"
    },
    {
      "title": "The facade receives floor loads",
      "body": "Hollow-core planks, precast beams and columns work with insulated load-bearing facade panels. A panel several storeys tall contains repeated window openings; the strips between openings preserve a vertical concrete path.",
      "look": "Find the outer face of a floor plank and the nearest solid pier between windows. Hidden anchors are omitted.",
      "source": "PRECAST_Westahaven Park Station.docx · Building Elevations.pdf"
    },
    {
      "title": "A three-storey component and a one-storey floor",
      "body": "Floor units repeat horizontally at each level. A single tall facade casting can meet three successive floors before it meets the next panel above. A room, a floor plank and a wall unit therefore describe different repeat sizes.",
      "look": "Count the floor lines crossing a single facade unit. Then count how many rooms a single structural panel might bound.",
      "source": "PRECAST_Westahaven Park Station.docx · DRAWINGS, p. 34"
    },
    {
      "title": "The shorter wing drops out",
      "body": "The two floor plates meet through the circulation hinge at the lower levels. Above the fourth storey, only the taller residential bar continues. Gravity loads in the upper stack follow its own supports past the low roof.",
      "look": "Look down at level five. Which bearing lines continue, and which stop at the low roof?",
      "source": "DRAWINGS_Westhaven Park Station.pdf, pp. 23–26, 30"
    },
    {
      "title": "Street edge, low wing and tower",
      "body": "The stepped plan and height change separate a twelve-storey marker near Damen station from the lower street frontage. The pattern of dark and pale insulated panels gives openings a scale independent of the building silhouette.",
      "look": "Compare the south photo with the structural view and locate the setback in both.",
      "source": "south side.jpg · DRAWINGS_Westhaven Park Station.pdf, pp. 27–29"
    },
    {
      "title": "Erecting within a constrained site",
      "body": "The installation team placed the crane within the site and worked outward to reduce street occupation. Three-storey panels reduced lifts. In a physical model, lower a perforated wall unit alongside three floor edges to study access.",
      "look": "Identify a place a crane must reach before the last exterior line closes. The stage slider groups components, not crane picks.",
      "source": "PRECAST_Westahaven Park Station.docx · WPS_Construction video link.docx"
    }
  ],
  "focus": {
    "bay": [
      17.462,
      8.731,
      9.45,
      7
    ],
    "joint": [
      17.462,
      13.354,
      23.1648,
      2.2
    ]
  },
  "callouts": [
    {
      "chapter": 0,
      "at": [
        0.0,
        0.342,
        4.8768
      ],
      "title": "Offset corridor",
      "body": "The second-floor circulation joins the two residential bars."
    },
    {
      "chapter": 1,
      "at": [
        16.949,
        13.354,
        23.1648
      ],
      "title": "Plank at bearing facade",
      "body": "The floor ends at the insulated bearing line."
    },
    {
      "chapter": 2,
      "at": [
        16.949,
        13.354,
        9.45
      ],
      "title": "Three-storey facade unit",
      "body": "Read three tiers of openings between the stacking joints."
    },
    {
      "chapter": 3,
      "at": [
        -13.61,
        -4.794,
        14.0208
      ],
      "title": "Low roof",
      "body": "The short wing stops at the fourth floor."
    },
    {
      "chapter": 4,
      "at": [
        16.949,
        5.307,
        38.4048
      ],
      "title": "Tower roof",
      "body": "The tower continues eight storeys above the four-storey wing."
    },
    {
      "chapter": 5,
      "at": [
        16.949,
        13.354,
        23.1648
      ],
      "title": "Panel stacking line",
      "body": "Horizontal interface between successive tall facade units."
    }
  ],
  "references": [
    {
      "title": "Original studio precedent packet",
      "url": "https://drive.google.com/drive/folders/1_T_xch3dlqcU7LWiSlSAWv3BgXXtgHGB"
    },
    {
      "title": "LBBA · Westhaven Park Phase IID",
      "url": "https://www.lbba.com/projects/13/westhaven-park-phase-iid"
    },
    {
      "title": "PCI · project and assembly profile",
      "url": "https://www.pci.org/PCI/Project_Resources/Project_Profile/Project_Profile_Details.aspx?ID=274627"
    }
  ],
build(raw){
 const nominal=3.16,first=16*.3048,typical=10*.3048;
 const datum=z=>z<=0?z:z<=nominal?z*first/nominal:first+(z-nominal)*typical/nominal;
 const g={box(c,size,role,name,stage,options){
   const low=datum(c[2]-size[2]/2),high=datum(c[2]+size[2]/2);
   raw.box([c[0],c[1],(low+high)/2],[size[0],size[1],high-low],role,name,stage,options);
 }};

 // LBBA level 2 is registered to its 32 ft scale. These pixel coordinates are explicitly source drawing stations.
 const scale=.0856,X=x=>(x-447)*scale,Y=y=>(194-y)*scale,pitch=3.16;
 function rect(a,b,t,d,z,thickness,role,name,stage,options){
   g.box([(X(a)+X(b))/2,(Y(t)+Y(d))/2,z],[(b-a)*scale,(d-t)*scale,thickness],role,name,stage,options);
 }
 // Floor holes register to LBBA plans 22–25. Roof access is limited to the north stair and lift.
 const shafts=[
   {a:112,b:137,t:155,d:224,bar:'Low wing',type:'stair'},
   {a:434,b:458,t:47,d:112,bar:'Tower',type:'stair'},
   {a:830,b:852,t:168,d:229,bar:'Tower',type:'stair',roof:true},
   {a:486,b:510,t:164,d:230,bar:'Tower',type:'lift',roof:true}
 ];
 function enclosureSides(h,base,top,storeyTop){
   const wall=(x,t,d,low,high)=>rect(x-.7,x+.7,t,d,(low+high)/2,high-low,'core','Vertical circulation enclosure',1);
   wall(h.b,h.t,h.d,base,top);
   if(h.type!=='lift'){
     wall(h.a,h.t,h.d,base,top);
     return;
   }
   // LBBA sheet 25 shows two door openings facing the same lobby along this side.
   // Their plan positions are measured from the sheet. The 7 ft head is illustrative.
   const head=base+7*.3048*pitch/(datum(storeyTop)-datum(base));
   const y=fraction=>h.t+(h.d-h.t)*fraction;
   for(const [a,b] of [[0,.21],[.385,.70],[.875,1]])wall(h.a,y(a),y(b),base,top);
   for(const [a,b] of [[.21,.385],[.70,.875]])wall(h.a,y(a),y(b),head,top);
 }
 function deck(a,b,t,d,z,holes,stripIndex){
   const appearance={tone:stripIndex%2===0?1:.92};
   const inside=holes.filter(h=>h.a<b&&h.b>a&&h.t<d&&h.d>t);
   if(!inside.length)return rect(a,b,t,d,z-.085,.17,'plate','Hollow-core plank field, representative division',4,appearance);
   const points=(lo,hi,values)=>[...new Set([lo,hi,...values.filter(v=>lo<v&&v<hi)])].sort((p,q)=>p-q);
   const xs=points(a,b,inside.flatMap(h=>[h.a,h.b])),ys=points(t,d,inside.flatMap(h=>[h.t,h.d]));
   for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
     const x=(xs[i-1]+xs[i])/2,y=(ys[j-1]+ys[j])/2;
     if(!inside.some(h=>h.a<x&&x<h.b&&h.t<y&&y<h.d))rect(xs[i-1],xs[i],ys[j-1],ys[j],z-.085,.17,'plate','Hollow-core plank field, representative division',4,appearance);
   }
 }
 // Extrude an actual Y/Z section. Concave stair and wall outlines retain their openings.
 function sectionSolid(x0,x1,section,role,name,stage){
   const signed=section.reduce((area,[y,z],i)=>{
     const [nextY,nextZ]=section[(i+1)%section.length];
     return area+y*nextZ-nextY*z;
   },0);
   const profile=signed>0?section:[...section].reverse();
   const n=profile.length,ring=Array.from({length:n},(_,i)=>i);
   const points=[x0,x1].flatMap(xx=>profile.map(([yy,zz])=>[xx,yy,datum(zz)]));
   const faces=[[...ring].reverse(),ring.map(i=>i+n),...ring.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])];
   raw.mesh(points,faces,role,name,stage);
 }
 // The hollow-core field terminates inside the facade. Leave a continuous exterior
 // wythe and cut the analytical bearing seat out of the inner half of the panel.
 // PCI confirms the wall carries the floor. The concealed seat profile is schematic.
 function longPanel(a,b,line,z0,z1,role,name){
   const inward=line===38||line===148?-1:1, y=Y(line);
   const full=y+inward*.14, outside=y-inward*.14;
   const levels=Array.from({length:12},(_,i)=>(i+1)*pitch);
   const cuts=[z0,...levels.flatMap(z=>[z-.17,z]).filter(z=>z>z0+1e-8&&z<z1-1e-8),z1];
   const outline=[[outside,z0],[outside,z1]];
   for(let i=cuts.length-1;i>0;i--){
     const midpoint=(cuts[i]+cuts[i-1])/2;
     const inside=levels.some(z=>midpoint>z-.17&&midpoint<z)?y:full;
     const previous=outline.at(-1);
     if(previous[0]!==inside)outline.push([inside,cuts[i]]);
     outline.push([inside,cuts[i-1]]);
   }
   sectionSolid(X(a),X(b),outline,role,name,2);
 }
 function longFace(a,b,line,count,name,levels,omitted){
   const field=(b-a)/count;
   const drawn=line===38?[[443,459],[488,504],[530,546],[573,589],[616,631],[658,674],[701,716],[743,759],[786,802],[829,844]]:
     line===350?[[134,149],[177,192],[219,234],[262,277],[304,319],[347,362],[389,404],[432,447]]:
     line===148?[[119,133],[160,175],[202,217],[245,260],[288,302],[330,345],[373,388],[415,427]]:null;
   const centres=Array.from({length:count},(_,i)=>drawn?(drawn[i][0]+drawn[i][1])/2:a+(i+.5)*field);
   for(let i=0;i<count;i++){
     const x=centres[i],xa=i?(centres[i-1]+x)/2:a,xb=i+1<count?(centres[i+1]+x)/2:b,opening=xb-xa;
     // Window openings and surrounding solids are regions of one casting. The seam is not a floor joint.
     for(const f0 of [0,1,4,7,10].filter(f=>f<levels)){
       const storeys=f0===0?1:Math.min(3,levels-f0),z=f0*pitch,h=storeys*pitch;
       if(omitted&&omitted(x,f0))continue;
       const width=drawn?drawn[i][1]-drawn[i][0]:opening*(i===0||i===count-1?.39:.36);
       const left=x-width/2,right=x+width/2;
       for(const [u,v] of [[xa,left],[right,xb]])longPanel(u,v,line,z,z+h,'support',name+' / continuous multi-storey panel pier');
       for(let j=0;j<storeys;j++){
         longPanel(left,right,line,z+(j+.71)*pitch,z+(j+1)*pitch,'primary','Concrete over window within same casting');
         if(f0>0)longPanel(left,right,line,z+j*pitch,z+(j+.27)*pitch,'support','Concrete sill within same casting');
       }
       if(f0>0&&i===Math.floor(count/2))g.box([X(x),Y(line)+(line===38||line===148?.1675:-.1675),z+h-.045],[opening*scale-.025,.055,.07],'joint','Panel head / stacking interface',2);
     }
   }
 }
 function endFace(x,t,b,n,name,intervals){
   // The short elevations show narrower lights at the stair and wider apartment lights.
   for(let f=0;f<n;f++){
     let last=0;
     for(const [a,c] of [...intervals,[1,1]]){
       if(a>last)rect(x-1.55,x+1.55,t+last*(b-t),t+a*(b-t),(f+.5)*pitch,pitch,'support',name+' / short-end solid',2);
       if(c>a){
         rect(x-1.55,x+1.55,t+a*(b-t),t+c*(b-t),(f+.86)*pitch,.28*pitch,'primary',name+' / short-end head',2);
         rect(x-1.55,x+1.55,t+a*(b-t),t+c*(b-t),(f+.14)*pitch,.28*pitch,'support',name+' / short-end sill',2);
       }
       last=c;
     }
   }
 }
 function bar(a,b,t,d,n,count,name){
   const cy=(t+d)/2,bd=(b-a)/count,split=name==='Low wing';
   longFace(a,split?430:b,t,count,name,n);
   longFace(split?a:465,b,d,split?count:9,name,n);
   // Above the junction the entire lower edge of the tower faces open air.
   if(!split)for(let f=4;f<n;f++)rect(430,465,146.5,149.5,(f+.5)*pitch,pitch,'support','Tower / recessed southwest return',2);
   endFace(a,t,split?d:148,n,name,[[.09,.13],[.43,.50],[.70,.82]]);
   if(!split)for(let f=4;f<n;f++)rect(463.5,466.5,148,d,(f+.5)*pitch,pitch,'support','Tower / recessed vertical end above low roof',2);
   endFace(b,split?235:t,d,n,name,[[.10,.14],[.37,.45],[.66,.70],[.81,.89]]);
   for(let i=0;i<=count;i+=2)for(let f=0;f<n;f++){
     if(i===0||i===count)continue;
     // Split the column representation at the beam courses, giving each beam half the column head.
     // The concealed bearing and post joint are represented by contact planes.
     const bottom=f===0?0:f*pitch-.17, top=(f+1)*pitch-.63;
     g.box([X(a+i*bd),Y(cy),(bottom+top)/2],[.39,.42,top-bottom],'support',name+' / internal support line (schematic)',1);
   }
   for(let f=0;f<=n;f++){
     const z=f*pitch;
     const holes=f===0?[]:shafts.filter(h=>h.bar===name&&(f<n||h.roof)).map(h=>({a:h.a-.7,b:h.b+.7,t:h.t-.7,d:h.d+.7}));
     if((split&&f<4)||(!split&&f>=4))holes.push({a:430,b:465,t:148,d:235});
     for(let i=0;i<2*count;i++){
       const xa=a+i*bd/2,xb=a+(i+1)*bd/2;
       for(const [u,v] of [[t,cy],[cy,d]]){
         deck(xa,xb,u,v,z,[...holes,
           {a:a-2,b:a+1.55,t,d:split?d:148},
           {a:b-1.55,b:b+2,t:split?235:t,d}
         ],i);
       }
     }
     if(f===0)continue;
     for(const h of shafts.filter(h=>h.bar===name)){
       // A stair without roof access still has enclosing walls on the highest occupied floor.
       const capped=f===n&&!h.roof;
       enclosureSides(h,z-pitch,capped?z-.17:z,z);
       if(capped)continue;
       // One-way planks cut short by the shaft need an end reaction.
       // The plans locate the openings. These header sections and corbel seats
       // are schematic. Keep them below the slab and clear of the stair doors.
       for(const side of h.type==='lift'?['entry']:['entry','back']){
         const entry=side==='entry',y0=entry?h.t-2:h.d-.8,y1=entry?h.t+.8:h.d+2;
         rect(h.a+.7,h.b-.7,y0,y1,z-.37,.40,'primary','Shaft opening header below cut plank ends (schematic)',2);
         for(const [xl,xr] of [[h.a+.7,h.a+2.7],[h.b-2.7,h.b-.7]]){
           rect(xl,xr,Math.max(y0,h.t),Math.min(y1,h.d),z-.65,.16,'support','Shaft wall corbel below header end (schematic)',2);
         }
       }
       if(h.type==='lift'){
         rect(h.a-.7,h.b+.7,h.d+.7,h.d+2,z-.26,.18,'support','Lift back-wall ledge below cut plank ends (schematic)',2);
         rect(h.a+.7,h.b-.7,h.d-.7,h.d+.7,z-pitch/2,pitch,'core','Lift shaft end wall',1);
         rect(h.a+.7,h.b-.7,(h.d+h.t)/2-.55,(h.d+h.t)/2+.55,z-pitch/2,pitch,'core','Division between lift wells',1);
       }else{
         const middle=(h.a+h.b)/2,base=z-pitch,landing=h.d-9;
         // Two cast flights share the landing. Each closed stepped section has
         // a continuous inclined soffit and a short horizontal end bearing.
         const start=h.t+1.8;
         for(const [x0,x1,y0,y1,z0,z1] of [
           [h.a+.7,middle-.4,start,landing,base,base+pitch/2],
           [middle+.4,h.b-.7,landing,start,base+pitch/2,z]
         ]){
           const profile=[[y0,z0-.12],[y0,z0]];
           for(let j=1;j<=9;j++){
             const yA=y0+(y1-y0)*(j-1)/9,yB=y0+(y1-y0)*j/9,zB=z0+(z1-z0)*j/9;
             profile.push([yA,zB],[yB,zB]);
           }
           profile.push([y1,z1-.12]);
           sectionSolid(X(x0),X(x1),profile.map(([yy,zz])=>[Y(yy),zz]),'secondary','Stair flight inside deck opening',3);
         }
         for(const level of f===1?[base,z]:[z])
           rect(h.a+.7,h.b-.7,h.t-.7,start,level-.085,.17,'secondary','Stair entrance landing at floor edge',3);
         rect(h.a,h.b,landing,h.d,base+pitch/2-.08,.16,'secondary','Stair half landing',3);
       }
     }
     for(let i=0;i<count;i+=2){
       const end=Math.min(count,i+2);g.box([X(a+(i+end)*bd/2),Y(cy),z-.40],[(end-i)*bd*scale,.40,.46],'primary','Interior precast bearing beam (schematic)',2);
     }
     for(const [u,v] of [[t+3,cy-9],[cy+9,d-3]]){
       const start=!split&&f>=2&&u>cy?465:a+4;
       rect(start,split&&u<cy?429:b-4,u,v,z-1.6,2.7,'program',f===1?(split?'Parking and ground-floor services':'Street-level uses'):'Apartment strip',4);
     }
     if(f>1)rect(a+4,b-4,cy-8,cy+8,z-1.6,2.7,'program','Corridor',4);
   }
 }
 bar(109,465,148,350,4,8,'Low wing');
 bar(430,857,38,235,12,10,'Tower');
 for(let f=2;f<=4;f++)rect(431,464,145,240,f*pitch-1.60,2.70,'program','Corridor turn linking residential bars',4);
 // Plate 26 distinguishes the setback mechanical penthouse from the open roof and two end overruns.
 const top=12*pitch,pentHeight=pitch;
 const pentMid=top+(pentHeight-.09)/2, pentWall=pentHeight-.09;
 // Register the hatched roof to the two outside tower edges in LBBA's roof plan. It clears both overruns.
 const plantWest=535,plantEast=803;
 for(const y of [146,216])rect(plantWest-.85,plantEast+.85,y-.85,y+.85,pentMid,pentWall,'core','Setback tower mechanical penthouse / perimeter wall',4);
 for(const x of [plantWest,plantEast])rect(x-.85,x+.85,146.85,215.15,pentMid,pentWall,'core','Setback tower mechanical penthouse / perimeter wall',4);
 rect(plantWest-.85,plantEast+.85,145.15,216.85,top+pentHeight-.045,.09,'plate','Mechanical penthouse roof',4);
 for(const h of shafts.filter(h=>h.roof)){
   const height=pentHeight*.60;
   for(const x of [h.a,h.b])rect(x-.85,x+.85,h.t-1,h.d+1,top+height/2,height,'core','Roof enclosure above vertical circulation',4);
   for(const y of [h.t,h.d])rect(h.a+1,h.b-1,y-.85,y+.85,top+height/2,height,'core','Roof enclosure above vertical circulation',4);
   rect(h.a-1,h.b+1,h.t-1,h.d+1,top+height+.04,.08,'plate','Roof cap above the lift or north stair',4);
 }
 g.box([X((430+857)/2),Y(38),top+.20],[(857-430)*scale,.22,.40],'secondary','Tower roof parapet',4);
 // The roof deck is reached directly from the level-two community room at the corridor turn.
 // The street roof has a notch in its north edge and wraps the west side of the apartments.
 // LBBA’s line runs 77→166 at y28, 166→240 at y44, and 240→331 at y28.
 const streetRoof=[[77,166,28,148],[166,240,44,148],[240,278,28,148],[278,331,28,78],[77,109,148,350]];
 for(const [a,b,t,d] of streetRoof){
   rect(a,b,t,d,-.12,.24,'plate','Damen retail and entrance floor',1);
   rect(a,b,t,d,pitch-.10,.20,'plate','Single-storey retail roof',4);
 }
 rect(278,430,78,148,-.12,.24,'plate','Ground floor beneath roof deck',1);
 rect(278,430,78,148,pitch-.10,.20,'plate','Entrance roof terrace',4);
 // Completed terrace photo: an open pergola with edge beams and posts on the terrace.
 const pergolaTop=pitch+2.64;
 for(const x of [287,424]) for(const y of [87,137])
   rect(x-.7,x+.7,y-.7,y+.7,(pitch+pergolaTop-.16)/2,pergolaTop-.16-pitch,'support','Terrace pergola post',4);
 for(const y of [87,137])
   rect(286.3,424.7,y-.7,y+.7,pergolaTop-.08,.16,'secondary','Terrace pergola edge beam',4);
 for(let i=0;i<=12;i++){
   const x=287+i*(424-287)/12;
   rect(x-.6,x+.6,87.7,136.3,pergolaTop-.08,.16,'secondary','Open slat of terrace pergola',4);
 }
 for(const [x,y] of [[78,29],[167,44],[278,29],[330,29],[429,79]])g.box([X(x),Y(y),pitch/2],[.30,.30,pitch],'support','Damen entrance frontage',1);
 rect(79,277,31,146,pitch/2,pitch-.25,'program','Single-storey retail frontage',4);
 rect(280,429,80,146,pitch/2,pitch-.25,'program','Lobby and entrance',4);
}
};
