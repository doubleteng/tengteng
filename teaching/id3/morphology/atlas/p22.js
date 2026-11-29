window.ATLAS[22] = {
  name: "Pine Bluff Main Library", architect: "Polk Stanley Wilcox Architects with Reed Architectural Firm", location: "Pine Bluff, Arkansas, USA", material: "Steel",
  summary: "A child's route from the upper collection climbs a bank of story steps. Its sloping underside shelters the public entrance, giving one steel-framed section two public uses.",
  scaleNote: "Feet. The plans and section establish the program and slope. Modeled frame spacing, skew angles and member sizes are approximate. The collection roof uses the exposed solid-web beams visible above the children’s stacks. The modeled secondary-beam count, concealed end connections and framing around the short south loft are schematic.",
  sourceNotes: ["The course construction photograph shows rolled steel framing, raking members and open-web roof joists. The photograph does not establish moment connection details.", "The analytical model follows the main collection wing and its intersecting program strip. The upper plan sets the break between the wings. The gathering stair and teen loft follow the longitudinal section; the oval service enclosure occupies the hinge beside the internal street. On the ground level it contains restrooms. On the upper plan it contains restroom and mechanical functions."],
  references: [
    {title:"Studio drawings and construction photograph",url:"https://drive.google.com/drive/folders/1qp_Kzikd_aXO8RhQRVvFJhpmJYWFcHo6"},
    {title:"Polk Stanley Wilcox · Pine Bluff Main Library",url:"https://www.polkstanleywilcox.com/project/pine-bluff-main-library/"}
  ],
  chapters:[
    {title:"One section, two public rooms",body:"Adults reach the ground-floor collection from the diagonal entrance plaza. Above them, the children's collection leads onto broad story steps and up to the teen loft. Below the same steps, the entrance gains a tall sheltered threshold.",look:"Find the point where a person on a story step and a person approaching the desk could stand directly above one another.",source:"first-floor-plan-6.jpg · mezz-plan-7.jpg · building-section-5.jpg"},
    {title:"Follow the rake to its support",body:"The construction photograph exposes steel posts, deep beams and raking members beneath the elevated end. Over the children’s stacks, solid-web steel beams run between the principal frames. Open-web members visible elsewhere in the construction photograph belong to a different part of the roof. The finished lining conceals how the steel is joined.",look:"Follow a single tier across to the modeled rake, then trace the rake back to the first support line.",source:"construction 1.jpg · building-section-5.jpg"},
    {title:"A floor bay changes section",body:"The collection uses level floor bays with repeated supports. At the auditorium the upper surface rises step by step while the lower edge lifts away from the approach. A bay that carried book stacks becomes a bay for seated listeners.",look:"Compare the bearing elevations of one level bay with the ends of the raking bay.",source:"building-section-5.jpg · second-floor-9.jpg"},
    {title:"Two alignments meet at circulation",body:"The first-floor drawing sets the long adult collection against the Main Street edge. The multipurpose rooms follow a second, skewed line. Between them a widening strip carries reading and pre-function space toward the circulation desk.",look:"Follow the skewed line from its narrow tip to the desk. Locate the beams that link the two directions.",source:"first-floor-plan-6.jpg · plan-diagrams-8.jpg"},
    {title:"The section creates the entrance",body:"The story steps occupy the wedge between the second floor and the roof. Their rise makes the upper volume project over the plaza. A high strip of clerestory glazing brings light along the interior route.",look:"Rotate to a long elevation and find the roof edge, the sloping soffit and the grade line.",source:"building-section-5.jpg · axon-level-3-site-4.jpg"},
    {title:"Build the frame before the tiers",body:"Use a card base for the two axes and strip material for the columns, girders and rakes. Fit removable tier strips across the rakes, then add a roof strip with the smaller solid-web beams. The construction photograph allows a check of which steel pieces remain visible at this point.",look:"Lift off the tiers in a physical study. Which ground supports still explain the open entrance?",source:"construction 1.jpg · building-section-5.jpg"}
  ],
  focus:{bay:[44,3,15,31],joint:[32,6,11.2,7]},
  callouts:[
    {at:[52,-4,6],title:"Sheltered entrance",body:"The story steps make a ceiling above the diagonal public approach.",chapter:0},
    {at:[32,6,11.2],title:"Root of the auditorium rake",body:"A level floor edge meets the sloping carrier at this support line. Its concealed connection is diagrammatic.",chapter:1},
    {at:[-6,-3,32],title:"Collection roof beam",body:"In the children’s reading room, the corrugated deck rests on beams with solid webs. The slender white fixtures below them are lights.",chapter:2},
    {at:[28,55.8,17],title:"Oval at the change of direction",body:"The plan key identifies restrooms and building services in this enclosure. The public route passes its outer face.",chapter:0},
    {at:[-42,56,11.8],title:"Skewed meeting-room strip",body:"The secondary room line diverges from the collection grid.",chapter:3},
    {at:[62,5,22.5],title:"Loft end of the story steps",body:"The seating section rises toward the roof and opens space below.",chapter:4}
  ],
  build(geometry){
    // Plan north follows +X. Align the west program wing with the compass on the
    // architects' second-floor drawing; the section datum remains at Y = 6.
    const drawn=([x,y,z])=>[x,12-y,z];
    const g={
      beam:(a,c,...args)=>geometry.beam(drawn(a),drawn(c),...args),
      box:(c,size,...args)=>geometry.box(drawn(c),size,...args),
      mesh:(points,faces,...args)=>geometry.mesh(points.map(drawn),faces.map(face=>face.slice().reverse()),...args),
      zone:(c,size,...args)=>geometry.zone(drawn(c),size,...args),
      face:(q,...args)=>geometry.face(q.map(drawn).reverse(),...args)
    };
    const b=(a,c,w,d,r,n,s=2)=>g.beam(a,c,w,d,r,n,s);
    const axes=[-76,-49,-22,5,32],ys=[-16,6,28];
    // Western plan bends beside the oval core; its north arm straightens parallel to Main Street.
    const edge=x=>x<21?-76+(21-x)*.293:-76+(x-21)*.018;
    const wingInner=x=>Math.min(-16.5,edge(x)+(x<21?34:36));
    const l2=11.8,roof=33.7,loft=22.5;
    // Ground-plan tracing. Its 60-foot bar spans 146 pixels on this reading.
    const groundPoint=([u,v],z)=>[92+(157-v)*60/146,28+(u-663)*60/146,z];
    const outline=[[416,157],[501,157],[501,181],[526,181],[526,158],[608,158],
      [608,270],[584,285],[588,294],[663,294],[663,569],[608,569],[591,574],
      [578,580],[585,605],[520,625],[514,605],[499,609],[438,404],
      [455,392],[484,373],[516,353],[508,311],[491,319],[474,346],
      [452,347],[435,329],[431,313],[412,313]];
    g.face(outline.map(p=>groundPoint(p,0)),"plate","Street-level library footprint",4);
    const wallAtGrade=(a,c,name,height=10.9)=>
      b(groundPoint(a,height/2),groundPoint(c,height/2),.44,height,"plate",name,4);
    for(const [a,c] of [[[417,157],[498,157]],[[417,157],[415,195]],[[415,208],[455,208]],
      [[464,208],[497,208]],[[499,157],[500,194]],[[415,229],[452,229]],
      [[463,229],[507,229]],[[462,210],[462,228]],[[484,210],[484,228]],
      [[413,232],[412,310]],[[506,232],[513,294]]])
      wallAtGrade(a,c,"Kitchen, recording and staff enclosure");
    for(const [a,c] of [[[438,405],[458,463]],[[458,463],[537,439]],
      [[457,463],[475,523]],[[475,527],[556,503]],[[536,454],[545,486]],
      [[478,529],[491,574]],[[493,575],[577,550]],[[500,585],[571,562]],
      [[515,589],[516,605]],[[576,581],[582,604]]])
      wallAtGrade(a,c,"Multipurpose, periodicals and boardroom partition");
    // The Main Street collection ends at the diagonal entrance. The café
    // continues under the overhang with a separate glazed frontage.
    const frontage=[[[663,294],[663,569]],[[526,158],[608,158]],[[608,158],[608,270]],
      [[608,270],[583,281]],[[554,298],[514,322]]];
    const storefrontJambs=new Set();
    for(const [a,c] of frontage){
      const count=Math.max(1,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/22));
      for(let i=0;i<=count;i++){
        const t=i/count,p=[a[0]+t*(c[0]-a[0]),a[1]+t*(c[1]-a[1])];
        const joint=p.join(",");
        if(!storefrontJambs.has(joint)){
          b(groundPoint(p,0),groundPoint(p,11.35),.21,.29,"secondary","Ground-floor glazing jamb",4);
          storefrontJambs.add(joint);
        }
      }
      b(groundPoint(a,8.1),groundPoint(c,8.1),.19,.26,"secondary","Ground-floor glazing transom",4);
    }
    const quad=(a,c,lowA,lowC,highA,highC,z,name)=>g.face([[a,lowA,z],[c,lowC,z],[c,highC,z],[a,highA,z]],"plate",name,4);
    for(const x of axes){
      for(const y of ys){
        // The contractor's foundation aerial distinguishes isolated interior
        // pads from the continuous formed perimeter. Pad sizes are illustrative.
        g.box([x,y,-.65],[5.4,5.4,1.3],"support","Isolated foundation pad · schematic",1);
        g.box([x,y,.2],[2.3,2.3,.4],"support","Foot of steel post",1);
        b([x,y,.4],[x,y,roof-.5],.7,.75,"support","Steel column");
      }
      for(const z of [l2-1.15/2,roof-1.15/2])for(let j=1;j<ys.length;j++)
        b([x,ys[j-1],z],[x,ys[j],z],.7,1.15,"primary","Cross girder");
    }
    // The children’s collection photographs show solid webs and projecting
    // flanges; the thin suspended light bars below are not roof members.
    // Model the visible shape, stopping at the main girder face. The end
    // connection and steel designation are not given by the architectural set.
    function roofBeam(a,c,y){
      const width=.43,depth=.82,flange=.055,web=.04;
      const outline=[[-width/2,0],[width/2,0],[width/2,-flange],[web/2,-flange],
        [web/2,flange-depth],[width/2,flange-depth],[width/2,-depth],[-width/2,-depth],
        [-width/2,flange-depth],[-web/2,flange-depth],[-web/2,-flange],[-width/2,-flange]];
      const ring=outline.map((_,i)=>i),n=ring.length;
      const pts=[a+.35,c-.35].flatMap(x=>outline.map(([dy,dz])=>[x,y+dy,roof+dz]));
      const walls=ring.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n]);
      g.mesh(pts,[ring,ring.map(i=>i+n).reverse(),...walls],"secondary","Solid-web collection roof beam",3);
    }
    for(let i=1;i<axes.length;i++){
      const a=axes[i-1],c=axes[i];
      for(const y of ys)for(const z of [l2-1.1/2,roof-1.1/2])b([a,y,z],[c,y,z],.63,1.1,"primary","Longitudinal frame");
      for(let j=1;j<ys.length;j++){
        const low=ys[j-1],high=ys[j];
        const lines=[low,low+(high-low)/3,low+2*(high-low)/3,high];
        roofBeam(a,c,lines[1]);roofBeam(a,c,lines[2]);
        quad(a,c,low,low,high,high,l2,"Upper collection deck");
        for(let k=0;k<3;k++){
          const name=a===-22 && j===1 && k===1?"Collection roof deck between two beams":"Collection roof deck";
          quad(a,c,lines[k],lines[k],lines[k+1],lines[k+1],roof,name);
        }
      }
    }
    // The second wing extends beyond the collection at its south end. The atrium lies between the two.
    const wx=[-95,...axes,59,92];
    for(const x of wx){
      for(const y of [edge(x),wingInner(x)]){
        b([x,y,0],[x,y,roof-.5],.65,.72,"support","Learning-wing post");
      }
      for(const z of [l2-.40,roof-.40])b([x,edge(x),z],[x,wingInner(x),z],.52,.8,"primary","Learning-wing cross girder");
    }
    for(let i=1;i<wx.length;i++){
      const a=wx[i-1],c=wx[i];
      for(const pos of [edge,wingInner])for(const z of [l2-.44,roof-.44])
        b([a,pos(a),z],[c,pos(c),z],.55,.88,"primary","Skewed program line");
      quad(a,c,edge(a),edge(c),wingInner(a),wingInner(c),l2,"Learning and meeting room floor");
      quad(a,c,edge(a),edge(c),wingInner(a),wingInner(c),roof,"Learning-wing roof");
      if(a>=-76){
        quad(a,c,wingInner(a),wingInner(c),-16,-16,roof,"Atrium roof");
        // Two separate light wells divide the upper street. Leave the two
        // voids open and continue the floor across the space between them.
        for(const [start,end] of [[-76,-43],[7,38.5],[64,92]]){
          const l=Math.max(a,start),r=Math.min(c,end);
          if(l<r)quad(l,r,wingInner(l),wingInner(r),-16,-16,l2,"Crossing at upper floor");
        }
      }
    }
    // Plan 2 locates the projecting Treehouse Study inside the southern light
    // well. Photographs show its solid end, glazed flank and open space below.
    const study=[[-24,-16],[-24,-24.3],[-12,-26.7],[-12,-16]];
    g.face(study.map(([x,y])=>[x,y,l2]),"plate","Treehouse study floor",4);
    g.face(study.map(([x,y])=>[x,y,21.5]),"plate","Treehouse study roof",4);
    for(const [j,k] of [[0,1],[1,2],[2,3]]){
      const a=study[j],c=study[k];
      b([...a,l2-.42],[...c,l2-.42],.4,.84,"secondary","Treehouse perimeter carrier",3);
      b([...a,21.3],[...c,21.3],.25,.38,"secondary","Study window head",4);
      b([...a,l2],[...a,21.3],.25,.32,"secondary","Study corner jamb",4);
      if(j===2)g.face([[...a,l2],[...c,l2],[...c,21.5],[...a,21.5]],"plate","Study end panel",4);
    }
    for(const x of [-43,7,38.5,64])
      b([x,wingInner(x),l2-.385],[x,-16,l2-.385],.53,.77,"primary","Bridge edge across the internal street");
    g.zone([-18,-20,16.2],[10.9,6.2,7.8],"Treehouse study");
    // The computer lab is at the second-floor datum under the teen mezzanine.
    quad(32,86,-16,-16,6,6,l2,"Computer lab below teen loft");
    quad(86,92,-16,-16,3.2,3.2,l2,"North computer area");
    function planWall(a,c,name){
      const point=([u,v])=>[92-(v-116)*.505,28+(u-534)*.505,l2+5.35];
      b(point(a),point(c),.43,10.7,"plate",name,4);
    }
    for(const [a,c] of [[[334,116],[400,116]],[[400,116],[402,158]],[[334,158],[360,158]],[[379,158],[401,158]],[[334,175],[401,175]],[[405,176],[409,223]]])
      planWall(a,c,"Computer classroom and museum partition");
    for(const [a,c] of [[[346,295],[405,278]],[[405,278],[418,313]],[[358,328],[406,315]],[[377,402],[450,382]],[[452,391],[467,451]],[[387,425],[454,406]]])
      planWall(a,c,"West learning-wing partition");
    for(const [a,c] of [[[418,117],[485,117]],[[485,117],[485,186]],[[486,188],[524,188]]])
      planWall(a,c,"Computer lab edge");
    const nose=x=>28-Math.max(0,x-45)*.33;
    const rakeZ=x=>l2+(x-32)*(roof-l2)/54;
    for(const [a,c] of [[32,45],[45,59],[59,86]]){
      g.face([[a,6,rakeZ(a)-1.32],[c,6,rakeZ(c)-1.32],[c,nose(c),rakeZ(c)-1.32],[a,nose(a),rakeZ(a)-1.32]],"plate","Raked entrance soffit",4);
    }
    for(const y of [6,16,28]){
      const endY=y===28?nose(86):y===16?(6+nose(86))/2:6;
      b([32,y,l2-.8],[86,endY,roof-.6],.76,1.48,"primary","Story-step rake");
    }
    for(let j=0;j<8;j++){
      const x=32+j*3.35,c=x+3.35,z=l2+j*1.34;
      quad(x,c,6,6,nose(x),nose(c),z,"Story step");
      b([x,6,z-.4],[x,nose(x),z-.4],.48,.64,"secondary","Tier cross member",3);
    }
    for(const [a,c] of [[32,59],[59,86]]){
      quad(a,c,-16,-16,6,6,loft,"Teen loft");
      quad(a,c,-16,-16,nose(a),nose(c),roof,"Projecting roof deck");
      for(const pos of [x=>-16,x=>6,nose])b([a,pos(a),roof-.50],[c,pos(c),roof-.50],.6,1,"primary","Projecting roof edge");
      b([a,-16,loft-.435],[c,-16,loft-.435],.63,.87,"primary","Loft rim");
    }
    quad(59,73,6,6,nose(59),nose(73),loft,"Story-step upper landing");
    for(const x of [59,84])b([x,-16,l2],[x,-16,roof-.6],.66,.69,"support","Inner loft post");
    for(const [a,c] of [[-76,-49],[-49,-22],[-22,5],[5,32]]){
      for(const z of [25,30.5])b([a,-16,z],[c,-16,z],.19,.24,"secondary","Clerestory rail",4);
      // Rail ends meet the continuous steel post already drawn at each axis.
    }
    // The western core is an oval service enclosure, rather than a stair.
    const oval=(t,z)=>[28+16.8*Math.cos(t)-1.8*Math.sin(t),-56.2+12.4*Math.sin(t)-2.7*Math.cos(t),z];
    for(let j=0;j<32;j++){
      const t=2*Math.PI*j/32,u=2*Math.PI*(j+1)/32;
      for(const [bottom,top] of [[0,l2],[l2,roof+3.5]]){
        if(bottom===0&&(j===11||j===12))continue;
        b(oval(t,(bottom+top)/2),oval(u,(bottom+top)/2),.48,top-bottom,"plate","Oval restroom and service enclosure",4);
      }
    }
    g.face(Array.from({length:32},(_,i)=>oval(2*Math.PI*i/32,roof+3.5)),"plate","Service enclosure roof",4);
    // The longitudinal section's opposite end includes a short, elevated children's loft.
    quad(-76,-64,6,6,28,28,loft,"Children’s loft at the south end");
    // The short south platform meets the end frame and ends partway along
    // the next structural bay. Resolve its perimeter into the existing posts.
    for(const y of [6,28])b([-76,y,loft-.55],[-49,y,loft-.55],.63,1.1,"primary","South loft side carrier · schematic");
    for(const x of [-76,-64])b([x,6.315,loft-.42],[x,27.685,loft-.42],.52,.84,"primary","South loft rim");
    g.zone([28,-56.2,8],[19,14,15],"Public restroom and service core");
    g.box([32,6,l2-.65],[1.4,1.3,1.5],"joint","Rake and column intersection",2);
    g.zone([-23,7,5.5],[94,34,10],"Adult collection");
    g.zone([-23,7,17],[94,34,9],"Children's collection");
    g.zone([-44,-40,5.5],[42,13,10],"Multipurpose and pre-function");
    g.zone([53,14,5.4],[32,13,10],"Entrance plaza beneath seating");
    g.zone([69,-5,26],[24,17,6],"Teen loft reading");
  }
};
