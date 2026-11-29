window.ATLAS[38] = {
  "name": "City of London Freemen’s School Swimming Pool",
  "architect": "Hawkins\\Brown",
  "location": "Ashtead, Surrey, UK",
  "material": "Mass timber",
  "summary": "Successive glulam portals cross a rectangular competition pool. Their high points move from one side to the other, producing a diagonal ridge above the six straight swimming lanes.",
  "scaleNote": "The 82 ft water length establishes scale. The roof study interpolates the shifting high point between drawing-derived endpoints. The glulam portals are at approximately 8 ft 2½ in centers, with sections about 8⅝ in wide by 3 ft 4⅛ in deep. The tank invert is traced in longitudinal section. The structural section gives a 3⅛ in CLT roof panel. The concealed joint, steelwork, stair stringer sections and accessible service void are simplified.",
  "sourceNotes": [
    "The upper and lower floor plans show the pool and the stacked accommodation at its short end. The concept diagram traces the diagonal ridge across the entire roof.",
    "Eckersley O’Callaghan identifies a glulam portal series and a CLT envelope with limited steel inserts. The portal knees use concealed connections. Roof and upper wall panels act as diaphragms against lateral loads. The east accommodation switches to steel framing."
  ],
  "references": [
    {
      "title": "Studio precedent folder · drawings and photographs",
      "url": "https://drive.google.com/drive/folders/1alBcAUzQF6OP8O2LJioC1FZKtWeY9hT4"
    },
    {
      "title": "Eckersley O’Callaghan · structural engineer’s project account",
      "url": "https://www.eocengineers.com/projects/city-of-london-freemens-school-swimming-pool-299/"
    }
  ],
  "chapters": [
    {
      "title": "Program and spatial organization",
      "body": "Six 82 ft lanes establish a clear rectangle. The surrounding route and the changing and ancillary rooms occupy its edges and short end. The section steps into the slope to keep the apparent building height low.",
      "look": "Turn to plan view and count the lane spaces. Then read the stacked accommodation beyond the short end.",
      "source": "FreemansSwimmingPool_UpperGroundFloorPlan.jpg · FreemansSwimmingPool_LowerGroundFloorPlan2.jpg"
    },
    {
      "title": "Materials, members and supports",
      "body": "Glulam portal frames span the pool. CLT encloses the hall and participates in the structural envelope. The base and pool tank use reinforced concrete. Steel inserts are limited in the exposed timber construction.",
      "look": "At the knee, follow the butt joint between the rafter and the inside face of the stanchion. Compare the two slopes with the offset fabrication joints shown in the connection drawings.",
      "source": "Freemen_s School Swimming Pool - Eckersley O_Callaghan.pdf"
    },
    {
      "title": "Structural bay and type family",
      "body": "The portal keeps its two side bearings as its crown moves progressively across the section. Two neighboring portals therefore define a bay with similar supports and unequal rafter lengths.",
      "look": "Isolate a central frame and compare its left and right rafters with those two bays farther along.",
      "source": "diagram.jpg · 1 GIF of Freeman Structure.gif"
    },
    {
      "title": "Grid and building continuity",
      "body": "The pool edges and post lines remain straight in plan. The panels between the portal frames follow changing roof slopes, producing continuity despite geometric variation.",
      "look": "Look down on a bearing line. Follow the changing crown location while the bearing stays aligned.",
      "source": "FreemansSwimmingPool_UpperGroundFloorPlan.jpg · model of freeman pool.jpg"
    },
    {
      "title": "From bay to building form",
      "body": "The moving ridge lowers the roof above selected edges and lifts it where the spatial brief needs more height. The straight tank and two triangular roof planes impose different directional patterns on the same room.",
      "look": "Overlay the pool lanes visually with the diagonal roof seam. Which changes direction?",
      "source": "diagram.jpg · FreemansSwimmingPool_Section.jpg"
    },
    {
      "title": "Prefabrication, assembly and physical model",
      "body": "A shared 3D model coordinated the complex geometry and informed contractor drawings. The timber superstructure was prefabricated and erected in just over three weeks. For a study model, label the frames in sequence before adding the envelope.",
      "look": "Swap two neighboring frame templates and check whether their roof edges still accept the same panel.",
      "source": "Eckersley O’Callaghan · project account and erection sequence"
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      3.4,
      11.5
    ],
    "joint": [
      -9.7,
      0.067,
      5.52,
      1.6
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        0,
        -0.55
      ],
      "title": "Six-lane pool",
      "body": "The fixed pool geometry establishes the long axis.",
      "chapter": 0
    },
    {
      "at": [
        -9.7,
        0.067,
        5.52
      ],
      "title": "Portal knee",
      "body": "The leg and roof member meet at the straight bearing line.",
      "chapter": 1
    },
    {
      "at": [
        -2.2,
        0,
        6.6
      ],
      "title": "Moving crown",
      "body": "Adjacent frames locate this high point at different positions.",
      "chapter": 2
    },
    {
      "at": [
        4.8,
        9,
        6.1
      ],
      "title": "Panel field",
      "body": "The CLT envelope connects neighboring portal planes.",
      "chapter": 3
    },
    {
      "at": [
        0,
        18.5,
        1.8
      ],
      "title": "Ancillary block",
      "body": "Changing and support spaces occupy the short end.",
      "chapter": 0
    }
  ],
  build(g) {
    const left=-10.1,right=12.8,first=-15,last=27.5, timberEnd=15, pitch=2.5;
    function frame(y) {
      const t=(y-first)/(last-first);
      return [[left,y,6.6-2.8*t],[left+(right-left)*t,y,6.6],[right,y,3.8+2.8*t]];
    }
    const count=(last-first)/pitch;
    // Scale the section against its 25 m pool. A short run flattens at
    // each end. Keep the sloping tank separate from the level substructure.
    const bottom=[[-12.67,-1.78],[-10.5,-2.11],[8.15,-1.04],[12.67,-1.04]];
    for(let i=0;i<bottom.length-1;i++){
      const [a,za]=bottom[i],[b,zb]=bottom[i+1];
      g.face([[-6.82,a,za],[6.82,a,za],[6.82,b,zb],[-6.82,b,zb]],'core','Concrete pool invert',1);
      g.face([[-6.82,b,zb-.2],[6.82,b,zb-.2],[6.82,a,za-.2],[-6.82,a,za-.2]],'core','Pool invert soffit',1);
      for(const x of [-6.82,6.82])g.face([[x,a,za],[x,b,zb],[x,b,zb-.2],[x,a,za-.2]],'core','Pool invert edge',1);
      for(const k of [-6.82,6.82])g.face([[k,a,za],[k,b,zb],[k,b,0],[k,a,0]],'core','Concrete pool wall',1);
    }
    for(const [yy,z] of [bottom[0],bottom.at(-1)])g.box([0,yy,z/2],[13.85,.23,-z],'core','Concrete pool end wall',1);
    g.box([0,0,-2.49],[13.99,26.0,.19],'core','Level base beneath the tank void',1);
    // Section 1102 places the peripheral service void between a reinforced concrete
    // deck and a raft. Split these continuous surfaces at frame lines for a complete bay section.
    for(let y=first;y<timberEnd;y+=pitch){
      for(const [a,b,side] of [[left-.51,-6.82,left],[6.82,right+.51,right]]){
        const cy=y+pitch/2;
        g.box([(a+b)/2,cy,-.15],[b-a,pitch,.30],'core','Poolside deck',1);
        g.box([(a+b)/2,cy,-2.49],[b-a,pitch,.19],'core','Perimeter service passage base',1);
        g.box([side,cy,(-2.395-.30)/2],[.30,pitch,2.395-.30],'core','Concrete duct outer wall',1);
      }
    }
    for(let j=0;j<7;j++)g.beam([-6.66+j*2.22,-12.49,-.22],[-6.66+j*2.22,12.49,-.22],.045,.045,'grid','Lane boundary',1);
    for(const y of [-13.9,13.9])g.box([0,y,-.06],[13.9,2.2,.19],'plate','Pool end deck',1);
    for(let i=0;i<=count;i++){
      const y=first+pitch*i,p=frame(y);
      if(y<=timberEnd){
        // Cut timber against the common knee and ridge planes, as in a prefabricated portal.
        // The section follows the published 220 by 1,020 mm member.
        const profile=(ring,role,name)=>{
          const n=ring.length,faces=[ring.map((_,i)=>i).reverse(),ring.map((_,i)=>i+n)];
          for(let k=0;k<n;k++)faces.push([k,(k+1)%n,(k+1)%n+n,k+n]);
          const vertices=dy=>ring.map(([x,z])=>[x,y+dy,z]);
          g.mesh([...vertices(-.11),...vertices(.11)],faces,role,name,2,{closed:true});
        };
        const crown=p[1][0];
        const roofTop=x=>6.6+.51-2.8/(right-left)*Math.abs(x-crown);
        for(const side of [left,right]){
          g.box([side,y,.08],[1.05,.35,.16],'support','Concrete portal bearing',1);
          const a=side-.51,b=side+.51;
          const upper=[b,...(crown>a && crown<b?[crown]:[]),a].map(x=>[x,roofTop(x)]);
          profile([[a,.16],[b,.16],...upper],'support','Glulam portal leg');
        }
        // The fabricated knee detail places the concealed bearing at the inside face
        // of the full-height stanchion. The vertical division at the crown is analytical.
        const ends=[left+.51,...(crown>left+.51 && crown<right-.51?[crown]:[]),right-.51];
        for(let j=1;j<ends.length;j++){
          const a=ends[j-1],b=ends[j];
          profile([[a,roofTop(a)-1.02],[b,roofTop(b)-1.02],[b,roofTop(b)],[a,roofTop(a)]],'primary','Glulam portal rafter');
        }
      }
      if(y>timberEnd){
        // Keep a common deck bearing over the change from deep timber rafters
        // to shallower steel. The centre column reaches the actual sloping beam.
        const upper=p.map(([x,y,z])=>[x,y,z+.335]);
        for(const x of [left,(left+right)/2,right]){
          const j=x<=upper[1][0] && upper[1][0]!==left?0:1;
          const a=upper[j],b=upper[j+1],t=b[0]===a[0]?0:(x-a[0])/(b[0]-a[0]);
          const h=a[2]+t*(b[2]-a[2])-.15;
          g.beam([x,y,0],[x,y,h],.18,.2,'support','Ancillary steel column',2);
        }
        for(let k=0;k<2;k++)g.beam(upper[k],upper[k+1],.18,.35,'primary','Ancillary steel roof beam',2);
        const floorEdge=y>=24.9?3.6:y>19.85 && y<23.68?10.22:right;
        g.beam([left,y,2.72],[floorEdge,y,2.72],.18,.32,'primary','Ancillary upper-floor steel beam',2);
      }
      if(i===count)continue;
      const q=frame(y+pitch);
      for(let k=0;k<2;k++){
        if(y<timberEnd){
          const panelEdge=(row,i)=>{
            const x=i===0?left-.51:i===2?right+.51:row[1][0];
            return [x,row[i][1],6.6+.51-2.8/(right-left)*Math.abs(x-row[1][0])];
          };
          const base=[panelEdge(p,k),panelEdge(p,k+1),panelEdge(q,k+1),panelEdge(q,k)];
          const upper=base.map(([x,y,z])=>[x,y,z+.08]);
          g.mesh([...base,...upper],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'plate','CLT roof panel field',4,{closed:true});
        }else{
          const pts=[p[k],p[k+1],q[k+1],q[k]].map(v=>[v[0],v[1],v[2]+.51]);
          const unique=pts.filter((v,n)=>!pts.slice(0,n).some(w=>Math.hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2])<.001));
          g.face(unique,'plate','Ancillary roof field',4);
        }
      }
      if(y>=timberEnd)for(const k of [0,2])g.beam(p[k],q[k],.13,.18,'secondary','Ancillary steel eaves rail',3);
    }
    // Engineer’s BIM (figure 07): five steel roof intervals continue the
    // timber spacing, with orthogonal rails and diagonal restraint at the ends.
    function steelRoof(x,y){
      const pts=frame(y),j=x<=pts[1][0] && pts[1][0]!==left?0:1;
      const a=pts[j],b=pts[j+1],t=b[0]===a[0]?0:(x-a[0])/(b[0]-a[0]);
      return [x,y,a[2]+t*(b[2]-a[2])+.335];
    }
    const rails=[left,left+.22*(right-left),left+.48*(right-left),left+.75*(right-left),right];
    for(let y=timberEnd;y<last;y+=pitch){
      for(const x of rails)g.beam(steelRoof(x,y),steelRoof(x,y+pitch),.15,.26,'secondary','Ancillary steel longitudinal roof rail',3);
    }
    const bracePoint=(x,y,drop)=>{const [a,b,z]=steelRoof(x,y);return [a,b,z-drop];};
    for(const [x0,x1,y] of [[rails[0],rails[1],last-pitch],[rails[3],rails[4],last-pitch]]){
      g.beam(bracePoint(x0,y,.21),bracePoint(x1,y+pitch,.21),.075,.075,'brace','Steel roof-plane diagonal',3);
      g.beam(bracePoint(x1,y,.34),bracePoint(x0,y+pitch,.34),.075,.075,'brace','Steel roof-plane diagonal',3);
    }
    for(const [a,b] of [[timberEnd,timberEnd+pitch],[timberEnd+pitch,timberEnd]]){
      const side=a===timberEnd?-1:1,x=right+side*.055;
      g.beam([x,a,.20],[x,b,steelRoof(right,b)[2]],.09,.09,'brace','Ancillary side-wall cross brace',3);
    }
    // The west end has an additional row of verticals on the deep-end wall.
    for(let i=1;i<=6;i++){
      const t=i/7,x=left+(right-left)*t,h=6.6-2.8*t;
      g.box([x,first,h/2],[.22,.58,h],'support','Deep-end glulam infill column',2);
    }
    // First and upper plans: an external notch and the two-flight stair cut
    // the upper plate at the east (room) end. The hall ceiling continues above.
    function upper(a,b,c,d){
      g.box([(a+b)/2,(c+d)/2,2.96],[b-a,d-c,.18],'plate','Ancillary upper floor',4);
    }
    upper(left,9.47,15,24.9);
    upper(left,3.60,24.9,27.5);
    upper(9.47,right,15,19.85);
    upper(9.47,right,23.68,24.9);
    upper(9.47,10.22,19.85,23.68);
    g.beam([9.47,19.85,2.72],[right,19.85,2.72],.16,.32,'primary','Stair opening header · schematic',2);
    g.beam([9.47,19.85,2.72],[9.47,23.68,2.72],.16,.32,'primary','Stair opening edge beam · schematic',2);
    for(let f=0;f<2;f++)for(let i=0;i<9;i++){
      const t=(i+.5)/9;
      g.box([f?12.11:10.87,19.85+(f?1-t:t)*3.00,(f+t)*1.53+.03],[1.12,.334,.10],'secondary','Ancillary return stair tread',3);
    }
    for(let f=0;f<2;f++){
      const x=f?12.11:10.87;
      const seats=Array.from({length:9},(_,i)=>(f+(i+.5)/9)*1.53-.02);
      for(const dx of [-.43,.43])
        g.stairWaist([x+dx,f?22.85:19.85],[x+dx,f?19.85:22.85],.10,seats,.15,'Changing-room stair stringer · schematic');
    }
    g.box([11.49,23.19,1.56],[2.62,.92,.12],'plate','Ancillary stair landing',4);
    // Hawkins/Brown's lower plan sets the two banks of changing rooms behind the pool.
    g.box([(left+right)/2,(timberEnd+last)/2,-.09],[right-left,last-timberEnd,.22],'core','Changing floor slab',1);
    const planX=v=>left+(v-224)*(right-left)/392, planY=u=>timberEnd+(u-650)*(last-timberEnd)/210;
    const wall=(u0,v0,u1,v1,lo=0,hi=2.80,name='Lower changing partition')=>{
      const a=[planX(v0),planY(u0)],b=[planX(v1),planY(u1)];
      g.box([(a[0]+b[0])/2,(a[1]+b[1])/2,(lo+hi)/2],[Math.max(.105,Math.abs(a[0]-b[0])),Math.max(.105,Math.abs(a[1]-b[1])),hi-lo],'plate',name,4);
    };
    for(const [u0,v0,u1,v1] of [[650,224,860,224],[860,224,860,616],[860,616,650,616],[650,261,691,261],[692,261,692,518],[650,355,692,355],[650,443,692,443],[774,296,774,518],[712,260,836,260],[712,297,836,297],[712,518,733,518],[751,518,799,518],[818,518,836,518],[690,562,818,562],[818,562,818,616]]){
      wall(u0,v0,u1,v1);
    }
    for(const u of [714,734,754,774,795,816,836])wall(u,261,u,297);
    for(const u of [733,754,774,795,816])wall(u,482,u,518);
    // The upper window looks directly down the lanes from the pool-end lobby.
    // Its jamb positions follow the thick and interrupted line on the upper plan.
    const endHead=x=>steelRoof(x,15)[2]-.845;
    const openingBand=(v0,v1,lo,name)=>{
      const a=planX(v0),b=planX(v1),c=frame(15)[1][0];
      const splits=c>a && c<b?[a,c,b]:[a,b];
      for(let i=1;i<splits.length;i++){
        const a=splits[i-1],b=splits[i],ha=endHead(a),hb=endHead(b);
        if(Math.max(ha,hb)<=lo)continue;
        if(Math.min(ha,hb)<lo){
          const cut=a+(b-a)*(lo-ha)/(hb-ha),x=ha>lo?a:b;
          g.face([[cut,15,lo],[x,15,lo],[x,15,endHead(x)]],'plate',name,4);
        }else g.face([[a,15,lo],[b,15,lo],[b,15,hb],[a,15,ha]],'plate',name,4);
      }
    };
    for(const [v0,v1] of [[224,372],[459,616]])openingBand(v0,v1,3.05,'Pool-end upper wall');
    wall(650,372,650,459,3.05,3.55,'Viewing window sill wall');
    openingBand(372,459,5.20,'Viewing window head');
    for(const v of [372,401,430,459]){
      const x=planX(v),head=Math.min(5.20,endHead(x-.033),endHead(x+.033));
      if(head>3.55)g.beam([x,15,3.55],[x,15,head],.065,.085,'secondary','Viewing window timber mullion',3);
    }
    for(const [v0,v1] of [[224,270],[303,351],[381,430],[459,474],[504,515],[556,616]])wall(650,v0,650,v1);
    // Site photographs show opaque CLT wall heads above the continuous pool
    // glazing and a fixed timber spectator ledge along the wider deck.
    for(let i=0;i<12;i++){
      const a=first+i*pitch,b=a+pitch,pa=frame(a),pb=frame(b);
      for(const ix of [0,2]){
        const direction=ix===0?-1:1,xx=pa[ix][0]+direction*.51;
        const outer=xx+direction*.08;
        const head=r=>6.6+.51-2.8/(right-left)*Math.abs(xx-r[1][0]);
        const side=x=>[[x,a,3.12],[x,b,3.12],[x,b,head(pb)],[x,a,head(pa)]];
        g.mesh([...side(xx),...side(outer)],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'plate','CLT wall head between portals',4,{closed:true});
      }
    }
    for(let i=0;i<7;i++){
      const a=left+i*(right-left)/7,b=left+(i+1)*(right-left)/7;
      const h=x=>6.6-2.8*(x-left)/(right-left)+.49;
      g.face([[a,first,3.12],[b,first,3.12],[b,first,h(b)],[a,first,h(a)]],'plate','Deep-end CLT head over glazing',4);
    }
    // The rear CLT bench seats into the stanchions. Photo 902 shows a second
    // lower seat on a continuous plinth closer to the water.
    for(let y=-12.5;y<12.5;y+=pitch){
      const cy=y+pitch/2;
      g.box([right,cy,.67],[.92,pitch-.22,.12],'plate','Pool spectator bench between stanchions',4);
      g.box([right-1.9,cy,.135],[.56,pitch,.27],'support','Low poolside bench plinth',1);
      g.box([right-1.9,cy,.32],[.69,pitch,.10],'plate','Low poolside spectator bench',4);
    }
    for(let i=0;i<=count;i++){
      const yy=first+i*pitch;
      if(i===count)break;
      const pp=frame(yy),qq=frame(yy+pitch);
      for(const ix of [0,2]){
        let a=pp[ix],b=qq[ix];
        if(yy<timberEnd){
          const x=ix===0?left-.51:right+.51;
          const edge=r=>[x,r[1][1],6.6-2.8/(right-left)*Math.abs(x-r[1][0])];
          a=edge(pp); b=edge(qq);
        }
        g.face([[a[0],a[1],a[2]+.51],[b[0],b[1],b[2]+.51],[b[0],b[1],b[2]+.66],[a[0],a[1],a[2]+.66]],'plate','Continuous folded roof fascia',4);
      }
    }
    g.zone([-5.53,21.17,4.22],[8.76,12.05,2.25],'Upper teaching and events room');
    g.zone([2.03,19.78,4.19],[5.70,9.28,2.15],'Upper plant and circulation');
    g.face([[-6.65,-12.5,-.19],[6.65,-12.5,-.19],[6.65,12.5,-.19],[-6.65,12.5,-.19]],'program','Competition pool water surface',4);
    g.zone([8.15,0,1.0],[2.3,25.3,1.85],'Poolside circulation');
    g.zone([(left+right)/2,21.25,1.4],[right-left-.6,12.1,2.5],'Changing and support spaces');
  }
};
