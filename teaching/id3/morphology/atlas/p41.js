window.ATLAS[41] = {
  "name": "Tamedia New Office Building",
  "architect": "Shigeru Ban Architects",
  "location": "Zürich, Switzerland",
  "material": "Mass timber",
  "summary": "Four columns and paired timber beams make each transverse frame. Oval timber girders pass through the joints to connect successive frames and establish a deep work area between two narrow edge zones.",
  "scaleNote": "The 5.45 m frame spacing, 10.98 m middle span, short side spans and 440 mm timber posts are documented. The polygonal corner, end services and gallery stair positions are traced from the execution drawings. Rim sections, slab edges and upper roof transitions remain approximate.",
  "sourceNotes": [
    "The architect’s description distinguishes the seven-story building from the five sets of main crossbeams in each frame. Section B–B′ locates the double-height ground room and the upper terrace.",
    "The structural execution plan registers the eight regular axes to the polygonal end. The longitudinal detail locates the riverside landings and flights. Street photographs establish the hipped roof at the corner."
  ],
  "references": [
    {
      "title": "Studio precedent folder · drawings and photographs",
      "url": "https://drive.google.com/drive/folders/1gHtFBZ2z1JMBz0wi2Ro361T0m-zlRdlg"
    },
    {
      "title": "Shigeru Ban Architects · Tamedia New Office Building",
      "url": "https://shigerubanarchitects.com/works/cultural/tamedia-new-office-building/"
    },
    {
      "title": "TU Wien · prefabricated timber frame study",
      "url": "https://repositum.tuwien.at/bitstream/20.500.12708/5170/2/Milijanovic%20Ivana%20-%202015%20-%20Innovations%20in%20prefabricated%20high-rise%20timber...pdf"
    }
  ],
  "chapters": [
    {
      "title": "Program and spatial organization",
      "body": "The wide middle span accommodates the main office floor. The narrow river-facing zone contains lounges, individual workplaces and open stairs between selected levels. A glazed outer line encloses this intermediate climate space.",
      "look": "Compare the depth of the work floor with the strip beside it. Find where an edge platform stops short.",
      "source": "gorund_floor_plan.png · Detailed_Section_B.jpg · architect’s account"
    },
    {
      "title": "Materials, members and supports",
      "body": "At each main transverse frame, a pair of beams sandwiches the column. An oval girder penetrates the members in the longitudinal direction. Its shaped section helps restrain rotation at the timber joint.",
      "look": "Rotate the joint close-up to see the oval end, then look sideways between the two beam cheeks.",
      "source": "4dac2b823d95647374d2c84e70c37922.png · architect’s account"
    },
    {
      "title": "Structural bay and type family",
      "body": "One frame has four column positions and three unequal spans, measuring 3.2, 10.98 and 3.2 meters. Combining neighboring frames gives the occupied structural bay its longitudinal dimension.",
      "look": "Trace all four columns of one frame. Identify which of the three spans gives the open office its width.",
      "source": "ml_Tamedia_Zeichnungen_Shigeru_Ban-2_700.png · architect’s account"
    },
    {
      "title": "Grid and building continuity",
      "body": "Eight principal frame lines repeat at approximately 5.45 meters. The longitudinal members interlock with adjoining frames while the floor construction occupies the rectangles between them.",
      "look": "Follow an oval girder across one frame line to the next. Compare its direction with the paired beams.",
      "source": "longitudinal.jpg · TU Wien prefabricated timber frame study"
    },
    {
      "title": "From bay to building form",
      "body": "The double skin turns one short end span of the transverse frame into inhabitable depth. The office plates turn at the second street, and the hipped mansard wraps the polygonal end.",
      "look": "Sight along the glazed edge, then rotate across the roof to see where the regular column section changes.",
      "source": "Detailed_Section_B.jpg · Section_BB.jpg"
    },
    {
      "title": "Prefabrication, assembly and physical model",
      "body": "CNC machining formed the interlocking spruce members. Sequence matters because the oval girder must align with holes in both beam cheeks and the post. Construct a removable pin for the three-part crossing before adding a second frame.",
      "look": "Inspect the enlarged joint end-on. Name each component the girder traverses.",
      "source": "Tamedia_Neubau_Februar_2017_EN.pdf · heavydetails.jpg"
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      9.2,
      9.6
    ],
    "joint": [
      -5.49,
      -2.725,
      9.15,
      1.25
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        0,
        7.2
      ],
      "title": "Main office span",
      "body": "The 10.98 m middle span holds the principal working floor.",
      "chapter": 0
    },
    {
      "at": [
        -5.49,
        -2.725,
        9.15
      ],
      "title": "Oval timber girder",
      "body": "The shaped girder passes through the post and both beam cheeks.",
      "chapter": 1
    },
    {
      "at": [
        7,
        -2.7,
        12.8
      ],
      "title": "River-side band",
      "body": "Edge platforms occupy the short span behind the outer glass.",
      "chapter": 4
    },
    {
      "at": [
        0,
        13.625,
        17.2
      ],
      "title": "Transverse frame line",
      "body": "A full frame carries five principal double-beam sets.",
      "chapter": 2
    },
    {
      "at": [
        0,
        0,
        23.5
      ],
      "title": "Mansard profile",
      "body": "Roof members narrow the upper volume.",
      "chapter": 4
    }
  ],
  build(g) {
    const xs=[-8.69,-5.49,5.49,8.69],ys=Array.from({length:8},(_,i)=>(i-3.5)*5.45);
    const zs=[5.55,9.15,12.75,16.35,19.95], n=10;
    function oval(x,y,z,angle){return [x+.145*Math.cos(angle),y,z+.225*Math.sin(angle)];}
    function collar(x,y,z) {
      for(let k=0;k<n;k++){
        const a=k*Math.PI*2/n,b=(k+1)*Math.PI*2/n;
        const outside=t=>[x+.55*Math.cos(t)/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t))),y,z+.42*Math.sin(t)/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)))];
        g.face([oval(x,y,z,a),outside(a),outside(b),oval(x,y,z,b)],'joint','Machined timber around oval aperture',2);
      }
    }
    function prismProfile(outline,y,depth,role,name,detail){
      const a=outline.map(([x,z])=>[x,y-depth/2,z]),b=outline.map(([x,z])=>[x,y+depth/2,z]);
      g.face(a,role,name,2);g.face(b,role,name,2);
      if(!detail)return;
      for(let k=0;k<a.length;k++){const j=(k+1)%a.length;g.face([a[k],a[j],b[j],b[k]],role,name,2);}
    }
    for(let i=0;i<ys.length;i++){
      const y=ys[i];
      for(const x of xs){
        g.box([x,y,.15],[.79,.85,.3],'support','Concrete frame bearing',1);
        if(i===3 && x===-5.49){
          g.beam([x,y,.3],[x,y,8.9],.44,.44,'support','Glulam post below detail');
          g.beam([x,y,9.4],[x,y,20.85],.44,.44,'support','Glulam post above detail');
        } else g.beam([x,y,.3],[x,y,20.85],.44,.44,'support','Tall spruce frame post');
      }
      for(const z of zs){
        for(const dy of [-.29,.29]){
          const sy=y+dy;
          if(i===3 && z===9.15){
            for(const [a,b] of [[-8.9,-6.04],[-4.94,8.9]])g.beam([a,sy,z],[b,sy,z],.14,.84,'primary','Paired transverse beam cheek');
            for(const d of [-.07,.07])collar(-5.49,sy+d,z);
          } else g.beam([-8.9,sy,z],[8.9,sy,z],.14,.84,'primary','Paired transverse beam cheek');
          for(const x of xs){
            const outline=[[-.62,-.417],[-.46,-.45],[-.33,-.53],[-.22,-.64],[0,-.69],[.22,-.64],[.33,-.53],[.46,-.45],[.62,-.417]].map(([dx,dz])=>[x+dx,z+dz]);
            prismProfile(outline,sy,.14,'primary','Shaped glulam shoulder below oval joint',i===3 && z===9.15 && x===-5.49);
          }
        }
        if(i===0 || i===7){
          const endY=y+(i===0?-.40:.40);
          for(const x of xs){
            const cap=Array.from({length:n},(_,k)=>oval(x,endY,z,k*2*Math.PI/n));
            const inner=Array.from({length:n},(_,k)=>oval(x,y,z,k*2*Math.PI/n));
            const sleeve=Array.from({length:n},(_,k)=>[k,n+k,n+(k+1)%n,(k+1)%n]);
            g.mesh([...inner,...cap],sleeve,'secondary','Oval girder projecting through end frame',3);
            g.face(cap,'joint','Exposed oval end of locking girder',3);
            g.box([x,endY+(i===0?-.065:.065),z],[.16,.14,.15],'joint','Projecting timber key',3);
          }
        }
        if(i===7)continue;
        const next=ys[i+1];
        for(const x of xs){
          for(let k=0;k<n;k++){
            const a=k*2*Math.PI/n,b=(k+1)*2*Math.PI/n;
            g.face([oval(x,y,z,a),oval(x,next,z,a),oval(x,next,z,b),oval(x,y,z,b)],'secondary','Oval longitudinal timber girder',3);
          }
        }
        for(let j=0;j<3;j++){
          if(j===2){
            const gallery=[[1,4,6],[2,4,6],[0,2,5],[0,3,5],[0,3,5]][zs.indexOf(z)];
            if(!gallery.includes(i))continue;
          }
          const slab=(a,b,c,d)=>g.box([(a+b)/2,(c+d)/2,z+.53],[b-a,d-c,.22],'plate',j===2?'Intermediate-edge platform':'Office floor element',4);
          const x0=xs[j],x1=xs[j+1];
          if(j===2){
            slab(x0+.04,x1-.04,y+.22,next-.22);
            slab(x0+.22,x1-.22,y+.05,y+.22);
            slab(x0+.22,x1-.22,next-.22,next-.05);
          }else{
            // Published cassettes have board skins over timber joists. The
            // cross section and spacing of the individual joists are schematic.
            const modules=Math.max(1,Math.round((x1-x0)/2.70));
            const width=(x1-x0-.08)/modules,cy=(y+next)/2,len=next-y-.44;
            for(let bay=0;bay<modules;bay++){
              const left=x0+.04+bay*width;
              g.box([left+width/2,cy,z+.6175],[width-.006,len,.045],'plate','Three-layer timber cassette skin',4);
              for(let r=0;r<5;r++){
                const ox=.06+(width-.12)*r/4;
                g.box([left+ox,cy,z+.5075],[.09,len,.175],'secondary','Timber joist within floor cassette',3);
              }
            }
          }
        }
      }
      const roof=[[-8.69,y,20.3],[-5.49,y,23.65],[-3.72,y,25.35],[-3.72,y,24.08],[3.72,y,24.08],[3.72,y,25.35],[5.49,y,23.65],[8.69,y,20.3]];
      for(const x of [-5.49,5.49])g.beam([x,y,20.85],[x,y,23.65],.42,.46,'support','Inner attic timber post',2);
      g.beam([-5.49,y,23.65],[5.49,y,23.65],.25,.46,'primary','Attic crossbeam below the terrace',2);
      roof.slice(1).forEach((v,k)=>g.beam(roof[k],v,.23,.32,'primary','Mansard roof frame',2));
      if(i<7){
        for(let k=0;k<roof.length-1;k++){
          const a=roof[k],b=roof[k+1];
          g.face([a,b,[b[0],ys[i+1],b[2]],[a[0],ys[i+1],a[2]]],'plate',k===3?'Recessed upper roof terrace':'Mansard roof strip',4);
        }
      }
    }
    // B–B′ cuts two basement levels under the regular frame and a clear
    // attic floor between the inner posts. Scale the basement depths from BB′.
    const fieldLength=ys[7]-ys[0];
    for(const z of [-6.55,-3.35,-.10]){
      g.box([0,0,z],[17.75,fieldLength+.45,.28],'core','Concrete plinth floor or basement slab',1);
    }
    for(const x of [-8.83,8.83])g.box([x,0,-3.38],[.28,fieldLength+.42,6.30],'core','Concrete basement retaining wall',1);
    for(const y of [ys[0]-.07,ys[7]+.07])g.box([0,y,-3.38],[17.37,.25,6.30],'core','End wall of sampled basement',1);
    for(let i=0;i<7;i++)
      g.box([0,(ys[i]+ys[i+1])/2,23.93],[10.85,5.40,.20],'plate','Attic floor spanning between inner column lines',4);
    // Itten+Brechbühl execution plans, aligned by the 5.45 m regular axes.
    const trace=(u,v,z)=>[-8.69+(v-350)*17.38/264,ys[0]+(u-150)*5.45/80.7,z];
    const wedge=[[485,350],[485,290],[640,149],[884,419],[800,614],[715,614],[715,350]];
    const endCore=[[47,350],[150,350],[150,614],[47,614]];
    for(const poly of [wedge,endCore]){
      g.face(poly.map(([u,v])=>trace(u,v,0)),'core',poly===wedge?'Polygonal corner floor':'End service floor',1);
      for(const z of zs){
        const bottom=poly.map(([u,v])=>trace(u,v,z+.42));
        const top=poly.map(([u,v])=>trace(u,v,z+.64));
        const n=poly.length, faces=[bottom.map((_,i)=>n-1-i),top.map((_,i)=>n+i)];
        for(let i=0;i<n;i++){const j=(i+1)%n;faces.push([i,j,j+n,i+n]);}
        g.mesh([...bottom,...top],faces,'plate',poly===wedge?'Polygonal corner floor':'End service floor',4);
      }
    }
    // Aligned service cores extend beyond the first regular timber frame.
    for(const [a,b,c,d] of [[111,351,111,564],[143,351,143,564],[111,351,143,351],[111,564,143,564],[66,485,66,561],[66,485,108,485],[66,561,108,561],[630,317,630,349],[690,317,690,349],[630,317,690,317]]){
      const p=trace(a,b,0),q=trace(c,d,0);
      g.face([p,q,[q[0],q[1],20.45],[p[0],p[1],20.45]],'core','Service and stair core wall',2);
    }
    // The angled perimeter bends at the street corner. Decks follow the bent
    // line, and the columns and edge members turn with the elevation.
    const rim=[[640,149],[693,208],[746,267],[799,326],[852,385],[884,419],[856,484],[830,548],[800,614],[715,614]];
    for(let i=0;i<rim.length-1;i++){
      const [u,v]=rim[i], [w,t]=rim[i+1];
      g.beam(trace(u,v,0),trace(u,v,20.48),.44,.44,'support','Corner perimeter post',2);
      for(const z of zs)g.beam(trace(u,v,z+.14),trace(w,t,z+.14),.29,.56,'primary','Corner perimeter beam',2);
    }
    // The exterior elevations show a hipped mansard wrapping the polygonal
    // corner. Intersect inward offsets of the surveyed plan edges. The inset
    // follows the transverse section; the precise junction lines are inferred.
    const shell=[[47,350],[150,350],[485,350],[485,290],[640,149],[884,419],[800,614],[715,614],[150,614],[47,614]];
    function inward(a,b){
      const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy);
      return [-dy/m,dx/m];
    }
    const rimTop=shell.map((q,i)=>{
      const a=inward(shell[(i+shell.length-1)%shell.length],q),b=inward(q,shell[(i+1)%shell.length]);
      const t=74.5/(1+a[0]*b[0]+a[1]*b[1]);
      return [q[0]+(a[0]+b[0])*t,q[1]+(a[1]+b[1])*t];
    });
    for(const i of [0,2,3,4,5,6,8,9]){
      const j=(i+1)%shell.length;
      const a=trace(...shell[i],20.32),b=trace(...shell[j],20.32),c=trace(...rimTop[j],25.35),d=trace(...rimTop[i],25.35);
      g.face([a,b,c,d],'plate','Mansard face at angled street or service end',4);
      g.beam(a,d,.23,.32,'primary','Hipped end roof arris',2);
      g.face([c,d,[d[0],d[1],24.08],[c[0],c[1],24.08]],'plate','End roof terrace upstand',4);
    }
    // The longitudinal detail shows successive flights in alternate bays.
    // Each starts on a solid platform, crosses one open bay and reaches the next landing.
    const intermediate=(zs[0]+.63)*.46;
    const landingStart=ys[0]+4.96*5.45,landingEnd=ys[0]+5.12*5.45;
    g.box([7.76,(landingStart+landingEnd)/2,intermediate-.065],[1.10,landingEnd-landingStart,.13],'plate','Cascade stair half landing',4);
    const run=[{a:4.22,b:4.96,z0:0,z1:intermediate},{a:5.12,b:6,z0:intermediate,z1:zs[0]+.63},{a:6,b:5,z0:zs[0]+.63,z1:zs[1]+.63},{a:4,b:3,z0:zs[1]+.63,z1:zs[2]+.63},{a:2,b:1,z0:zs[2]+.63,z1:zs[3]+.63}];
    for(const f of run){
      const count=Math.round((f.z1-f.z0)/.18),start=ys[0]+f.a*5.45,stop=ys[0]+f.b*5.45,stairX=f.z0<zs[0]?7.76:6.45;
      for(let k=0;k<count;k++){
        const t=(k+.5)/count;
        g.box([stairX,start+(stop-start)*t,f.z0+(f.z1-f.z0)*t],[1.10,Math.abs(stop-start)/count+.01,.10],'secondary','River-side cascade stair tread',3);
      }
      for(const x of [stairX-.53,stairX+.53])g.beam([x,start,f.z0-.16],[x,stop,f.z1-.16],.12,.19,'secondary','Cascade stair stringer',3);
    }
    // In section 2–2 the mid-level lounges bridge the gaps between consecutive flights.
    // Their glazed edges stop at the stair approach, leaving the walking surface continuous.
    for(const [i,j] of [[4,1],[2,2]]){
      const z=zs[j]+.64;
      g.beam([8.51,ys[i]+.15,z+.95],[8.51,ys[i+1]-.15,z+.95],.055,.065,'secondary','Gallery landing guard rail',3);
    }
    const cornerTop=wedge.map(([u,v])=>trace(u,v,5.02));
    g.face(cornerTop,'program','Angled entrance lobby ceiling',4);
    for(let i=0;i<wedge.length;i++){
      const j=(i+1)%wedge.length;
      g.face([trace(...wedge[i],.1),trace(...wedge[j],.1),cornerTop[j],cornerTop[i]],'program','Entrance lobby',4);
    }
    g.zone([0,-2,7.48],[10.4,25.5,2.6],'Central office area');
    g.zone([7.1,0,14.6],[2.7,15.3,2.55],'River-side lounges and intermediate space');
    g.zone([0,-2,2.3],[10.4,24,4.4],'Multipurpose room under first frame level');
  }
};
