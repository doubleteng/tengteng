window.ATLAS[33] = {
  "name": "Regional Sports Centre Sargans",
  "architect": "Ruprecht Architekten and HILDEBRAND",
  "location": "Sargans, Switzerland",
  "material": "Mass timber",
  "summary": "Forty closely spaced spruce frames span a four-court hall. At the side of the courts the same structural cadence accommodates a two-storey wing.",
  "scaleNote": "Strahm’s fabrication section gives 29.60 m between axes, 28.80 m clear, a 140 × 1,440 mm roof beam and 140 × 800 mm uprights. The two documented pitches are 1.65 and 1.84 m. The central study uses 1.65 m. A 1:750 ground plan indicates four wider intervals at each end. Roof camber is omitted. The plan fixes the four service-wing stair positions. The continuous sloping underside is schematic.",
  "sourceNotes": [
    "The studio cross-section shows a low annex, a tall clear-span hall and a lower two-storey wing. It also shows the different upper and lower lengths of the wing.",
    "WaltGalmarini documents reuse of old timber piles plus new piles in more highly loaded areas. The 3D foundation layer locates the concrete slab. It does not reconstruct a pile schedule."
  ],
  "references": [
    {
      "title": "Studio precedent folder",
      "url": "https://drive.google.com/drive/folders/1GSGsEmZgusgYJ5sn5Q0LDZu_OJdNttVq"
    },
    {
      "title": "WaltGalmarini · structural project account",
      "url": "https://waltgalmarini.ch/en/projects/rsa-regional-sports-facility-sargans/"
    },
    {
      "title": "HILDEBRAND · architectural project",
      "url": "https://hildebrand.ch/en/architecture/sportzentrum-sargans"
    }
  ],
  "chapters": [
    {
      "title": "Fit courts between support lines",
      "body": "The main gym accommodates four courts in an uninterrupted volume. Smaller fitness and changing spaces fit in the two-storey side wing. The span and the number of occupied levels change at their shared edge.",
      "look": "Compare a transverse path through the main court with one through the side wing. Where does a floor enter the section?",
      "source": "Studio 4-Section.jpg. Blumer Lehmann, Quadruple timber gym for sports centre Sargans."
    },
    {
      "title": "Read the hall beam and its secondary panels",
      "body": "Linear spruce glulam members form the main structure. Timber panels cross between closely spaced frame planes. A timber–concrete composite slab serves the two-storey portion, including the floor beneath wet areas.",
      "look": "Trace a piece of roof panel across its short direction, then follow the much longer supporting beam.",
      "source": "WaltGalmarini structural report and Blumer Lehmann project sheet."
    },
    {
      "title": "Compare the 1.65 m strip and the 28.80 m clear span",
      "body": "Strahm documents 40 frame lines and two pitches, 1.65 m and 1.84 m. The main hall is approximately 30 m wide and 10 m high. One narrow roof strip sends load sideways to frames that span the full court.",
      "look": "Select two adjacent frame lines, then compare their separation with the length of either beam.",
      "source": "Timber-gym-for-sports-centre-sargans_Blumer Lehmann.pdf."
    },
    {
      "title": "Carry the frame rhythm across the building",
      "body": "The same close spacing continues through hall, foyer and secondary rooms. The glulam frames resist transverse movement. The roof diaphragm and OSB-sheathed timber-frame walls in the changing wing provide longitudinal restraint. The reinforced concrete slab distributes load to reused and supplementary piles.",
      "look": "Trace a transverse frame to the slab. Where would a separate longitudinal load path be needed?",
      "source": "WaltGalmarini, RSA Regional Sports Facility Sargans. Studio 4-Section.jpg."
    },
    {
      "title": "Change the section without changing the spacing",
      "body": "A short low section, a high court and a two-storey wing make three roof levels visible across the same transverse cut. Narrow frame spacing gives the court an interior of closely spaced linear members.",
      "look": "Inspect an end elevation, then turn to the long side. In which view do the three roof levels read most clearly?",
      "source": "Studio 4-Section.jpg, 6-Detail.jpg and SPORTS~1.PDF."
    },
    {
      "title": "Make a short run of the building",
      "body": "A physical study needs enough neighbouring frame planes to support a removable roof strip. Add the intermediate floor only in the side wing. The manufacturer documents timber element construction and the composite floor beneath wet zones.",
      "look": "Build three frame planes at equal centres. Remove the middle plane and identify the panel spans that would change.",
      "source": "Blumer Lehmann project sheet and architect’s cross-section."
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      6.3,
      17.4
    ],
    "joint": [
      0.825,
      15,
      9.7,
      2.5
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        0,
        3.5
      ],
      "title": "Clear court",
      "body": "No internal columns interrupt the roughly 30 m span.",
      "chapter": 0
    },
    {
      "at": [
        0.825,
        14.8,
        9.7
      ],
      "title": "Frame head",
      "body": "The hall beam reaches the shared bearing line at the side wing.",
      "chapter": 1
    },
    {
      "at": [
        0,
        0,
        10.2
      ],
      "title": "1.65 m strip",
      "body": "A roof panel occupies the interval between two adjacent frame planes.",
      "chapter": 2
    },
    {
      "at": [
        0.825,
        24,
        3.65
      ],
      "title": "Composite floor",
      "body": "The intermediate floor belongs to the two-storey wing.",
      "chapter": 3
    },
    {
      "at": [
        0.825,
        -19,
        3.7
      ],
      "title": "Low annex",
      "body": "The common section steps down beyond the tall hall.",
      "chapter": 4
    }
  ]
,
  build(g) {
    const n=40,half=14.8,annex=-half-7.805,mid=half+10.65,lowerEdge=mid+4.925,upperEdge=lowerEdge+2.336;
    const pitches=Array.from({length:n-1},(_,i)=>i<4||i>=35?1.84:1.65);
    const length=pitches.reduce((sum,next)=>sum+next,0),xs=[-length/2];
    for(const p of pitches)xs.push(xs[xs.length-1]+p);
    const roofTop=10.72,wing=7.7;
    function stairStep(x,width,near,far,top,underNear,underFar,name){
      const section=[[near,top],[far,top],[far,underFar],[near,underNear]];
      const vertices=[x-width/2,x+width/2].flatMap(side=>section.map(([y,z])=>[side,y,z]));
      const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
      g.mesh(vertices,faces,'plate',name,4,{closed:true});
    }
    const stairRuns=new Map();
    for(const [center,front,back,upToCourt] of [[19.9,18.83,23.63,true],[11.5,17.10,21.90,false],[-23.15,17.10,21.90,false],[-26.4,18.83,23.63,true]]){
      const bay=xs.findIndex((x,i)=>i<xs.length-1 && center>=x && center<xs[i+1]);
      stairRuns.set(bay,{front,back,upToCourt});
    }
    for(let i=0;i<n;i++){
      const x=xs[i];
      const extrusion=(yz,role,name)=>{
        const a=yz.map(([y,z])=>[x-.07,y,z]),b=yz.map(([y,z])=>[x+.07,y,z]),n=yz.length;
        const faces=[a.map((_,k)=>k).reverse(),b.map((_,k)=>k+n)];
        for(let k=0;k<n;k++)faces.push([k,(k+1)%n,(k+1)%n+n,k+n]);
        g.mesh([...a,...b],faces,role,name,role==='support'?1:2,{closed:true});
      };
      for(const sign of [-1,1]){
        const outer=sign*(half+.40),inner=sign*(half-.40);
        extrusion([[outer,0],[inner,0],[inner,roofTop-1.44],[outer,roofTop]],'support','Spruce glulam upright in repeating frame');
      }
      for(const [y,z] of [[annex,3.48],[mid,wing-.325],[lowerEdge,3.25]]){
        g.beam([x,y,0],[x,y,z],.14,.46,'support','Side-wing glulam upright',1);
      }
      extrusion([[-half-.40,roofTop],[half+.40,roofTop],[half-.40,roofTop-1.44],[-half+.40,roofTop-1.44]],'primary','Main hall glulam roof beam');
      g.beam([x,annex,3.7],[x,-half-.40,3.7],.17,.44,'primary','Low perimeter annex beam',2);
      g.beam([x,half+.40,wing],[x,upperEdge,wing],.14,.65,'primary','Beam over two-storey side wing',2);
      for(const [a,b] of [[half+.40,mid-.23],[mid+.23,upperEdge]])g.beam([x,a,3.50],[x,b,3.50],.14,.50,'primary','Reinforced ash glulam composite-floor beam',3);
      g.beam([x,upperEdge,3.75],[x,upperEdge,wing-.325],.14,.36,'support','Upper facade upright above cantilever',1);
      if(i===n-1)continue;
      const next=xs[i+1];
      for(const [a,b,z,name] of [[-half,half,roofTop,'Flat main-hall roof'],[annex,-half,3.92,'Annex roof'],[half,upperEdge,wing+.325,'Side-wing roof'],[half,upperEdge,3.75,'Timber–concrete composite floor']]){
        if(name==='Timber–concrete composite floor' && stairRuns.has(i)){
          const {front,back,upToCourt}=stairRuns.get(i);
          for(const [u,v] of [[a,front],[back,b]])g.face([[x,u,z],[next,u,z],[next,v,z],[x,v,z]],'plate',name,4);
          const count=22,going=(back-front)/count;
          for(let k=0;k<count;k++){
            const direction=upToCourt?-1:1,near=(upToCourt?back:front)+direction*k*going;
            const start=z*k/count,top=z*(k+1)/count;
            stairStep((x+next)/2,next-x-.15,near,near+direction*going,top,Math.max(0,start-.16),top-.16,'Straight stair between service-wing frames');
          }
        }else if(name==='Timber–concrete composite floor' && i>=18 && i<=20){
          const length=mid-half;
          g.box([(x+next)/2,half+length/2,z+.025],[next-x,length,.05],'plate','50 mm precast concrete lattice-girder floor plate',4);
          g.box([(x+next)/2,half+length/2,z+.085],[next-x,length,.07],'plate','70 mm in-situ concrete wet-floor topping',4);
          g.face([[x,mid,z],[next,mid,z],[next,b,z],[x,b,z]],'plate',name,4);
        }else g.face([[x,a,z],[next,a,z],[next,b,z],[x,b,z]],'plate',name,4);
      }
      g.beam([x+.07,half,roofTop-.22],[next-.07,half,roofTop-.22],.14,.23,'secondary','Edge of short roof panel crossing adjacent frames',3);
    }
    // Two longitudinal solid fields between openings on the changing-wing plan.
    // Sheathing and studs are represented as one wall, with schematic panel joints.
    for(const first of [16,22]){
      const start=xs[first]+.07,end=xs[first+2]-.07,y=half+2.45;
      for(const [base,top] of [[0,3.75],[3.75,wing+.325]]){
        g.box([(start+end)/2,y,(base+top)/2],[end-start,.16,top-base],'core','OSB-sheathed changing-wing shear wall, sampled field',2);
      }
    }
    g.box([0,(annex+lowerEdge)/2,-.15],[length+.3,lowerEdge-annex,.30],'support','Reinforced concrete slab, pile-supported',1);
    // The miter is represented by a contact face, not a fabricated external steel block.
    for(const x of [-.825,.825])for(const sign of [-1,1]){
      const a=[x-.07,sign*(half-.4),roofTop-1.44],b=[x-.07,sign*(half+.4),roofTop];
      g.face([a,b,[x+.07,b[1],b[2]],[x+.07,a[1],a[2]]],'joint','Prestressed frame-corner contact plane',2);
    }
    const paint=(x,y,dx,dy)=>g.box([x,y,.001],[dx,dy,.002],'plate','Court striping on sports floor',4);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*length/4;
      for(const side of [-1,1]){
        paint(x+side*6.75,0,.055,27.0);
        paint(x,side*13.5,13.55,.055);
      }
      paint(x,0,13.55,.055);
      g.zone([x,0,2.1],[13.50,27,4.05],'Main gymnasium · court '+(i+1));
    }
    g.zone([0,23,5.45],[54,12.5,3.2],'Upper-level gym and support wing');
    g.zone([0,22,1.7],[54,12.2,3.2],'Changing and service areas');
  }

};
