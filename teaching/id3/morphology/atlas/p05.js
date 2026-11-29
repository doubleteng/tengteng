window.ATLAS[5] = {
  "name": "Montpellier Sud de France Station",
  "architect": "Marc Mimram Architecture & Ingénierie",
  "location": "Montpellier, France",
  "summary": "One roof contains five fields of 23 precast UHPC palms. Each perforated folded shell spans between steel beams above the passenger concourse, while the concrete concourse deck spans over the railway.",
  "scaleNote": "The engineer’s sections give vertical radii of 875 m and 114 m on perpendicular axes, five fields of 23 palms and 17.5 m between bearings per 20 m unit. All 115 skins are perforated. Individual aperture locations, seat dimensions and edge-type profiles are interpreted. The track beds mark railway grade. Deck patches above forked piers are cut from the continuous concourse for the bay study.",
  "sourceNotes": [
    "Plan_niveau_halle_voyageurs and coupe_transversale-quai establish the occupied deck over the tracks. PLAN-R1.png shows court markings and is not used to reconstruct this station.",
    "Mimram et al. distinguish the concrete platform, steel main roof frame and post-tensioned UHPC palms. A palm is approximately 20 m long overall, but the support span is 17.5 m."
  ],
  "material": "Precast concrete",
  "chapters": [
    {
      "title": "The concourse bridges the tracks",
      "body": "Passengers cross above the rails on a concrete concourse and descend to the platforms. Three platform axes sit below four internal stair openings grouped at three positions. The separate western approach occupies the open terrace. The five roof fields and the three platform axes have independent spacing.",
      "look": "Look under the concourse. Follow a rail line, then describe how a passenger crosses it.",
      "source": "Plan_niveau_halle_voyageurs · coupe_transversale-quai"
    },
    {
      "title": "Four layers of structure",
      "body": "Railway infrastructure establishes the support grid. The passenger deck is concrete. A welded steel post-and-beam skeleton carries the roof, and precast post-tensioned UHPC palms bridge between its beams.",
      "look": "Find a roof bearing and trace the sequence of materials down to concourse level.",
      "source": "Mimram et al., 2017, §5.1–5.2, figs. 10–11"
    },
    {
      "title": "One palm has four bearings",
      "body": "Each unit combines a central longitudinal rib, warped perforated skin, transverse diaphragm and end bearing joists. Four points support the shell. Its bearing arrangement accommodates movement at one end.",
      "look": "At component scale find the rib, then compare the total length of the shell to the distance between the supports.",
      "source": "Mimram et al., 2017, §§3, 5.2, figs. 5–6"
    },
    {
      "title": "Twenty-three units make one field",
      "body": "The 23 palms stand side by side within each of five main spans. Fifteen central palms share one geometry, while four units at each end vary. Steel framing provides overall stability; each palm spans independently.",
      "look": "Trace a steel beam past three palm ends. Which joint can open without interrupting the neighboring palm’s span?",
      "source": "Mimram et al., 2017, §§3, 5.1 · coupe_transversale-CC"
    },
    {
      "title": "A shade structure becomes a public roof",
      "body": "Successive crests break up the scale of the hall. Glazed holes admit daylight through the shell. Their density changes with exposure. Separate joints between units allow the hall to ventilate.",
      "look": "Find a hole within a palm and then a seam between palms. Which opening belongs to the ventilation system?",
      "source": "Mimram et al., 2017, §§4.1–4.3 · facade_sud"
    },
    {
      "title": "The transport envelope shapes the mold",
      "body": "An approximately 2.4 m wide, 20 m long unit could travel by road. Full-size testing informed fabrication and erection. For a physical study, fold a short strip, stiffen its centerline and seat its two end joists on four small pads.",
      "look": "Inspect the four contacts before setting a second strip alongside. Each shell shows the engineer’s 22-row setting-out, with an interpreted distribution of open holes.",
      "source": "Mimram et al., 2017, §§3, 7–8, figs. 6, 17–21"
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      13.3,
      11.6
    ],
    "joint": [
      -0.98,
      8.75,
      13.46,
      2.95
    ]
  },
  "callouts": [
    {
      "chapter": 0,
      "at": [
        -4,
        0,
        6.1
      ],
      "title": "Passenger deck",
      "body": "The route crosses above the railway lines."
    },
    {
      "chapter": 1,
      "at": [
        -9,
        9.72,
        12.9
      ],
      "title": "Steel support line",
      "body": "The UHPC roof reactions arrive at a steel frame."
    },
    {
      "chapter": 2,
      "at": [
        0,
        0,
        14.67
      ],
      "title": "Palm crest",
      "body": "The ridge links the warped shell and longitudinal rib."
    },
    {
      "chapter": 3,
      "at": [
        0,
        9.72,
        13.1
      ],
      "title": "Common bearing beam",
      "body": "Adjacent self-supporting palms land side by side."
    },
    {
      "chapter": 4,
      "at": [
        0.78,
        1.6,
        15.7
      ],
      "title": "Daylight aperture",
      "body": "Glazed openings and the seam between palms perform different jobs."
    },
    {
      "chapter": 5,
      "at": [
        -0.98,
        8.75,
        13.65
      ],
      "title": "Palm bearing",
      "body": "The bearing lies inboard of the overall end of the casting."
    }
  ],
  "references": [
    {
      "title": "Original studio precedent packet",
      "url": "https://drive.google.com/drive/folders/1DSsJnzCzalZrEIFtwyu8NbvaOxBx4fPZ"
    },
    {
      "title": "Mimram, Bonera, Barrau & Mazzacane · roof engineering and fabrication",
      "url": "https://www.afgc.asso.fr/app/uploads/2017/10/pp837-856_Mimram_Bonera_Symposium_BFUP_2017_Montpellier_Railway_Station.pdf"
    }
  ],
build(g){
const repeat=19.435,palmPitch=54/23,deck=5.7,seat=13,radius=875;
 // Figures 3–4 give two VERTICAL cambers on an orthogonal plan.
 const centreLimit=7.5*palmPitch;
 const arch=(x,r)=>Math.sqrt(r*r-x*x)-r;
 const transverse=x=>{
   const t=Math.min(centreLimit,Math.abs(x));
   return arch(t,114)-(Math.abs(x)-t)*t/Math.sqrt(114**2-t*t);
 };
 const seatAt=(x,y)=>seat+transverse(x)+arch(y,radius);
 const toWorld=(x,y,z)=>[x,y,z];
 const beam=(a,b,w,d,role,name,stage)=>g.beam(a,b,w,d,role,name,stage);
 const girderXs=[-27,9,...Array.from({length:16},(_,i)=>(i-7.5)*palmPitch),27].sort((a,b)=>a-b);
 for(let j=0;j<=5;j++){
   const y=(j-2.5)*repeat;
   // The secondary level bridges the rail corridor. The receiving steel girder is cambered.
   for(const x of [-27,9,27]){
     const west=j===0;
     if(west)beam([x,y,0],[x,y,seatAt(x,y)-.43],.44,.49,'support','Steel main-roof column',2);
     else{
       beam([x,y,0],[x,y,deck-1.60],.92,1.0,'support','Concrete deck support on railway grid',1);
       for(const side of [-1,1])beam([x,y,deck-1.95],[x,y+side*1.10,deck-.28],.92,.64,'support','Flared concrete deck pier head',1);
       beam([x,y,deck],[x,y,seatAt(x,y)-.43],.44,.49,'support','Steel main-roof column',2);
     }
   }
   for(let k=1;k<girderXs.length;k++){
     const a=girderXs[k-1],b=girderXs[k];
     // Cambered girder panels have vertical end faces with a common
     // underside elevation at each column axis.
     const section=x=>[-1,1].flatMap(k=>[-1,1].map(d=>[x,y+d*.35,seatAt(x,y)+k*.43]));
     g.mesh([...section(a),...section(b)],[[0,2,3,1],[4,5,7,6],[0,1,5,4],[1,3,7,5],[3,2,6,7],[2,0,4,6]],'primary','Welded steel beam receiving palm ends',2,{closed:true});
   }
   if(j>0)for(const [a,b] of [[-29.5,-27],[-27,9],[9,27],[27,33]])
     beam([a,y,deck-.33],[b,y,deck-.33],.63,.66,'primary','Concourse deck beam',2);
 }
 for(const side of [-1,1]){
   // The four eaves use shallow, ribbed cantilevers. All roof-field bearings remain on the inner steel grid.
   const perimeter=27*side;
   for(let j=0;j<5;j++)for(let k=0;k<4;k++){
     const a=(j-2.5+k/4)*repeat,b=a+repeat/4;
     const e=(x,y,delta)=>[x,y,seatAt(perimeter,y)+delta];
     g.face([e(perimeter,a,.10),e(perimeter+6*side,a,-.50),e(perimeter+6*side,b,-.50),e(perimeter,b,.10)],'plate','Six-metre side canopy shell',4);
     beam(e(perimeter,a,.08),e(perimeter+6*side,a,-.50),.14,.25,'secondary','Edge canopy rib, schematic division',3);
   }
   const end=2.5*repeat*side;
   for(let i=0;i<23;i++){
     const a=(i-11.5)*palmPitch,b=a+palmPitch;
     const e=(x,y,delta)=>[x,y,seatAt(x,end)+delta];
     g.face([e(a,end,.10),e(b,end,.10),e(b,end+6*side,-.50),e(a,end+6*side,-.50)],'plate','Six-metre end canopy shell',4);
     beam(e(a,end,.08),e(a,end+6*side,-.50),.14,.25,'secondary','End canopy rib, schematic division',3);
   }
 }
 for(const sx of [-1,1])for(const sy of [-1,1]){
   const x=27*sx,y=2.5*repeat*sy,z=seatAt(x,y);
   g.face([[x,y,z+.10],[x+6*sx,y,z-.50],[x+6*sx,y+6*sy,z-.50],[x,y+6*sy,z-.50]],'plate','Corner return between the perimeter canopies',4);
 }
 // Coordinates read from the architect's passenger-hall plan, independently of the roof pitch.
 const accesses=[[-18.9,4.3],[7.25,2.5],[12.55,2.5],[38.7,4.3]];
 const openings=accesses.map(([y,w])=>[-3.1,7.45,y-w/2,y+w/2]);
 // The three recesses beyond the glazed concourse edge are light courts drawn separately from the stair openings.
 const courts=[[14.6,24.6,-24.5,-10.5],[14.6,24.6,.0,19.3],[14.6,24.6,30.8,45.0]];
 const holes=[...openings,...courts];
 // Split out the deck patch above each forked pier so a teaching cut includes
 // the real piece of floor between the fork and the roof column.
 const headFields=[];
 for(const x of [-27,9,27])for(let j=1;j<=5;j++){
   const y=(j-2.5)*repeat;
   headFields.push([x-.52,x+.52,y-1.40,y+1.40]);
 }
 const drawDeck=(x0,x1,y0,y1,name,exclude=holes)=>{
   const clips=exclude.filter(([a,b,c,d])=>a<x1&&b>x0&&c<y1&&d>y0);
   const sorted=(values,low,high)=>[...new Set([low,...values.filter(n=>n>low&&n<high),high])].sort((a,b)=>a-b);
   const xs=sorted(clips.flatMap(rect=>rect.slice(0,2)),x0,x1),ys=sorted(clips.flatMap(rect=>rect.slice(2)),y0,y1);
   for(let i=1;i<xs.length;i++){
     const a=xs[i-1],b=xs[i],mx=(a+b)/2;
     let start=null;
     for(let j=1;j<ys.length;j++){
       const c=ys[j-1],d=ys[j],my=(c+d)/2;
       const open=clips.some(([x0,x1,y0,y1])=>x0<mx&&mx<x1&&y0<my&&my<y1);
       if(!open&&start===null)start=c;
       if(start!==null&&(open||j===ys.length-1)){
         const end=open?c:d;
         g.box([mx,(start+end)/2,deck-.14],[b-a,end-start,.28],'plate',name,4);start=null;
       }
     }
   }
 };
 drawDeck(-30.2,33.0,-36.3,62.5,'Concrete passenger bridge / deck between openings',[...holes,...headFields]);
 for(const field of headFields)drawDeck(...field,'Concourse slab at flared pier heads');
 drawDeck(-8.0,33.0,-50.8,-36.3,'Western open approach terrace');
 for(const [y,width] of accesses){
   const stairWidth=Math.min(1.48,width*.46);
   for(const side of width>4?[-1,1]:[0]){
     const yy=y+side*stairWidth*.52;
     beam([7.56,yy,deck],[-3.15,yy,.77],stairWidth,.28,'secondary','Passenger stair or escalator within concourse opening',3);
     for(const e of [-1,1]){
       const edge=yy+e*stairWidth/2;
       beam([7.56,edge,deck+.83],[-3.15,edge,1.60],.075,.12,'secondary','Escalator edge and guard',4);
       g.face([[7.56,edge,deck],[-3.15,edge,.77],[-3.15,edge,1.60],[7.56,edge,deck+.83]],'secondary','Escalator balustrade infill',4);
     }
   }
 }
 // At the outer terrace edge, four separate descents sit outside the roof. The first reaches the approach,
 // and the three remaining groups reach the platforms independently of the interior stairs.
 for(const [y0,lower,sWidth] of [[-47.5,.10,4.00],[-21.1,.77,1.70],[7.7,.77,1.70],[37.0,.77,1.70]]){
   const highX=33.0,lowX=51.8,stairEnd=y0< -40?45.9:49.1,walkY=y0+(y0< -40?2.7:3.55);
   beam([highX,y0,deck-.13],[lowX,y0,lower-.13],1.42,.25,'secondary','Exterior escalator from concourse edge',3);
   for(const dy of [-.65,.65]){
     const edge=y0+dy;
     beam([highX,edge,deck+.82],[lowX,edge,lower+.82],.073,.12,'secondary','Exterior escalator balustrade',4);
     g.face([[highX,edge,deck-.06],[lowX,edge,lower-.06],[lowX,edge,lower+.82],[highX,edge,deck+.82]],'secondary','Exterior balustrade infill',4);
   }
   beam([highX,walkY,deck-.16],[stairEnd,walkY,lower-.16],sWidth,.25,'secondary','Exterior stair waist beside escalator',3);
   for(let k=0;k<28;k++){
     const from=highX+(stairEnd-highX)*k/28,to=highX+(stairEnd-highX)*(k+1)/28;
     g.box([(from+to)/2,walkY,deck-(deck-lower)*(k+.5)/28-.08],[to-from,sWidth,.16],'secondary','Exterior approach stair treads',3);
   }
 }
 // Three platform axes serve the four stopping tracks. The plan and opening-stage rail diagram also show two through tracks.
 for(const [y,width] of [[-18.9,6.0],[9.9,9.0],[38.7,6.0]]){
   g.box([4.2,y,.385],[96,width,.77],'plate','Railway platform below passenger hall',1);
   g.zone([4.2,y,1.52],[87,width-.6,1.49],'Platform circulation under the bridge');
 }
 for(const y of [-12.5,-5.2,2.3,17.5,24.3,32.9]){
   g.box([4.2,y,.08],[99,2.45,.16],'plate','Track support at grade, schematic',1);
   for(const side of [-1,1])
     g.box([4.2,y+side*.7175,.23],[99,.095,.14],'secondary','Rail of one railway track',1);
 }
 for(const [x0,x1,y0,y1,name,h] of [
   [-16.3,-3.2,-30.0,47.9,'Passenger hall and concourse',5.1],
   [7.6,14.2,-30.0,47.9,'Seating at platform access',4.60],
   [-3.2,7.6,-16.6,5.9,'Main hall between vertical access groups',4.6],
   [-3.2,7.6,14.0,36.4,'Main hall between vertical access groups',4.6],
   [-29.8,-17.2,-35.9,46.9,'Concourse service and retail strip',3.92],
   [-29.7,30.8,48.4,62.0,'Eastern service and retail wing',3.92],
   [-7.6,29.0,-36.0,-30.8,'Western entrance and services',3.92]
 ])g.zone([(x0+x1)/2,(y0+y1)/2,deck+h/2],[x1-x0,y1-y0,h],name);
 for(let j=0;j<5;j++){
   const y=(j-2)*repeat;
   const from=y-repeat/2+.35,to=y+repeat/2-.35;
   for(const x of [-27,9,27])beam([x,from,seatAt(x,from)],[x,to,seatAt(x,to)],.49,.62,'primary','Steel transverse frame',2);
   for(let i=0;i<23;i++){
     const x=(i-11)*palmPitch;
     const edgeType=Math.min(4,i,22-i);

     const peak=.36+edgeType*.175;

     const tag=' / field '+(j+1)+', palm '+(i+1);
     const surface=(u,v)=>{
       const crown=Math.max(0,1-(v/10)**2);
       return [x+u,y+v,seatAt(x+u,y+v)+.70+peak*crown+.06*Math.abs(u)+1.89*Math.abs(u/1.17)*crown];
     };
     for(const sign of [-1,1]){
       for(let k=0;k<6;k++){
         const a=sign*k*10/6,b=sign*(k+1)*10/6,factor=1-Math.abs((a+b)/20);
         const section=.20+.40*factor;
         const p=surface(0,a),q=surface(0,b);p[2]-=section/2;q[2]-=section/2;
         g.beam(p,q,.40-.20*factor,section,'secondary','Prestressed central rib of palm'+tag,3);
       }
     }
     for(const side of [-1,1]){
       const pts=[],faces=[],indices=new Map(),glassPoints=[],glassFaces=[];
       function vertex(u,v){
         const key=u.toFixed(5)+'|'+v.toFixed(5);
         if(!indices.has(key)){indices.set(key,pts.length);pts.push(surface(u,v));}
         return indices.get(key);
       }
       function quad(a,b,c,d){
         const face=[vertex(a,c),vertex(b,c),vertex(b,d),vertex(a,d)];
         if(side<0)face.reverse();
         faces.push(face);
       }
       // 22 rows and six possible lights per row. The actual setting-out of every glazed hole is unpublished.
       for(let row=0;row<22;row++){
         const a=-10+row*20/22,b=-10+(row+1)*20/22,mid=(a+b)/2;
         const served=i<5||j===0?0.86:(.52+.19*i/22+.09*(side>0)+.08*(mid>0));
         quad(0,side*1.17,a,mid-.20);quad(0,side*1.17,mid+.20,b);
         let last=0;
         for(let col=0;col<3;col++){
           const pick=((j*43+i*73+row*89+col*31+(side>0?17:0))%101)/101;
           if(pick>served||Math.abs(mid)>9.45)continue;
           const u=(col+.5)*.39;
           // The 160 mm width is measured along the shell, rather than its horizontal projection.
           const scale=Math.hypot(1,1.89*(1-(mid/10)**2)/1.17+.06);
           const du=.08/scale;
           quad(side*last,side*(u-du),mid-.20,mid+.20);last=u+du;
           // Figure 6 and section 4.1 identify glazing seated in each opening.
           const g0=glassPoints.length;
           for(const [uu,vv] of [[u-du,mid-.20],[u+du,mid-.20],[u+du,mid+.20],[u-du,mid+.20]])
             glassPoints.push(surface(side*uu,vv));
           const glassFace=[g0,g0+1,g0+2,g0+3];
           glassFaces.push(side>0?glassFace:glassFace.reverse());
         }
         quad(side*last,side*1.17,mid-.20,mid+.20);
       }
       if(g.mesh)g.mesh(pts,faces,'plate','Perforated UHPC shell wing'+tag,4,{closed:false});
       else for(const f of faces)g.face(f.map(k=>pts[k]),'plate','Perforated UHPC shell wing'+tag,4);
       if(glassFaces.length){
         const glazing='Individual rooflights seated in the UHPC openings'+tag;
         if(g.mesh)g.mesh(glassPoints,glassFaces,'plate',glazing,4,{finish:'glass'});
         else for(const face of glassFaces)g.face(face.map(k=>glassPoints[k]),'plate',glazing,4,{finish:'glass'});
       }
       const bottom=surface(0,0),outer=surface(side*1.15,0),tip=[outer[0],outer[1],bottom[2]];
       g.face([bottom,tip,outer],'secondary','V-shaped ridge diaphragm'+tag,3);
     }
     for(const sign of [-1,1]){
       const yy=sign*8.75;
       const a=surface(-1.04,yy),b=surface(1.04,yy),c=surface(0,yy);
       const crest=Math.max(a[2],b[2])+.45;
       for(const [from,to] of [[a,c],[c,b]]){
         const endSurface=[from,to].flatMap(pt=>[[pt[0],pt[1],pt[2]-.11],[pt[0],pt[1],crest]]);
         const pts=[-.075,.075].flatMap(dy=>endSurface.map(pt=>[pt[0],pt[1]+dy,pt[2]]));
         g.mesh(pts,[[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]],'secondary','Palm end bearing joist'+tag,3,{closed:true});
       }
       for(const u of [-1.04,1.04]){
         const pt=surface(u,yy),axis=y+sign*repeat/2,z0=seatAt(x+u,axis),target=toWorld(x+u,axis,z0+.23);
         g.beam(target,[pt[0],pt[1],z0+.23],.29,.35,'primary','Steel bearing seat'+tag,2);
         g.box([pt[0],pt[1],(pt[2]-.11+z0+.40)/2],[.29,.30,pt[2]-.11-z0-.40],'joint','Four-point palm bearing'+tag,3);
       }
     }
   }
 }
}
};
