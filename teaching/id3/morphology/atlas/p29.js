window.ATLAS[29] = {
  "name": "Dymak Headquarters",
  "architect": "BIG – Bjarke Ingels Group",
  "location": "Odense, Denmark",
  "material": "Mass timber",
  "summary": "Forty-four radial timber frames enclose a shared courtyard. A rotating series of differently inclined frame heads sets the changing roof profile.",
  "scaleNote": "The 44 radial divisions follow BIG’s construction diagram. The two sections set proportions. Lindner documents a 48 m overall diameter. Using this diameter to scale the architect’s section gives approximate floor levels of 3.35 and 7.65 m. The Level 02 plan locates the curved floor rim inside the low roof. Sixteen upper-floor beam tips meet this low-roof edge. Their concealed end restraints are unresolved in the available drawings. The courtyard radius, projecting beam lengths and concealed layup remain approximate. Positive Y points up the published floor plan. Its north arrow points diagonally toward the upper left.",
  "sourceNotes": [
    "Read the two supplied sections together. The upper floors occupy different extents beneath the roof and the courtyard changes level.",
    "The model shows the radial frame and interfaces with floor sectors. The drawings reviewed do not resolve concealed connection hardware or shipment sizes."
  ],
  "references": [
    {
      "title": "Studio precedent folder",
      "url": "https://drive.google.com/drive/folders/1W-WWZry_VgqmHSr8vo3wTycwsbXCbCMV"
    },
    {
      "title": "BIG · project and seven form studies",
      "url": "https://big.dk/projects/dymak-hq-16408"
    },
    {
      "title": "Dymak · headquarters and courtyard",
      "url": "https://dymak.dk/dymak-hq-in-odense/"
    }
  ],
  "chapters": [
    {
      "title": "Walk the annulus",
      "body": "The shared ground floor includes a showroom, photographic studio and fitness space. Workplaces and meeting spaces occupy upper floors. The court gives occupants a common point of orientation around the ring.",
      "look": "Locate a path between workspaces that keeps the courtyard in view. How does the open centre change that route?",
      "source": "BIG project description. Studio longitudinalsection-5.jpg and level00–02 plans."
    },
    {
      "title": "Locate the two frame bearings",
      "body": "BIG identifies the primary structure as 44 load-bearing timber frames. Each radial frame plane carries floors and reaches from the courtyard side toward the outer elevation.",
      "look": "Select the inner upright, the outer upright and the inclined head of one frame.",
      "source": "BIG, Constructive Cross-Laminated Timber Frames diagram."
    },
    {
      "title": "Construct a wedge",
      "body": "Two neighbouring frame planes enclose one sector. Their angular increment is approximately 8.18° from the documented frame count. Equal angles produce wider frontage at the exterior.",
      "look": "Compare the arc lengths at the inner and outer supports of a single bay.",
      "source": "BIG radial structure diagram and studio siteplan-9.jpg."
    },
    {
      "title": "Find the direction that closes the ring",
      "body": "A floor sector bears between consecutive radial frames. Following the circumferential edges leads back to the starting frame. Floor levels remain horizontal as roof heights vary.",
      "look": "Trace adjacent floor sectors and mark the frame shared by both.",
      "source": "Studio longitudinalsection-5.jpg, crosssection-15.jpg and BIG construction diagram."
    },
    {
      "title": "Vary the section around the courtyard",
      "body": "The northern roof edge rises towards views of the landscape. To the south the roof descends, shaping shade and solar exposure. Roof profiles and glazing change as circulation continues around the ring.",
      "look": "Compare the north and south sections. At which outer edge can an additional floor fit?",
      "source": "Dymak, Dymak HQ in Odense. Studio north and south elevations."
    },
    {
      "title": "Index the frames",
      "body": "A teaching model needs 44 angular positions and a section template whose head height varies by position. Number successive ribs before adding the floor and roof sectors. This is a model-making sequence.",
      "look": "Assemble three adjacent wedges. Which ends can share a template and which vary with orientation?",
      "source": "BIG geometry diagrams and studio roof, longitudinal and cross sections."
    }
  ],
  "focus": {
    "bay": [
      19,
      4,
      4.5,
      8.7
    ],
    "joint": [
      23.75,
      0,
      3.35,
      1.7
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        0.3,
        2.4
      ],
      "title": "Landscaped court",
      "body": "The middle stays open to the sky.",
      "chapter": 0
    },
    {
      "at": [
        22.7,
        1.5,
        3.35
      ],
      "title": "Sector and frame",
      "body": "This floor sector meets the radial timber frame at its edge.",
      "chapter": 3
    },
    {
      "at": [
        15.7,
        1,
        7.2
      ],
      "title": "Radial bay",
      "body": "The gap widens toward the outer circumference.",
      "chapter": 2
    },
    {
      "at": [
        0,
        23.75,
        11.0
      ],
      "title": "High northern section",
      "body": "The higher north side accommodates additional workplace space.",
      "chapter": 4
    },
    {
      "at": [
        23.75,
        0,
        3.35
      ],
      "title": "Floor intersection",
      "body": "The junction is shown to locate the panel-to-frame interface.",
      "chapter": 1
    }
  ]
,
  build(g) {
    const n=44, inner=12, outer=23.75;
    const angle=i=>2*Math.PI*(i+.5)/n;
    const P=(i,r,z)=>[Math.cos(angle(i))*r,Math.sin(angle(i))*r,z];
    // Both cuts put the courtyard diameter near half the outer diameter.
    // At the low exterior edge the same radial frame rises toward the courtyard.
    const H=(i,r)=>10.65+(r===outer?6.38:-2.07)*Math.sin(angle(i));
    // Isolated middle-row column marks read across the three plans, avoiding wall segments
    // where the published graphics cannot distinguish an embedded column.
    const middle=new Set([0,1,7,8,13,14,15,16,20,21,24,25,27,32,33,34,35,36,39,40,41]);
    const floorEdge=(i,z)=>{
      const south=-Math.sin(angle(i)),low=H(i,inner),high=H(i,outer);
      const a=z===3.35&&south>.65?inner+(south-.65)*16:z===7.65&&south<-.45?inner+(-south-.45)*7.3:inner;
      // Trace the southern floor edge from Level 02. At the middle of the low
      // side the rim still lies outside the courtyard. The roof occupies the rest of the wedge.
      const arcCenter=-10.95,arcRadius=27.3;
      let b=z===7.65?Math.min(outer,arcCenter*south+Math.sqrt(arcRadius**2-arcCenter**2*(1-south**2))):outer;
      if(high<z+.35)b=Math.min(b,inner+(outer-inner)*(low-z-.35)/(low-high));
      return [a,Math.max(a,b)];
    };
    for(let i=0;i<n;i++){
      const j=i+1, z0=H(i,inner), z1=H(i,outer);
      // The breadth runs tangentially at every angle. Upright sections therefore turn with each spoke.
      const slope=(z1-z0)/(outer-inner),under=.325*Math.hypot(1,slope);
      const upright=(r,depth,name)=>{
        const c=Math.cos(angle(i)),s=Math.sin(angle(i)),points=[];
        for(const top of [false,true])for(const [dr,dt] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const z=top ? z0+(r+dr*depth/2-inner)*slope-under : 0;
          points.push([c*(r+dr*depth/2)-s*dt*.155,s*(r+dr*depth/2)+c*dt*.155,z]);
        }
        g.mesh(points,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'support',name,1,{closed:true});
      };
      upright(inner,.50,'Courtyard-side face of timber frame');
      upright(outer,.5,'Outer bearing of timber frame');
      if(middle.has(i)){
        upright(17.9,.38,'Interior timber post on middle support ring');
      }
      g.beam(P(i,inner,z0),P(i,outer,z1),.31,.65,'primary','Radial timber frame head',2);
      const edgeBetween=(a,b,clearance,w,d,name)=>{
        const length=Math.hypot(b[0]-a[0],b[1]-a[1]),setback=clearance/(length*Math.cos(Math.PI/n));
        const at=t=>a.map((v,k)=>v+t*(b[k]-v));
        g.beam(at(setback),at(1-setback),w,d,'secondary',name,3);
      };
      edgeBetween(P(i,inner,z0),P(j,inner,H(j,inner)),.155,.19,.30,'Court edge between frames');
      edgeBetween(P(i,outer,z1),P(j,outer,H(j,outer)),.155,.19,.30,'Outer edge between frames');
      const pan=(a,b,z,name)=>g.face([P(i,a,z),P(i,b,z),P(j,b,z),P(j,a,z)],'plate',name,4);
      const occupy=(a,b,base,top,name)=>{
        const points=[P(i,a,base),P(i,b,base),P(j,b,base),P(j,a,base),P(i,a,top),P(i,b,top),P(j,b,top),P(j,a,top)];
        g.mesh(points,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'program',name,4,{closed:true});
      };
      occupy(inner+.18,outer-.18,.03,2.85,'Shared ground-floor ring');
      pan(inner,outer,0,'Ground-floor annular sector');
      for(const z of [3.35,7.65]){
        const [a,b]=floorEdge(i,z),[c,d]=floorEdge(j,z);
        if(Math.min(b-a,d-c)<.08)continue;
        // Where the upper rim withdraws, the radial member still meets the frame.
        // The plan does not record hidden connections at the cropped low-roof edge.
        const innerBearing=H(i,inner)>z?inner:a;
        const outerBearing=H(i,outer)>z+.23?outer:b;
        // Clear each full-height post in plan. Horizontal timber meets its face.
        const supportFaces=[[inner,.25],[outer,.25]];
        if(middle.has(i))supportFaces.push([17.9,.19]);
        const occupied=supportFaces.filter(([r])=>z0+(r-inner)*slope-under>=z-.4)
          .sort(([r],[s])=>r-s);
        let start=innerBearing;
        const segment=(r,s)=>{
          if(s-r>.015)g.beam(P(i,r,z-.20),P(i,s,z-.20),.28,.4,'primary','Radial floor bearing in frame plane',2);
        };
        for(const [r,half] of occupied){
          if(r+half<=start || r-half>=outerBearing)continue;
          segment(start,r-half);start=r+half;
        }
        segment(start,outerBearing);
        g.face([P(i,a,z),P(i,b,z),P(j,d,z),P(j,c,z)],'plate','Floor sector between radial frames',4);
        edgeBetween(P(i,a,z-.19),P(j,c,z-.19),.14,.20,.38,'Timber header following the floor opening');
        const freeHeight=Math.min(z===3.35?3.7:4,Math.min(H(i,inner),H(j,inner),H(i,outer),H(j,outer))-z-.32);
        if(freeHeight>1.7){
          const base=[P(i,a+.07,z+.04),P(i,b-.07,z+.04),P(j,d-.07,z+.04),P(j,c+.07,z+.04)];
          g.mesh([...base,...base.map(q=>[q[0],q[1],q[2]+freeHeight])],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'program',z===3.35?'First upper workplace sectors':'Second upper workplace sectors',4,{closed:true});
        }
      }
      if(i===0){
        g.box(P(0,24,3.35),[.20,.11,.7],'secondary','200 mm façade cover cap at frame line, partial height',3);
      }
      // At each spoke use the actual top edge of the inclined frame head.
      const cover=k=>{
        const zi=H(k,inner),zo=H(k,outer),slope=(zo-zi)/(outer-inner);
        return .325*Math.hypot(1,slope);
      };
      const aa=P(i,inner,z0+cover(i)),bb=P(i,outer,z1+cover(i));
      const cc=P(j,outer,H(j,outer)+cover(j)),dd=P(j,inner,H(j,inner)+cover(j));
      g.face([aa,bb,cc],'plate','Roof sector, outer triangle',4);
      g.face([aa,cc,dd],'plate','Roof sector, inner triangle',4);

    }
    // BIG's Level 00 and 01 plans show fan-shaped seating and a narrower walking stair.
    const rim=Array.from({length:n},(_,i)=>P(i,inner,0));
    function cut(poly,distance){
      const out=[];
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length],da=distance(a),db=distance(b);
        if(da>=0)out.push(a);
        if(da*db<0){const t=da/(da-db);out.push(a.map((v,k)=>v+(b[k]-v)*t));}
      }
      return out;
    }
    const front=(k,x)=>-5.65+k*.96-(.086-.0133*k)*x*x;
    const levels=7, rise=3.35/levels;
    // Trace one outline per tread after clipping. Construction strips are internal to the calculation.
    const surfaces=new Map();
    const surface=(poly,z,name)=>{
      const key=name+z;
      if(!surfaces.has(key))surfaces.set(key,{z,name,edges:new Map()});
      const edges=surfaces.get(key).edges;
      const id=q=>q.slice(0,2).map(v=>Math.round(v*1e6)).join(',');
      for(let j=0;j<poly.length;j++){
        const a=poly[j],b=poly[(j+1)%poly.length],u=id(a),v=id(b);
        if(u===v)continue;
        if(!edges.delete(v+';'+u))edges.set(u+';'+v,{a,b,u,v});
      }
    };
    function stepFace(poly,at,za,zb,name){
      const end=poly.filter(v=>Math.abs(v[1]-at(v[0]))<1e-6).map(v=>v[0]);
      const left=Math.min(...end),right=Math.max(...end);
      if(right-left>1e-6)g.face([[left,at(left),za],[right,at(right),za],[right,at(right),zb],[left,at(left),zb]],'plate',name,4);
    }
    for(let x=-inner;x<inner;x+=1){
      const strip=cut(cut(rim,q=>q[0]-x),q=>x+1-q[0]);
      const edge=(k,u)=>front(k,x)+(front(k,x+1)-front(k,x))*(u-x);
      for(let k=0;k<=levels;k++){
        let poly=strip;
        if(k>0)poly=cut(poly,q=>q[1]-edge(k-1,q[0]));
        if(k<levels)poly=cut(poly,q=>edge(k,q[0])-q[1]);
        if(poly.length<3)continue;
        surface(poly,k*rise,'Stepped courtyard ground');
        if(k>0)stepFace(poly,u=>edge(k-1,u),(k-1)*rise,k*rise,'Courtyard seating riser');
        if(k===levels)continue;
        const center=5.15+.47*k;
        for(let j=1;j<=2;j++){
          const offset=(3-j)*.24;
          const nose=u=>edge(k,u)-offset;
          let tread=cut(cut(poly,q=>q[0]-center+.85),q=>center+.85-q[0]);
          tread=cut(cut(tread,q=>q[1]-nose(q[0])),q=>nose(q[0])+.24-q[1]);
          if(tread.length<3)continue;
          surface(tread,(k+j/3)*rise,'Courtyard walking stair tread');
          stepFace(tread,nose,(k+(j-1)/3)*rise,(k+j/3)*rise,'Courtyard walking stair riser');
        }
      }
    }
    for(const {z,name,edges} of surfaces.values()){
      const next=new Map([...edges.values()].map(e=>[e.u,e]));
      while(next.size){
        let e=next.values().next().value;
        const loop=[];
        while(e && next.delete(e.u)){
          loop.push([e.a[0],e.a[1],z]);e=next.get(e.v);
        }
        if(loop.length>=3)g.face(loop,'plate',name,4);
      }
    }
    g.zone([0,3.1,3.40],[5.8,3.1,.10],'Open landscaped court terrace');

    g.box(P(0,23.75,3.35),[.62,.37,.32],'joint','Intersection of radial frame and floor sector',3);
  }

};
