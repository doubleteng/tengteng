window.ATLAS[40] = {
  "name": "BIP Computers Building",
  "architect": "Alberto Mozó",
  "location": "Santiago, Chile",
  "material": "Mass timber",
  "summary": "A narrow three-story addition stands between existing houses. Two prefabricated timber lattices form its long elevations and make a full-height lateral frame from repeated, bolted pine members.",
  "scaleNote": "The model follows the lean of the long elevation and the stair position in the published plans. The published stock size is approximately 3½ × 13½ in. The floor detail identifies concrete tiles about 20 in square over transverse joists. The main stair uses paired pine timbers rotating about a common bearing, as seen in the close photograph. The concealed fastenings, trimming and basement stair sections are schematic.",
  "sourceNotes": [
    "Corte-Longitudinal.jpg shows the shift in floor ends with height. Elevacion-Oriente.jpg and Corte-Transversal.jpg distinguish the façade lattice from wider interior structural lines.",
    "The architect’s MCHAP statement records stacking the two full façade assemblies for fabrication and raising both by crane."
  ],
  "references": [
    {
      "title": "Studio precedent folder · drawings and photographs",
      "url": "https://drive.google.com/drive/folders/1eH-1O2PFWJoEMDza2OZ0uvgqCu6GRvH9"
    },
    {
      "title": "MCHAP · architect’s project statement",
      "url": "https://www.mchap.co/mchap-2014-projects/bip-computers-building"
    }
  ],
  "chapters": [
    {
      "title": "Program and spatial organization",
      "body": "A shop and administrative offices occupy the narrow timber addition. Two existing houses accommodate complementary functions including computer repair and support. An internal stair reconnects the three plates.",
      "look": "Compare the stair opening on the upper levels with the long uninterrupted part of the floor.",
      "source": "Planta-Piso-1.jpg · Planta-Piso-2.jpg · MCHAP"
    },
    {
      "title": "Materials, members and supports",
      "body": "The primary stock is laminated radiata pine. In the façade, diagonals and horizontal floor members intersect at through-bolted joints. The repeated connection allows the timber to be dismantled.",
      "look": "Focus on a floor-level crossing and trace a bolt axis through the two overlapping pieces.",
      "source": "Corte-Longitudinal.jpg · MCHAP"
    },
    {
      "title": "Structural bay and type family",
      "body": "A closely spaced façade module and a wider floor-framing bay coexist. The same wood section can appear several times in one assembly when the structural role changes.",
      "look": "Compare the number of façade fields with the number of interior supports on the same length of plan.",
      "source": "Elevacion-Oriente.jpg · Planta-Piso-2.jpg"
    },
    {
      "title": "Grid and building continuity",
      "body": "Two long lattices rise along the narrow sides. The floor joists tie the façades together. Inward-raking pairs stabilize the transverse section. The published detail also identifies OSB sheathing on the roof and short façades. Both short elevations show an opaque upper end above the glazed ground floor. The floor plans locate grating fields where inward-raking timber pairs pierce the deck.",
      "look": "Trace a path from one façade through a transverse floor member to the opposite façade.",
      "source": "Corte-Transversal.jpg · Corte-Longitudinal.jpg"
    },
    {
      "title": "From bay to building form",
      "body": "The long façades lean along the street elevation. Floor ends shift horizontally with height while remaining level. The inset glass line allows the timber pattern to read past the glazed offices.",
      "look": "View the short end and then the long side. Compare the offset of the upper and lower corners.",
      "source": "Elevacion-Oriente.jpg · Elevacion-Norte.jpg"
    },
    {
      "title": "Prefabrication, assembly and physical model",
      "body": "The two large façade assemblies were prefabricated flat, one above the other, and hoisted by two cranes on the same day. In a study model, build both lattices against one template before tying them together with floors.",
      "look": "Remove a transverse floor strip. Identify what the prefabricated façade unit already contains.",
      "source": "MCHAP · architect’s construction statement"
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      5,
      5.3
    ],
    "joint": [
      0,
      -3.35,
      3.25,
      1.0
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        -3.35,
        3.25
      ],
      "title": "Bolted lattice crossing",
      "body": "A through-bolt clamps the overlapping timbers at the floor line.",
      "chapter": 1
    },
    {
      "at": [
        6,
        1.5,
        4.9
      ],
      "title": "Stair opening",
      "body": "The stair occupies part of a floor bay with neighboring clear work area.",
      "chapter": 0
    },
    {
      "at": [
        -11,
        0,
        6.5
      ],
      "title": "Floor-width tie",
      "body": "Transverse members connect the two façade planes.",
      "chapter": 3
    },
    {
      "at": [
        13.6,
        -3.35,
        9.75
      ],
      "title": "Leaning end",
      "body": "The roof end is offset relative to the floor below.",
      "chapter": 4
    },
    {
      "at": [
        3,
        -3.35,
        6.5
      ],
      "title": "Prefabricated façade",
      "body": "The full-height assembly was formed flat before lifting.",
      "chapter": 5
    }
  ],
  build(g) {
    const width=3.35,length=28.8,height=3.25,n=17,step=length/n, shift=z=>-.12*z+.39;
    const pt=(i,s,z,dy=0)=>[-length/2+i*step+shift(z),s*width+dy,z];
    // The straight service stair at the end is separate from the fan stair in the shop.
    // Split the concrete arbitrarily at diagram boundaries, without joints or gaps.
    const atGroundGrid=(a,b,add)=>{
      const edges=[a,...Array.from({length:n+1},(_,i)=>pt(i,1,0)[0]).filter(x=>x>a&&x<b),b];
      for(let k=1;k<edges.length;k++)add(edges[k-1],edges[k]);
    };
    const ground=(a,b,c,d)=>atGroundGrid(a,b,(l,r)=>g.box([(l+r)/2,(c+d)/2,-.18],[r-l,d-c,.36],'support','Slab above basement',1));
    ground(-14.70,12.48,-3.58,3.58);ground(13.52,14.95,-3.58,3.58);
    ground(12.48,13.52,-3.58,-.0225);ground(12.48,13.52,3.06,3.58);
    const basementFloor=-2.745;
    const stairLevels=n=>Array.from({length:n},(_,i)=>basementFloor*(1-(i+1)/n));
    const rearSteps=stairLevels(15);
    for(const [i,z] of rearSteps.entries())g.box([13,2.95-i*.205,z-.055],[.95,.205,.11],'secondary','Straight stair to basement',3);
    g.stairWaist([13,3.0525],[13,-.0225],.95,rearSteps.map(z=>z-.11),.13,'Interior basement stair flight · schematic');
    // The basement plan adds an areaway outside the retail frame and a door in the retaining wall.
    g.box([9.55,5.07,-2.87],[10.3,3.0,.25],'core','Basement exterior access floor',1);
    for(const [a,b,c,d] of [[4.4,4.60,3.58,6.6],[4.4,14.7,6.4,6.60],[14.5,14.7,3.58,6.60]])
      g.box([(a+b)/2,(c+d)/2,-1.45],[b-a,d-c,2.66],'core','Exterior basement stair retaining wall',1);
    const courtSteps=stairLevels(16);
    for(const [i,z] of courtSteps.entries())g.box([10.86+i*.23,4.44,z-.055],[.23,1.41,.11],'secondary','Stair to exterior basement court',3);
    g.stairWaist([10.745,4.44],[14.425,4.44],1.41,courtSteps.map(z=>z-.11),.13,'Exterior basement stair flight · schematic');
    g.box([(14.425+14.7)/2,4.44,-.06],[14.7-14.425,1.41,.12],'plate','Court stair landing on retaining wall',4);
    const basementWall=(x0,y0,x1,y1,lo=-2.74,hi=-.36)=>{
      g.box([(x0+x1)/2,(y0+y1)/2,(lo+hi)/2],[Math.max(.14,Math.abs(x1-x0)),Math.max(.14,Math.abs(y1-y0)),hi-lo],'core','Basement service or storage partition',1);
    };
    for(const [x0,y0,x1,y1] of [[2.9,-3.45,2.9,-.66],[2.9,.47,2.9,3.45],[2.9,1.05,7.81,1.05],[7.81,1.05,7.81,3.45],[5.33,1.05,5.33,3.45]])basementWall(x0,y0,x1,y1);
    for(const xx of [-7.67,-2.50,2.66])for(const yy of [-2.9,2.60])
      g.box([xx,yy,-1.55],[.25,.36,2.42],'core','Basement storage pier',1);
    atGroundGrid(-14.70,14.95,(l,r)=>g.box([(l+r)/2,0,-2.87],[r-l,7.16,.25],'core','Lower basement slab',1));
    for(const xx of [-14.58,14.58])g.box([xx,0,-1.54],[.22,7.16,2.50],'core','Basement retaining wall',1);
    atGroundGrid(-14.48,14.48,(l,r)=>g.box([(l+r)/2,-3.49,-1.54],[r-l,.18,2.50],'core','Basement retaining wall',1));
    for(const [a,b] of [[-14.48,10.25],[11.92,14.48]])atGroundGrid(a,b,(l,r)=>g.box([(l+r)/2,3.49,-1.54],[r-l,.18,2.50],'core','Basement retaining wall',1));
    g.box([11.085,3.49,-.54],[1.67,.18,.49],'core','Basement access doorway head',1);
    for(const s of [-1,1]) {
      // Long boards run past intermediate floors. Clip only at the leaning end jambs.
      const joints=new Set();
      for(const run of [-1.5,1.5]){
        for(let start=-2;start<=n+2;start++){
          const lo=Math.max(0,Math.min((0-start)/run,(n-start)/run));
          const hi=Math.min(1,Math.max((0-start)/run,(n-start)/run));
          if(hi-lo<.02)continue;
          const point=t=>pt(start+run*t,s,t*height*3,s*Math.sign(run)*.09);
          g.beam(point(lo),point(hi),.09,.342,'support',run>0?'Laminated radiata pine lattice diagonal':'Opposing laminated pine diagonal',2);
          for(const level of [0,1,2,3]){
            const t=level/3;
            if(t<lo || t>hi)continue;
            const [x,,z]=point(t),key=x.toFixed(4)+','+level;
            if(joints.has(key)||s===-1&&level===1&&Math.abs(x-pt(7.5,s,height)[0])<.001)continue;
            joints.add(key);
            for(const dz of [-.075,.075])g.beam([x,s*(width+.151),z+dz],[x,s*(width-.305),z+dz],.038,.038,'joint','Indicative through-bolt',3);
          }
        }
      }
      for(let level=0;level<=3;level++){
        const z=level*height;
        for(let u=0;u<n;u++){
          g.beam(pt(u,s,z,-s*.18),pt(u+1,s,z,-s*.18),.09,.355,'primary','Longitudinal façade beam');
          g.beam(pt(u,s,z),pt(u+1,s,z),.09,.340,'primary','Outer longitudinal lattice beam');
        }
      }
      for(const i of [0,4.05,7.05,10.04,13.03,17]){
        // In transverse section the two inner stabilizers cross each other.
        for(const [a,b,offset] of [[.33,1.59,-.19],[1.59,.33,.19]]) {
          const start=pt(i,s,0,-s*a),end=pt(i,s,height*3,-s*b);
          start[0]+=offset; end[0]+=offset;
          g.beam(start,end,.09,.342,'brace','Inboard transverse raking strut',2);
        }
      }
    }
    // The two transverse elevations show a glazed ground floor under solid
    // upper end walls; the construction study identifies end and roof OSB.
    for(const i of [0,n])for(const level of [1,2]){
      const z=level*height,t=z+height;
      g.face([pt(i,-1,z),pt(i,1,z),pt(i,1,t),pt(i,-1,t)],"plate","Short-end OSB sheathing",4);
    }
    // Hilam's erection photograph shows transverse end grain and close bolt
    // groups engaging the paired boundary timbers. One joint exposes the group.
    const jointX=pt(7.5,-1,height,0)[0],jointY=-width-.159;
    for(const dz of [-.102,0,.102])for(const dx of [-.103,0,.103])
      {
        g.box([jointX+dx,jointY,height+dz],[.067,.048,.067],'joint','Exposed bolt head at the sampled lattice crossing',3);
        g.beam([jointX+dx,-width-.135,height+dz],[jointX+dx,-width+.265,height+dz],.036,.036,'joint','Through-bolt at the sampled lattice crossing',3);
      }
    // First and second floor plans share an offset semicircular stair well.
    // Clip joists and floor strips to its plan boundary; the roof is continuous.
    const stairX=5.03,stairY=.62,r=2.43;
    for(let j=1;j<4;j++){
      const z=height*j,x0=-length/2+shift(z),x1=x0+length;
      // Pavers span approximately 20 inches from joist to joist. At the stair
      // opening, the longitudinal trimming member ends in two full-width joists.
      const axes=Array.from({length:Math.ceil(length/.5)+1},(_,i)=>Math.min(x1,x0+i*.5));
      if(j<3)axes.push(stairX-r,stairX+r);
      for(const x of axes.sort((a,b)=>a-b)){
        const opening=j<3 && x>stairX-r+.001 && x<stairX+r-.001;
        g.beam([x,-width+.225,z],[x,opening?stairY-.06:width-.225,z],.09,.30,'secondary','Cross-floor timber member',3);
      }
      if(j<3)g.beam([stairX-r+.045,stairY,z],[stairX+r-.045,stairY,z],.12,.30,'secondary','Stair opening trimmer · schematic',3);
      const splits=new Set(Array.from({length:n+1},(_,i)=>x0+i*step));
      const rakerAxes=[0,4.05,7.05,10.04,13.03,17].map(i=>pt(i,1,z)[0]);
      if(j<3){
        splits.add(stairX-r);splits.add(stairX+r);
        for(const axis of rakerAxes)for(const v of [axis-.72,axis+.72])if(v>x0&&v<x1)splits.add(v);
      }
      const edges=[...splits].sort((a,b)=>a-b);
      for(let i=0;i<edges.length-1;i++){
        const a=edges[i],b=edges[i+1],x=(a+b)/2;
        const grated=j<3&&rakerAxes.some(axis=>Math.abs(axis-x)<.72);
        const perimeter=j<3?width-.225:width, floorEdge=grated?1.45:perimeter;
        const stairVoid=j<3&&Math.abs(x-stairX)<r, top=stairVoid?stairY:floorEdge;
        g.box([x,(top-floorEdge)/2,z+(j<3?.20:.162)],[b-a-.006,top+floorEdge,j<3?.10:.024],'plate',j<3?'Occupied floor or roof strip':'OSB roof decking',4);
        if(grated)for(const sign of [-1,1]){
          if(sign>0&&stairVoid)continue;
          g.box([x,sign*(floorEdge+perimeter)/2,z+.20],[b-a-.006,perimeter-floorEdge,.10],'plate','Grating around transverse rakers',4);
        }
      }
    }
    // The photograph shows solid parallel-faced pine extending through the inner
    // bearing. Every course overlaps the preceding one near the centre of rotation.
    // The core of the joint is left undetailed. No hidden centre post is asserted.
    for(let floor=0;floor<2;floor++){
      const start=floor?height+.25:0, finish=(floor+1)*height+.25;
      const count=Math.round((finish-start)/.18),rise=(finish-start)/count;
      for(let i=0;i<count;i++){
        const t=i/(count-1),angle=(floor?1-t:t)*Math.PI, z=start+(i+.5)*rise;
        const radial=(radius,side)=>[stairX+radius*Math.cos(angle)-side*Math.sin(angle),
          stairY+radius*Math.sin(angle)+side*Math.cos(angle),z];
        for(const side of [-.09,.09]){
          g.beam(radial(-.22,side),radial(r,side),.18,rise,'secondary','Paired laminated pine fan stair timbers',3);
        }
      }
    }
    g.zone([-4.3,0,1.45],[18.3,5.8,2.8],'Shop floor');
    g.zone([-4.5,0,4.93],[18,5.8,2.8],'Open office');
    g.zone([10,0,5.04],[6.3,5.8,2.6],'Office support rooms');
  }
};
