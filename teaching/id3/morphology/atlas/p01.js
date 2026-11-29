window.ATLAS[1] = {
  "name": "ETA Factory",
  "architect": "Dietz Joppien Architekten",
  "location": "Darmstadt, Germany",
  "summary": "A three-metre strip of ribbed concrete turns from wall to roof around a working machine hall. A three-storey teaching and office block fits inside the same envelope at the north end.",
  "scaleNote": "The TU gives a 3 m module and an approximately 40 × 20 m footprint. The double-T roof rises to a shallow ridge. The six folded south glazing units each measure 3.5 × 2.4 m. Ridge rise, local bearings and the midheight glazing projection are proportionally drawn.",
  "sourceNotes": [
    "plan 1.jpg and section.jpg locate the teaching block, basement plant and clear production hall.",
    "The TU brochure distinguishes the structural Pi panel from the insulated, thermally active outer layers. These layers have different jobs."
  ],
  "material": "Precast concrete",
  "chapters": [
    {
      "title": "The production aisle",
      "body": "The section places three smaller floors at the entrance and a tall production hall beyond. Machinery follows the long sides of the hall, leaving the middle available for moving workpieces.",
      "look": "Start in plan and find where the mezzanine floors stop. Follow the same position up to the roof.",
      "source": "plan 1.jpg · section.jpg"
    },
    {
      "title": "A structural lining and an active skin",
      "body": "Each inner precast Pi panel has a flange and two ribs. The outer high-performance concrete skin and insulation sit beyond that load-bearing layer. Capillary mats exchange heat with water in the active surfaces.",
      "look": "At the exposed roof edge, distinguish the two deep ribs from the three thin layers above. Which part must bridge the hall?",
      "source": "thermal 1.jpg · TU project brochure, §4.1, fig. 1"
    },
    {
      "title": "One bay across the hall",
      "body": "A 3 m strip contains a pair of roof ribs and matching sidewall elements. The short repeat is measured along the building length. The roof crosses the much larger dimension between the long sidewalls.",
      "look": "Rotate below a strip. Mark the repeat direction and the span with two different arrows.",
      "source": "section.jpg · TU project brochure, §4.1"
    },
    {
      "title": "Two long bearing lines",
      "body": "Adjacent panels share the alignment of the sidewalls, leaving the machine floor free of interior posts. A joint between neighboring flanges runs parallel to the span.",
      "look": "Follow one rib to a sidewall, then trace the seam separating it from its neighbor. Which line repeats?",
      "source": "section.jpg · interior 1.jpg"
    },
    {
      "title": "One outer profile, two interior sections",
      "body": "The same rectangular envelope encloses a tall shop floor and the stacked office and teaching rooms. The glazed north and south ends interrupt the opaque ribbed sides and expose the section.",
      "look": "Look along the long axis. Identify where the interior height changes and whether that change alters the roof line.",
      "source": "south facads.jpg · plan 1.jpg · section.jpg"
    },
    {
      "title": "Separate bearing and skin in a model",
      "body": "Make a wall–roof–wall strip with folded card for the Pi sections. Add a removable insulation layer and outer skin on one strip. Removing the skin should leave the spanning members legible.",
      "look": "Locate the eaves bearing before assembling adjacent strips. The model shows an interface envelope, not a specified connector.",
      "source": "TU project brochure, §4.1 · thermal 1.jpg"
    }
  ],
  "focus": {
    "bay": [
      6,
      0,
      6,
      12
    ],
    "joint": [
      18,
      9.55,
      10.72,
      2.7
    ]
  },
  "callouts": [
    {
      "chapter": 0,
      "at": [
        -9.6,
        0,
        6.91
      ],
      "title": "End of office decks",
      "body": "The deck ends while the outer shell continues."
    },
    {
      "chapter": 1,
      "at": [
        18,
        7.6,
        11.43
      ],
      "title": "Outer active panel",
      "body": "This thin layer carries capillary mats above the insulation."
    },
    {
      "chapter": 2,
      "at": [
        6,
        0,
        11.22
      ],
      "title": "Transverse Pi strip",
      "body": "Find the second stem within the same flange width."
    },
    {
      "chapter": 3,
      "at": [
        6.74,
        9.8,
        10.32
      ],
      "title": "Long bearing line",
      "body": "Ribs deliver roof reactions to successive wall strips."
    },
    {
      "chapter": 4,
      "at": [
        19.9,
        0,
        8.2
      ],
      "title": "Glazed production end",
      "body": "The central factory door interrupts the folded lower glazing. The upper glazing follows the shallow gable."
    },
    {
      "chapter": 5,
      "at": [
        18,
        9.6,
        10.6
      ],
      "title": "Roof-to-wall seat",
      "body": "Locate contact before adding the outer insulation and skin."
    }
  ],
  "references": [
    {
      "title": "Original studio precedent packet",
      "url": "https://drive.google.com/drive/folders/1Q5jVrFnVsBGDXdhrmF56wPrc8sm0Jt2D"
    },
    {
      "title": "TU Darmstadt · ETA Factory project brochure",
      "url": "https://www.ptw.tu-darmstadt.de/media/fachgebietptw/dokumente_3/wissenssammlung_ptw/buecher_und_broschueren_1/ETA_Broschuere_en.pdf"
    },
    {
      "title": "DUCON · thermally active cladding",
      "url": "https://ducon.eu/en/projects/eta-fabrik-darmstadt-energiefassade"
    }
  ],
build(g){
const eave = 10.55, rise = .67, end = 19.5;
 const roof = y => eave + rise * (1 - Math.abs(y)/10);
 // Vertical end cuts keep rib soffits and bearing pads registered in plan.
 function roofStrip(x,width,a,b,offset,depth,role,name,stage) {
   const section=y=>[[x-width/2,y,roof(y)+offset-depth],[x+width/2,y,roof(y)+offset-depth],
     [x+width/2,y,roof(y)+offset],[x-width/2,y,roof(y)+offset]];
   g.mesh([...section(a),...section(b)],[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],role,name,stage,{closed:true});
 }
 // Long section 4 puts the north basement end beyond the office decks and records two local pits under the machinery.
 const xp=[-20,-.25,1.68,7.32,9.30,20],pitWidth=2.8;
 for(let i=0;i<5;i++){
   const a=xp[i],b=xp[i+1],x=(a+b)/2;
   if(i!==1&&i!==3)g.box([x,0,-.13],[b-a,20,.26],'plate','Production ground slab',1);
   else{
     for(const side of [-1,1]){
       g.box([x,side*(10+pitWidth/2)/2,-.13],[b-a,10-pitWidth/2,.26],'plate','Production ground slab',1);
       g.box([x,side*pitWidth/2,-.76],[b-a,.17,1.52],'core','Machine floor recess / perimeter wall',1);
     }
     for(const end of [a,b])g.box([end,0,-.76],[.17,pitWidth-.17,1.52],'core','Machine floor recess / end wall',1);
     g.box([x,0,-1.48],[b-a,pitWidth,.19],'plate','Machine floor recess / base',1);
   }
 }
 const north=-19.63,south=-7.23,base=-3.02;
 g.box([(north+south)/2,0,base],[south-north,19.52,.26],'plate','Plant basement slab',1);
 for(const x of [north,south])g.box([x,0,(base-.14)/2],[.26,19.52,-base-.14],'core','North basement end retaining wall',1);
 for(const y of [-9.63,9.63])g.box([(north+south)/2,y,(base-.14)/2],[south-north-.26,.26,-base-.14],'core','North basement side retaining wall',1);
 for(let i=0;i<13;i++)for(const y of [-9.8,9.8]){
   const a=i===0?-20:-19.5+i*3,b=i===12?20:-16.5+i*3;
   g.box([(a+b)/2,y,-.30],[b-a,.7,.6],'support','Long wall footing',1);
 }
 for(let i=0;i<13;i++){
   const x=-18+i*3;
   for(const side of [-1,1]){
     const y=side*9.8;
     const bearingTop=roof(9.8)-.52, bearingDepth=.08, ribHeight=bearingTop-bearingDepth;
     for(const dx of [-.74,.74]){
       g.box([x+dx,y-side*.09,ribHeight/2],[.20,.54,ribHeight],'support','Pi wall rib',1);
       roofStrip(x+dx,.20,y,0,.06,.58,'primary','Transverse Pi roof rib',2);
       g.box([x+dx,y-side*.09,bearingTop-bearingDepth/2],[.22,.54,bearingDepth],'joint','Wall-to-roof bearing zone',2);
     }
     const outer=y+side*.24;
     // The high-level lights lie between the ribs. The flange still closes the wall below them.
     if(i>=2&&i<10){
       if(i===2&&side===-1){
         for(const dx of [-1.04,1.04])g.box([x+dx,outer,1.09],[.91,.12,2.18],'plate','Structural wall flange at side entrance',3);
         g.box([x,outer,5.19],[2.99,.12,6.02],'plate','Structural wall flange above side entrance',3);
       }else g.box([x,outer,4.10],[2.99,.12,8.20],'plate','Structural wall flange',3);
       for(const dx of [-1.02,1.02])g.box([x+dx,outer,9.32],[.95,.12,2.24],'plate','Structural wall flange',3);
       g.box([x,outer,10.46],[1.10,.12,.24],'plate','Structural wall flange',3);
     }else g.box([x,outer,5.25],[2.99,.12,10.50],'plate','Structural wall flange',3);
     if([4,6,8].includes(i)){
       roofStrip(x,2.99,side*1.12,side*10,.18,.12,'plate','Pi roof flange',3);
       for(const dx of [-1.03,1.03])roofStrip(x+dx,.93,0,side*1.12,.18,.12,'plate','Pi roof flange',3);
     }else roofStrip(x,2.99,0,side*10,.18,.12,'plate','Pi roof flange',3);
   }
   if(i===12){
     roofStrip(x,2.99,5.6,10,.53,.35,'secondary','Insulation sample',4);
     roofStrip(x,2.99,5.6,10,.58,.05,'plate','Thermally active outer concrete panel',4);
   }
 }
 // Project engineer’s axial photograph distinguishes the flat upper lights, central door and six folded lower glazing bays.
 const x=end+.12,sill=.12,foldTop=sill+3.5,foldMid=(sill+foldTop)/2,doorHead=6.55,halfDoor=2.46;
 for(const side of [-1,1]){
   for(let j=0;j<3;j++){
     const a=side*(halfDoor+j*2.4),b=a+side*2.4;
     const c=a+side*.60,d=b-side*.60;
     // The 1:50 section puts the furthest facet at midheight. The sill and head sit on the same facade plane.
     const ridgeC=[x+.49,c,foldMid],ridgeD=[x+.49,d,foldMid];
     for(const [yy,ridge] of [[a,ridgeC],[b,ridgeD]]){
       g.beam([x,yy,sill],ridge,.073,.09,'secondary','South folded glazing lower facet rail',3);
       g.beam(ridge,[x,yy,foldTop],.073,.09,'secondary','South folded glazing upper facet rail',3);
     }
     g.beam(ridgeC,ridgeD,.075,.09,'secondary','South folded glazing projecting middle rail',3);
     g.beam([x,a,sill],[x,b,sill],.09,.11,'secondary','South folded glazing sill',3);
     g.beam([x,a,foldTop],[x,b,foldTop],.09,.11,'secondary','South glazing transom',3);
     if(j>0)g.beam([x,a,sill],[x,a,doorHead],.10,.12,'secondary','South display-bay jamb',3);
   }
   g.beam([x,side*9.66,sill],[x,side*9.66,roof(9.66)-.17],.13,.16,'secondary','South gable jamb',3);
   g.beam([x,side*halfDoor,0],[x,side*halfDoor,doorHead],.16,.16,'secondary','South production-door jamb',3);
   g.beam([x,0,roof(0)-.18],[x,side*9.66,roof(9.66)-.18],.16,.18,'secondary','South gable head',3);
 }
 for(let j=-3;j<=3;j++){
   const y=j*2.415;
   g.beam([x,y,doorHead],[x,y,roof(y)-.17],.10,.12,'secondary','South upper-light mullion',3);
 }
 g.beam([x,-9.66,doorHead],[x,9.66,doorHead],.16,.18,'secondary','South upper glazing transom and door head',3);
 // Fig. II.8-13, project report: welded ladders behind the glazing, linked across the delivery opening.
 const steelX=end-.14, doorSill=doorHead-1.84;
 const steelYs=[-9.66,-7.245,-4.83,-2.415,2.415,4.83,7.245,9.66];
 for(const yy of steelYs)g.box([steelX,yy,(roof(yy)-.22)/2],[.30,.10,roof(yy)-.22],'brace','South gable steel ladder upright',2);
 for(let k=1;k<steelYs.length;k++){
   const a=steelYs[k-1],b=steelYs[k];
   for(const z of k===4?[doorHead,doorSill]:[foldTop,doorHead])
     g.box([steelX,(a+b)/2,z],[.20,b-a-.10,.10],'brace',k===4?'South door truss chord':'South gable steel ladder crossbar',2);
 }
 const trussWidth=steelYs[4]-steelYs[3]-.10;
 for(let i=0;i<4;i++){
   const a=steelYs[3]+.05+i*trussWidth/4,b=a+trussWidth/4;
   const za=i%2===0?doorHead-.05:doorSill+.05,zb=i%2===0?doorSill+.05:doorHead-.05;
   g.beam([steelX,a,za],[steelX,b,zb],.075,.075,'brace','South door truss diagonal',2);
 }
 // The north entrance has opaque infill and glazing on three bands, unlike the folded industrial front.
 for(const z of [3.52,6.91])g.beam([-end,-9.65,z],[-end,9.65,z],.11,.14,'secondary','North office facade transom',3);
 // North elevation viewed from outside: the dark infill changes position at each floor.
 const bands=[[0,3.52,[[.122,.183],[.369,.428],[.623,.683],[.748,.998]]],
              [3.52,6.91,[[.185,.247],[.370,.496],[.623,.684],[.810,.867]]],
              [6.91,null,[[.122,.185],[.312,.370],[.499,.622],[.750,.807],[.936,.998]]]];
 for(const [bottom,level,opaque] of bands){
   for(const [u,v] of opaque){
     const ya=9.65-19.3*u,yb=9.65-19.3*v;
     const top=y=>level===null?roof(y)-.20:level;
     g.face([[-end,ya,bottom+.08],[-end,yb,bottom+.08],[-end,yb,top(yb)-.06],[-end,ya,top(ya)-.06]],'plate','Opaque infill at north office facade',4);
     for(const yy of [ya,yb])g.beam([-end,yy,bottom],[-end,yy,top(yy)],.076,.105,'secondary','North office facade mullion',3);
   }
 }
 // Plan 1:500 distinguishes the stair beside the side entrance and a separate lift at the foyer.
 for(const [z,edge] of [[3.52,-9.75],[6.91,-9.6]]){
   for(const [xa,xb,ya,yb] of [[-19.5,-12.56,-9.6,9.6],[-12.56,edge,-9.6,-8.06],[-12.56,edge,-4.03,-1.92],[-12.56,-10.80,-.13,9.6],[-10.80,edge,-1.92,9.6]]){
     g.box([(xa+xb)/2,(ya+yb)/2,z],[xb-xa,yb-ya,.22],'secondary','North teaching and office floor',3);
   }
 }
 for(const [low,high] of [[0,3.52],[3.52,6.91]]){
   const mid=(low+high)/2;
   for(const [xx,a,b,za,zb] of [[-10.47,-8.24,-4.87,low,mid],[-11.88,-4.87,-8.24,mid,high]]){
     g.beam([xx,a,za-.09],[xx,b,zb-.09],1.24,.17,'secondary','North stair flight at side entrance',3);
   }
   g.box([-11.17,-4.46,mid-.08],[2.66,.87,.16],'secondary','North stair half landing',3);
 }
 for(const x of [-12.55,-10.8])g.box([x,-1.02,3.49],[.14,1.79,6.98],'core','Lift shaft beside foyer',1);
 g.box([-11.675,-1.92,3.49],[1.89,.14,6.98],'core','Lift shaft beside foyer',1);
 // The foyer passes between the ground-floor seminar room and the stair enclosure.
 for(const [a,b] of [[-19.45,-17.02],[-14.75,-9.68]])g.box([(a+b)/2,.00,1.66],[b-a,.13,3.32],'secondary','Seminar-room wall flanking double entrance',4);
 for(const [a,b] of [[-9.60,-2.18],[.00,9.60]])g.box([-9.68,(a+b)/2,1.66],[.14,b-a,3.32],'secondary','North rooms beside production hall',4);
 for(const x of [-end,-10])for(const y of [-8,0,8]){
   if(x===-10&&y===-8)continue;
   g.box([x,y,3.4],[.28,.35,6.8],'support','North block support, diagrammatic',1);
 }
 g.zone([5,0,4.9],[28.4,18.8,9.55],'High production hall');
 for(const [z,edge] of [[1.6,-9.75],[5.15,-9.75],[8.6,-9.6]])g.zone([(-19.5+edge)/2,0,z],[edge+19.15,18.8,2.85],'North office and teaching floor');
 g.zone([-13.43,0,-1.5],[11.8,18.8,2.55],'Basement plant');
}
};
