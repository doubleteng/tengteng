window.ATLAS[35] = {
  "name": "John W. Olver Design Building",
  "architect": "Leers Weinzapfel Associates",
  "location": "Amherst, Massachusetts, USA",
  "material": "Mass timber",
  "summary": "An occupied roof garden bridges a tapering commons. Seven timber-and-steel zipper trusses carry this exceptional roof bay alongside the classroom frame.",
  "scaleNote": "The commons tapers from about 54 to 33 feet over 84 feet. The model retains its seven trusses at 12-foot centers. The academic wings follow the upper plan. Two separate stepped routes follow the ground-floor and upper-floor plans. Second-floor girders and shaft locations follow structural sheet S102. The studio roof is interpolated between the documented three- and four-story ends. The section cut includes the commons ground floor, both stair landings and the visible side carriages. Concealed stair connections and upper-level girder terminations are approximate.",
  "sourceNotes": [
    "Plan and section sheets locate the common room inside an irregular perimeter. The three academic wings are traced from the upper plan around the commons.",
    "WoodWorks documents the steel edge truss, timber struts, tension rods and repeated steel node. Rod and strut sections are diagrammatic."
  ],
  "references": [
    {
      "title": "Studio precedent folder · drawings and photographs",
      "url": "https://drive.google.com/drive/folders/1G0V5YsNHdnmZe-Anj2iPZ8ZYqxgmNHQk"
    },
    {
      "title": "WoodWorks / UMass · structural case study",
      "url": "https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf"
    },
    {
      "title": "Leers Weinzapfel / WoodWorks · zipper truss views, sheet A9.40",
      "url": "https://www.woodworks.org/wp-content/uploads/presentation_slides-CHUNG-UMass-Design-Building-WDS-191016.pdf"
    }
  ],
  "chapters": [
    {
      "title": "Program and spatial organization",
      "body": "Studios and teaching rooms occupy stacked wings. The commons cuts through the regular floors and brings those departments together beneath a planted roof.",
      "look": "Orbit below the garden. Compare the clear space in the middle with the column lines inside the teaching wings.",
      "source": "16_Umass_DB_Plan_1.jpg · 20_Umass_DB_Section_2.jpg"
    },
    {
      "title": "Materials, members and supports",
      "body": "Composite CLT and concrete floors deliver gravity loads to glulam beams and posts. At the commons, a glulam top chord, timber compression struts and steel tension rods meet at a low steel node.",
      "look": "Start at the low connector. Follow a thick timber strut and then a slender rod to their different upper attachments.",
      "source": "WoodWorks case study · pp. 7–8"
    },
    {
      "title": "Structural bay and type family",
      "body": "An ordinary floor bay spans between beam lines. The garden bay reaches across the entire commons to keep the gathering space clear. Each zipper retains the same member family as its span changes.",
      "look": "Compare the first and last connector elevations and the widths of the bays above them.",
      "source": "WoodWorks case study · p. 8"
    },
    {
      "title": "Grid and building continuity",
      "body": "One end of each zipper bears on a column line. The other loads a longitudinal steel truss. CLT shear walls and selected glulam braces participate in lateral resistance elsewhere.",
      "look": "Follow a garden beam to the bottom chord of the deep steel truss. Its upper chord rises above the garden along the north side.",
      "source": "WoodWorks case study · p. 8"
    },
    {
      "title": "From bay to building form",
      "body": "The taper in plan changes the garden span across the length of the commons. The roof structure gathers the varying angles into a row of low junctions visible from the floor below.",
      "look": "Sight along the seven junctions and observe the widening space on one side.",
      "source": "20_Umass_DB_Section_2.jpg · WoodWorks case study"
    },
    {
      "title": "Prefabrication, assembly and physical model",
      "body": "The project used a digital model to coordinate changing member angles with fabricated steel connectors. For a physical study, make two neighboring trusses and fit both into one garden deck strip.",
      "look": "Place the deck last to expose the column bearing and the steel edge support during comparison.",
      "source": "MassTimberPedagogy-CaseStudy-2OlverDesignBuilding.pdf · WoodWorks p. 8"
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      6.4,
      10
    ],
    "joint": [
      0,
      -0.08,
      5.6,
      2
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        0,
        3
      ],
      "title": "Commons",
      "body": "The garden spans across this shared room.",
      "chapter": 0
    },
    {
      "at": [
        0,
        -0.08,
        5.6
      ],
      "title": "Zipper connector",
      "body": "Compression struts and tension rods converge here.",
      "chapter": 1
    },
    {
      "at": [
        -6.25,
        0,
        8.2
      ],
      "title": "Steel edge truss",
      "body": "Transverse roof members deliver load to this longitudinal line.",
      "chapter": 3
    },
    {
      "at": [
        -11,
        -5.5,
        4
      ],
      "title": "Teaching bay",
      "body": "An intermediate floor plate serves rooms outside the commons.",
      "chapter": 2
    },
    {
      "at": [
        0,
        8,
        8.4
      ],
      "title": "Garden deck",
      "body": "An occupied roof loads the trusses below it.",
      "chapter": 4
    }
  ],
  build(g) {
    const beam = (...args) => g.beam(...args);
    const edge = y => 6.95 - y * 0.25;
    const xWest = -6.25, y0 = -12.8, y1 = 12.8;
    function round(a,b,r,role,name,stage) {
      const axis=b.map((v,i)=>v-a[i]), len=Math.hypot(...axis);
      const n=axis.map(v=>v/len), flat=Math.hypot(n[0],n[1]);
      const u=flat>0.001?[-n[1]/flat,n[0]/flat,0]:[1,0,0];
      const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
      const ring=p=>Array.from({length:8},(_,k)=>p.map((c,i)=>c+r*(u[i]*Math.cos(k*Math.PI/4)+v[i]*Math.sin(k*Math.PI/4))));
      const count=8,points=[...ring(a),...ring(b)];
      const base=Array.from({length:count},(_,i)=>i),faces=[base.slice().reverse(),base.map(i=>i+count)];
      for(let i=0;i<count;i++){
        const j=(i+1)%count;
        faces.push([i,j,j+count,i+count]);
      }
      g.mesh(points,faces,role,name,stage,{closed:true});
    }
    function post(x,y,h,zipper=false) {
      g.box([x,y,0.14],[0.95,0.95,0.28],'support',zipper?'Zipper column plinth':'Concrete plinth',1);
      beam([x,y,0.28],[x,y,h],0.45,0.48,'support',zipper?'Zipper support column':'Glulam column',2);
    }
    // The upper-plan outlines are traced in sheet coordinates. The two ends of
    // the 84 ft garden set the longitudinal scale; its taper sets the other axis.
    const plan=(u,v,z)=>[-6.25+(v-189)*.1245,-12.8+(u-317)*.1376,z];
    // Align Equilibrium sheet S102 to the two ends of the garden.
    const uv=(a,b)=>[317+(a-351)*.854,189+(b-285)*.889];
    const structural=(a,b,z)=>plan(...uv(a,b),z);
    // The university identifies seven CLT shaft cells. Three pairs share a
    // transverse wall on S102. The fourth opening encloses the single elevator.
    const shaftThickness=.216;
    const sharedWallV=new Map([[292,221],[573,193],[640,413]]);
    const shaftRects=[[292,203,317,268],[351,239,383,268],[573,157,592,219],[640,367,669,435]];
    // Remove the intersection of each shaft from the occupied floor plates.
    const half=(poly,axis,k,side)=>{
      const out=[];
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length],da=side*(a[axis]-k),db=side*(b[axis]-k);
        if(da>=0)out.push(a);
        if(da*db<0){const t=da/(da-db);out.push(a.map((n,j)=>n+t*(b[j]-n)));}
      }
      return out;
    };
    function pierce(footprint){
      let tiles=[footprint];
      for(const r of shaftRects){
        const lo=uv(r[0],r[1]),hi=uv(r[2],r[3]),rest=[];
        for(const [axis,scale] of [[0,.1376],[1,.1245]]){
          lo[axis]-=shaftThickness/(2*scale);
          hi[axis]+=shaftThickness/(2*scale);
        }
        for(const poly of tiles){
          if(![0,1].every(d=>Math.max(...poly.map(q=>q[d]))>lo[d] && Math.min(...poly.map(q=>q[d]))<hi[d])){rest.push(poly);continue;}
          let inside=poly;
          for(const [axis,k,side] of [[0,lo[0],1],[0,hi[0],-1],[1,lo[1],1],[1,hi[1],-1]]){
            if(!inside.length)break;
            const strip=half(inside,axis,k,-side);
            if(strip.length>2)rest.push(strip);
            inside=half(inside,axis,k,side);
          }
        }
        tiles=rest;
      }
      return tiles;
    }
    const wings=[
      {name:'North studios and west teaching wing',outline:[[180,61],[556,61],[556,176],[504,176],[504,189],[317,189],[317,289],[291,292],[180,292]]},
      {name:'East connecting wing',outline:[[556,61],[615,61],[596,119],[616,350],[553,368],[535,265],[504,274],[504,189],[504,176],[556,176]]},
      {name:'Oblique south academic wing',outline:[[222,352],[535,265],[553,368],[274,448]]}
    ];
    for(const wing of wings){
      const footprint=wing.outline, north=wing===wings[0];
      const roof=([u])=>north?12.2+3.85*Math.max(0,Math.min(1,(556-u)/376)):12.2;
      for(const z of [4.05,8.10]){
        for(const tile of pierce(footprint))g.face(tile.map(([u,v])=>plan(u,v,z+.18)),'plate','Academic floor outline · '+wing.name,4);
      }
      const lid=footprint.map(([u,v])=>plan(u,v,roof([u])+.18));
      g.face(lid,'plate','Academic roof outline · '+wing.name,4);
      // Draw the clear program volume just inside the enclosing construction.
      const cx=lid.reduce((sum,p)=>sum+p[0],0)/lid.length;
      const cy=lid.reduce((sum,p)=>sum+p[1],0)/lid.length;
      const ceiling=lid.map(([x,y,z])=>[cx+(x-cx)*.998,cy+(y-cy)*.998,z-.18]);
      const bottom=ceiling.map(([x,y])=>[x,y,.22]);
      g.face(ceiling,'program',wing.name,4);
      g.face(bottom.slice().reverse(),'program',wing.name,4);
      for(let j=0;j<footprint.length;j++){
        const k=(j+1)%footprint.length;
        g.face([bottom[j],bottom[k],ceiling[k],ceiling[j]],'program',wing.name,4);
      }
    }
    const fourthStudio=[[180,61],[314,61],[314,173],[291,173],[291,292],[180,292]];
    for(const tile of pierce(fourthStudio))g.face(tile.map(([u,v])=>plan(u,v,12.27)),'plate','Partial fourth-floor studio plate',4);
    // S102 distinguishes short façade spacings from longer classroom fields.
    const nodes=new Set(),shaftBeamEnds=[];
    // Only a framing line cut by a shaft can deliver an end reaction there.
    // Record direction as well as position so a parallel edge contact does
    // not turn a shear panel into a gravity support.
    function recordShaftEnd(end,other){
      const dx=other[0]-end[0],dy=other[1]-end[1],length=Math.hypot(dx,dy);
      shaftBeamEnds.push({x:end[0],y:end[1],dx:dx/length,dy:dy/length});
    }
    // Register the middle end-grid to the straight braced facade (S102).
    const braceMidGrid=[281.02,521.92];
    function solidWallSpans(a,b){
      // Keep a girder up to the near shaft wall and resume at the far wall.
      // S102 coordinates u and v map to world Y and X respectively.
      const [x0,y0]=structural(...a,0),[x1,y1]=structural(...b,0);
      let spans=[[0,1]];
      for(const [u,v,w,h] of shaftRects){
        const [x,y]=structural(u,v,0),[xx,yy]=structural(w,h,0);
        let entry=0,exit=1;
        for(const [from,to,low,high] of [[x0,x1,x-shaftThickness/2,xx+shaftThickness/2],[y0,y1,y-shaftThickness/2,yy+shaftThickness/2]]){
          if(Math.abs(to-from)<1e-9){if(from<low || from>high){exit=-1;break;}continue;}
          const t=(low-from)/(to-from),q=(high-from)/(to-from);
          entry=Math.max(entry,Math.min(t,q));exit=Math.min(exit,Math.max(t,q));
        }
        if(entry>=exit)continue;
        spans=spans.flatMap(([l,r])=>[[l,Math.min(r,entry)],[Math.max(l,exit),r]].filter(([a,b])=>b-a>1e-6));
      }
      return spans;
    }
    function wingGrid(a,b,h1,h2,bracedEndHalf=false){
      for(const [q,h] of [[a,h1],[b,h2]]){
        const key=q.join(','),[x,y]=structural(...q,0);
        const onShaft=shaftRects.some(([a,b,c,d])=>q[0]>=a && q[0]<=c && q[1]>=b && q[1]<=d);
        // At the short west end a continuous double-width brace bay reaches between corner columns.
        const braceMidpoint=q[0]===braceMidGrid[0] && q[1]===braceMidGrid[1];
        if(!nodes.has(key) && !onShaft && !braceMidpoint){post(x,y,h);nodes.add(key);}
      }
      const at=(f,z)=>structural(a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),z);
      for(const [l,r] of solidWallSpans(a,b)){
        if(l>0)recordShaftEnd(at(l,0),at(r,0));
        if(r<1)recordShaftEnd(at(r,0),at(l,0));
        for(const z of [4.05,8.10,12.12]){
          if(z>=Math.min(h1,h2)-.18 || (bracedEndHalf&&z===8.10))continue;
          const beamZ=z-(z===12.12?.08:.05);
          beam(at(l,beamZ),at(r,beamZ),.34,.46,'primary','Academic wing beam',2);
        }
        const run=Math.hypot(...at(1,0).slice(0,2).map((n,i)=>n-at(0,0)[i]));
        const roofOffset=.23*Math.hypot(1,(h2-h1)/run)-.18;
        beam(at(l,h1+l*(h2-h1)-roofOffset),at(r,h1+r*(h2-h1)-roofOffset),.34,.46,'primary','Academic roof girder',2);
      }
    }
    const northH=u=>12.2+3.85*Math.max(0,Math.min(1,(556-uv(u,141)[0])/376));
    const axes=[196,226,294,315,351,414,477,540,571,603,674];
    for(const v of [141,204,267,330,392]){
      const row=v>=330?axes.filter(u=>u<=351):axes;
      for(let i=1;i<row.length;i++)wingGrid([row[i-1],v],[row[i],v],northH(row[i-1]),northH(row[i]));
    }
    for(const u of [196,351,414,477,540,674]){
      const rows=u<=351?[141,204,267,330,392]:[141,204,267];
      for(let i=1;i<rows.length;i++)wingGrid([u,rows[i-1]],[u,rows[i]],northH(u),northH(u));
    }
    // The oblique bar has three support lines. Its rear line steps back at the taper.
    const fractions=[0,.245,.405,.55,.715,.88,1],levels=[[257,477,688,354],[279,523,691,405],[311,578,695,466]];
    const oblique=(j,t)=>{if(j===1 && t===0)return braceMidGrid;const [a,b,c,d]=levels[j];return [+(a+t*(c-a)).toFixed(2),+(b+t*(d-b)).toFixed(2)];};
    for(let j=0;j<3;j++)for(let i=0;i<fractions.length;i++){
      const pt=oblique(j,fractions[i]);
      if(i)wingGrid(oblique(j,fractions[i-1]),pt,12.2,12.2);
      if(j)wingGrid(oblique(j-1,fractions[i]),pt,12.2,12.2,i===0);
    }
    // The three-storey end alternates chevrons. Two glulam legs meet at one floor-beam connection.
    const braceEdge=[oblique(0,0),oblique(2,0)];
    const braceMid=braceMidGrid;
    // The inverted chevrons leave the middle of this floor without a post.
    // A continuous end girder takes the incoming beam to the two corner posts.
    beam(structural(...braceEdge[0],8.05),structural(...braceEdge[1],8.05),.34,.46,'primary','Continuous transverse beam at braced academic-wing end',2);
    for(let k=0;k<3;k++){
      const lo=k===0?.28:k*4.05,hi=(k+1)*4.05;
      const apex=k%2?lo:hi,corner=k%2?hi:lo;
      for(const p of braceEdge){
        beam(structural(...p,corner),structural(...braceMid,apex),.26,.35,'brace','Glulam chevron at academic-wing end',3);
      }
      const [x,y,z]=structural(...braceMid,apex);
      if(k!==1)g.box([x,y,z],[.34,.32,.30],'joint','Pinned steel brace connection zone',3);
    }
    for(const [a,b,c,d] of [[571,297,683,290],[571,326,686,315],[571,356,687,334],[571,389,688,354]])
      wingGrid([a,b],[c,d],12.2,12.2);
    for(let i=0;i<7;i++){
      const y=(i-3)*3.6576, mid=(edge(y)+xWest)/2;
      const low=[mid,y,8.15-(2.42-y*.023)];

      const a=y-1.8288,b=y+1.8288;
      function crossLine(yy, terminal) {
        post(edge(yy),yy,8.15,true);
        beam([xWest,yy,8.15],[edge(yy),yy,8.15],.29,.46,'primary',terminal?'End beam of zipper field':'Glulam zipper top chord');
        for(const x of [xWest,edge(yy)])g.box([x,yy,8.08],[.4,.52,.52],'joint','End bearing on supporting line',3);
      }
      crossLine(a,false);
      if(i===6)crossLine(b,true);
      for(const yy of [a,b]){
        const width=edge(yy)-xWest;
        for(const fraction of [.27,.73]){
          const end=[xWest+width*fraction,yy,8.12];
          const at=t=>low.map((v,i)=>v+(end[i]-v)*t);
          round(at(.07),at(.96),.1143,'secondary',`Timber compression strut · field ${i+1}`,3);
          round(low,at(.075),.123,'joint',`Cast strut socket at convergence · field ${i+1}`,3);
          round(at(.955),end,.123,'joint',`Cast strut socket at top bearing · field ${i+1}`,3);
        }
        for(const fraction of [.015,.985]){
          beam(low,[xWest+width*fraction,yy,8.12],.038,.038,'secondary',`Steel tension rod · field ${i+1}`,3);
        }
      }
      round([low[0],low[1],low[2]-.22],[low[0],low[1],low[2]+.06],.17,'joint',`Steel convergence node · field ${i+1}`,3);
      // Equilibrium's RFEM view shows the garden framing landing on the bottom chord.
      // The opposite chord steps down toward the shorter east end of the commons.
      const top=yy=>16.05-(yy-y0)*.125, chord=8.15;
      beam([xWest,a,chord],[xWest,b,chord],.32,.33,'primary','Steel edge truss · bottom',2);
      beam([xWest,a,top(a)],[xWest,b,top(b)],.32,.33,'primary','Steel edge truss · top',2);
      beam([xWest,a,chord],[xWest,a,top(a)],.25,.27,'primary','Steel truss web post',2);
      if(i===6)beam([xWest,b,chord],[xWest,b,top(b)],.25,.27,'primary','Steel truss web post',2);
      const edgeWeb=(xx,z0,z1)=>{
        const cut=.10,fall=(z1-z0)/(b-a);
        beam([xx,a+cut,z0+cut*fall],[xx,b-cut,z1-cut*fall],.18,.22,'primary','Steel truss web',3);
      };
      if(i<=3)edgeWeb(xWest-(i===3?.09:0),top(a),chord);
      if(i>=3)edgeWeb(xWest+(i===3?.09:0),chord,top(b));
      if(i===0 || i===6){
        const yEnd=i===0?a:b;
        g.box([xWest,yEnd,.14],[.92,.92,.28],'support','Steel-truss end foundation',1);
        beam([xWest,yEnd,.28],[xWest,yEnd,chord],.49,.49,'support','Glulam post beneath steel-truss end',2);
      }
      // The architect’s reflected plan and underside photograph show two longitudinal
      // framing lines between the transverse chords. The middle garden fields contain a skylight.
      const deckSoffit=8.15+.46/2;
      const xAt=(yy,f)=>xWest+(edge(yy)-xWest)*f;
      const quad=(f0,f1,z)=>[[xAt(a,f0),a,z],[xAt(a,f1),a,z],[xAt(b,f1),b,z],[xAt(b,f0),b,z]];
      for(const fraction of [.27,.73]){
        // The short timbers frame flush between the faces of neighboring transverse chords.
        const ay=a+.145,by=b-.145;
        beam([xAt(ay,fraction),ay,deckSoffit-.16],[xAt(by,fraction),by,deckSoffit-.16],
          .21,.32,'secondary',`Longitudinal garden infill timber · field ${i+1}`,3);
      }
      const centralOpening=i>=2 && i<=4;
      for(const [f0,f1] of centralOpening?[[0,.27],[.73,1]]:[[0,1]]){
        g.face(quad(f0,f1,deckSoffit),'plate','Roof garden deck strip',4);
      }
      if(centralOpening)g.mesh(quad(.27,.73,deckSoffit),[[0,1,2,3]],'plate','Garden skylight glazing plane',4,{color:'#8faab2',finish:'glass'});
    }
    // Four enclosed shaft groups on S102 replace the previous two wall samples.
    for(const [u0,v0,u1,v1] of shaftRects){
      const [x0,y0]=structural(u0,v0,0),[x1,y1]=structural(u1,v1,0),thick=shaftThickness;
      const cap=y=>v1<285?northH(u0+(u1-u0)*(y-y0)/(y1-y0)):12.2;
      const h=cap(y1);
      function shaftWall(x,y,width,depth,name){
        const corners=[[x-width/2,y-depth/2],[x+width/2,y-depth/2],[x+width/2,y+depth/2],[x-width/2,y+depth/2]];
        const vertices=[...corners.map(([x,y])=>[x,y,0]),...corners.map(([x,y])=>[x,y,cap(y)])];
        const bears=shaftBeamEnds.some(end=>
          Math.abs(end.x-x)<=width/2+.002 && Math.abs(end.y-y)<=depth/2+.002 &&
          (width<depth ? Math.abs(end.dx) : Math.abs(end.dy))>.3);
        g.mesh(vertices,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'core',
          bears?name+' at academic beam bearing':name,2,{closed:true});
      }
      for(const x of [x0,x1])shaftWall(x,(y0+y1)/2,thick,y1-y0+thick,'CLT shaft wall');
      shaftWall((x0+x1)/2,y0,x1-x0-thick,thick,'CLT shaft return');
      const innerMin=x0+thick/2,innerMax=x1-thick/2;
      let cellMin=innerMin,cellMax=innerMax;
      if(sharedWallV.has(u0)){
        const [x]=structural(u0,sharedWallV.get(u0),0);
        shaftWall(x,(y0+y1)/2,thick,y1-y0-thick,'CLT shaft shear wall between adjoining cells');
        // Place the schematic access opening inside one chamber. The shared
        // wall meets a solid jamb instead of dividing an opening.
        if(x-innerMin>innerMax-x)cellMax=x-thick/2;
        else cellMin=x+thick/2;
      }
      const opening=(cellMin+cellMax)/2,clear=Math.min(1.55,(cellMax-cellMin)*.58);
      const left=opening-clear/2,right=opening+clear/2;
      for(const [a,b] of [[innerMin,left],[right,innerMax]]){
        shaftWall((a+b)/2,y1,b-a,thick,'CLT shaft opening jamb');
      }
      for(const z of [0,4.05,8.10,12.12]){
        const top=Math.min(z+4.05,h);
        if(top>z+2.2)g.box([opening,y1,(top+z+2.2)/2],[clear,thick,top-z-2.2],'core','CLT shaft opening head',2);
      }
    }
    // First-floor plan: the narrow stair hugs the straight garden edge; the
    // broader tapered seating stair crosses the fall in the ground-floor datum.
    const along=[y0,-10.9,-6.1,-2.0,2.1,7.4];
    const rises=[4.23,4.23,3.18,3.18,1.50,0];
    for(let i=0;i<along.length-1;i++){
      const a=along[i],b=along[i+1],za=rises[i],zb=rises[i+1];
      if(za===zb){
        g.box([-6.1,(a+b)/2,za-.08],[1.50,b-a,.16],'plate','Commons bridge landing',4);
        continue;
      }
      const count=Math.round((za-zb)/.17),step=(b-a)/count,rise=(za-zb)/count;
      for(let k=0;k<count;k++){
        const first=a+k*step,top=za-k*rise;
        g.box([-6.1,first+step/2,top-.055],[1.50,step,.11],'plate','Commons stair tread',4);
        // Model the visible side carriages with a stepped seat and continuous raking soffit.
        for(const side of [-1,1]){
          const x=-6.1+side*.72;
          const profile=[[first,top-.11],[first+step,top-.11],[first+step,Math.max(0,top-rise-.32)],[first,Math.max(0,top-.32)]];
          const vertices=[x-.03,x+.03].flatMap(edge=>profile.map(([y,z])=>[edge,y,z]));
          g.mesh(vertices,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'secondary','Side carriage of commons stair',3,{closed:true});
        }
      }
    }
    for(let i=0;i<6;i++){
      const a=1.6+1.06*i,b=a+1.06;
      const farA=3.6-.24*a,farB=3.6-.24*b,z=.23*(i+1);
      g.face([[-4.9,a,z],[farA,a,z],[farB,b,z],[-4.9,b,z]],'plate','Stepped commons seating terrace',4);
      g.face([[-4.9,a,z-.23],[farA,a,z-.23],[farA,a,z],[-4.9,a,z]],'plate','Commons riser',4);
    }
    const central=[[xWest,y0,0],[edge(y0),y0,0],[edge(y1),y1,0],[xWest,y1,0]];
    g.face(central,'plate','Commons ground floor at foot of stairs',4);
    const soffit=central.map(([x,y])=>[x,y,8.02]);
    for(let i=0;i<4;i++)g.face([central[i],central[(i+1)%4],soffit[(i+1)%4],soffit[i]],'program','Central commons',4);
    for(const z of [8.46,8.66])g.face([[xWest,y0,z],[edge(y0),y0,z],[edge(y1),y1,z],[xWest,y1,z]],'program','Planted courtyard over the tapered commons',4);
  }
};
