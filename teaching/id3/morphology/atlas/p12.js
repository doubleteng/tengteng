(function(){
  // Coordinates are traced in sheet units. Convert the model and its teaching
  // camera locations together; absolute calibration is documented per case.
  const sx=x=>x<=10?2.52*x:25.2+(x-10)*2.29,sy=y=>y<=10?2*y:20+(y-10)*2.44,sz=z=>z*1.27;
  const locate=p=>[sx(p[0]),20-sy(p[1]),sz(p[2])];
  const unmap=p=>[p[0]<=25.2?p[0]/2.52:10+(p[0]-25.2)/2.29,p[1]>=0?(20-p[1])/2:10-p[1]/2.44,p[2]/1.27];
  const boxSize=(c,d)=>[sx(c[0]+d[0]/2)-sx(c[0]-d[0]/2),sy(c[1]+d[1]/2)-sy(c[1]-d[1]/2),sz(d[2])];
window.ATLAS[12] = {
  "name": "Glassell School of Art",
  "architect": "Steven Holl Architects",
  "location": "Houston, United States",
  "material": "Precast concrete",
  "summary": "A series of load-bearing precast wall panels frames Houston art studios and their windows. Hollow-core planks span between perimeter beams. The same plank family carries a public green roof that descends to the sculpture garden.",
  "scaleNote": "The 0–80 ft graphic scale of the architect’s roof plan gives about 112 m along the main roof, 58 m across the teaching L, and 20 m depth in its long wing. The service yard extends about 42 m west of the elbow at ground level. The section controls the incline. Three courses at the west end follow the elevation. Other panel arrangements, plank subdivisions, the beam seat and the trimmers around the forum opening are representative.",
  "sourceNotes": [
    "The structural engineer records 178 wall panels and distinguishes the poured perimeter beams, hollow-core planks and folded steel forum stairs.",
    "SHA_Overall_Building_Sections.jpg and SHA_Forum_Enlarged_Section.jpg locate the occupied floors relative to the changing roof. The model isolates structural principles and omits basement parking."
  ],
  "references": [
    {
      "title": "Guy Nordenson and Associates · structural engineer",
      "url": "https://www.nordenson.com/archive/glassell-school-of-art-museum-of-fine-arts-houston"
    },
    {
      "title": "Steven Holl Architects · Glassell School of Art",
      "url": "https://www.stevenholl.com/project/glassell-school-of-art/"
    },
    {
      "title": "ID3 course drawings and readings",
      "url": "https://drive.google.com/drive/folders/14OVflC4sdV2P-p0Sm_0or9b1vmKr1JS4"
    }
  ],
  "chapters": [
    {
      "title": "A public roof above working studios",
      "body": "The elbow of the L brings visitors into a tall forum with stairs. Studios extend along the wings. The inclined roof provides another route from the garden to the terrace, crossing over occupied rooms as their height changes.",
      "look": "Trace a visitor across the roof and a student from the forum to a studio. Where are the two routes vertically separated?",
      "source": "SHA_Level_1_Floor_Plan.jpg · SHA_Roof_Plan.jpg · SHA_Forum_Enlarged_Section.jpg"
    },
    {
      "title": "Three elements carry the floor",
      "body": "Hollow-core concrete planks span the width of the wing to cast-in-place perimeter beams. The beams bear on the sandblasted precast structural wall panels. Tall glazed pieces occupy the wall openings.",
      "look": "Follow a single strip across a studio, along the perimeter beam, then down a solid panel.",
      "source": "detail 2.jpg · construction 3.jpg · Guy Nordenson and Associates"
    },
    {
      "title": "A plank bay beside a window",
      "body": "One-way planks repeat at a smaller interval than the wall panels. The perimeter beam receives several plank ends and redistributes load along a wall where glazing interrupts the solid concrete.",
      "look": "At one opening, find which piece lets the plank direction stay constant as the solid support width changes.",
      "source": "SHA_South_Elevation.jpg · detail 3.jpg · structural engineer"
    },
    {
      "title": "Turn the plank field at the elbow",
      "body": "Across each wing the economical span is between opposite edges. At the forum, floor strips give way to a tall void. Folded steel stair flights span across this opening from perimeter beams at different levels.",
      "look": "At the forum compare the direction of a floor plank with the diagonal route of a stair flight.",
      "source": "SHA_Forum_Enlarged_Section.jpg · SHA_Level_2_Floor_Plan.jpg"
    },
    {
      "title": "Roof pitch changes which floors fit",
      "body": "As the roof lowers, rooms and floor plates terminate and public steps approach the ground. The high end accommodates stacked studios. Structural panels change height and outline along the incline.",
      "look": "Follow a level floor line toward the low end and mark its last occupied bay.",
      "source": "SHA_Overall_Building_Sections.jpg · SHA_West_Elevation.jpg"
    },
    {
      "title": "Mock up panel, opening and plank end",
      "body": "The project combines prefabricated panels and planks with a poured perimeter beam. A scale mock-up can compare the solid panel, full-height glass and a cut plank end. The photographs establish member families. Concealed anchors require separate shop details.",
      "look": "Choose one structural panel and mark the floor reactions that reach it.",
      "source": "mock up.jpg · detail 4.jpg · construction 1.jpg · Guy Nordenson and Associates"
    }
  ],
  "focus": {
    "bay": [
      19,
      5,
      6.4,
      6
    ],
    "joint": [
      20,
      0,
      4,
      1.6
    ]
  },
  "callouts": [
    {
      "at": [
        5,
        5,
        4.9
      ],
      "title": "Entry forum",
      "body": "Steel stairs cross this tall collective space.",
      "chapter": 0
    },
    {
      "at": [
        20,
        0,
        4
      ],
      "title": "Perimeter beam",
      "body": "Precast floor planks bear on a cast-in-place perimeter beam.",
      "chapter": 1
    },
    {
      "at": [
        18,
        5,
        3.82
      ],
      "title": "One-way floor unit",
      "body": "A hollow-core plank spans between opposite supporting edges.",
      "chapter": 2
    },
    {
      "at": [
        7,
        5.4,
        5.95
      ],
      "title": "Forum stair",
      "body": "A steel stair crosses the tall forum.",
      "chapter": 3
    },
    {
      "at": [
        36,
        5,
        4.54
      ],
      "title": "Low roof",
      "body": "The roof slope progressively removes stacked floor area.",
      "chapter": 4
    },
    {
      "at": [
        20,
        0,
        4
      ],
      "title": "Wall–beam–plank",
      "body": "The perimeter beam transfers floor reactions to the wall panels.",
      "chapter": 5
    }
  ],
  build(api) {
    const g={
      box:(c,d,...rest)=>api.box(locate(c),boxSize(c,d),...rest),
      zone:(c,d,...rest)=>api.zone(locate(c),boxSize(c,d),...rest),
      face:(pts,...rest)=>api.face(pts.map(locate),...rest),
      beam:(a,b,w,h,...rest)=>api.beam(locate(a),locate(b),w*sz(1),h*sz(1),...rest)
    };
    const depth=10, peak=12.7, top=x=>Math.max(.34,peak-.313*Math.max(x-8.25,0));
    // Each wall interval carries one individual storey panel between sill and edge beam.
    function wall(a,b,front,axis,roof){
      const p=(s,z)=>axis==='x'?[s,front,z]:[front,s,z];
      const outward=front===0?-.24:.24;
      for(let level=0;level<3;level++){
        const base=level*4,lo=a+.08,hi=Math.min(b-.12,roof===top?8.25+(peak-base-.28)/.313:b-.12);
        if(hi<=lo+.4 || roof(lo)<=base+.25)continue;
        const t=Math.floor(a/4)+level*2+(front?1:0),gap=[.82,1.35,1.02][t%3],lean=[.65,-.38,.19,-.31][t%4];
        const footA=lo+.39,footB=hi-gap*.55;
        if(footB<=footA+.2)continue;
        const headA=Math.min(hi-.3,Math.max(lo,footA+lean)),headB=Math.min(hi,Math.max(headA+.2,footB+lean*.70));
        const h=s=>Math.min(base+4-.70,roof(s));
        if(Math.min(h(headA),h(headB))<=base+.08)continue;
        const face=[p(footA,base),p(footB,base),p(headB,h(headB)),p(headA,h(headA))];
        const back=face.map(pt=>pt.map((v,k)=>v+(k===(axis==='x'?1:0)?outward:0)));
        api.mesh([...face,...back].map(locate),[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'support','Load-bearing precast wall panel',2);

      }
    }
    for(let a=0;a<48;a+=4)for(const y of [0,depth]){
      if(y===depth && a<depth)continue;
      wall(a,a+4,y,'x',top);
    }
    for(let a=10;a<25.5;a+=4)for(const x of [0,depth])wall(a,Math.min(a+4,25.5),x,'y',()=>peak);
    // The west elevation records all three courses of the terminal
    // return. Each quadrilateral is one solid interval between windows.
    // Coordinates run from the left to the right corner of the end wall.
    const terminal=[
      [[28,130,102,28],[178,280,255,178],[358,462,438,332],[490,565,595,515],[707,736,736,707]],
      [[28,129,129,49],[188,281,305,210],[361,448,448,382],[515,596,575,494],[652,736,715,652]],
      [[28,127,127,52],[179,278,303,206],[357,436,436,330],[513,575,575,487],[628,736,736,655]]
    ];
    const endX=p=>(p-28)*10/708;
    for(let j=0;j<terminal.length;j++){
      const bottom=j*4,head=(j+1)*4;
      // The square glass returns join the adjacent tall windows.
      const notches=[{3:'left'},{0:'right',2:'left',4:'left'},{0:'right',2:'right',4:'right'}];
      for(const [index,[a,b,c,d]] of terminal[j].entries()){
        const notch=notches[j][index];
        const side=(lo,hi,right)=>{
          const t0=j===0?.32:.22,t1=j===0?.50:.39;
          const at=t=>[lo+(hi-lo)*t,t];
          const outline=[[lo,0]];
          if(notch===(right?'right':'left')){
            const p=at(t0),q=at(t1),inset=right?-26:26;
            outline.push(p,[p[0]+inset,t0],[q[0]+inset,t1],q);
          }
          outline.push([hi,1]);
          return outline;
        };
        const profile=[...side(b,c,true),...side(a,d,false).reverse()];
        const front=profile.map(([x,t])=>[endX(x),25.5,bottom+t*(head-bottom)]);
        const back=front.map(([x,y,z])=>[x,y-.15,z]);
        const count=profile.length,indices=profile.map((_,i)=>i);
        const faces=[indices,indices.map(i=>i+count).reverse(),...indices.map(i=>[i,i+count,(i+1)%count+count,(i+1)%count])];
        api.mesh([...front,...back].map(locate),faces,'support','West end bearing panels of the teaching return',2,{closed:true});
      }
      g.beam([0,25.43,head],[10,25.43,head],.33,.46,'primary','Perimeter beam closing the return wing',2);
    }
    // Two lines of six posts are shown on the paved roof garden.
    // The east and west elevations distinguish this light structure from
    // the solid wall beside it. The upper assembly is an open pergola.
    for(const x of [2.12,4.73])for(let k=0;k<6;k++){
      const y=8.91+k*2.62;
      g.beam([x,y,peak+.08],[x,y,peak+3.45],.08,.09,'secondary','Roof garden pergola post',3);
      g.beam([x-.25,y,peak+3.50],[x+.25,y,peak+3.50],.08,.10,'secondary','Pergola crosshead',3);
    }
    for(const x of [2.12,4.73])
      g.beam([x,8.35,peak+3.635],[x,22.55,peak+3.635],.12,.17,'secondary','Roof garden pergola longitudinal beam',3);
    for(let k=0;k<20;k++){
      const y=8.35+k*14.2/19;
      g.beam([1.86,y,peak+3.770],[4.98,y,peak+3.770],.095,.10,'secondary','Open roof garden pergola slat',3);
    }
    // A conceptual seat places the plank end on top of the perimeter
    // beam. The stem rises outside the floor edge over the bearing wall.
    function castBeam(a,b,edge,axis,h,name){
      const inward=edge===0?1:-1;
      const profile=[[-.24,-.70],[.13,-.70],[.13,-.37],[0,-.37],[0,0],[-.24,0]];
      const points=[a,b].flatMap(pos=>profile.map(([w,d])=>locate(axis==='x'?[pos,edge+inward*w,h+d]:[edge+inward*w,pos,h+d])));
      const cap=[0,1,2,3,4,5],n=cap.length;
      api.mesh(points,[cap.slice().reverse(),cap.map(i=>i+n),...cap.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],'primary',name,2);
    }
    for(let h=4;h<=12;h+=4){
      // At the elbow the two plank fields turn ninety degrees. The transverse
      // collector continues the bearing line without filling the forum below.
      g.beam([0,10,h-.56],[10,10,h-.56],.36,.40,'primary','Collector at change of plank direction, schematic',2);
      if(h<11){
        for(const x of [4,10])g.beam([x,0,h-.56],[x,10,h-.56],.30,.40,'primary','Forum side trimmer, schematic',2);
        for(const y of [2.55,8.55])g.beam([4,y,h-.56],[10,y,h-.56],.30,.40,'primary','Forum opening perimeter trimmer, schematic',2);
      }
      const end=Math.min(48,8.25+(peak-h)/.313);
      for(let a=0;a<end;a+=4)for(const y of [0,depth]){
        if(y===depth&&a<depth)continue;
        castBeam(a,Math.min(end,a+4),y,'x',h,'Continuous cast-in-place perimeter beam, analysis strip');
      }
      for(let y=10;y<25.5;y+=4)for(const x of [0,depth])castBeam(y,Math.min(y+4,25.5),x,'y',h,'Return-wing perimeter beam');
      for(let a=0;a<end;a+=2){
        const b=Math.min(end,a+2);if(b-a<.09)continue;
        const runs=a>=4&&a<10&&h<11?[[0,2.55],[8.55,10]]:[[0,10]];
        for(const [l,r] of runs)g.box([(a+b)/2,(l+r)/2,h-.185],[b-a-.025,r-l,.37],'plate','Precast hollow-core floor plank',4);
      }
      for(let a=10;a<25.5;a+=2){const b=Math.min(a+2,25.5);g.box([5,(a+b)/2,h-.185],[10,b-a-.025,.37],'plate','Return-wing floor planks',4);}
    }
    // Roof plan 12: the quadrilateral above the forum remains open at the
    // head of the incline. Clip each strip to its two sides.
    const forum=[[4.95,3.35],[10.35,1.06],[11.9,3.25],[8.25,8.14]];
    function opening(x){
      const hits=[];
      for(let i=0;i<forum.length;i++){
        const a=forum[i],b=forum[(i+1)%forum.length];
        if(x>=Math.min(a[0],b[0])-1e-8&&x<=Math.max(a[0],b[0])+1e-8)
          hits.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
      }
      return hits.length?[Math.min(...hits),Math.max(...hits)]:null;
    }
    const xs=Array.from(new Set([...Array.from({length:49},(_,i)=>i),...forum.map(p=>p[0])])).sort((a,b)=>a-b);
    const strip=(a,b,la,lb,ha,hb)=>{
      if(Math.max(ha-la,hb-lb)<.001)return;
      g.face([[a,la,top(a)],[b,lb,top(b)],[b,hb,top(b)],[a,ha,top(a)]],'plate','Precast roof strips below roof landscape',4);
    };
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i];
      if(!opening((a+b)/2)){strip(a,b,0,0,10,10);continue;}
      const l=opening(a),r=opening(b);strip(a,b,0,0,l[0],r[0]);strip(a,b,l[1],r[1],10,10);
    }
    for(let i=0;i<4;i++){
      const a=forum[i],b=forum[(i+1)%4];
      g.beam([...a,top(a[0])],[...b,top(b[0])],.16,.25,'primary','Public roof forum edge',2);
    }
    for(let a=10;a<48;a+=1){
      if(a>=37){
        g.box([a+.48,4.15,top(a)+.04],[.95,7.25,.10],'secondary','Outdoor amphitheater terraces',3);
      }else{
        const base=[[a,8.2],[a+1,8.2],[a+1,9.35],[a,9.35]].map(([x,y])=>[x,y,top(x)]);
        const upper=base.map(([x,y,z])=>[x,y,z+.08]);
        api.mesh([...base,...upper].map(locate),[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'secondary','Sloping public roof walk',3,{closed:true});
      }
    }
    g.box([5,17.75,peak],[10,15.5,.18],'plate','Roof garden deck',4);
    for(let j=0;j<2;j++){
      const z=j*4;
      if(j>0)g.box([4.17,2.96,z-.09],[.94,.91,.18],'secondary','Forum stair departure landing',3);
      g.box([9.66,8.12,z+4-.09],[1.09,1.08,.18],'secondary','Forum stair arrival landing',3);
      g.beam([4.35,3.4,z],[9.3,7.65,z+4],1.25,.20,'secondary','Folded steel stair across entry forum',3);
    }
    g.box([20,.04,4],[.65,.51,.44],'joint','Plank bearing at perimeter beam',3);
    // The architect's ground-floor plan extends west of the elbow.
    // Points are scaled directly in metres from the 0–80 ft bar.
    // A low kiln/service building fronts the open sculpture yard.
    const west=-41.8,east=-18.4,north=19.9,south=-9.6;
    api.box([-20.9,5.15,-.155],[41.8,29.5,.31],'plate','Grade slab of sculpture and service yard',4);
    const low=3.55;
    for(const [a,b] of [[[west+1.8,17.7],[east,17.7]],[[west+1.8,17.7],[west+1.8,-.1]],[[west+1.8,-.1],[east,-.1]]])
      api.beam([...a,low/2],[...b,low/2],.23,low,'core','Kiln and service enclosure wall',2);
    api.box([(west+1.8+east)/2,8.8,low],[east-west-1.8,17.8,.19],'plate','Low roof over kiln/service rooms',4);
    api.beam([west,north,.42],[0,north,.42],.22,.84,'secondary','Sculpture yard perimeter',3);
    api.beam([west,south,.42],[0,south,.42],.22,.84,'secondary','Sculpture yard perimeter',3);
    api.zone([(east-.3)/2,4.4,.64],[17.6,25.4,1.02],'Open sculpture yard');
    api.zone([(west+east+1.8)/2,8.8,1.53],[20.8,16.9,2.75],'Kiln workshop and service entry');
    g.box([24,5,-.175],[48,10,.35],'plate','Ground floor above parking',1);
    g.box([5,17.75,-.175],[10,15.5,.35],'plate','Ground floor above parking',1);
    g.zone([7,5.6,4.8],[5.6,5.5,9.2],'Triple-height entry forum');
    for(let a=10;a<40;a+=4)for(let z=1.5;z+1.3<top(a+2);z+=4)g.zone([a+2,5,z],[3.82,9,2.8],'Studios beneath inclined roof');
    for(let j=0;j<3;j++)g.zone([5,17.75,4*j+1.72],[9,14.8,3.35],'Teaching return wing');
  }
};
const p=window.ATLAS[12];
p.sheetPart=o=>({...o,center:unmap(o.center),lo:unmap(o.lo),hi:unmap(o.hi)});
for(const group of ['bay','joint'])p.focus[group]=[...locate(p.focus[group]),p.focus[group][3]*Math.max(sx(1),sy(1))];
for(const call of p.callouts)call.at=locate(call.at);
})();
