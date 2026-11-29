window.ATLAS[17] = {
  name:"Centre Pompidou",architect:"Renzo Piano and Richard Rogers with Gianfranco Franchini and Ove Arup & Partners",location:"Paris, France",material:"Steel",
  summary:"One full-width truss ends on two hinged cast-steel arms. Repeat that assembly thirteen bays along the piazza and the building gains deep, unobstructed floors with room for public circulation outside.",
  scaleNote:"Fourteen transverse lines are spaced at 12.8 m. The model distinguishes the approximately 48 m column spacing from the approximately 45 m truss. The first elevated deck is at 10.5 m and the subsequent decks rise at 7 m intervals. The floor-unit field omits local terraces and openings. Paired IPE 500s on 6.4 m axes follow the Steel Construction Manual, example 29. A second retrospective gives roughly 3 m individual spacing without a pair detail. Exact pair separation is unresolved. The Arup girder drawing dimensions seven 6.4 m panels. Circulation links and member connections are schematic.",
  sourceNotes:["The Centre inventories 28 columns, 84 long beams and 168 cast gerberettes. The model locates six trusses on each of fourteen frame lines.","The course axonometric separates compression, tension and support. Longitudinal façade bracing lies in the external tie plane. Arup distinguishes stiffened gable frames from the longitudinal bracing. The diagram locates those planes and simplifies their subdivisions."],
  references:[{title:"Course drawings and models",url:"https://drive.google.com/drive/folders/1Ya6H9Qoh9D5l9OkqDftq5XaDbC5Q82dA"},{title:"Centre Pompidou · The metallic exoskeleton",url:"https://www.centrepompidou.fr/en/pompidou-plus/magazine/article/secrets-darchi-lexosquelette-metallique-du-centre-pompidou"},{title:"Renzo Piano Building Workshop · Centre Georges Pompidou",url:"https://www.rpbw.com/project/centre-georges-pompidou"}],
  chapters:[
    {title:"Floors without fixed rooms",body:"The library, museum and changing exhibitions occupy broad plates. External escalators carry visitors along the piazza side while the service side accommodates equipment. A change in exhibition layout can cross the line of a structural bay.",look:"Trace a visitor’s approach from the external escalator onto one floor. Which permanent columns stand between the two long façades?",source:"structure-pompidoucenter1028_page_2.jpg · page_4.webp"},
    {title:"Truss, rocker and tie",body:"The inner nose of each cast-steel gerberette carries the end of a truss. Its hinge bears on the column. The outer arm pulls upward against a tie anchored below. Follow the force around this lever before following the column to ground.",look:"Start at the inner end of the arm. Identify the fulcrum and the point at which the vertical tie balances the load.",source:"gerbette section.webp · tension compression axon.webp"},
    {title:"One strip between two frames",body:"Two transverse frame lines, 12.8 metres apart, define a floor bay. Each truss crosses almost the entire building width. Shorter secondary members span between adjacent trusses and carry the floor plate.",look:"Rotate from the long truss to a beam on top of it. Which span corresponds to the 12.8-metre repeat?",source:"structure-pompidoucenter1028_page_5.webp · page_6.webp"},
    {title:"Connect the external bracing",body:"Fourteen frames define thirteen bays. The longitudinal diagonals lie outboard with the vertical ties. Horizontal links between these external planes and the occupied floors bring the floor and façade systems together.",look:"Pick an exterior diagonal and follow it to the plane of the floor. Why do the two planes need a link?",source:"tension compression axon.webp · structure-pompidoucenter1028_page_6.webp"},
    {title:"Make the edge inhabitable",body:"Each exterior lever projects past the column. Along the piazza the resulting zone receives walkways and the rising escalator route. The building section gives a visitor a view of the public square before they enter a floor.",look:"View the long elevation. Compare a walkway that stays on one floor with the route that climbs across bay lines.",source:"structure-pompidoucenter1028_page_4.webp · page_6.webp"},
    {title:"A casting meets a fabricated truss",body:"The gerberettes were cast off site. The delivered trusses, columns, arms and ties were assembled into a repeated frame. In a physical model, build one balanced joint with a movable pivot and a tie before duplicating the frames.",look:"Compare the outline of the cast arm with the bars of the fabricated truss. Which interfaces must still rotate in the study model?",source:"gerbette section.webp · structure-pompidoucenter1028_page_7.jpg · Centre Pompidou archives"}
  ],
  focus:{bay:[0,-4,22,29],joint:[-6.4,-24,23,5.5]},
  callouts:[
    {at:[0,0,18],chapter:0,title:"Open gallery floor",body:"The interior column-free strip continues across successive frame lines."},
    {at:[-6.4,-24,23],chapter:1,title:"Gerberette fulcrum",body:"Locate the cast arm on its column, then find the two unequal lever arms."},
    {at:[-6.4,-30,23.2],chapter:1,title:"Outer tie",body:"The long arm is restrained by a vertical tension member outside the column."},
    {at:[0,-9,23.5],chapter:2,title:"12.8 m bay",body:"Floor beams bridge between the full-width transverse trusses."},
    {at:[-25.6,-30,19.5],chapter:3,title:"Braced façade plane",body:"The diagonal system lies outside the main column line."},
    {at:[19.2,-31.5,27],chapter:4,title:"Piazza circulation edge",body:"The public route climbs the building outside the floor plates."}
  ],
  build(g){
    const n=14,pitch=12.8,x0=-83.2,zs=[9.84,16.84,23.84,30.84,37.84,44.84], stations=Array.from({length:n},(_,i)=>x0+i*pitch);
    function round(a,b,diameter,role,name,stage){
      const delta=b.map((value,i)=>value-a[i]),len=Math.hypot(...delta),axis=delta.map(v=>v/len);
      const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
      const right=cross(axis,Math.abs(axis[2])>.9?[0,1,0]:[0,0,1]);
      const unit=right.map(v=>v/Math.hypot(...right)),up=cross(axis,unit),r=diameter/2,n=8;
      const ring=c=>Array.from({length:n},(_,j)=>c.map((v,i)=>v+r*(unit[i]*Math.cos(j*2*Math.PI/n)+up[i]*Math.sin(j*2*Math.PI/n))));
      const cap=Array.from({length:n},(_,j)=>j),faces=[cap.slice().reverse(),cap.map(j=>j+n)];
      for(let i=0;i<n;i++){const j=(i+1)%n;faces.push([i,j,j+n,i+n]);}
      g.mesh([...ring(a),...ring(b)],faces,role,name,stage,{closed:true});
    }
    function castArm(x,side,z){
      // Two cheeks clear the tubular column. Both follow the cast outline
      // in section and receive the transverse pivot; the pin hole is open.
      const castingVertices=[],castingFaces=[];
      for(const hand of [-1,1]){
        const radius=.195,cheekY=[22.4,23.35,...Array.from({length:9},(_,i)=>24-radius*Math.cos(i*Math.PI/8)),24.65,30];
        const vertices=[],faces=[],indices=new Map(),skin=new Map();
        const vertex=p=>{
          const key=p.map(n=>n.toFixed(7)).join('/');
          if(!indices.has(key)){indices.set(key,vertices.length);vertices.push(p);}
          return indices.get(key);
        };
        const panel=f=>{
          const k=f.slice().sort((a,b)=>a-b).join('/');
          if(skin.has(k))skin.delete(k);else skin.set(k,f);
        };
        function section(y,upper){
          const f=y<24?(y-22.4)/1.6:(y-24)/6;
          const top=y<24?.02+.83*f:.85-.47*f;
          const bottom=y<24?-.28-.08*f:-.36+.39*f;
          const dy=Math.abs(y-24),hole=Math.sqrt(Math.max(0,radius*radius-dy*dy));
          const mid=Math.max(bottom,Math.min(top,.12));
          const lo=upper?mid+hole:bottom,hi=upper?top:mid-hole;
          const fWing=Math.min(1,Math.max(0,(y-22.4)/.95),Math.max(0,(30-y)/5.35));
          const inner=.15+.30*fWing,w=.17;
          return [[inner,lo],[inner+w,lo],[inner+w,hi],[inner,hi]].map(([xx,zz])=>vertex([x+hand*xx,side*y,z+zz]));
        }
        for(let i=1;i<cheekY.length;i++)for(const upper of [false,true]){
          const a=section(cheekY[i-1],upper),b=section(cheekY[i],upper);
          panel(a);panel(b.slice().reverse());
          for(let k=0;k<4;k++)panel([a[k],b[k],b[(k+1)%4],a[(k+1)%4]]);
        }
        for(const f of skin.values()){
          const clean=[...new Set(f)];if(clean.length>2)faces.push(clean);
        }
        const offset=castingVertices.length;
        castingVertices.push(...vertices);castingFaces.push(...faces.map(face=>face.map(i=>i+offset)));
      }
      g.mesh(castingVertices,castingFaces,"joint","Cast gerberette profile",2);
    }
    function flangeCross(a,b,y,low,hi){
      const middle=[(a+b)/2,y,(low+hi)/2],radius=.19;
      for(const xx of [a,b])for(const zz of [low,hi]){
        const len=Math.hypot(xx-middle[0],zz-middle[2]);
        const ratio=radius/len;
        round([middle[0]+(xx-middle[0])*ratio,y,middle[2]+(zz-middle[2])*ratio],[xx,y,zz],.06,"brace","Façade diagonal",3);
      }
      round([middle[0],y-.052,middle[2]],[middle[0],y+.052,middle[2]],2*radius,"joint","Façade rod crossing plate",3);
      return middle;
    }
    function gableCross(x,left,right,low,high){
      const midY=(left+right)/2,midZ=(low+high)/2,r=.08,stub=.37;
      const dirs=[[right,high],[left,high],[left,low],[right,low]].map(([y,z])=>{
        const len=Math.hypot(y-midY,z-midZ);
        return {dy:(y-midY)/len,dz:(z-midZ)/len,len};
      });
      // At the centre each round arm meets its neighbour on their common
      // bisector. This develops the welded casting without intersecting tubes.
      const nodes=[],lookup=new Map(),faces=[];
      const idx=point=>{
        const key=point.map(v=>v.toFixed(7)).join('/');
        if(!lookup.has(key)){lookup.set(key,nodes.length);nodes.push(point);}
        return lookup.get(key);
      };
      dirs.forEach(({dy,dz,len},i)=>{
        const point=(u,v,s)=>[x+v,midY+dy*s-dz*u,midZ+dz*s+dy*u];
        const rim=[],root=[],tip=[];
        for(let k=0;k<8;k++){
          const theta=k*Math.PI/4,u=r*Math.cos(theta),v=r*Math.sin(theta);
          const next=dirs[(i+(u>=0?1:3))%4];
          const angle=Math.acos(Math.min(1,Math.max(-1,dy*next.dy+dz*next.dz)));
          root.push(idx(point(u,v,Math.abs(u)/Math.tan(angle/2))));
          rim.push(idx(point(u,v,stub)));tip.push(point(u,v,len-.20));
        }
        const legs=[...rim.map(k=>nodes[k]),...tip];
        const cap=Array.from({length:8},(_,i)=>i),side=cap.map(k=>[k,(k+1)%8,(k+1)%8+8,k+8]);
        g.mesh(legs,[cap.slice().reverse(),cap.map(k=>k+8),...side],"brace","Gable cross brace between chord nodes",3);
        faces.push(rim);
        for(let k=0;k<8;k++){const j=(k+1)%8;faces.push([root[k],root[j],rim[j],rim[k]]);}
      });
      g.mesh(nodes,faces,"joint","Gable brace cast crossing, schematic",3);
    }
    function ipe500(a,b,y,z){
      // The flange/web shape identifies a rolled section. Root fillets are omitted.
      const w=.10,h=.25,t=.016,v=.0051;
      const profile=[[-w,-h],[w,-h],[w,-h+t],[v,-h+t],[v,h-t],[w,h-t],[w,h],[-w,h],[-w,h-t],[-v,h-t],[-v,-h+t],[-w,-h+t]];
      const points=[a,b].flatMap(x=>profile.map(([dy,dz])=>[x,y+dy,z+dz]));
      const n=profile.length,cap=profile.map((_,i)=>i),faces=[cap.slice().reverse(),cap.map(i=>i+n)];
      for(let i=0;i<n;i++){const j=(i+1)%n;faces.push([i,j,j+n,i+n]);}
      g.mesh(points,faces,"secondary","Between-frame floor beam",3);
    }
    for(const x of stations){
      for(const sign of [-1,1]){
        const y=sign*24,outer=sign*30,inner=sign*22.4;
        const levels=[0,...zs,47];
        for(let j=0;j<levels.length-1;j++){
          const low=levels[j],high=levels[j+1];
          round([x,y,low],[x,y,high],.85,"support","Main tubular steel column, diagram segment",1);
          if(j<zs.length)round([x,outer,low+.2],[x,outer,high+.2],.22,"brace","Vertical tension tie, diagram segment",2);
        }
        g.box([x,outer,.12],[1.05,1.05,.24],"joint","Tie anchorage symbol",1);
        for(const z of zs){
          castArm(x,sign,z);
          round([x-.32,outer,z+.20],[x+.32,outer,z+.20],.20,"joint","Outer tie pin through gerberette cheeks, schematic",2);
          round([x-.59,y,z+.12],[x+.59,y,z+.12],.39,"joint","Transverse pivot pin",2);
        }
      }
      for(const z of zs){
        const h=2.75, width=44.8;
        const halfPanel=width/14;
        for(const dx of [-.245,.245]){
          round([x+dx,-22.4,z],[x+dx,22.4,z],.419,"primary","Warren truss chord · twin upper tube",2);
          round([x+dx,-22.4+halfPanel,z-h],[x+dx,22.4-halfPanel,z-h],.20,"primary","Warren truss chord · paired lower rod",2);
        }
        for(let j=0;j<=14;j++){
          const y=-22.4+j*halfPanel,nodeZ=z-(j%2?h:0);
          round([x-.25,y,nodeZ],[x+.25,y,nodeZ],j%2?.25:.32,"joint","Warren truss chord node, schematic",2);
          if(j<14)round([x,y,nodeZ],[x,y+halfPanel,z-(j%2?0:h)],.25,"primary","Warren truss web",2);
        }
      }
    }
    for(let i=0;i<n-1;i++){
      const a=stations[i],b=stations[i+1];
      for(let j=0;j<zs.length;j++){
        const z=zs[j];
        // The published floor detail gives paired IPE 500s on 6.4 m axes.
        for(let line=0;line<=7;line++){
          const axis=-22.4+line*6.4;
          for(const sign of [-1,1])ipe500(a,b,axis+sign*.13,z+.355);
        }
        for(let row=0;row<7;row++)for(let unit=0;unit<4;unit++){
          // The drawn joint reveals keep the four 3.2 m increments legible.
          g.box([a+(unit+.5)*3.2,-22.4+(row+.5)*6.4,z+.66],[3.192,6.392,.11],"plate","3.2 × 6.4 m reinforced-concrete floor unit",4);
        }
        g.beam([a,-28,z+.22],[b,-28,z+.22],.39,.24,"secondary","Exterior circulation edge",3);
        for(const sign of [-1,1]){
          if(j%2===0 && j+1<zs.length){
            // A 60 mm rod crosses one 12.8 m field and two storeys.
            const low=j===0?.25:zs[j-1]+.2,hi=zs[j+1]+.2;
            const mid=flangeCross(a,b,sign*30,low,hi);
            round([mid[0],mid[1]-sign*.052,mid[2]],[mid[0],sign*22.4,z+.2],.18,"brace","Link to floor diaphragm",3);
          }
        }
      }
    }
    // Arup SZ20 05 sets the outer crosses between the column and the tie.
    // A separate central cross links successive girder top chords above level one.
    for(const x of [stations[0],stations[n-1]]){
      for(let j=0;j<zs.length;j++){
        const base=j===0?.22:zs[j-1]+.2,top=zs[j]+.2;
        for(const [left,right] of [[-30,-24],[24,30],...(j>0?[[-3.2,3.2]]:[])]){
          gableCross(x,left,right,base,top);
        }
      }
    }
    // The erection photograph separates the paired escalator supports,
    // the landings at floors, and the hoop enclosure from the facade bracing.
    const routeY=-31.5;
    for(let j=0;j<6;j++){
      const x=-78+j*25.2,base=j===0?0:zs[j-1],top=zs[j],run=j===0?17.5:12.8;
      for(const [xa,xb,za,zb,kind] of [[x,x+run,base,top,"Escalator run"],[x+run,x+25.2,top,top,"Escalator landing"]]){
        g.beam([xa,routeY,za+.15],[xb,routeY,zb+.15],2.48,.24,"secondary",kind+", schematic",3);
        for(const dy of [-1.14,1.14])g.beam([xa,routeY+dy,za-.13],[xb,routeY+dy,zb-.13],.12,.36,"secondary","Escalator edge stringer, schematic",3);
        const bays=Math.max(2,Math.round((xb-xa)/4));
        for(let k=0;k<bays;k++){
          const u=k/bays,xx=xa+u*(xb-xa),zz=za+u*(zb-za)+.24;
          // Short inward returns seat the enclosure ribs on the edges of the deck.
          for(const sign of [-1,1])
            round([xx,routeY+sign*1.48,zz],[xx,routeY+sign*1.22,zz],.065,"secondary","Escalator enclosure foot, schematic",3);
          for(let side=0;side<10;side++){
            const aa=Math.PI*side/10,ab=Math.PI*(side+1)/10;
            const p=a=>[xx,routeY+1.48*Math.cos(a),zz+2.05*Math.sin(a)];
            round(p(aa),p(ab),.065,"secondary","Escalator enclosure hoop, sampled",3);
          }
        }
      }
      // Landings connect to the main frame at floor level through the outer service band.
      g.box([x+run+2,-27,top+.11],[3.2,8.8,.19],"secondary","Piazza landing link, schematic",3);
    }
    const publicLevels=["Entry forum","Open public floor","Library and public activities","Exhibition plate","Museum floor","Upper exhibition floor"];
    let base=0;
    zs.forEach((z,i)=>{
      g.zone([0,0,(base+z-2.8)/2],[156,41,z-base-3.0],publicLevels[i]);
      base=z;
    });
    g.zone([0,27.1,24],[158,3.6,35],"External service zone");
  }
};
