window.ATLAS[9] = {
  "name": "Faculty of Architecture, University of Mendoza",
  "architect": "Enrico Tedeschi",
  "location": "Mendoza, Argentina",
  "material": "Precast concrete",
  "summary": "Two long concrete lattices support transverse floor beams and leave the teaching floors open. The members that look like crossing branches started as tapered, centrifugally cast concrete poles.",
  "scaleNote": "The 2.44 m module, 3.20 m floors and approximately 12.5 m clear depth follow the dimensioned drawings. Cone diameters, panel joints and stair profiles are schematic. The headers at the stair opening show an inferred transfer to the adjacent beam and stair wall.",
  "sourceNotes": [
    "planta_primer_piso.jpg labels the gallery, studios, lecture room, service block and central stair. The final elevation prints the alternating positions of the lattice nodes.",
    "Silvia Alvite identifies SCAC poles, prefabricated prestressed beams and floor units, along with specially designed joints and feet."
  ],
  "references": [
    {
      "title": "Silvia Alvite · Material quality in the architecture of Enrico Tedeschi",
      "url": "https://www.academia.edu/59287128/Cualidad_material_en_la_arquitectura_org%C3%A1nica_El_edificio_para_la_Facultad_de_Arquitectura_de_Mendoza_de_Enrico_Tedeschi"
    },
    {
      "title": "ID3 course drawings and readings",
      "url": "https://drive.google.com/drive/folders/14WvI6SKI5n522tJCQo6rC71bfzBWIkAT"
    }
  ],
  "chapters": [
    {
      "title": "A teaching floor between two screens",
      "body": "The first-floor plan places a lecture room and studios on either side of a hall with a stair and toilets. The long edge gallery connects teaching spaces while the load-bearing lattice stands outside their glazing.",
      "look": "Trace a student’s route from stair to studio. Which boundaries could move within the transverse span?",
      "source": "planta_primer_piso.jpg"
    },
    {
      "title": "Poles, nodes and floor beams",
      "body": "SCAC manufactured the tapered concrete poles using a process developed for lighting columns. Special feet and nodes join them into inclined lines. Transverse precast beams support the floor and roof pieces.",
      "look": "At a facade node, identify two pieces in the facade plane and the member arriving from the room.",
      "source": "AID-FADU-007946.jpg · Alvite, figs. 1 and 8–9"
    },
    {
      "title": "The repeat shifts by half a module",
      "body": "On one level, a transverse beam arrives at a lattice node. At the next, the receiving nodes move horizontally as the diagonals exchange partners. The larger V feet gather the finer pattern near the ground.",
      "look": "Compare one foot with the number of floor-level nodes immediately above it.",
      "source": "PAG._25_-FACHADAS-.jpg · PAG._24_-CORTES-.jpg"
    },
    {
      "title": "Diamonds in elevation, beams in plan",
      "body": "Diagonals form deep lattices along the two long elevations. Alvite links their inclination to the seismic design. Across the building, beams connect opposite support lines and free the classrooms from internal columns.",
      "look": "Rotate ninety degrees. How does the longitudinal stiffening system look from the axis of a transverse beam?",
      "source": "PAG._25_-FACHADAS-.jpg · planta_primer_piso.jpg · Alvite"
    },
    {
      "title": "How a bar meets the sky",
      "body": "Repeated transverse profiles give the roof a serrated silhouette. The concrete lattice extends along the front and rear. Solid short end walls stop this pattern and give the building a different section in the other direction.",
      "look": "Compare the rhythm of the roof crests with the feet at ground level.",
      "source": "PAG._24_-CORTES-.jpg · PAG._25_-FACHADAS-.jpg"
    },
    {
      "title": "Stock components need bespoke joints",
      "body": "Standardized tapered members meet at specially shaped nodes. In a physical model, cut two paper tapers, join them at a node and set a transverse floor beam against it. The receiving geometry changes toward the foot and roof.",
      "look": "Pick a junction with three directions of arrival and sketch each component separately.",
      "source": "Alvite, figs. 1, 8 and 9 · ArchivoDescotte03.jpg"
    }
  ],
  "focus": {
    "bay": [
      8.54,
      5.8,
      5.3,
      7.5
    ],
    "joint": [
      8.54,
      0,
      3.2,
      1.4
    ]
  },
  "callouts": [
    {
      "at": [
        7,
        6.8,
        4.6
      ],
      "title": "Open teaching studio",
      "body": "The room boundary can lie between transverse beams.",
      "chapter": 0
    },
    {
      "at": [
        8.54,
        0,
        3.2
      ],
      "title": "Pole and beam node",
      "body": "The shaped junction joins the facade diagonals and transverse beam.",
      "chapter": 1
    },
    {
      "at": [
        7.32,
        0,
        0.16
      ],
      "title": "Forked foot",
      "body": "One foot takes two rising legs.",
      "chapter": 2
    },
    {
      "at": [
        9.76,
        6,
        6.025
      ],
      "title": "Beam across the room",
      "body": "The beam joins the two longitudinal lattice faces.",
      "chapter": 3
    },
    {
      "at": [
        8.54,
        5,
        13.25
      ],
      "title": "Folded roof strip",
      "body": "The repeated roof crest registers the structural module.",
      "chapter": 4
    },
    {
      "at": [
        8.54,
        0,
        3.15
      ],
      "title": "Shaped junction",
      "body": "Tapered stock members require project-specific mating geometry.",
      "chapter": 5
    }
  ],
  build(g) {

    const w=29.28,d=12.5,m=2.44,h=3.2;
    // Each fork is one casting. Clip its two mirrored envelopes at their shared plane and weld the seam.
    const ring=(x,y,z,r)=>Array.from({length:8},(_,k)=>[x+r*Math.cos(k*Math.PI/4),y+r*Math.sin(k*Math.PI/4),z]);
    const envelope=(lo,hi)=>[[...lo].reverse(),hi,...lo.map((q,k)=>[q,lo[(k+1)%8],hi[(k+1)%8],hi[k]])];
    function emitSolid(polygons,name,stage){
      const vertices=[],faces=[],index=new Map();
      for(const polygon of polygons){
        const face=[];
        for(const point of polygon){
          const key=point.map(t=>Math.round(t*1e6)).join(',');
          if(!index.has(key)){index.set(key,vertices.length);vertices.push(point);}
          const id=index.get(key);
          if(!face.includes(id))face.push(id);
        }
        if(face.length>=3)faces.push(face);
      }
      g.mesh(vertices,faces,'support',name,stage);
    }
    function halfPolygon(points,axis,side){
      const result=[];
      for(let i=0;i<points.length;i++){
        const a=points[i],b=points[(i+1)%points.length],da=side*(a[0]-axis),db=side*(b[0]-axis);
        if(da>=-1e-9)result.push(a);
        if(da*db < -1e-12){
          const t=da/(da-db);result.push(a.map((v,j)=>v+t*(b[j]-v)));
        }
      }
      return result;
    }
    const nodeHalf=j=>(.48-j*.035)/2;
    const nodes=j=>j%2===1?Array.from({length:12},(_,i)=>(i+.5)*m):Array.from({length:13},(_,i)=>i*m);
    g.box([w/2,d/2,-.12],[w+.4,d+.4,.24],'plate','Ground floor',1);
    for(const y of [0,d]) {
      for(let k=0;k<6;k++){
        const root=(2*k+1)*m;
        const polygons=[],top=h-nodeHalf(1);
        for(const side of [-1,1]){
          const offset=side*m/2*top/h;
          const surfaces=envelope(ring(root,y,0,.32),ring(root+offset,y,top,.19));
          for(const surface of surfaces)polygons.push(halfPolygon(surface,root,side));
        }
        emitSolid(polygons,'Splayed concrete foot',1);
      }
      for(let j=1;j<4;j++){
        for(const x of nodes(j))for(const t of [x-m/2,x+m/2]){
          if(t<-.001||t>w+.001)continue;
          const z0=j*h,z1=j===3?12.15:(j+1)*h,a=nodeHalf(j)/(z1-z0),b=nodeHalf(j+1)/(z1-z0);
          emitSolid(envelope(ring(x+(t-x)*a,y,z0+nodeHalf(j),.19-j*.014),ring(t-(t-x)*b,y,z1-nodeHalf(j+1),.15-j*.015)),'Tapering precast pole segment',2);
        }
      }
      for(let j=1;j<=4;j++)for(const x of nodes(j))g.box([x,y,j===4?12.15:j*h],[.46-j*.04,.56,.48-j*.035],'joint','Sculpted intersection of precast poles and floor beam',3);
    }
    for(let j=1;j<=4;j++){
      for(const x of nodes(j)){
        const z=j===4?12.07:j*h-.375;
        // The transverse section places solid walls on these axes. Stop the parallel beams at the wall ends.
        if(x<.01||x>w-.01)continue;
        const runs=Math.abs(x-19.52)<.01?[[0,2.05],[12.35,d]]:j<4&&x>16.45&&x<19.52?[[0,2.10],[6.70,d]]:[[0,d]];
        for(const [a,b] of runs)g.beam([x,a,z],[x,b,z],.26,j===4?.18:.35,'primary','Transverse precast beam at lattice node',2);
      }
      for(let i=0;i<12;i++){
        let x=i*m,z=j*h;
        if(j===4){
          for(const [a,b,az,bz] of [[x,x+.16,12.15,12.15],[x+.16,x+.35,12.15,12.78],[x+.35,x+m/2,12.78,13.25],[x+m/2,x+m-.35,13.25,12.78],[x+m-.35,x+m-.16,12.78,12.15],[x+m-.16,x+m,12.15,12.15]])
            g.face([[a,-.35,az],[b,-.35,bz],[b,d+.35,bz],[a,d+.35,az]],'plate','Folded roof silhouette',4);
        }
      }
      if(j<4){
        // The circulation opening interrupts the transverse runs. Its two
        // boundary collectors frame back to a full transverse member and the stair wall.
        const outerNode=Math.max(...nodes(j).filter(x=>x<=16.45));
        for(const y of [2.10,6.70])
          g.beam([outerNode,y,j*h-.375],[19.52,y,j*h-.375],.22,.35,'primary','Stair opening header, seat schematic',2);
        const breaks=[...new Set([0,...nodes(j),16.45,19.52,w].map(x=>Math.round(x*100)/100))].sort((a,b)=>a-b);
        for(let i=1;i<breaks.length;i++){
          const a=breaks[i-1],b=breaks[i],inside=a>=16.45 && b<=19.52;
          for(const [front,rear] of (inside?[[0,2.10],[6.70,d]]:[[0,d/2],[d/2,d]]))
            g.box([(a+b)/2,(front+rear)/2,j*h-.10],[b-a-.018,rear-front-.018,.20],'plate','Precast floor panel field',4);
        }
      }
    }
    for(const x of [0,w])g.box([x,d/2,5.4],[.21,d,13.5],'core','End wall shown in section',1);
    // A–A and B–B: the perimeter bearings descend from the foot of
    // the facade lattice. The -1.35/-2.10 m levels are printed on the cut.
    for(const y of [0,d]){
      for(let k=0;k<6;k++){
        const x=(2*k+1)*m;
        g.box([x,y,-.34],[.46,.44,.68],'support','Foot of the tapered facade post',2);
        g.box([x,y,-1.725],[1.55,1.45,.75],'core','Footing cut below facade support',2);
        const lo=[[x-.76,y-.72,-1.35],[x+.76,y-.72,-1.35],[x+.76,y+.72,-1.35],[x-.76,y+.72,-1.35]];
        const hi=[[x-.24,y-.23,-.68],[x+.24,y-.23,-.68],[x+.24,y+.23,-.68],[x-.24,y+.23,-.68]];
        g.mesh([...lo,...hi],[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'core','Sloping shoulder of concrete footing',2,{closed:true});
      }
    }
    for(const x of [0,19.52,w])g.box([x,d/2,-1.725],[.72,d+.24,.75],'core','Strip foundation in section C–C',1);
    // This solid partition adjoins the central stair in section C–C.
    g.box([19.52,7.2,5.4],[.17,10.3,13.5],'core','Stair-side section wall',1);
    for(let j=0;j<3;j++){
      const z=j*h;
      const x=j%2===0?17.18:18.76, near=2.10,far=6.70;
      const start=j%2===0?near:far,finish=j%2===0?far:near;
      const count=17;
      for(let k=0;k<count;k++){
        const y=start+(finish-start)*(k+.5)/count;
        g.box([x,y,z+(k+1)*h/count-.045],[1.39,(far-near)/count,.09],'secondary','Open tread of full-storey stair',3);
      }
      for(const offset of [-.70,.70])
        g.beam([x+offset,start,z-.11],[x+offset,finish,z+h-.11],.085,.19,'secondary','Stair edge stringer between floors',3);
    }
    // Fit-out visible on the dimensioned +3.20 m plan. The opening
    // before each partition is the door from the front gallery.
    for(const [a,b] of [[0,4.48],[5.52,13.40],[14.50,15.43],[19.7,20.38],[21.48,w]])
      g.box([(a+b)/2,2.10,4.525],[b-a,.075,2.65],'secondary','Classroom partition at open access gallery',4);
    for(const x of [4.88,14.64])
      g.box([x,7.25,4.525],[.085,10.28,2.65],'secondary','Removable teaching-room partition',4);
    g.box([17.10,8.47,4.525],[4.76,.09,2.65],'secondary','Service rooms beside first-floor hall',4);
    for(let j=0;j<4;j++){const z=j*h+1.45;g.zone([2.55,7.4,z],[4.65,9.4,2.62],'Teaching room');g.zone([10.1,7.4,z],[9.75,9.4,2.62],'Drawing studio');g.zone([24.5,7.4,z],[8.9,9.4,2.62],'Teaching studio');g.zone([14.6,1.13,z],[28.2,1.8,2.62],'Edge gallery and circulation');}
  }
};
