window.ATLAS[6] = {
  "name": "Paustian Furniture Showroom",
  "architect": "Jørn Utzon with Jan and Kim Utzon",
  "location": "Copenhagen, Denmark",
  "summary": "A field of white precast columns holds a pitched roof over a furniture hall. Gallery floors stop inside that field, exposing the full height of selected columns and admitting light down through the interior.",
  "scaleNote": "The horizontal galleries and the displaced ridge follow archive plans and section. The rooflight runs along the ridge between axes D and E. The gallery opening locations follow the plan. The header and trimmer arrangement, local beam seats and member sizes are schematic.",
  "sourceNotes": [
    "construction 1.jpg clearly shows column brackets, independent beams and temporary props. The published roof axonometry records the pitch and secondary members.",
    "The model represents the original retail showroom. Later changes in occupancy are outside this analysis."
  ],
  "material": "Precast concrete",
  "chapters": [
    {
      "title": "A showroom seen across several levels",
      "body": "The central opening connects the furniture displays visually. Floor decks along its edges create low display rooms beside the taller hall, with sight lines from one gallery to another.",
      "look": "In top view, mark the missing floor area. Turn to an oblique view and locate a column that continues through that void.",
      "source": "Utzon_paustian_interior.jpg · 17.jpg · Paustian House_summary.jpg"
    },
    {
      "title": "Columns with seats at different heights",
      "body": "The construction photograph shows continuous precast columns with small projecting floor brackets and enlarged heads. Beams sit at those receiving points. Double-tee units complete areas chosen for floors.",
      "look": "Compare the small bracket at gallery height with the expanded head beneath the roof beam.",
      "source": "construction 1.jpg · DTU, Vestergaard, “Kajplads 24: Utzon building system”"
    },
    {
      "title": "Occupied and open variants of one bay",
      "body": "A typical column bay can carry a floor deck. Where the deck stops, the same grid continues upward around a taller room. An edge bay exposes the frame outside the enclosed display space.",
      "look": "Find a filled gallery bay, the adjacent atrium bay and a perimeter bay. Which members survive in all three?",
      "source": "Utzon_paustian_interior.jpg · Utzon,_paustian_forest_of_columns_(1985-87).jpg"
    },
    {
      "title": "Frames run through the showroom",
      "body": "Closely spaced members on the pitched roof span between longitudinal beams. At the flared column heads, triangular concrete gussets connect the columns and beams into rigid frames along the building. The double-tee gallery floors bear on a separate set of beams below.",
      "look": "Locate a triangular column head in the erection photograph. Follow the connected roof beam into the next bay, then turn to the smaller members on the roof slope.",
      "source": "PAUSTIAN-MOEBELHUS_122_013_2800.jpg · construction 1.jpg"
    },
    {
      "title": "The roof gives the column field a direction",
      "body": "Different column heights set a sloping roof above the showroom. The raised longitudinal rooflight occupies the interval between D and E. The extended row of columns forms a waterfront colonnade.",
      "look": "Compare the roof drawing with the oblique exterior photograph. Which side of the building makes the grid most legible from the quay?",
      "source": "PAUSTIAN-MOEBELHUS_122_012_2800.jpg · 1.jpg · 122_013 roof axonometry"
    },
    {
      "title": "Erect the frame before filling the galleries",
      "body": "In the course construction photograph, tall columns stand on temporary props while horizontal beams are being placed. A study model can reproduce this sequence with braced posts, detachable beams and removable mezzanine strips.",
      "look": "Zoom to a column at gallery height. Identify the bracket that must already exist when the beam arrives.",
      "source": "construction 1.jpg · Utzon_paustian_interior.jpg"
    }
  ],
  "focus": {
    "bay": [
      0,
      -1.5,
      6.6,
      8
    ],
    "joint": [
      -3,
      6,
      12.18,
      2.5
    ]
  },
  "callouts": [
    {
      "chapter": 0,
      "at": [
        0,
        12,
        4.4
      ],
      "title": "Showroom void",
      "body": "Visitors can look between the galleries around this open space."
    },
    {
      "chapter": 1,
      "at": [
        -3,
        6,
        12.18
      ],
      "title": "Flared column head",
      "body": "The widened head receives the long roof beam."
    },
    {
      "chapter": 2,
      "at": [
        0,
        3.65,
        3.47
      ],
      "title": "Filled gallery bay",
      "body": "The deck stops at the next open bay."
    },
    {
      "chapter": 3,
      "at": [
        -3,
        -6,
        9.3
      ],
      "title": "Beam line",
      "body": "Follow it along successive columns."
    },
    {
      "chapter": 4,
      "at": [
        3,
        4.5,
        14.07
      ],
      "title": "Raised daylight strip",
      "body": "A break in the secondary roof members admits light."
    },
    {
      "chapter": 5,
      "at": [
        -9,
        6,
        6.45
      ],
      "title": "Gallery bracket",
      "body": "The precast support is present before the floor beam arrives."
    }
  ],
  "references": [
    {
      "title": "Original studio precedent packet",
      "url": "https://drive.google.com/drive/folders/1ii5ysEExEMwa4Bgim9E_z8ct21J7meY-"
    },
    {
      "title": "DTU · Vestergaard, precast systems and the Paustian frame",
      "url": "https://backend.orbit.dtu.dk/ws/files/426959289/PhD_Thesis_Sara_Sofie_Vestergaard.pdf"
    },
    {
      "title": "cBrain · photographs of the Utzon House interior",
      "url": "https://content.cbrain.com/mkt/cBrain_Annual_Report_2023.pdf"
    }
  ],
build(g){
// A–K in section run across the roof. The transverse A–D slope is shorter than E–K.
 const unit=3, ridgeA=3, ridgeB=6;
 const h=y=>y<=ridgeA?9.3+(y+6)*.32:y<ridgeB?12.18:12.18-(y-ridgeB)*.32;
 const xgrid=[-15,-9,-3,3,9,15], ygrid=[-6,-3,0,3,6,12,18,24];
 // Pillar locations from the two gallery plans; dense facade positions and open interior bays remain distinct.
 const columns=new Map();
 const addColumn=(x,y)=>columns.set(x+'|'+y,[x,y]);
 for(const y of ygrid){
   const xs=y===-3?[-15,-12,-9,-6,-3,0,3,6,9,12,15]:y===-6?[-15,-12,-9,-6,-3,0,3,6,9,12,15]:y===12?[-15,-9,3,9,15]:[-15,-9,-3,3,9,15];
   for(const x of xs)addColumn(x,y);
 }
 g.box([0,9,-.13],[30.6,30.6,.26],'plate','Showroom ground slab',1);
 for(const [x,y] of columns.values()){
   const z=h(y);
   g.box([x,y,z/2],[.37,.47,z],'support','Continuous precast column',1);
   // The archive waterfront elevation shows broad diagonal heads at alternate facade stations.
   const principalWaterfront=y!==-6||((x+15)/3)%2===0;
   for(const side of principalWaterfront?[-1,1]:[]){
     const base=[x,y,z-1.05],tip=[x+side*.64,y,z-.04];
     const pts=[-.22,.22].flatMap(f=>[[base[0],y+f,base[2]],[tip[0],y+f,tip[2]],[x,y+f,tip[2]]]);
     const fs=[[0,1,2],[5,4,3],[0,3,4,1],[1,4,5,2],[2,5,3,0]];
     if(g.mesh)g.mesh(pts,fs,'support','Flared precast column head',1,{closed:true});
     else for(const face of fs)g.face(face.map(i=>pts[i]),'support','Flared precast column head',1);
   }
   g.box([x,y,z+.02],[principalWaterfront?1.2:.39,.50,.18],'joint','Roof beam seat',2);
 }
 for(const y of ygrid){
   const row=[...columns.values()].filter(p=>p[1]===y).map(p=>p[0]).sort((a,b)=>a-b);
   // Some intermediate lines marked in the plan carry floors only, not a primary roof beam through the void.
   if(row.length<3)continue;
   for(let i=0;i<row.length-1;i++){
     const a=row[i],b=row[i+1];
     g.box([(a+b)/2,y,h(y)+.18],[b-a,.41,.42],'primary','Long beam on column capitals',2);
   }
 }
 const roofLines=ygrid;
 for(let x=-15;x<=15.01;x+=1.2){
   for(let j=0;j<roofLines.length-1;j++){
     const a=roofLines[j],b=roofLines[j+1];
     if(a===3){
       for(const y of [a,b])g.beam([x,y,h(y)+.42],[x,4.5,h(y)+1.89],.12,.15,'secondary','Raised longitudinal rooflight rib',3);
     }else g.beam([x,a,h(a)+.42],[x,b,h(b)+.42],.17,.31,'secondary','Sloping secondary roof member',3);
   }
 }
 // The raised roof over the lantern has its own diagonal glazing grid, visible across the harbour.
 for(let j=0;j<20;j++){
   const a=-15+j*1.5,b=a+1.5;
   for(const y of [3,6])g.beam([a,y,h(y)+.61],[b,4.5,h(y)+1.89],.052,.069,'secondary','Raised rooflight glazing diagonal',4);
 }
 for(const y of [3,6])g.box([0,y,h(y)+.60],[30,.18,.53],'secondary','Rooflight curb',3);
 // Archive transverse section AF_002 and aerial photograph show roof planes extending beyond the end supports.
 for(let i=0;i<xgrid.length-1;i++){
   const a=xgrid[i]-(i===0?.42:0),b=xgrid[i+1]+(i===xgrid.length-2?.42:0);
   for(const [ya,yb] of [[-6.84,3],[6,24.88]]){
     g.face([[a,ya,h(ya)+.60],[b,ya,h(ya)+.60],[b,yb,h(yb)+.60],[a,yb,h(yb)+.60]],'plate','Opaque roof covering to projecting eave',4);
   }
 }
 g.beam([-15.3,4.5,14.07],[15.3,4.5,14.07],.13,.12,'secondary','Rooflight ridge rail',3);
 // AF_004 locates the two public flights in different return wings, offset by one transverse grid line.
 const stairs=[{x:-13.65,width:2.16,start:6,end:12},{x:13.72,width:2.22,start:3,end:9}];
 for(const [floor,z] of [[1,3.47],[2,6.70]]){
   const sections=floor===2?[[-15,15,-3,3],[-15,-9,3,12],[9,15,3,12]]:[[-15,-9,-3,6],[-9,-6,-3,3],[-6,15,-3,6],[-15,-9,6,18],[9,15,6,18],[-9,9,18,24]];
   const beams=new Set(),brackets=new Set();
   for(const [x0,x1,y0,y1] of sections){
     const holes=stairs.filter(s=>s.x+s.width/2>x0&&s.x-s.width/2<x1&&s.start<y1&&s.end+.48>y0);
     function clearRuns(lo,hi,blocked){
       const clipped=blocked.map(([a,b])=>[Math.max(a,lo),Math.min(b,hi)]).filter(([a,b])=>a<b).sort((a,b)=>a[0]-b[0]);
       const runs=[];let cursor=lo;
       for(const [a,b] of clipped){if(a>cursor)runs.push([cursor,a]);cursor=Math.max(cursor,b);}
       if(cursor<hi)runs.push([cursor,hi]);
       return runs;
     }
     for(const y of [y0,y1]){
       // The perimeter notch stops the deck between grid lines. Its edge
       // beams continue to the adjacent existing column on each side.
       const left=floor===1&&y===6&&x0===-6?-9:x0;
       const right=floor===1&&y===3&&x1===-6?-3:x1;
       const poles=[left,...[...columns.values()].filter(([x,yy])=>yy===y&&x>left&&x<right).map(([x])=>x).sort((a,b)=>a-b),right];
       for(let i=1;i<poles.length;i++){
         const a=poles[i-1],b=poles[i],key=y+'|'+a+'|'+b;
         if(beams.has(key))continue;beams.add(key);
         const interrupted=holes.filter(s=>s.start<y&&y<s.end).map(s=>[s.x-s.width/2-(floor===1&&s.x>0?.28:0),s.x+s.width/2]);
         const postCuts=[...columns.values()].filter(([x,yy])=>yy===y&&x>=a&&x<=b).map(([x])=>[x-.185,x+.185]);
         for(const [lo,hi] of clearRuns(a,b,[...interrupted,...postCuts]))g.box([(lo+hi)/2,y,z-.335],[hi-lo,.39,.37],'primary','Gallery floor beam',2);
       }
     }
     for(let x=x0;x<x1-.01;x+=unit){
       const edges=[x,x+unit,...holes.flatMap(s=>[s.x-s.width/2,s.x+s.width/2]).filter(v=>x<v&&v<x+unit)].sort((a,b)=>a-b);
       const occupied=xx=>clearRuns(y0,y1,holes.filter(s=>Math.abs(xx-s.x)<s.width/2).map(s=>[s.start,s.end+.48]));
       for(const dx of [.72,2.28])for(const [a,b] of occupied(x+dx))g.box([x+dx,(a+b)/2,z-.03],[.13,b-a,.24],'secondary','Gallery floor rib',3);
       for(let j=1;j<edges.length;j++){
         const lo=edges[j-1],hi=edges[j],xx=(lo+hi)/2;
         for(const [a,b] of occupied(xx)){
           g.box([xx,(a+b)/2,z+.1375],[hi-lo-.012,b-a,.095],'plate','Gallery deck',4);
           if(hi-lo>.18)g.zone([xx,(a+b)/2,z+1.51],[hi-lo-.06,b-a-.10,2.62],floor===2?'Upper display gallery':'First display gallery');
         }
       }
     }
     for(const [x,y] of columns.values()){
       const key=x+'|'+y;
       if(x<x0||x>x1||y!==y0&&y!==y1||brackets.has(key))continue;
       brackets.add(key);g.box([x,y,z-.63],[.75,.64,.22],'joint','Precast gallery bracket',2);
     }
   }
   // AF_004 registers these two openings. The teaching model places the
   // edge members between existing columns; concealed member sizes are inferred.
   const across=(x0,x1,y)=>g.box([(x0+x1)/2,y,z-.335],[x1-x0,.39,.37],
     'primary','Gallery stair opening header',2);
   if(floor===1){
     across(9.185,14.815,3);
     across(9.185,14.815,12);
     const innerEdge=stairs[1].x-stairs[1].width/2;
     g.box([innerEdge-.14,7.5,z-.335],[.28,9-.39,.37],'primary','Gallery stair edge trimmer',2);
   }else across(-14.815,-9.185,6);
 }
 for(const [za,zb] of [[.02,3.655],[3.655,6.885]])for(const {x,width,start,end} of stairs){
   g.beam([x,start,za-.08],[x,end,zb-.08],width-.12,.16,'secondary','Gallery stair flight',3);
   for(let k=0;k<18;k++){
     const y=start+(end-start)*(k+.5)/18;
     g.box([x,y,za+(zb-za)*(k+1)/18-.085],[width-.12,(end-start)/18,.17],'secondary','Gallery stair riser',3);
   }
   for(const side of [-1,1]){
     const xx=x+side*(width-.18)/2;
     g.beam([xx,start,za+.83],[xx,end,zb+.83],.06,.075,'secondary','Gallery stair rail',4);
     for(const tread of [1,7,13,18]){
       const t=(tread-.5)/18,y=start+(end-start)*t;
       const base=za+(zb-za)*tread/18,top=za+(zb-za)*t+.83;
       g.box([xx,y,(base+top)/2],[.048,.048,top-base],'secondary','Gallery stair guard post',4);
     }
   }
   g.box([x,end+.24,zb-.085],[width,.48,.17],'plate','Gallery stair landing at return wing',4);
 }
 g.zone([0,11.9,5.5],[17.2,11.3,10.3],'Tall furniture hall');
 g.zone([0,2.7,1.5],[29.2,15.9,2.8],'Ground-floor displays');
}
};
