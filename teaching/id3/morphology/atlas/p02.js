window.ATLAS[2] = {
  "name": "Cantonal School Limmattal Extension",
  "architect": "PENZISBETTINI Architects",
  "location": "Urdorf, Switzerland",
  "summary": "Two additions use concrete in different ways. Repeated precast frames free the science wing for rearrangement. A storey-deep wall makes it possible to stack two sports halls and an auditorium.",
  "scaleNote": "The canton specifies a 2.40 m science-wing partition grid. Fifteen repeats give a 36 m grid run. In Wing E the structural floor and the precast ribs follow items 4 and 2 of the architect’s exploded drawing. In Wing F the upper sports-floor ribs rest on longitudinal girders carried by the auditorium wall. The floor edges, member depths and bearing faces are schematic. The 2019 sections give 3.55 m storeys in E and playing levels of −9.71 m and +8.64 m in F.",
  "sourceNotes": [
    "The architects’ Axo_E and Axo_F distinguish a beam-and-column kit from a deep transfer wall.",
    "The F section places its auditorium between the sports volumes. The ground-level foyer connects to the new Platzhof."
  ],
  "material": "Precast concrete",
  "chapters": [
    {
      "title": "Two wings and a shared entrance",
      "body": "E places collections near the occupied center of each science floor. F gives the auditorium and music rooms access from the shared forecourt. The two sports halls occupy the volumes above and below.",
      "look": "Read the two buildings in section. Where does a single storey need to clear the width of a whole hall?",
      "source": "1 Limmattal School_PENZISBETTINI.docx · 260715_Schnitt_Trakt_F"
    },
    {
      "title": "Where the science wing takes force",
      "body": "In the science wing, the floor plate spans the short distance between adjacent precast ribs. Each rib bears on a facade post at one end and a longitudinal beam at the other. That beam rests on the shoulders of the inner columns. The cast-in-place end walls brace the wing.",
      "look": "In the exploded drawing of Wing E, find the floor marked 4 and the ribs marked 2. In the construction photograph, locate the beam below the ribs and the seat cast into the column.",
      "source": "250311_Axo_E__PENZISBETTINI.jpg · architects’ course note"
    },
    {
      "title": "Teaching bay and transfer bay",
      "body": "In E, ribs run inward from the facades on either side of a central service distribution zone. In F, the auditorium sidewall works as a deep girder supported at the facades, enabling a clear hall below.",
      "look": "Compare the depth available for a typical rib with the height of the wall beside the auditorium.",
      "source": "250311_Axo_E and 250311_Axo_F · 260715_Schnitt_Trakt_F"
    },
    {
      "title": "Repeat, brace, transfer",
      "body": "Rows of science bays terminate against the end walls. The sports wing collects loads at the stacked auditorium wall and redirects them to the outer supports. Repeating the E grid into F would introduce posts in the playing area.",
      "look": "Trace both load paths downward and mark the first point at which they differ.",
      "source": "250311_Axo_F__PENZISBETTINI.jpg · 260715_Grundriss_Trakt_E"
    },
    {
      "title": "Height follows the occupied section",
      "body": "Four science levels fit a regular block. Two double sports halls and the auditorium make Wing F the taller marker at the tram stop. The auditorium’s independent timber lining helps separate simultaneous activities acoustically.",
      "look": "Hide the plates. Can you find the acoustic room inside the structural storey in F?",
      "source": "260715_Schnitt_Trakt_F and Trakt_E · architects’ course note"
    },
    {
      "title": "Build one fragment from each wing",
      "body": "Model E with end walls, repeated column–rib assemblies and a removable strip for services. For F, span a deep card wall between two ends before placing a floor against it. Leave the lower hall clear.",
      "look": "Try removing an E partition and then the F transfer wall. Compare what still has support.",
      "source": "250311_Axo_E and 250311_Axo_F · side panels.jpg"
    }
  ],
  "focus": {
    "bay": [
      -15,
      0,
      3,
      20
    ],
    "joint": [
      31.61,
      64.25,
      0,
      6
    ]
  },
  "callouts": [
    {
      "chapter": 0,
      "at": [
        39.53,
        48.4,
        -5
      ],
      "title": "Lower sports hall",
      "body": "The transfer keeps its playing floor free."
    },
    {
      "chapter": 1,
      "at": [
        -33,
        4.9,
        7
      ],
      "title": "End-wall bracing",
      "body": "Cast in place and distinct from the repeated ribs."
    },
    {
      "chapter": 2,
      "at": [
        -16.27,
        10,
        6.9
      ],
      "title": "Science-wing rib",
      "body": "Its neighbor repeats along the teaching wing."
    },
    {
      "chapter": 3,
      "at": [
        31.61,
        64.25,
        -0.1
      ],
      "title": "Transfer bearing",
      "body": "The auditorium wall reaches the facade here."
    },
    {
      "chapter": 4,
      "at": [
        39.53,
        48.4,
        4
      ],
      "title": "Room within a room",
      "body": "A separate lining encloses the auditorium."
    },
    {
      "chapter": 5,
      "at": [
        -16.2,
        4.8,
        6.51
      ],
      "title": "Rib on the interior bearer",
      "body": "This rib seats on the bearer between two posts. Its inner tip projects toward the central service zone."
    }
  ],
  "references": [
    {
      "title": "Original studio precedent packet",
      "url": "https://drive.google.com/drive/folders/1hpQwmW1doFAkLSlXGFHdIvL4w3Uu3ImV"
    },
    {
      "title": "Lüchinger + Meyer · project description",
      "url": "https://lmp-ing.ch/en/project/erweiterungsbauten-kantonsschule-limmattal-urdorf/"
    },
    {
      "title": "Architects’ descriptions and original drawings",
      "url": "https://afasiaarchzine.com/2026/06/penzisbettini-cantonal-school-limmattal-extension-urdorf/"
    }
  ],
build(g){
 // Wing E is registered to the 20 m scale bar. Its 15 perimeter intervals define the local x direction.
 const left=-33,pitch=2.40,length=15*pitch,room=15.3,inner=4.8,height=3.55;
 const xs=Array.from({length:16},(_,i)=>left+i*pitch);
 // Photo of the bare science floor: a continuous inner post has two integral corbels.
 // The notched ends of the longitudinal beams sit on them below the transverse ribs.
 const halfPost=.195, projection=.225, shoulder=halfPost+projection;
 function extrude(low,high,role,name,stage){
   const n=low.length,ring=Array.from({length:n},(_,i)=>i);
   const delta=high[0].map((v,i)=>v-low[0][i]);
   const normal=[0,0,0];
   for(let i=0;i<n;i++){
     const a=low[i],b=low[(i+1)%n];
     for(let j=0;j<3;j++)normal[j]+=a[(j+1)%3]*b[(j+2)%3]-a[(j+2)%3]*b[(j+1)%3];
   }
   if(normal.reduce((dot,v,i)=>dot+v*delta[i],0)<0)ring.reverse();
   const sides=ring.map((a,i)=>{const b=ring[(i+1)%n];return [a,b,b+n,a+n];});
   g.mesh([...low,...high],[[...ring].reverse(),ring.map(i=>i+n),...sides],role,name,stage);
 }
 function profile(section,y,role,name,stage){
   const side=d=>section.map(([x,z])=>[x,y+d,z]);
   extrude(side(-.20),side(.20),role,name,stage);
 }
 function corbelPost(x,y,z){
   const base=z-height,soffit=z-1.13,seat=z-.87;
   const outline=[[-halfPost,base],[halfPost,base],[halfPost,soffit],[shoulder,soffit],
     [shoulder,seat],[halfPost,seat],[halfPost,z],[-halfPost,z],[-halfPost,seat],
     [-shoulder,seat],[-shoulder,soffit],[-halfPost,soffit]];
   profile(outline.map(([a,h])=>[x+a,h]),y,'support','E / precast inner column',1);
 }
 function bearer(a,b,y,z,postAtLeft,postAtRight){
   const leftFace=a+(postAtLeft?halfPost:.18),rightFace=b-(postAtRight?halfPost:.18);
   const soffit=z-1.13,seat=z-.87,top=z-.59;
   const outline=postAtLeft?[[leftFace,seat],[a+shoulder,seat],[a+shoulder,soffit]]:[[leftFace,soffit]];
   if(postAtRight)outline.push([b-shoulder,soffit],[b-shoulder,seat],[rightFace,seat]);
   else outline.push([rightFace,soffit]);
   outline.push([rightFace,top],[leftFace,top]);
   profile(outline,y,'primary','E / inner longitudinal bearer',2);
 }
 function floorStrip(x,side,z,depth,direction,aroundPost,name){
   const half=(pitch-.014)/2;
   const outline=[[-half,0]];
   if(aroundPost)outline.push([-halfPost,0],[-halfPost,.20],[halfPost,.20],[halfPost,0]);
   outline.push([half,0],[half,depth],[-half,depth]);
   const face=h=>outline.map(([a,b])=>[x+a,side*(inner+direction*b),h]);
   extrude(face(z-.09),face(z),'plate',name,4);
 }
 for(const x of [left,left+length]){
   for(const [ya,yb] of [[-15.5,-11.9],[-6.9,-1.65],[1.75,6.9],[11.85,15.5]]){
     g.box([x,(ya+yb)/2,5.325],[.36,yb-ya,17.75],'core','E / cast-in-place bracing end wall',1);
   }
 }
 g.box([-15,0,-3.70],[length,2*room,.30],'plate','E / basement floor',1);
 g.box([-15,0,-.11],[length,2*room,.22],'plate','E / entry floor',1);
 for(const y of [-room,room])g.box([-15,y,-1.78],[length,.35,3.55],'core','E / basement retaining wall',1);
 for(let f=0;f<4;f++){
   const z=(f+1)*height, rib=z-.34;
   for(let i=0;i<xs.length;i++){
     const x=xs[i];
     for(const side of [-1,1]){
       if(i>0&&i<15)g.box([x,side*room,z-(height+.59)/2],[.30,.42,height-.59],'support','E / precast outer column',1);
       // The 1:200 plan offsets the eight inner posts by half the perimeter module.
       if(i%2===0)corbelPost(x+pitch/2,side*inner,z);
       // The architect's system section shows each rib projecting beyond its inner bearer toward services.
       const end=inner-1.52;
       const ribRuns=i===0||i===15?[[6.9,side===1?11.85:11.9]]:[[end,room]];
       for(const [a,b] of ribRuns)g.box([x,side*(b+a)/2,rib],[.27,b-a,.50],'secondary','E / precast rib',2);
       if(i<15){
         floorStrip(x+pitch/2,side,z,1.52,-1,i%2===0,'E / floor plate above projecting ribs');
         floorStrip(x+pitch/2,side,z,room-inner,1,i%2===0,'E / outer classroom deck');
       }
       if(i%2===0){
         const a=x+pitch/2,b=i===14?left+length:a+2*pitch;
         bearer(a,b,side*inner,z,true,i!==14);
         if(i===0)bearer(left,a,side*inner,z,false,true);
       }
     }
     if(i===15)continue;
     // The two marks in the central band have different functions. The teaching floors open around
     // the paired stair at one end and a smaller lift in the enclosed service block at the other.
     const holes=f<3?[[-30.05,-25.00,-2.62,2.62],[-3.70,-2.12,-2.52,-.14]]:[];
     const stops=[x,x+pitch,...holes.flatMap(h=>[h[0],h[1]]).filter(v=>x<v&&v<x+pitch)].sort((a,b)=>a-b);
     for(let j=1;j<stops.length;j++){
       const a=stops[j-1],b=stops[j],cx=(a+b)/2,voidAt=holes.find(h=>h[0]<cx&&cx<h[1]);
       const lands=voidAt?[[-3.28,voidAt[2]],[voidAt[3],3.28]]:[[-3.28,3.28]];
       for(const [ya,yb] of lands)g.box([cx,(ya+yb)/2,z-.06],[b-a-.012,yb-ya,.12],'secondary',voidAt?'E / circulation alongside central openings':'E / central distribution strip',3);
     }
   }
   if(f<3){
     const low=z-height,mid=z-height/2;
     for(const [y,a,b,za,zb] of [[-1.33,-24.84,-29.16,low,mid],[1.33,-29.16,-24.84,mid,z]]){
       g.beam([a,y,za-.085],[b,y,zb-.085],2.39,.17,'secondary','E / science-wing stair flight',3);
     }
     g.box([-29.575,0,mid-.09],[.95,5.14,.18],'secondary','E / stair half landing',3);
   }
   for(const y of [-2.64,2.64])g.box([-3.80,y,z-height/2],[7.70,.12,height],'secondary','E / service room enclosure',4);
   for(const x of [-3.70,-2.12])g.box([x,-1.33,z-height/2],[.13,2.38,height],'core','E / lift shaft side',1);
   for(const side of [-1,1])g.zone([-15,side*(room+inner)/2,z-height/2],[length-.4,10.0,3.04],'Science teaching rooms');
   g.zone([-15,0,z-height/2],[32,3.7,3.04],'Collections and distribution');
 }
 for(const y of [-4.8,4.8])g.box([-15,y,16.4],[21,.25,4.4],'core','E / central roof plant enclosure',4);
 for(const x of [-25.5,-4.5])g.box([x,0,16.4],[.25,9.6,4.4],'core','E / central roof plant enclosure',4);
 g.box([-15,0,18.53],[21.3,9.9,.16],'plate','E / raised plant roof',4);
 // Wing F has its own orientation on the campus, and its hall floor lies almost ten metres below the entry.
 const angle=-44*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
 const point=([x,y,z])=>[43+c*x-s*y,52+s*x+c*y,z];
 const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
 function block(x,y,z,w,d,h,role,name,stage){
   const pts=[-1,1].flatMap(k=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>point([x+a*w/2,y+b*d/2,z+k*h/2])));
   g.mesh(pts,faces,role,name,stage,{closed:true});
 }
 const X=16.7,Y=19.3,service=9.1,low=-9.71,upper=8.64,top=18.00;
 const floorDepth=.14,ribDepth=.36,girderDepth=.80,wallHead=upper-floorDepth-ribDepth-girderDepth;
 block(0,0,low-.18,2*X,2*Y,.36,'plate','F / lower sports floor',1);
 for(const x of [-X,X])for(let i=0;i<=7;i++){
   const y=-Y+i*(2*Y/7);block(x,y,(top+low)/2,.52,.50,top-low,'support','F / perimeter sports-hall column',1);
 }
 for(const y of [-Y,service,Y])for(let i=1;i<8;i++)block(-X+i*2*X/8,y,(top+low)/2,.41,.49,top-low,'support','F / sports hall edge column',1);
 for(const y of [.9]){
   block(0,y,wallHead/2,2*X,.48,wallHead,'primary','F / auditorium transfer wall',2);
   for(const x of [-X,X]){
     // The deep wall in the architect’s assembly drawing bears at each outer elevation.
     block(x,y,-.15,.70,.74,.30,'joint','F / transfer wall bearing',2);
     block(x,y,(low-.30)/2,.55,.62,-.30-low,'support','F / facade support beneath transfer wall',1);
   }
 }
 for(const z of [0,upper,top]){
   // In the middle tier one facade-to-facade auditorium wall meets the longitudinal sports-floor girders at right angles.
   if(z===upper){
     for(const x of [-X/2,0,X/2])block(x,0,z-floorDepth-ribDepth-girderDepth/2,.48,2*Y,girderDepth,'primary','F / longitudinal sports-floor girder crossing auditorium wall',2);
     for(let i=0;i<=8;i++)block(0,-Y+i*2*Y/8,z-floorDepth-ribDepth/2,2*X,.30,ribDepth,'secondary','F / sports-floor rib on longitudinal girders',3);
   }else for(let i=0;i<=8;i++)block(-X+i*X/4,-5.10,z-.49,.43,28.4,.70,'primary','F / hall floor or roof member',3);
   const onRibs=z===upper;
   block(0,-5.1,z-.07,2*X,28.4,.14,'plate',onRibs?'F / upper sports-floor slab on ribs':'F / clear-hall deck on main frames',4);
   block(0,(service+Y)/2,z-.07,2*X,Y-service,.14,'plate',onRibs?'F / upper service strip on ribs':'F / support strip deck',4);
 }
 for(const z of [-4.8,4.1,13.02])block(0,(service+Y)/2,z-.07,2*X,Y-service,.18,'plate','F / intermediate floors in service strip',3);
 for(const y of [-18.9,.6])block(0,y,3.67,2*X-.65,.12,7.28,'secondary','F / independent auditorium lining',4);
 for(const [z,h,name] of [[(low-.7)/2,8.89,'Lower double sports hall'],[(upper+top-.7)/2,8.26,'Upper double sports hall']])block(0,-5.1,z,2*X-.75,27.4,h,'program',name,4);
 block(0,-9.1,3.85,2*X-.95,18.6,7.45,'program','Auditorium',4);
 block(0,14.2,19.0,9.9,6.3,2.0,'core','F / local roof plant upstand',4);
}
};
