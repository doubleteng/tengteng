(function(){
  // Coordinates are traced in sheet units. Convert the model and its teaching
  // camera locations together; absolute calibration is documented per case.
  const sx=x=>x*2,sy=y=>y*2,sz=z=>z*30/26;
  const locate=p=>[sx(p[0]),sy(p[1]),sz(p[2])];
  const unmap=p=>[p[0]/2,p[1]/2,p[2]*26/30];
  const boxSize=(c,d)=>[sx(c[0]+d[0]/2)-sx(c[0]-d[0]/2),sy(c[1]+d[1]/2)-sy(c[1]-d[1]/2),sz(d[2])];
window.ATLAS[11] = {
  "name": "La Tête Media House",
  "architect": "caspar.",
  "location": "Düsseldorf, Germany",
  "material": "Precast concrete",
  "summary": "Offices wrap a long public courtyard. A regular field of floor supports gives tenants space to reconfigure rooms. The shifting barcode outside belongs to an aluminum-clad curtain wall.",
  "scaleNote": "The architect gives the overall height as 30 m. Scaling the long courtyard section to that height gives approximately 96 m in length. The floor plan gives a roughly 2:1 outer rectangle with a re-entrant east edge. Framework bays and column sections remain proportional. The profiles behind the aluminum strips represent the curtain-wall backing. The drawings establish the setback but leave its fixings unresolved.",
  "sourceNotes": [
    "03_La-Tete_4-Floor-Plan_500.pdf.jpg shows column marks and core enclosures around the inner court. 06_La-Tete_Section_1000.pdf.jpg shows rooms projecting into the courtyard and two basement levels.",
    "The architect specifies powder-coated aluminum composite panels in front of the curtain wall. The concrete course-folder label does not attest to precast fabrication of the frame or the facade."
  ],
  "references": [
    {
      "title": "caspar. · La Tête project description",
      "url": "https://www.studiocaspar.com/en/project/la-tete-duesseldorf/"
    },
    {
      "title": "PORR · building and contractor record",
      "url": "https://www.porr.de/en/projects/detail/la-tete"
    },
    {
      "title": "ID3 course drawings and readings",
      "url": "https://drive.google.com/drive/folders/18O-YlQXvLewh8s-ddAC4y_iqOnKiXjNJ"
    }
  ],
  "chapters": [
    {
      "title": "A newsroom around a public void",
      "body": "Two long office wings and shorter cross wings enclose the courtyard. Near the base, the town hall and lobby connect media production to public events. The upper office floors can combine open work areas with smaller rooms.",
      "look": "Follow a circuit around the fourth-floor plan. Where would a visitor leave the public route?",
      "source": "02_La-Tete_Ground-Floor-Plan_500.pdf.jpg · 03_La-Tete_4-Floor-Plan_500.pdf.jpg"
    },
    {
      "title": "Read supports behind the barcode",
      "body": "Columns and core walls appear as solid marks within the drawn floor. Outside, white aluminum composite panels sit in front of a curtain wall. Read these as enclosure attachments when tracing a floor load.",
      "look": "Compare a floor support at the courtyard with two narrow white strips on the street facade.",
      "source": "03_La-Tete_4-Floor-Plan_500.pdf.jpg · 11_La-Tete.jpg · caspar."
    },
    {
      "title": "A perimeter workplace bay",
      "body": "A repeatable workplace strip extends between facade and inner circulation. Near a stair or an end wing the support field must retain space for vertical movement and corners. The course plans establish positions but leave slab reinforcement and span directions open.",
      "look": "Compare a long-side bay with a corner at the end of the court. Which is easier to subdivide?",
      "source": "03_La-Tete_4-Floor-Plan_500.pdf.jpg"
    },
    {
      "title": "A floor plate closes around the court",
      "body": "At the two ends, cross wings connect opposite office strips into a continuous floor circuit. The central opening persists upward. The section places occupied projections into that void without filling the whole court.",
      "look": "Walk the inner slab edge in plan. Identify a turn where two long wings connect.",
      "source": "03_La-Tete_4-Floor-Plan_500.pdf.jpg · 06_La-Tete_Section_1000.pdf.jpg"
    },
    {
      "title": "The upper perimeter steps back",
      "body": "Lower floors define a continuous street wall. Upper setbacks open terraces, while projecting rooms and stairs enliven the inner elevation. The moving barcode gives the street face a rhythm finer than its support grid.",
      "look": "Compare the fourth and eighth floors, then locate a disappearing floor edge in section.",
      "source": "05_La-Tete_8-Floor-Plan_500.pdf.jpg · 06_La-Tete_Section_1000.pdf.jpg"
    },
    {
      "title": "Model one replaceable facade layer",
      "body": "Make a card floor with an open court and place a separate acetate strip along its edge. Add the white barcode strips to the acetate. This tests panel repetition independently of the frame. Actual anchors and site erection order require fabrication drawings.",
      "look": "At a floor edge, test which layer you could lift off while retaining the office plate.",
      "source": "11_La-Tete.jpg · STREET WALL.jpg · caspar. facade description"
    }
  ],
  "focus": {
    "bay": [
      16,
      3.25,
      9.75,
      5.7
    ],
    "joint": [
      10,
      -0.12,
      9.75,
      1.45
    ]
  },
  "callouts": [
    {
      "at": [
        24,
        12,
        1.6
      ],
      "title": "Public court",
      "body": "The four office wings enclose the opening.",
      "chapter": 0
    },
    {
      "at": [
        16,
        6.5,
        9.75
      ],
      "title": "Drawn column position",
      "body": "The office floor turns at this inner line of support.",
      "chapter": 1
    },
    {
      "at": [
        16,
        3.25,
        9.8
      ],
      "title": "Office field",
      "body": "One strip accommodates multiple fit-out arrangements.",
      "chapter": 2
    },
    {
      "at": [
        7.8,
        12,
        6.5
      ],
      "title": "Connecting end wing",
      "body": "A cross wing completes the circuit around the court.",
      "chapter": 3
    },
    {
      "at": [
        44,
        3.25,
        22.75
      ],
      "title": "Stepped upper wing",
      "body": "The high outline changes where the office floor recedes.",
      "chapter": 4
    },
    {
      "at": [
        10,
        -0.23,
        9.75
      ],
      "title": "Curtain-wall interface",
      "body": "The white strip and its backing sit beyond the structure.",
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
    const W=48,D=24,h=3.25;
    // The fourth-floor plan repeats a stair and lift bank at each end
    // of each long wing. The lift bank lies on the courtyard side.
    const groups=[];
    for(const side of [0,1])for(const near of [true,false]){
      const low=near?3.90:17.57,high=near?6.48:20.15;
      groups.push({stair:side===0?[7.62,9.18,low,high]:[38.52,40.08,low,high],
        lift:side===0?[10.78,12.11,low,high]:[35.51,36.84,low,high],near});
    }
    function plane(a,b,c,d,z,name,stage){
      const holes=z>0&&z<8*h?groups.flatMap(group=>[group.stair,group.lift]):[];
      const xs=[a,...[4,8,12,16,20,24,28,32,36,40,44,...holes.flatMap(v=>v.slice(0,2))].filter(x=>x>a&&x<b),b];
      const cuts=[...new Set(xs)].sort((a,b)=>a-b);
      for(let i=1;i<cuts.length;i++){
        const left=cuts[i-1],right=cuts[i],x=(left+right)/2;
        const open=holes.filter(r=>r[0]<x&&r[1]>x&&r[2]<d&&r[3]>c).sort((a,b)=>a[2]-b[2]);
        let low=c;
        for(const high of [...open.map(r=>r[2]),d]){
          if(high>low)g.box([x,(low+high)/2,z],[right-left,high-low,.28],'plate',name,stage);
          const hole=open.find(r=>r[2]===high);
          if(hole)low=Math.max(low,hole[3]);
        }
      }
    }
    function outline(j){
      if(j<0)return [[0,W,0,D]];
      if(j===0)return [[0,28,0,6.5],[34,W,0,6.5],[0,W,17.5,D],[0,8,6.5,17.5],[39,W,6.5,17.5]];
      if(j===8)return [[2,29.5,1.35,6.5],[2,36.6,17.5,22.65],[2,9.2,6.5,17.5],[42.1,45.1,12.45,17.5]];
      if(j>=6)return [[2,29.5,1.35,6.5],[29.5,W,0,6.5],[2,29.5,17.5,22.65],[29.5,W,17.5,D],[2,9.2,6.5,17.5],[38.8,W,6.5,12.45],[38.8,44.85,12.45,17.5]];
      return [[0,W,0,6.5],[0,W,17.5,D],[0,9.2,6.5,17.5],[38.8,W,6.5,12.45],[38.8,44.85,12.45,17.5]];
    }
    for(let j=-2;j<=8;j++){
      const z=j*h;
      for(const [a,b,c,d] of outline(j))plane(a,b,c,d,z,j<0?'Basement deck below courtyard':c===0||c===17.5?'Continuous office plate, analysis strip':'End wing or upper setback terrace',j<0?1:4);
      if(j===8)continue;
      for(const y of [0,6.5,17.5,24])for(let x=0;x<=48;x+=4){
        if(j===0&&y<7&&x===32)continue;
        if(j>=6&&x<29.5&&(y===0||y===24||x===0))continue;
        if(j>0 && x===48 && y===17.5)continue;
        if(j===7 && !outline(8).some(([a,b,c,d])=>x>=a-.7&&x<=b+.7&&y>=c-1.2&&y<=d+1.2))continue;
        g.beam([x,y,z],[x,y,z+h],.41,.41,'support','Column position abstracted from office plan',2);
      }
      if(j<0)continue;
      for(const y of [6.5,17.5])for(let x=8;x<40;x+=4)g.beam([x,y,z-.055],[x+4,y,z-.055],.30,.24,'primary','Inner slab edge at courtyard',2);
      if(j>0&&j<7){
        const x=[0,31.5,16.0,32.8,20.2,32.1,15.9][j];
        g.box([x,16.78,z+1.33],[2.90,1.44,2.66],'secondary','Glazed room projecting into courtyard',3);
      }
      // The fourth-floor plan locates another projecting room across the court.
      if(j===4)g.box([27.95,7.15,z+1.33],[2.82,1.3,2.66],'secondary','Projecting room on opposite court face',3);
      if(j<7){
        const inner=17.06,outer=15.86,left=24.02,right=26.55;
        g.beam([left,inner,z],[right,inner,z+h*.5],.98,.16,'secondary','External courtyard escape stair',3);
        g.beam([right,outer,z+h*.5],[left,outer,z+h],.98,.16,'secondary','External courtyard escape stair',3);
        g.box([right+.37,(inner+outer)/2,z+h*.5],[.78,2.22,.14],'secondary','Outer half-landing',3);
        g.box([left-.36,(outer+17.5)/2,z+h],[.75,2.04,.14],'secondary','Escape stair landing',3);
      }
      const groupedLevel=j<3?j:3+Math.floor((j-3)/2)*2;
      if(j===groupedLevel){
        const hh=(j>=3&&j<7)?2*h:h;
        for(const [y,sign] of [[0,-1],[24,1],[6.5,1],[17.5,-1]])for(let i=0;i<37;i++){
          const x=(i+.37)*W/37, inner=y>0&&y<24;
          if(inner && (x<8||x>39))continue;
          if(j===0&&y===0&&x>28&&x<34)continue;
          if(j>=6 && x<29.5 && (y===0||y===24))continue;
          if(j===7 && !outline(8).some(([a,b,c,d])=>x>=a&&x<=b&&y>=c-1.2&&y<=d+1.2))continue;
          // The facing clips to the curtain-wall backing. Carry the mullion
          // to the slab edge at the floor, behind the outer aluminum strip.
          g.box([x,y+sign*.033,z+hh/2],[.09,.07,hh],'secondary','Curtain-wall backing mullion, schematic',4);
          g.box([x,y+sign*.13,z+hh/2],[i%4===0?.49:.23,.13,hh-.12],'secondary','Powder-coated aluminum facing strip',4);
        }
      }
      const zz=z+h/2;
      if(j<7){
        if(j===0){
          g.zone([14,3.25,zz],[27.7,6,2.83],'Street lobby and media program');
          g.zone([41,3.25,zz],[13.7,6,2.83],'Street lobby and media program');
        }else g.zone([24,3.25,zz],[47.6,6,2.83],'Adaptable office field');
        g.zone([24,20.75,zz],[47.6,6,2.83],'Adaptable office field');
        for(const x of [4,43.5])g.zone([x,12,zz],[7.5,10.5,2.83],'Connecting wing');
      }else for(const [a,b,c,d] of outline(8))g.zone([(a+b)/2,(c+d)/2,zz],[b-a-.2,d-c-.2,2.85],'Setback office floor');
    }
    // The sky garden is an open roof terrace on the street corner.
    // Its tall open screen wraps a compact solid lift/stair pavilion.
    // An eighth-floor roof plan locates the return and the open bays.
    const terrace=7*h, roof=8*h, px=35.9,py=3.42;
    for(const [x,y,dx,dy] of [[px,py-1.45,4.8,.13],[px,py+1.45,4.8,.13],[px-2.36,py,.13,2.90],[px+2.36,py,.13,2.90]])
      g.box([x,y,terrace+1.44],[dx,dy,2.88],'core','Sky-garden service pavilion',2);
    g.box([px,py,terrace+2.94],[4.9,3.02,.17],'plate','Setback pavilion roof on open terrace',4);
    for(const [a,b] of [[[29.5,0],[48,0]],[[48,0],[48,12.45]],[[48,12.45],[44.85,12.45]]]){
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(length/1.24));
      g.beam([...a,roof],[...b,roof],.11,.15,'secondary','Sky-garden open screen head rail',3);
      for(let i=0;i<=n;i++){
        const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;
        if(i===0&&a[0]===48)continue;
        g.box([x,y,terrace+h*.5],[a[1]===b[1]?.20:.12,a[1]===b[1]?.12:.20,h],'secondary','Full-height fins around open sky garden',4);
      }
    }
    // The short street elevations return around the notched end of the ring.
    for(let floor=0;floor<7;floor++)for(const [x,lo,hi] of [[floor>=6?2:0,floor>=6?1.35:0,floor>=6?22.65:24],[48,0,12.45],[44.85,12.45,17.5],[48,17.5,24]]){
      for(let y=lo+.3;y<hi;y+=.92){
        const sign=x<3?-1:1;
        g.box([x+sign*.012,y,(floor+.5)*h],[.028,.09,h],'secondary','Curtain-wall backing at end return, schematic',4);
        g.box([x+sign*.10,y,(floor+.5)*h],[.16,.22,h-.15],'secondary','Powder-coated aluminum end facing strip',4);
      }
    }
    for(const {stair,lift,near} of groups){
      const [a,b,c,d]=stair,[la,lb,lc,ld]=lift;
      for(let level=0;level<7;level++){
        const z=level*h,mid=z+h/2,entry=near?c:d,back=near?d:c;
        for(const x of [a,b])g.box([x,(c+d)/2,mid],[.10,d-c,h],'core','Enclosed office stair side wall',2);
        g.box([(a+b)/2,back,mid],[b-a-.10,.10,h],'core','Stair enclosure return at courtyard',2);
        const start=near?entry+.35:entry-.35,turn=near?back-.43:back+.43;
        g.beam([a+.35,start,z],[a+.35,turn,z+h/2],.69,.15,'secondary','Stair flight inside office core',3);
        g.beam([b-.35,turn,z+h/2],[b-.35,start,z+h],.69,.15,'secondary','Stair flight inside office core',3);
        g.box([(a+b)/2,turn,z+h/2],[b-a,.59,.14],'secondary','Office stair half-landing',3);
        g.box([(a+b)/2,entry,z],[b-a,.73,.14],'secondary','Office stair floor landing',3);
        for(const y of [lc,(lc+ld)/2,ld])g.box([(la+lb)/2+(la<20?-.025:.025),y,mid],[lb-la-.05,.10,h],'core','Division between paired office lifts',2);
        const rear=la<20?lb:la;
        g.box([rear,(lc+ld)/2,mid],[.10,ld-lc,h],'core','Office lift bank rear wall',2);
      }
    }
    g.box([10,-.13,3*h],[.58,.32,.23],'joint','Slab-to-curtain-wall interface, schematic',3);
  }
};
const p=window.ATLAS[11];
p.sheetPart=o=>({...o,center:unmap(o.center),lo:unmap(o.lo),hi:unmap(o.hi)});
for(const group of ['bay','joint'])p.focus[group]=[...locate(p.focus[group]),p.focus[group][3]*Math.max(sx(1),sy(1))];
for(const call of p.callouts)call.at=locate(call.at);
})();
