window.ATLAS[25] = {
  name:"Levering Trade",architect:"ATELIER ARSº · Alejandro Guerrero and Andrea Soto",location:"Zapopan, Jalisco, Mexico",material:"Steel",
  summary:"The warehouse roof repeats a daylight tooth across a tapered plot. At the offices and side-street entrance the roof changes direction, making the turn in plan legible from outside.",
  scaleNote:"Proportional reconstruction. The projected framing lines were traced against the ground plan. Eight parallel street-facing fields include two glazed office fields and six opaque warehouse fields. The supplied scale bar lacks legible dimension text. Do not measure the exported file.",
  sourceNotes:["The architects describe a Vierendeel and sawtooth vocabulary. The warehouse photograph shows repeated diagonals in the clear-span daylight trusses. The model follows these visible members. Joint fixity and steel sections are unverified.","The plan locates workspace and meeting rooms at the narrower end of the site. The warehouse occupies the wider area."],
  references:[
    {title:"Studio plans, sections and warehouse photographs",url:"https://drive.google.com/drive/folders/1X91gL76z_BPL_-VRd45v-L36BCP1X-2Q"},
    {title:"ATELIER ARSº · project account in Domus",url:"https://www.domusweb.it/en/architecture/2015/09/02/atelier_ars_levering_trade.html"}
  ],
  chapters:[
    {title:"One address for boxes and people",body:"The wider end of the parcel accommodates the tall, open warehouse. Toward the narrow entrance end, a double-height workroom, smaller offices and meeting rooms need a closer relationship to the street. A short upper floor occupies part of this end.",look:"Locate the last roof bay over storage and the first occupied bay containing an upper floor.",source:"Floor_plan.jpg · First-floor-5.1507105000.1425.jpg"},
    {title:"Distinguish an open rectangle from a truss",body:"The architects invoke the Vierendeel beam as a design reference. The warehouse photograph exposes diagonal webs along consecutive roof monitors as well as framing at the gable. Identify each visible load-carrying system from its members.",look:"Follow the diagonal web from top chord to bottom chord in a monitor. Which lighter members bridge from this truss to its neighbor?",source:"1 Levering Trade_ATELIER ARS.docx · Levering_Trade22_-_warehouse1.jpg"},
    {title:"Make a tooth admit light",body:"Two elements form a roof bay in section. The opaque roof rises on one side and a translucent strip closes the taller face. Repetition distributes daylight into the deep warehouse and gives the long street edge a regular profile.",look:"Follow a roof panel downslope. Identify its supporting steel and the face where light can enter.",source:"section1-38.1507104995.2025.jpg · Levering_Trade22_-_warehouse1.jpg"},
    {title:"Keep the pitch while the span changes",body:"The plan has one straight edge and one skewed edge. Parallel roof teeth meet those edges at different distances, so neighboring frame lengths can vary while the pitch repeats. The change in orientation at the offices requires a distinct joining line.",look:"Compare the clear span at the widest end with the final warehouse tooth beside the office.",source:"Floor_plan.jpg · section2-21.1507104996.3926.jpg"},
    {title:"Turn the roof toward the side street",body:"The office-end roof changes orientation above the entrance. From the side street this preserves a rhythm of upright faces instead of exposing the roof slope. Steel screens protect the openings and temper the sun.",look:"Rotate to the narrow end. Which upright roof faces can you see directly over the entrance?",source:"1 Levering Trade_ATELIER ARS.docx · Levering_Trade2.jpg"},
    {title:"Cut one frame, then vary its length",body:"For a physical study, use a card jig for the tooth rise, cut one frame to fit each position in the taper and add translucent tracing paper to the steep face. Build the entrance-end teeth as a separate component to test the change of direction.",look:"Hold the two roof assemblies together. Where does a repeating piece require a new end cut?",source:"Section4-0.1507104999.4862.jpg · Floor-plan-3.1507104997.5161.jpg"}
  ],
  focus:{bay:[11,32,15,46],joint:[44.56,12,22.3,6]},
  callouts:[
    {at:[-6,-37,8],title:"Office and workroom end",body:"Short occupied levels sit beside the double-height workroom.",chapter:0},
    {at:[44.56,12,22.3],title:"Monitor truss bearing",body:"Follow the triangulated daylight truss to the oblique street edge. The weld and member sections are unverified.",chapter:1},
    {at:[9,18,21],title:"Sawtooth daylight bay",body:"A sloping opaque face meets the vertical light band.",chapter:2},
    {at:[64,48,18],title:"Skewed perimeter bearing",body:"The end of the transverse member moves outward as the site widens.",chapter:3},
    {at:[0,-30,22],title:"Rotated corner roof",body:"At the office entrance the roof teeth turn to address the side street.",chapter:4}
  ],
  build(world){
    // Work along the warehouse length and toward the street. In plan the long axis
    // runs up the sheet; the loading street is on its right.
    const sheet=([run,across,height])=>[across,run,height];
    const g={
      beam:(a,c,...args)=>world.beam(sheet(a),sheet(c),...args),
      box:(c,size,...args)=>world.box(sheet(c),sheet(size),...args),
      zone:(c,size,...args)=>world.zone(sheet(c),sheet(size),...args),
      face:(points,...args)=>world.face(points.map(sheet).reverse(),...args)
    };
    const b=(a,c,w,d,r,n,s=2)=>g.beam(a,c,w,d,r,n,s);
    const left=-30, low=18.5,high=22.3;
    const right=x=>10+(x+52)*.54;
    // The portion of a parallel roof line visible in plan is perpendicular to the oblique street.
    const slope=.54, streetStation=(x,y)=>x+slope*(y-right(x))/(1+slope*slope);
    const site=[[-52,left],[60,left],[60,right(60)],[-52,right(-52)]];
    g.face(site.map(([x,y])=>[x,y,0]),"plate","Ground floor at the plot boundary",1);
    const groundWall=(a,c,z,name)=>b([...a,z/2],[...c,z/2],.4,z,"plate",name,4);
    // Trace plan partitions from the architects’ two drawings, registered by the
    // corners of the warehouse. A wall trace stops at each loading or office door.
    const planPoint=(u,v)=>[-52+(477-v)*112/467,-30+(u-65)*100.48/421];
    groundWall(site[0],site[1],low,"Rear enclosure");
    groundWall(site[1],site[2],low,"Warehouse end enclosure");
    groundWall(site[0],site[3],8.3,"Office-end sill wall");
    const officeWall=(a,c,z,name)=>groundWall(planPoint(...a),planPoint(...c),z,name);
    for(const [u1,u2] of [[65,196],[211,223],[238,286]])
      officeWall([u1,290],[u2,290],low,"Office and warehouse dividing wall");
    officeWall([286,290],[322,309],low,"Oblique end of office dividing wall");
    for(const [a,c] of [[[65,338],[184,338]],[[205,338],[252,338]],[[252,338],[294,359]],[[95,435],[231,435]],[[231,435],[249,445]],[[120,290],[120,338]],[[252,290],[252,338]]])
      officeWall(a,c,8.3,"Office partition");
    // The two broad vehicle openings interrupt the low wall along the loading street.
    for(const [a,c] of [[-12,28],[35,40],[48,60]])groundWall([a,right(a)],[c,right(c)],8.5,"Warehouse street plinth");
    for(const [a,c] of [[28,35],[40,48]])b([a,right(a),8.55],[c,right(c),8.55],.49,.7,"primary","Loading door head");
    function clip(poly,level,keepAbove,station=streetStation) {
      const result=[];
      poly.forEach((p,i)=>{
        const q=poly[(i+1)%poly.length],a=station(...p)-level,c=station(...q)-level;
        if(keepAbove?a>=-1e-7:a<=1e-7)result.push(p);
        if(a*c<0)result.push(p.map((v,k)=>v+a/(a-c)*(q[k]-v)));
      });
      return result;
    }
    function endpoints(station) {
      const front=[station,right(station)];
      const travel=Math.min((front[1]-left),(60-station)/slope);
      return [front,[front[0]+travel*slope,front[1]-travel]];
    }
    function atLine(station,f,z) {
      const [p,q]=endpoints(station);
      return [p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1]),z];
    }
    const posts=new Set();
    function post(p) {
      const key=p.map(v=>v.toFixed(3)).join(',');
      if(posts.has(key))return;
      posts.add(key);
      g.box([...p,.22],[1.9,1.9,.44],"support","Perimeter steel footing",1);
      b([...p,.44],[...p,low],.58,.72,"support","Perimeter steel post");
    }
    for(let i=0;i<8;i++){
      const u=-36+i*12,end=u+12;
      const [p,q]=endpoints(u);
      post(p);post(q);
      const bays=Math.max(2,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/6));
      const label=' · line '+u;
      for(const z of [low,high])b([...p,z],[...q,z],.45,.53,"primary","Daylight truss "+(z===low?'lower':'upper')+" chord"+label);
      for(let j=0;j<=bays;j++){
        b(atLine(u,j/bays,low),atLine(u,j/bays,high),.28,.31,"primary","Daylight truss upright"+label);
        if(j<bays)b(atLine(u,j/bays,j%2?high:low),atLine(u,(j+1)/bays,j%2?low:high),.2,.22,"brace","Daylight truss web"+label,3);
      }
      g.face([[...p,low],[...q,low],[...q,high],[...p,high]],"plate","Translucent daylight strip"+label,4,{finish:'translucent'});
      // In the street photograph the roof edges rise toward the wide end.
      // Six upper warehouse fields close in opaque sheeting; the first two
      // fields continue the vertical steel screen on the office frontage.
      const facePoint=(x,z)=>[x,right(x),z];
      if(i>=2)g.face([facePoint(u,8.5),facePoint(end,8.5),facePoint(end,high),facePoint(u,low)],"plate","Warehouse street cladding",4);
      else for(let j=0;j<13;j++){
        const t=(j+.5)/13,x=u+12*t;
        b(facePoint(x,8.5),facePoint(x,low+(high-low)*t),.13,.23,"secondary","Office street screen",4);
      }
      // The full-height perimeter post forms this jamb at each truss axis.
      b(facePoint(u,8.5),facePoint(end,8.5),.25,.33,"secondary","Frontage panel sill",4);
      const poly=clip(clip(site,u,true),end,false);
      g.face(poly.map(([x,y])=>[x,y,low+.3+(high-low)*(streetStation(x,y)-u)/12]),"plate","Sloping roof sheet · bay "+u,4);
      // Parallel sloping supports are clipped at the oblique plan boundaries; they never fan toward a corner.
      const depth=(x,y)=>(right(x)-y)/Math.sqrt(1+slope*slope);
      const maxDepth=Math.max(...poly.map(pt=>depth(...pt)));
      for(let d=0;d<maxDepth-.1;d+=6){
        const ends=[];
        for(let k=0;k<poly.length;k++){
          const a=poly[k],c=poly[(k+1)%poly.length],v=depth(...a)-d,w=depth(...c)-d;
          if(Math.abs(v)<1e-6)ends.push(a);
          if(v*w<0)ends.push(a.map((n,k)=>n+(c[k]-n)*v/(v-w)));
        }
        if(ends.length<2)continue;
        ends.sort((a,c)=>streetStation(...a)-streetStation(...c));
        const pos=pt=>[...pt,low+(high-low)*(streetStation(...pt)-u)/12];
        b(pos(ends[0]),pos(ends.at(-1)),.24,.42,"secondary","Sloping roof support · bay "+u,3);
      }
      for(let k=0;k<poly.length;k++){
        const a=poly[k],c=poly[(k+1)%poly.length];
        if(Math.abs(streetStation(...a)-streetStation(...c))<.02||Math.abs(depth(...a)-depth(...c))<.02)continue;
        const pos=pt=>[...pt,low+(high-low)*(streetStation(...pt)-u)/12];
        b(pos(a),pos(c),.32,.48,"secondary","Cut roof edge · bay "+u,3);
      }
      for(const f of [.33,.67]){
        const w=u+12*f,z=low+.2+(high-low)*f;
        b(atLine(w,0,z),atLine(w,1,z),.18,.25,"secondary","Roof sheet rail · bay "+u,3);
      }
    }
    post([60,right(60)]);post([-52,left]);post([-52,right(-52)]);post([60,left]);
    // Exposed end and frontage framing close the field where the oblique lines meet the boundary.
    for(const [a,c] of [[site[0],site[1]],[site[1],site[2]],[site[2],site[3]],[site[3],site[0]]]){
      const start=streetStation(...a),finish=streetStation(...c);
      const breaks=[0,1];
      for(let level=-36;level<=60;level+=12){
        const t=(level-start)/(finish-start);
        if(t>1e-6&&t<1-1e-6)breaks.push(t);
      }
      breaks.sort((a,b)=>a-b);
      for(let j=1;j<breaks.length;j++){
        const at=t=>[a[0]+t*(c[0]-a[0]),a[1]+t*(c[1]-a[1]),low];
        const loc=start+(finish-start)*(breaks[j-1]+breaks[j])/2;
        b(at(breaks[j-1]),at(breaks[j]),.47,.67,"primary","Perimeter eave carrier · bay "+(12*Math.floor(loc/12)));
      }
    }
    // Section through the rear stair shows the entrance roof descending from
    // the side street to the first monitor, while the warehouse teeth rise.
    // The entrance photograph shows a central low point along its screened end.
    const [frontJoin,rearJoin]=endpoints(-36);
    const cornerAt=t=>[-52,left+(right(-52)-left)*t,low+(high-low)*Math.abs(2*t-1)];
    const jointAt=t=>[rearJoin[0]+t*(frontJoin[0]-rearJoin[0]),rearJoin[1]+t*(frontJoin[1]-rearJoin[1]),low];
    for(let k=0;k<12;k++){
      const t=k/12,next=(k+1)/12,a=cornerAt(t),c=cornerAt(next),d=jointAt(next),e=jointAt(t);
      g.face([a,c,d],"plate","Rotated office roof plane",4);
      g.face([a,d,e],"plate","Rotated office roof plane",4);
      if(k>0&&k%2===0)b(a,e,.29,.43,"secondary","Turned office rafter to first truss",3);
      b(a,c,.35,.45,"primary","Side-street roof edge");
    }
    b(cornerAt(1),jointAt(1),.35,.48,"primary","Oblique office street eave");
    b(cornerAt(0),jointAt(0),.35,.48,"primary","Office rear roof edge");
    for(let j=0;j<42;j++){
      const t=(j+.5)/42,p=cornerAt(t);
      b([p[0],p[1],8.3],p,.13,.23,"secondary","Side-street screen",4);
    }
    for(let j=0;j<16;j++){
      const t=(j+.5)/16,x=-52+16*t;
      b([x,right(x),8.3],[x,right(x),high+(low-high)*t],.13,.23,"secondary","Turned corner screen",4);
    }
    // The first-floor drawing steps around the open workroom at the street side.
    const mezz=[[65,290],[286,290],[322,309],[294,361],[252,339],[193,339],[193,435],[231,435],[249,445],[232,477],[65,477],[65,409],[85,409],[85,340],[65,340]];
    g.face(mezz.map(([u,v])=>[...planPoint(u,v),8.3]),"plate","Partial office mezzanine",4);
    // The first-floor plan places two rows of enclosed rooms on the mezzanine.
    // Its long glazed workroom opens to the double-height part toward the street.
    const officeAt=(u,v,z)=>[...planPoint(u,v),z];
    const upperWall=(a,c,name,height=7.65)=>
      b(officeAt(...a,8.3+height/2),officeAt(...c,8.3+height/2),.34,height,"plate",name,4);
    for(const [a,c] of [[[196,290],[211,290]],[[223,290],[238,290]],[[120,290],[120,337]],
      [[164,290],[164,337]],[[192,290],[192,313]],[[163,314],[192,314]],[[252,290],[252,337]],
      [[65,435],[113,435]],[[137,435],[158,435]],[[181,435],[223,435]],
      [[232,435],[249,445]],[[121,435],[121,477]],[[164,435],[164,477]]])
      upperWall(a,c,"Upper office and meeting-room partition");
    const roomJambs=new Set();
    for(const [a,c] of [[[65,337],[163,337]],[[192,337],[252,337]],[[252,337],[294,361]]]){
      for(const z of [8.55,15.8])
        b(officeAt(...a,z),officeAt(...c,z),.2,.23,"secondary","Upper meeting-room glazing rail",4);
      const bays=Math.max(2,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/18));
      for(let i=0;i<=bays;i++){
        const t=i/bays,u=a[0]+(c[0]-a[0])*t,v=a[1]+(c[1]-a[1])*t;
        const joint=[u,v].join(",");
        if(!roomJambs.has(joint)){
          b(officeAt(u,v,8.3),officeAt(u,v,15.9),.17,.2,"secondary","Upper meeting-room glazing jamb",4);
          roomJambs.add(joint);
        }
      }
    }
    for(const [a,c] of [[[193,339],[193,435]],[[85,341],[85,410]]]){
      upperWall(a,c,"Guard at open office mezzanine",3.0);
      b(officeAt(...a,11.35),officeAt(...c,11.35),.13,.16,"secondary","Mezzanine handrail",4);
    }
    // The office stair section shows the depth of the steel-and-deck edge,
    // including the return at its stair opening.
    for(let j=0;j<mezz.length;j++){
      const a=planPoint(...mezz[j]),c=planPoint(...mezz[(j+1)%mezz.length]);
      b([...a,8.02],[...c,8.02],.24,.54,"primary","Mezzanine perimeter fascia");
    }
    for(const x of [-52,-42,-19,-8])b([x,left,7.8],[x,-11,7.8],.55,.85,"primary","Office floor edge");
    // The supplementary office section gives the stair rise and direction.
    const stairStart=planPoint(75,340),stairEnd=planPoint(75,409),stairs=16;
    const wallFace=left+.20,openEdge=stairStart[1]+1.8;
    for(let i=4;i<stairs;i++){
      const t=(i+.5)/stairs;
      g.box([stairStart[0]+(stairEnd[0]-stairStart[0])*t,(wallFace+openEdge)/2,8.3*(i+1)/stairs],
        [Math.abs(stairEnd[0]-stairStart[0])/stairs,openEdge-wallFace,.18],"plate","Office stair tread");
    }
    // The stair photograph shows broad plinth steps beneath the suspended
    // narrow flight and three slender hangers from the exposed mezzanine beams.
    const stairX=t=>stairStart[0]+t*(stairEnd[0]-stairStart[0]);
    for(let i=0;i<4;i++){
      const t=(i+.5)/stairs;
      g.box([stairX(t),stairStart[1]+2,8.3*(i+1)/(2*stairs)],
        [Math.abs(stairEnd[0]-stairStart[0])/stairs,7.2,8.3*(i+1)/stairs],"plate","Wide stair plinth tread",4);
    }
    // Plate 903 shows open steel treads against the concrete wall and
    // three vertical hangers at the opposite edge. Each wall-side tread
    // end reaches the wall face; the embedded connection is concealed.
    for(const t of [.32,.56,.82]){
      const y=stairStart[1]+1.8;
      const tip=[stairX(t),y,8.25];
      b([stairX(t),y,8.3*t],tip,.09,.09,"secondary","Office stair hanger",3);
      const floorEdge=planPoint(85,340)[1];
      b(tip,[stairX(t),floorEdge,8.25],.18,.22,"secondary","Landing edge at stair hanger",3);
    }
    g.box([12,right(12),high],[.79,.94,1],"joint","Street monitor bearing");
    g.zone([25,1,8],[60,54,15],"Warehouse");
    g.zone([-30,-11,5],[34,29,9],"Office and workroom");
  }
};
