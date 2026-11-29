window.ATLAS[39] = {
  "name": "El Galeno Horse Stables and Warehouse",
  "architect": "Peñafiel Arquitectos + José Ignacio Valdivieso",
  "location": "Huelquén, Chile",
  "material": "Mass timber",
  "summary": "An almost 100-meter working roof shelters people, equipment and horses. At the stable, its western half turns 15 degrees while its eastern half continues beside the path.",
  "scaleNote": "The architects give the overall length and 15° turn. Width, individual stall count, frame spacing, joint cuts and concrete base sizes are simplified from the course drawings.",
  "sourceNotes": [
    "The site plan and cross-sections establish a bifurcating roof at the stable. The two cross passages divide the three functions under the continuous shelter.",
    "The detail sketch in 33.jpg depicts a trough. The roof support study uses 3.jpg, 30.jpg and 31.jpg."
  ],
  "references": [
    {
      "title": "Studio precedent folder · drawings and photographs",
      "url": "https://drive.google.com/drive/folders/1AiJ9ttLeISML1ZTiaMorO0M2X3EfGv22"
    },
    {
      "title": "Architects’ description and drawings · ArchDaily",
      "url": "https://www.archdaily.com/895990/el-galeno-horse-stables-and-warehouse-penafiel-and-valdivieso-arquitectos"
    }
  ],
  "chapters": [
    {
      "title": "Program and spatial organization",
      "body": "Staff offices and dining, equipment storage and horse stalls sit in a long service building. Two passages cross its width between those three units, admitting views, wind and light.",
      "look": "Trace the roof length and find the two transverse gaps in the occupied volumes.",
      "source": "1.jpg · general plan and section"
    },
    {
      "title": "Materials, members and supports",
      "body": "A prefabricated timber structure fits onto board-formed concrete bases. Posts and inclined timber supports carry the rising roof planes. Timber stall fittings occupy the level below.",
      "look": "Follow one roof edge down to a branch and its concrete seat. Read the fitting below it separately.",
      "source": "3.jpg · construction section and footings"
    },
    {
      "title": "Structural bay and type family",
      "body": "The working cross-section pairs a low outer eave with an elevated inner roof edge. The stable adapts that section by rotating one entire row, separating the roof halves in plan.",
      "look": "Compare two adjacent double-slope bays, then isolate a bay beyond the point where the west half turns.",
      "source": "2.jpg · end elevations and long elevations"
    },
    {
      "title": "Grid and building continuity",
      "body": "Along the path, bearings and roof edges continue on a straight line. The western row follows a new axis. Repeated secondary roof members connect neighboring supports within each row.",
      "look": "Look from above and follow each line of supports through the fork.",
      "source": "1.jpg · general plan and section"
    },
    {
      "title": "From bay to building form",
      "body": "The 15° turn opens the roof over the horses to daylight. Keeping the opposite roof edge parallel to the path preserves shade during daily cleaning. A small change in the bay axis reorganizes the stable yard.",
      "look": "Look from the stable end toward the shared ridge and identify the wedge of sky.",
      "source": "1.jpg · 31.jpg · architects’ account"
    },
    {
      "title": "Prefabrication, assembly and physical model",
      "body": "The concrete bases were cast first. Automated timber cutting prepared the main joinery and carpenters completed the pine fittings on site. Fit two roof halves over separate base strips to test where their alignment diverges.",
      "look": "Inspect a base and an inclined support. Keep removable stall partitions separate from the prefabricated frame.",
      "source": "3.jpg · 30.jpg · architects’ construction account"
    }
  ],
  "focus": {
    "bay": [3, -1, 2.7, 7.6],
    "joint": [5, -3.8, 2.0, 1.35]
  },
  "callouts": [
    {
      "at": [-30, 0, 1.3],
      "title": "Workers’ unit",
      "body": "Staff spaces sit at one end of the service sequence.",
      "chapter": 0
    },
    {
      "at": [-19.9, 0, 1.7],
      "title": "Cross passage",
      "body": "The opening passes through the building beneath the shelter.",
      "chapter": 0
    },
    {
      "at": [7, -1.65, 1.24],
      "title": "Inclined timber support",
      "body": "Two raking timbers open from one pedestal along the path-side support line.",
      "chapter": 1
    },
    {
      "at": [37, 9.2, 5.5],
      "title": "Rotating roof half",
      "body": "The west roof moves away from the straight eastern roof over the stalls.",
      "chapter": 4
    },
    {
      "at": [27, -1.65, 0.6],
      "title": "Concrete seat",
      "body": "The timber bay is set out from the cast concrete base.",
      "chapter": 5
    }
  ],
  build(g) {
    const angle=Math.PI/12, hinge=5;
    const p=(x,s,d,z)=>{
      d*=s<0?1.40:1.12; z*=1.15;
      if(s>0 || x<hinge)return [x,-s*d,z];
      if(x===hinge)return [hinge-d*Math.tan(angle/2),d,z];
      const u=x-hinge;
      return [hinge+u*Math.cos(angle)-d*Math.sin(angle),u*Math.sin(angle)+d*Math.cos(angle),z];
    };
    const full=Array.from({length:26},(_,i)=>-47+4*i);
    for(const s of [-1,1]){
      const xs=s<0?full:[...full.slice(2,-2),47];
      for(let i=0;i<xs.length;i++){
        const x=xs[i];
        g.beam(p(x,s,5.45,2.87),p(x,s,.06,5.65),.18,.29,'primary','Sloping timber rafter');
        if(x<5 || s<0){
          for(const d of [2.1,3.8]){
            g.box(p(x,s,d,.12),[.58,.6,.276],'support','Board-formed concrete base',1);
            g.beam(p(x,s,d,.24),p(x,s,d,d===3.8?3.72:4.59),.15,.17,'support','Timber support post');
          }
          g.beam(p(x,s,3.8,1.9),p(x,s,1.52,4.89),.13,.15,'brace','Inclined roof support',2);
        }
        if(x>=5 && s>0 && i<xs.length-1){
          const next=xs[i+1],mid=(x+next)/2,d=1.65,bearing=5.65-(d-.06)*.516;
          g.box(p(mid,s,d,.60),[.48,.53,1.38],'support','Board-formed concrete base',1);
          g.box(p(mid,s,d,1.22),[.40,.34,.15],'joint','Timber brace seat',2);
          for(const end of [x,next])g.beam(p(mid,s,d,1.24),p(end,s,d,bearing),.17,.22,'support','Forked timber support',2);
          g.beam(p(x,s,d,bearing),p(next,s,d,bearing),.20,.27,'primary','Longitudinal head over forked posts',2);
        }
        if(i===xs.length-1)continue;
        const b=xs[i+1];
        for(const d of [.12,1.55,3.05,4.5,5.4]){
          const widthFactor=s<0?1.40:1.12,halfWidth=.05/widthFactor;
          const pitch=(5.65-2.87)/(5.45-.06),roofHeight=v=>5.65-(v-.06)*pitch;
          const seat=.145*Math.hypot(1,pitch*1.15/widthFactor);
          const corners=[[x,d-halfWidth],[b,d-halfWidth],[b,d+halfWidth],[x,d+halfWidth]];
          const layer=lift=>corners.map(([u,v])=>{
            // The miter rafter is longer in plan. Its normal depth gives a
            // slightly lower vertical bearing face than the square rafters.
            const miterSeat=.145*Math.hypot(1,pitch*1.15*Math.cos(angle/2)/widthFactor);
            const level=lift===0 && s<0 && u===hinge?miterSeat:seat+lift;
            return p(u,s,v,roofHeight(v)+level/1.15);
          });
          g.mesh([...layer(0),...layer(.14)],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'secondary','Longitudinal roof member',3,{closed:true});
        }
        const roofAt=d=>5.65-(d-.06)*(5.65-2.87)/(5.45-.06)+(.145*Math.hypot(1,(5.65-2.87)*1.15/((5.45-.06)*(s<0?1.40:1.12)))+.14)/1.15;
        g.face([p(x,s,.04,roofAt(.04)),p(b,s,.04,roofAt(.04)),p(b,s,5.6,roofAt(5.6)),p(x,s,5.6,roofAt(5.6))],'plate','Independent roof slope',4);
        if(x>=hinge && s<0){
          for(const d of [2.1,3.8])g.box(p(x,s,d,-.275/1.15),[.79,.79,.55],'core','Buried stall pad footing',1);
          const left=x+.03,right=b-.03,center=(left+right)/2;
          const side=(u,v,d,lo,hi,name)=>g.face([p(u,s,d,lo),p(v,s,d,lo),p(v,s,d,hi),p(u,s,d,hi)],'plate',name,4);
          const flank=(u,lo,hi,name)=>g.face([p(u,s,.64,lo),p(u,s,4.1,lo),p(u,s,4.1,hi),p(u,s,.64,hi)],'plate',name,4);
          // The paired doors midway along the bent wing lead into a two-bay tack room.
          const tack=x>=25 && x<33;
          if(tack){
            if(x===25){
              side(25,28.05,.64,0,3.0,'Tack-room aisle wall');
              side(29.95,33,.64,0,3.0,'Tack-room aisle wall');
              side(28.05,29.95,.64,2.2,3.0,'Tack-room entrance head');
              flank(25,0,3.05,'Tack-room end wall');flank(33,0,3.05,'Tack-room end wall');
            }
            for(const pos of [x+.9,x+3.1]){
              const start=pos-.34,stop=pos+.34;
              side(start,stop,4.10,0,1.32,'Tack-room outer sill');side(start,stop,4.10,2.12,3.08,'Tack-room outer head');
              g.beam(p(pos,s,4.10,.96),p(pos,s,3.57,.86),.24,.12,'secondary','Wall-mounted saddle rack',3);
            }
            for(const [a,z] of [[left,x+.56],[x+1.24,x+2.76],[x+3.44,right]])side(a,z,4.10,0,3.08,'Tack-room wall between square lights');
          }else{
            const swingAtLeft=((x-hinge)/4)%2===0;
            const jamb=swingAtLeft?left+.18:right-1.34;
            side(left,jamb,.64,0,3.0,'Stall front');side(jamb+1.16,right,.64,0,3.0,'Stall front');
            side(jamb,jamb+1.16,.64,2.42,3.0,'Stall doorway head');
            flank(x,0,1.44,'Horse stall division');
            side(left,right,4.10,0,1.22,'Stable outer wall below shutter');
            side(left,center-.45,4.1,1.22,2.04,'Stable wall beside shutter');
            side(center+.45,right,4.1,1.22,2.04,'Stable wall beside shutter');
            side(left,right,4.1,2.04,3.08,'Stable wall above shutter');
          }
          g.beam(p(x,s,.69,1.8),p(x,s,2.82,4.18),.12,.16,'brace','Reciprocal stall frame brace',2);
          g.beam(p(x,s,2.82,4.18),p(x,s,4.66,3.15),.12,.16,'brace','Outer stall roof brace',2);
          const outline=[p(x+.08,s,.65,0),p(b-.08,s,.65,0),p(b-.08,s,4,0),p(x+.08,s,4,0)];
          const lid=outline.map(([u,v])=>[u,v,1.85]),room=tack?'Tack room':'Stable stall';
          g.face(lid,'program',room,4);
          for(let k=0;k<4;k++)g.face([outline[k],outline[(k+1)%4],lid[(k+1)%4],lid[k]],'program',room,4);
        }
      }
    }
    for(const d of [2.1,3.8])g.box(p(53,-1,d,-.275/1.15),[.79,.79,.55],'core','Buried stall pad footing',1);
    g.face([p(53,-1,.64,0),p(53,-1,4.1,0),p(53,-1,4.1,1.44),p(53,-1,.64,1.44)],'plate','End stall division',4);
    // The Bebedero drawing depicts an elongated V trough carried on two
    // discrete concrete legs. The photograph locates it on the straight handling side.
    const trough0=24.7,trough1=32.5,rail=-4.48;
    for(const dy of [-.41,.41])
      g.face([[trough0,rail+dy,.88],[trough1,rail+dy,.88],[trough1,rail,.51],[trough0,rail,.51]],'core','Concrete V trough on the handling side',1);
    for(const x of [26.15,31.05]){
      g.box([x,rail,-.17],[.68,.77,.44],'core','Buried drinking trough footing',1);
      g.box([x,rail,.29],[.24,.42,.57],'core','Concrete drinking trough support',1);
    }
    // Ground plan: offices occupy the west strip; two roofed cross-passages
    // separate their enclosed bar, the wider storage bar and the stables.
    g.zone([-35.4,3.1,1.55],[22.1,4.6,3.0],'Workers’ offices and dining');
    for(const [start,stop,near,far] of [[-46.6,-24.0,.68,5.32],[-19.9,-1.9,-3.24,5.32]]){
      for(const yy of [near,far]){
        if(start < -30)g.box([(start+stop)/2,yy,1.61],[stop-start,.12,3.22],'plate','Plywood-clad service bar',4);
        else{
          // Both long walls open into the central storage bays.
          const openings=yy===near?[[-16.35,-12.7],[-12.4,-9.0],[-8.7,-5.4]]:[[-16.35,-12.7],[-12.4,-9.0]];
          let last=start;
          for(const [a,b] of openings){
            g.box([(last+a)/2,yy,1.61],[a-last,.12,3.22],'plate','Warehouse wall beside double doors',4);
            g.box([(a+b)/2,yy,2.86],[b-a,.12,.72],'plate','Warehouse door head',4);
            last=b;
          }
          g.box([(last+stop)/2,yy,1.61],[stop-last,.12,3.22],'plate','Warehouse end pier',4);
        }
      }
      for(const xx of [start,stop])g.box([xx,(near+far)/2,1.61],[.13,Math.abs(near-far),3.22],'plate','Service-bar end at roofed passage',4);
    }
    g.zone([-10.9,1.04,1.6],[17.6,8.1,3.1],'Equipment and storage');
    g.zone([26,-2.84,1.05],[40,3.65,2.05],'Covered horse handling route');
  }
};
