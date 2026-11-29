window.ATLAS[7] = {
  "name": "Mülimatt Sports Education and Training Centre",
  "architect": "Studio Vacchini architetti",
  "location": "Windisch, Switzerland",
  "summary": "Twenty-seven prestressed folded concrete frames span over two triple sports halls. A tensioned playing-floor slab closes the horizontal force path between the two perimeter stanchions at court level.",
  "scaleNote": "The engineers give 27 frames, 52.6 m span, 2.93 m width, 2.59 m fold depth, three 16.3 m roof castings and stanchions of 11.1 m and 14.3 m. The two recessed exercise-room outlines follow the cantonal basement plan. The source specifies 160–380 mm webs, a 300 mm structural playing-floor slab and a separate acoustic ceiling. Local changes in web thickness, the opening depths and knee details are proportional. The ceiling hangers locate the separate acoustic soffit schematically. The floor is divided at each frame axis for the bay study. Each pile shows the upper 7 m of its documented 7–11 m length.",
  "sourceNotes": [
    "The architects’ Swiss Arc project account records the two stanchions, three roof segments and tensioned hall floor.",
    "The course model-study sheets document alternative physical modeling techniques. Their study dimensions should not be read as dimensions of the completed building."
  ],
  "material": "Precast concrete",
  "chapters": [
    {
      "title": "Halls above a riverside plinth",
      "body": "Two triple sports halls share a high, column-free enclosure. The river-facing foyer gives access to changing and service rooms in the plinth. Smaller exercise rooms occupy a lower half-level.",
      "look": "Move below playing-floor level. Which rooms can tolerate closely spaced walls and which volumes require a clear field?",
      "source": "MullimattProposal_Page_04.jpg · Swiss Arc project description, p. 1"
    },
    {
      "title": "A folded frame and a tension tie",
      "body": "Each prestressed frame includes a folded roof member and two perimeter stanchions. Each stanchion transfers its vertical reaction to a single 800 mm bored pile, 7–11 m long. The prestressed floor plate takes the outward horizontal thrust.",
      "look": "Start at a knee and trace two paths: one downward into the ground, the other across the floor to the opposite upright.",
      "source": "Fürst & Laffranchi, fib Switzerland · Swiss Arc project description, p. 1"
    },
    {
      "title": "Five castings make one transverse frame",
      "body": "One structural repeat spans 52.6 m. Two stanchions and three roof segments meet to form the frame. Its V-shaped section gives depth to relatively thin folded surfaces. Twenty-seven such frames complete the hall.",
      "look": "Distinguish a roof segment joint within a frame from the valley between two adjacent frames.",
      "source": "Swiss Arc project description, p. 1 · Modern Concrete Construction Manual, example 13"
    },
    {
      "title": "Longitudinal repetition, transverse spanning",
      "body": "The building extends approximately 80 m along the river. The primary roof path runs across the shorter dimension. Repetition makes a continuous roof field while the tension floor links opposite uprights across the hall.",
      "look": "Follow a longitudinal crease. Does that line point in the direction in which one frame actually bridges the arena?",
      "source": "MullimattProposal_Page_04.jpg · Fürst & Laffranchi, fib Switzerland"
    },
    {
      "title": "The roof fold continues down the facade",
      "body": "At the long elevations the folded section turns downward and narrows toward the ground, leaving tall glazed openings between feet. From the railway embankment the repeated roof folds read as another elevation.",
      "look": "Orbit from roof level to the long facade. Track a single fold through its corner and locate the opening beside it.",
      "source": "SA_CU_18_LV-Mülimatt11.jpg · Fürst & Laffranchi, fig. 1"
    },
    {
      "title": "Model the fold and test the tie",
      "body": "Make two folded stanchions and three roof segments for one transverse strip. Join them on temporary support. Add a removable floor tie before lifting away the temporary support and compare the tendency of the feet to spread.",
      "look": "Inspect the end joint, then compare your model with the supplied student model photograph. The exercise demonstrates the force path qualitatively.",
      "source": "Mullimatt+Proposal_Page_03.jpg · SA_CU_18_LV-Mülimatt11.jpg · Swiss Arc"
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      6.5,
      29
    ],
    "joint": [
      0,
      25.5,
      10.1,
      4.25
    ]
  },
  "callouts": [
    {
      "chapter": 0,
      "at": [
        -19.7,
        0,
        4
      ],
      "title": "Triple sports hall",
      "body": "No internal roof column interrupts the playing field."
    },
    {
      "chapter": 1,
      "at": [
        0,
        26.3,
        -0.1
      ],
      "title": "Playing-floor tie at the river-side upright",
      "body": "The hall floor ties the uprights at court level. The river-side stanchion continues below the slab to the lower foundation beam."
    },
    {
      "chapter": 2,
      "at": [
        0,
        8.15,
        9.1
      ],
      "title": "Within-frame segment joint",
      "body": "Three roof castings complete the transverse roof member."
    },
    {
      "chapter": 3,
      "at": [
        0,
        0,
        -0.08
      ],
      "title": "Tension path",
      "body": "The diagram traces a path across the continuous prestressed floor."
    },
    {
      "chapter": 4,
      "at": [
        0,
        26,
        10.5
      ],
      "title": "Folded knee",
      "body": "The roof geometry turns into a tapered facade stanchion."
    },
    {
      "chapter": 5,
      "at": [
        0,
        -26.3,
        0.1
      ],
      "title": "Frame foot",
      "body": "Keep both feet in the model when testing the effect of a floor tie."
    }
  ],
  "references": [
    {
      "title": "Original studio precedent packet",
      "url": "https://drive.google.com/drive/folders/1njj6r9ZVKUAaas49TOo1aC_WSoe-ong_"
    },
    {
      "title": "Swiss Arc · project description and component counts",
      "url": "https://cdn.swiss-arc.ch/assets/doc/7c5fb287-5344-47f9-a6d1-cfc843475c3a/projektbeschreibung.pdf"
    },
    {
      "title": "Fürst & Laffranchi · engineering account, fib Switzerland",
      "url": "https://fib-ch.epfl.ch/Pubs/2014/3_buildings.pdf"
    }
  ],
build(g){
const n=27,pitch=2.96,b=2.93/2,half=26.3,h=11.1,depth=2.59;
 const roofHalf=3*16.3/2;
 // The engineer draws thin folded webs. Give each triangular panel two skins and closed edges.
 function web(points,direction,thickness,role,name,stage){
   const [a,b,c]=points,v=b.map((n,i)=>n-a[i]),w=c.map((n,i)=>n-a[i]);
   const normal=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];
   const sign=normal.reduce((sum,n,i)=>sum+n*direction[i],0)<0?-1:1,scale=sign*thickness/Math.hypot(...normal);
   const pts=[...points,...points.map(p=>p.map((n,i)=>n+scale*normal[i]))];
   g.mesh(pts,[[0,2,1],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]],role,name,stage,{closed:true});
 }
 function pile(x,y,top){
   const n=12,pts=[top,top-7].flatMap(z=>Array.from({length:n},(_,j)=>[x+.4*Math.cos(j*2*Math.PI/n),y+.4*Math.sin(j*2*Math.PI/n),z]));
   const ring=Array.from({length:n},(_,i)=>i),faces=[ring,[...ring].reverse().map(i=>i+n),...ring.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])];
   g.mesh(pts,faces,'support','Single bored pile under frame foot / upper 7 m shown',1,{closed:true});
 }
 // Manual example 13, details A/B: 300 mm structural RC below 40 mm insulation, 95 mm screed and 5–8 mm finish.
 for(let i=0;i<n;i++){
   const x=(i-13)*pitch;
   g.box([x,0,-.291],[pitch,52.6,.300],'plate','Prestressed playing-floor tension diaphragm',1);
   g.box([x,0,-.121],[pitch,52.6,.040],'secondary','Impact-sound insulation above playing-floor diaphragm',4);
   g.box([x,0,-.0535],[pitch,52.6,.095],'plate','Reinforced screed above playing-floor diaphragm',4);
   g.box([x,0,-.003],[pitch,52.6,.006],'plate','Sports floor finish over screed',4);
 }
 // The cantonal lower-floor plans show two sunken training rooms inside the basement footprint.
 const xs=[-39.5,-35,-7.2,4.2,31.1,39.5],ys=[-24.85,-20.4,1.6,16.8,24.85];
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
   const xa=xs[i],xb=xs[i+1],ya=ys[j],yb=ys[j+1],sunken=j===2&&(i===1||i===3),lowerService=j===0;
   g.box([(xa+xb)/2,(ya+yb)/2,(sunken||lowerService)?-4.99:-3.38],[xb-xa,yb-ya,.34],'plate',sunken?'Sunken training-room floor':lowerService?'Lower landward service gallery':'Lower foyer and service floor',1);
   if(sunken){
     for(const y of [ya,yb])g.box([(xa+xb)/2,y,-4.015],[xb-xa-.22,.22,1.61],'core','Sunken training-room retaining wall',1);
     for(const x of [xa,xb])g.box([x,(ya+yb)/2,-4.015],[.22,yb-ya+.22,1.61],'core','Sunken training-room retaining wall',1);
     for(const y of [ya,yb])g.box([(xa+xb)/2,y,-1.8255],[xb-xa-.25,.25,2.769],'core','Supporting wall along lower exercise room',1);
     for(const x of [xa,xb])g.box([x,(ya+yb)/2,-1.8255],[.25,yb-ya+.25,2.769],'core','Supporting wall along lower exercise room',1);
     g.zone([(xa+xb)/2,(ya+yb)/2,-2.61],[xb-xa-.4,yb-ya-.4,4.12],'Recessed lower exercise room');
   }
 }
 // Parallel walls carry the cast-in-place plinth independently from the long-span folded roof.
 for(const y of [-24.72,-20.4])g.box([0,y,-2.62],[79,.25,4.82],'core','Landward service gallery wall',1);
 for(const x of [-36,-31,-26,-21,-16,-11,-5.0,5.4,10.5,15.5,20.5,25.5,30.5,35.5]){
   g.box([x,-9.65,-1.75],[.23,9.9,3.05],'core','Lower changing-room / plinth wall',1);
 }
 for(const side of [-1,1]){
   const base=side===1?-3.2:0;
   for(let i=0;i<n;i++)g.box([(i-13)*pitch,side*half,base-.32],[pitch,1.1,.64],'support','Perimeter foundation beam',1);
 }
 for(let i=0;i<n;i++){
   const x=(i-13)*pitch;
   for(const side of [-1,1]){
     const base=side===1?-3.2:0,outer=side*(half+.35),inner=side*roofHalf;
     for(const d of [-1,1]){
       const edge=x+d*b;
       const a=[x+d*.18,outer,base],b0=[x+d*.31,side*(half-.38),base],c=[edge,inner,h],e=[x+d*.16,outer,h-depth];
       web([a,b0,c],[-d,0,0],.16,'support','Folded perimeter stanchion face',1);
       web([a,c,e],[-d,0,0],.16,'support','Folded perimeter stanchion face',1);
       g.face([[edge,inner,h],[x+d*.16,outer,h-depth],[x+d*.16,inner,h-depth]],'primary','Fold return at frame knee',2);
       g.beam([edge,inner,h],[x+d*.16,outer,h-depth],.1,.12,'joint','Frame knee / folded contact',2);
     }
     g.box([x,outer,(base+h-depth)/2],[.31,.17,h-depth-base],'support','Stanchion outer arris',1);
     pile(x,side*half,base-.64);
     if(i<26)g.beam([x,side*(half-.55),h-depth+.08],[x+pitch,side*(half-.55),h-depth+.08],.11,.12,'brace','Longitudinal tension tie joining corner diaphragms',2);
     g.box([x,side*half,base+.08],[.65,1.29,.16],'joint','Stanchion-foot contact zone',1);
   }
   for(let k=0;k<3;k++){
     const a=-roofHalf+k*16.3,c=a+16.3;
     // A transverse strip of each precast casting, after DETAIL 1:50: thicker at the ridge and valley than through the web.
     const top=[[.16,h-depth+.38],[.34,h-depth+.57],[b-.08,h],[b,h]];
     const bottom=[[.05,h-depth],[.12,h-depth+.14],[b-.19,h-.45],[b,h-.38]];
     for(const side of [-1,1]){
       for(let m=0;m<top.length-1;m++){
         const u=top[m],v=top[m+1],w=bottom[m+1],t=bottom[m];
         const pts=[a,c].flatMap(y=>[u,v,w,t].map(([dx,z])=>[x+side*dx,y,z]));
         g.mesh(pts,[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],'primary','Roof segment / inclined folded web',2,{closed:true});
       }
     }
     const topWidth=.32,baseWidth=.10;
     const lower=[a,c].flatMap(y=>[[-baseWidth/2,h-depth],[baseWidth/2,h-depth],[topWidth/2,h-depth+.38],[-topWidth/2,h-depth+.38]].map(([dx,z])=>[x+dx,y,z]));
     g.mesh(lower,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'primary','Prestressed roof segment fold',2,{closed:true});
   }
   for(const y of [-8.15,8.15])for(const side of [-1,1])g.beam([x+side*b,y,h],[x+side*.16,y,h-depth],.09,.12,'joint','Transverse roof segment contact',2);
   if(i===13)g.beam([x,-half,-.291],[x,half,-.291],.16,.18,'brace','Illustrative tension path inside floor plate',1);
 }
 // Detail A shows a level acoustic soffit below the V-shaped roof and a separate facade frame behind the folded concrete.
 for(let j=0;j<n;j++){
   const x=(j-13)*pitch;
   g.box([x,0,h-depth-.19],[pitch-.025,2*roofHalf,.27],'secondary','Acoustic soffit below folded roof',4);
   for(const y of [-16.3,0,16.3])
     g.box([x,y,h-depth-.0275],[.08,.08,.055],'joint','Acoustic suspension at roof fold, schematic',4);
 }
 for(const side of [-1,1]){
   const y=side*(roofHalf-.15);
   for(let j=0;j<=n;j+=2){
     const x=(j-13.5)*pitch;
     g.box([x,y,4.12],[.020,.250,8.24],'secondary','Steel facade mullion behind the stanchion',4);
   }
   const mullions=Array.from({length:14},(_,k)=>(k*2-13.5)*pitch);
   mullions.push(n*pitch/2-.05);
   g.box([mullions.at(-1),y,4.12],[.020,.250,8.24],'secondary','Steel facade mullion behind the stanchion',4);
   for(let j=1;j<mullions.length;j++)for(const z of [2.07,4.14,6.21,8.25])
     g.box([(mullions[j-1]+mullions[j])/2,y,z],[mullions[j]-mullions[j-1],.070,.070],'secondary','Steel facade transom behind the stanchion',4);
 }
 // On the west elevation the glass stops below the exposed end fold. The two doors flanking the centre
 // and the larger end door interrupt the lower transoms; the upper lights run continuously across them.
 for(const side of [-1,1]){
   const end=side*(n*pitch/2-.76),span=2*(roofHalf-.38),bay=span/15,soffit=h-depth-.34;
   const floorY=-span/2;
   const doorBays=side<0?new Set([0,8,9,14]):new Set();
   for(let k=0;k<=15;k++){
     const y=floorY+k*bay;g.box([end,y,soffit/2],[.19,.095,soffit],'secondary','Recessed sports-hall gable mullion',4);
   }
   for(let k=0;k<15;k++){
     const y=floorY+(k+.5)*bay;
     for(let line=1;line<=6;line++){
       if(doorBays.has(k)&&line<3)continue;
       g.box([end,y,soffit*line/6],[.12,bay,.077],'secondary','Glazed gable transom',4);
     }
     if(doorBays.has(k)){
       g.box([end,y,soffit/6],[.13,.09,soffit/3],'secondary','Gable door meeting stile',4);
       g.box([end,y,soffit/3],[.13,bay,.12],'secondary','Gable entrance head',4);
     }
   }
 }
 // Section a–a and the upper plan distinguish the raised spectator gallery from the two hall floors.
 // Three banks face the west court and rise away from it. The east flank contains training and stores.
 const galleryZ=2.68,west=-10.40,east=10.55;
 for(const x of [west,-4.1,3.55,east])g.box([x,0,galleryZ/2],[.19,44.20,galleryZ],'core','Central gallery / local supporting wall',4);
 g.box([(west+east)/2,0,galleryZ-.12],[east-west,44.20,.24],'plate','Raised central gallery floor between the courts',4);
 for(const [ya,yb] of [[-20.25,-6.85],[-5.70,5.70],[6.85,20.25]]){
   for(let i=0;i<6;i++){
     const rise=.40,run=.86;
     g.box([west+1.02+run*(i+.5),(ya+yb)/2,galleryZ+(i+.5)*rise],[run,yb-ya,rise],'secondary','Stepped spectator gallery seating',4);
   }
 }
 for(const [ya,yb,label] of [[-21.65,-11.1,'Upper gallery equipment room'],[-7.3,9.1,'Upper gallery training room'],[12.2,21.65,'Upper gallery equipment room']]){
   g.zone([7.04,(ya+yb)/2,galleryZ+2.38],[6.45,yb-ya,4.76],label);
 }
 for(const x of [-24.9,24.9])g.zone([x,0,4.05],[28.6,48.3,7.55],'Triple sports hall');
 for(const x of [-6.4,6.4])g.zone([x,0,2.14],[6.8,47.0,4.0],'Central support and access strip');
 g.zone([0,21,-1.6],[74,6.2,2.82],'Riverside foyer and supporting rooms');
}
};
