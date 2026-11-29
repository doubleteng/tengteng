window.ATLAS[42] = {
  "name": "Agordo Congress and Exhibition Center",
  "architect": "Studio Botter + Studio Bressan",
  "location": "Agordo, Belluno, Italy",
  "material": "Mass timber",
  "summary": "Parallel glulam trusses clear a 147 ft hall. At the outside edge, vertical posts alternate with inclined struts under a folded roof that protects the glazed public elevations.",
  "scaleNote": "The 147 ft main span and published west and north canopy projections anchor the model. Trusses stand at 21 ft centers. Sections C–C′ and A–A′ guide the truss profile and the four roof crests. The north elevation and entrance photograph locate eight inclined entrance frames and the beam crossing their heads. Member sizes and concealed connections are schematic. The ground plan locates the shorter east service strip and the return in its retaining wall.",
  "sourceNotes": [
    "The course packet includes roof plans and elevations as well as photographs of the timber truss webs. ArchAlp records the transverse span and the tie to the east retaining wall.",
    "The repeated pitch reads along the long elevation. Interior photographs establish a clear-span roof with timber trusses and longitudinal secondary members."
  ],
  "references": [
    {
      "title": "Studio precedent folder · drawings and photographs",
      "url": "https://drive.google.com/drive/folders/1IRPD5q-vToahrjdz8EPTf67OvOSXUvZb"
    },
    {
      "title": "ArchAlp · Agordo project and structural description",
      "url": "https://archalp.it/sito/wp-content/uploads/2024/07/d-2-487-Archalp12-aa2412t-Dallere.pdf"
    },
    {
      "title": "L’Industria delle Costruzioni · construction account",
      "url": "https://www.lindustriadellecostruzioni.it/en/riviste/centro-congressi-e-per-esposizioni-ad-agordo-belluno/"
    },
    {
      "title": "Studio Botter + Studio Bressan · drawings and description",
      "url": "https://www.archdaily.com/925353/congress-and-exhibition-center-studio-botter-plus-studio-bressan"
    },
    {
      "title": "Arquitectura Viva · canopy dimensions",
      "url": "https://arquitecturaviva.com/works/centro-de-exposiciones-y-congresos-agordo-"
    }
  ],
  "chapters": [
    {
      "title": "Program and spatial organization",
      "body": "Exhibitions, performances and conventions can use the same hall because the floor remains clear of intermediate columns. The glazed north and west sides connect the public room with the landscape. The service side meets the slope.",
      "look": "Read the uninterrupted hall volume against the support lines at both long sides.",
      "source": "14-pianta_full.jpg · TIMBER~1.PDF pp. 9–10"
    },
    {
      "title": "Materials, members and supports",
      "body": "The truss ends alternate between glulam columns and paired inclined supports. Their timber chords and diagonals span 147 ft. Longitudinal braces at the perimeter restrain movement, and the east side connects to a concrete containment wall.",
      "look": "Identify a truss web above the hall and a façade brace from the floor. Compare their planes.",
      "source": "ArchAlp, Agordo project, p. 160 · AGORDO~1.PDF p. 7"
    },
    {
      "title": "Structural bay and type family",
      "body": "One roof bay extends between adjacent transverse trusses. Pairing several bays produces a pitched roof field. The finer curtain-wall mullions subdivide the façade independently of the main truss bearings.",
      "look": "Look along the glazed side to compare its smaller subdivisions with the distance between roof frames.",
      "source": "RHYTHM~1.PDF pp. 12–18 · 15-sezioni1_full.jpg"
    },
    {
      "title": "Grid and building continuity",
      "body": "Parallel trusses send vertical roof loads to two perimeter rows. Roof purlins span between trusses. Ties between lower chords restrain them out of plane. The inclined edge members and east retaining-wall links provide paths for horizontal actions.",
      "look": "Follow a roof panel to its nearest truss, then move along the façade to the next braced field.",
      "source": "ArchAlp, Agordo project, p. 160 · RHYTHM~1.PDF"
    },
    {
      "title": "From bay to building form",
      "body": "The repeated pitched edge follows the length of the hall. The roof extends up to 16 ft 5 in beyond the west glass and 27 ft 11 in at the north, enlarging the sheltered entrance without reducing the interior span.",
      "look": "Trace the outermost roof edge back to its last column. Compare the west side projection with the north end.",
      "source": "16-prospetti_full.jpg · Arquitectura Viva"
    },
    {
      "title": "Prefabrication, assembly and physical model",
      "body": "The structure uses dry-assembled prefabricated timber elements, machined for site fitting. Build two complete transverse trusses and one longitudinal braced edge before adding the projecting roof skin.",
      "look": "Check which elements stand in the plane of the truss and which connect the pair into a spatial unit.",
      "source": "L’Industria delle Costruzioni · construction account · AGORDO~1.PDF p. 7"
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      9.5,
      22
    ],
    "joint": [
      -22.4,
      0,
      1.3,
      2.4
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        4,
        3.3
      ],
      "title": "Flexible event hall",
      "body": "The main trusses cross the full 147 ft without intermediate posts.",
      "chapter": 0
    },
    {
      "at": [
        -22.4,
        0,
        0.45
      ],
      "title": "Braced perimeter seat",
      "body": "Two oblique façade members converge at this bearing.",
      "chapter": 1
    },
    {
      "at": [
        0,
        0,
        10.4
      ],
      "title": "Transverse truss",
      "body": "The chord and web form the long-span roof unit.",
      "chapter": 2
    },
    {
      "at": [
        24.5,
        0,
        5.85
      ],
      "title": "East-side restraint",
      "body": "The slope-side connection links the frame to the retaining structure.",
      "chapter": 3
    },
    {
      "at": [
        -26,
        12,
        11.7
      ],
      "title": "West overhang",
      "body": "The roof projects beyond the line of glass and supports.",
      "chapter": 4
    }
  ],
  build(g) {
    const west=-22.4,east=22.4,pitch=6.4,grid=Array.from({length:17},(_,i)=>(i-8)*pitch);
    const westTip=west-5,eastWall=east+6.4,north=grid[16],south=grid[0];
    function eave(i){return i>=14?12.55:11.05+.75*(2-Math.abs(i%4-2));}
    function ridge(x,h){return h+1.25*Math.max(0,1-Math.abs(x/22.4));}
    // Use a shared roof datum for the bearing faces of both member families. A girder depth
    // measured normal to the span would otherwise run through the crosswise purlin at each fold.
    const roofHeight=(x,y)=>{
      const t=Math.max(0,Math.min(16,(y-grid[0])/pitch)),i=Math.min(15,Math.floor(t));
      return ridge(x,eave(i)+(t-i)*(eave(i+1)-eave(i)));
    };
    function roofTimber(xx,yy,soffit,depth,role,name,stage){
      const points=[],faces=[],nx=xx.length,ny=yy.length,n=nx*ny;
      for(const lift of [0,depth])for(const y of yy)for(const x of xx)points.push([x,y,roofHeight(x,y)+soffit+lift]);
      for(let j=0;j<ny-1;j++)for(let k=0;k<nx-1;k++){
        const i=j*nx+k;
        faces.push([i,i+nx,i+nx+1,i+1],[i+n,i+1+n,i+nx+1+n,i+nx+n]);
      }
      const outside=(a,b)=>faces.push([a,b,b+n,a+n]);
      for(let k=0;k<nx-1;k++){outside(k,k+1);outside(n-1-k,n-2-k);}
      for(let j=0;j<ny-1;j++){outside((j+1)*nx,j*nx);outside((j+1)*nx-1,(j+2)*nx-1);}
      g.mesh(points,faces,role,name,stage);
    }
    const trussStations=Array.from({length:15},(_,i)=>west+3.2*i);
    for(let i=0;i<grid.length;i++){
      const y=grid[i],h=eave(i),bottom=h-2.35;
      for(const x of [west,east]){
        if(i%2===0){
          g.box([x,y,.18],[1.04,1.08,.36],'support','Concrete plinth on raft',1);
          g.beam([x,y,.36],[x,y,h],.38,.54,'support','Laminated timber perimeter column',2);
          for(const j of [i-1,i+1]){
            if(j<0 || j>=grid.length)continue;
            g.beam([x,y,.36],[x,grid[j],eave(j)-2.35],.31,.43,'support','Inclined glulam truss bearing',2);
          }
          g.box([x,y,.43],[.62,.55,.32],'joint','Foot of inclined timber assembly',3);
        } else g.beam([x,y,bottom],[x,y,h],.32,.4,'primary','End post above inclined bearing',2);
      }
      g.beam([west,y,bottom],[east,y,bottom],.39,.52,'primary','Long-span truss bottom chord');
      for(let k=0;k<trussStations.length;k++){
        const a=trussStations[k],b=trussStations[k+1];
        // The perimeter column or upper end post closes each truss. Only interior stations need a separate web post.
        if(k>0 && k<trussStations.length-1)g.beam([a,y,bottom+.26],[a,y,ridge(a,h)-.25],.19,.25,'primary','Timber truss web post',3);
        if(b===undefined)continue;
        roofTimber([a,b],[y-.19,y,y+.19],-.25,.5,'primary','Long-span truss upper chord',2);
        if(k<7)g.beam([a,y,ridge(a,h)],[b,y,bottom],.21,.26,'primary','Timber truss web diagonal',3);
        else g.beam([a,y,bottom],[b,y,ridge(b,h)],.21,.26,'primary','Timber truss web diagonal',3);
      }
      for(const [a,b] of [[westTip,west],[east,eastWall]])roofTimber([a,b],[y-.135,y,y+.135],-.25,.50,'primary',a===westTip?'West canopy projection':'East service roof beam',2);
      if(i%2===0 && i<=14)g.beam([east,y,bottom],[eastWall,y,3.65],.18,.20,'brace','East-side steel retaining-wall link',3);
      if(i===16)continue;
      // Interior photographs show ties joining the lower chords far below
      // the roof purlins. They restrain long-span trusses out of plane.
      for(const x of [-16,-9.6,-3.2,3.2,9.6,16]){
        g.beam([x,y,bottom+.08],[x,grid[i+1],eave(i+1)-2.27],.13,.20,'brace','Lower-chord transverse restraint',3);
      }
      // The west curtain wall reads as a finer grid behind the timber rakers.
      // Its head follows the folded eave. The canopy projects beyond it.
      const interior=west+.37, nextY=grid[i+1],nextH=eave(i+1);
      for(let m=0;m<4;m++){
        const t=m/4,yy=y+t*pitch,head=h+(nextH-h)*t-2.32;
        g.beam([interior,yy,0],[interior,yy,head],.11,.115,'secondary','West curtain wall mullion',3);
      }
      for(const z of [2.48,5.0])g.beam([interior,y,z],[interior,nextY,z],.095,.10,'secondary','West glazing transom',3);
      g.face([[westTip,y,h+.52],[westTip,nextY,nextH+.52],[westTip,nextY,nextH-.56],[westTip,y,h-.56]],'plate','Folded west eave fascia',4);
      const next=grid[i+1],h2=eave(i+1);
      for(const x of [westTip,...trussStations,eastWall]){
        roofTimber([x-.075,x,x+.075],[y,next],.25,.27,'secondary','Longitudinal roof purlin',3);
      }
      for(const [a,b] of [[westTip,west],[west,0],[0,east],[east,eastWall]])g.face([[a,y,ridge(a,h)+.52],[b,y,ridge(b,h)+.52],[b,next,ridge(b,h2)+.52],[a,next,ridge(a,h2)+.52]],'plate','Faceted roof strip',4);
    }
    g.face([[west,north,eave(16)+.52],[0,north,ridge(0,eave(16))+.52],[east,north,eave(16)+.52]],'plate','North gable above the entrance canopy',4);
    // Longitudinal A–A′ shows a paired roof-depth diagonal at each of
    // the four high stations, in addition to the trusses crossing the hall.
    for(const i of [2,6,10,14]){
      for(const j of [i-1,i+1])
        g.beam([0,grid[j],eave(j)-2.35],[0,grid[i],ridge(0,eave(i))],.20,.25,'brace','Longitudinal roof-depth diagonal',3);
    }
    // The end elevations and interior photographs show paired corner braces
    // in the end walls, independent of the rakers along the long façades.
    for(const [y,h,side] of [[south,eave(0),1],[north,eave(16),-1]]){
      const inside=y+side*.24;
      for(const [foot,head] of [[west,west+pitch],[east,east-pitch]])
        g.beam([foot,inside,.28],[head,inside,h-2.35],.23,.38,'brace','Short-end corner diagonal',2);
    }
    // The north glazing has three groups of entry doors. Floor to head
    // mullions flank these openings in the frontal photograph.
    const northDepth=north-.10, northHead=eave(16)-2.35;
    for(let i=0;i<=28;i++){
      if(i%4===0)continue; // Glulam entrance frames occupy these glazing axes.
      const x=west+i*1.6;
      const door=[-12.8,0,12.8].some(c=>Math.abs(x-c)<1.8);
      g.beam([x,northDepth,door?2.4:.05],[x,northDepth,northHead],.10,.13,'secondary','North entrance mullion',3);
    }
    for(const c of [-12.8,0,12.8]){
      for(const d of [-1.75,0,1.75])g.beam([c+d,northDepth,.05],[c+d,northDepth,2.40],.09,.13,'secondary','North entrance door jamb',3);
      g.beam([c-1.75,northDepth,2.40],[c+1.75,northDepth,2.40],.10,.14,'secondary','North entrance door head',3);
    }
    // A centered loading opening and two smaller access doors interrupt the south wall.
    const intervals=[west,-18.38,-16.82,-3.2,3.2,16.82,18.38,east];
    for(let i=0;i<intervals.length-1;i++){
      const aa=intervals[i],bb=intervals[i+1],base=i===3?3.64:i===1 || i===5?2.4:0;
      g.box([(aa+bb)/2,south-.10,(base+eave(0)-2.36)/2],[bb-aa,.18,eave(0)-2.36-base],'plate','South hall wall around access openings',4);
    }
    const northTip=north+8.5, entranceRoof=eave(16)-1.72;
    // North elevation and photo 904: paired canopy timbers align with
    // eight grounded raking frames. Transverse timber joins their heads.
    const entryAxes=Array.from({length:8},(_,k)=>west+k*pitch);
    const armLevel=entranceRoof+.12,armDepth=.38,headLevel=armLevel-armDepth/2;
    for(const x of entryAxes){
      if(x>west+.001 && x<east-.001){
        g.box([x,north,.18],[.83,.88,.36],'support','North gable concrete bearing',1);
        g.beam([x,north,.36],[x,north,armLevel],.34,.44,'support','North gable timber post',2);
      }
      for(const dx of [-.135,.135])
        g.beam([x+dx,north,armLevel],[x+dx,northTip,armLevel],.21,armDepth,'primary','North paired canopy arm',2);
      g.beam([x,north,.36],[x,north+5.6,headLevel-.12],.31,.39,'support','Raking north entry strut',2);
    }
    // Collector at the glazing and intermediate crossbeam resolve the
    // framing beyond the last raker at either corner of the canopy.
    for(const [yy,name] of [[north,'North canopy wall beam'],[north+5.6,'North canopy crossbeam above rakers']]){
      for(const [i,x] of [westTip,...entryAxes].entries()){
        const end=[...entryAxes,eastWall][i];
        g.beam([x,yy,headLevel-.16],[end,yy,headLevel-.16],.35,.32,'primary',name,2);
      }
    }
    for(const x of [westTip,eastWall])
      g.beam([x,north,armLevel],[x,northTip,armLevel],.21,armDepth,'secondary','North canopy edge rafter',3);
    const deckLevel=armLevel+armDepth/2;
    g.face([[westTip,north,deckLevel],[eastWall,north,deckLevel],[eastWall,northTip,deckLevel],[westTip,northTip,deckLevel]],'plate','North entrance roof',4);
    const serviceNorth=grid[14];
    for(let i=0;i<16;i++){
      const mid=(grid[i]+grid[i+1])/2;
      g.box([0,mid,-.14],[east-west,pitch,.28],'core','Clear hall ground slab',1);
      if(i>=14)continue;
      g.box([eastWall,mid,2.1],[.4,pitch,4.2],'core','East concrete retaining wall',1);
      g.box([(east+eastWall)/2,mid,-.11],[eastWall-east,pitch,.22],'core','East service floor',1);
      g.box([(east+eastWall)/2,mid,3.66],[eastWall-east,pitch,.20],'plate','Low service wing ceiling',4);
    }
    g.box([(east+eastWall)/2,serviceNorth,2.08],[eastWall-east,.26,4.16],'core','Service wing north return',1);
    for(let i=0;i<=14;i++){
      const y=grid[i],z=eave(i);
      g.beam([eastWall,y,4.20],[eastWall,y,z],.20,.27,'support','Outer service roof post',2);
      g.beam([east,y,z-2.35],[eastWall,y,z-2.35],.16,.22,'secondary','Service roof intermediate tie',3);
    }
    // The ground plan pairs service doors on alternate grid lines. Interior photos
    // place the timber supports in front of the opaque room divider.
    const wallX=east+.29;
    for(let i=1;i<16;i+=2){
      const cy=grid[i],a=grid[i-1],b=grid[i+1],dh=2.30,half=1.12;
      for(const [ya,yb,z0] of [[a,cy-half,0],[cy-half,cy+half,dh],[cy+half,b,0]]){
        const head=yy=>yy<=cy?eave(i-1)+(eave(i)-eave(i-1))*(yy-a)/pitch:eave(i)+(eave(i+1)-eave(i))*(yy-cy)/pitch;
        g.face([[wallX,ya,z0],[wallX,yb,z0],[wallX,yb,head(yb)-.30],[wallX,ya,head(ya)-.30]],'plate','Hall partition around double doorway',4);
      }
    }
    g.zone([0,0,3.1],[44.4,north-south-.6,6.05],'Flexible event and exhibition hall');
    g.zone([0,north+4.25,2.3],[44,8.25,4.45],'Sheltered north arrival');
    g.zone([(east+eastWall)/2,(serviceNorth+south)/2,1.7],[6.1,serviceNorth-south-.6,3.2],'East service and staff edge');
  }
};
