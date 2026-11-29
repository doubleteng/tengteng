window.ATLAS[37] = {
  "name": "Honey Exporter · Licanray offices",
  "architect": "DX Arquitectos + DEL SANTE Arquitectos",
  "location": "Paine, Chile",
  "material": "Mass timber",
  "summary": "Two lines of full-height X-shaped laminated pine supports carry a raised office strip and leave the ground level open for access and display.",
  "scaleNote": "The 30 m × 8 m office strip and nine crossed fields on the north elevation anchor the reconstruction. The two lower rear wings follow the ground plan. The stair flights follow section C–C. Stringer sections and concealed landing connections are schematic.",
  "sourceNotes": [
    "Elevacion_Norte.jpg shows nine repeated X fields. Corte_CC.jpg locates the raised office floor above two attached single-story wings.",
    "The architect identifies the crossed pieces as structural pillars. The model keeps the recessed enclosures and the enlarged north roof overhang distinct."
  ],
  "references": [
    {
      "title": "Studio precedent folder · drawings and photographs",
      "url": "https://drive.google.com/drive/folders/1O0BVAHmEgL1-bq4q59e6JMvI_2eXqoqH"
    },
    {
      "title": "Architects’ description and drawings · ArchDaily",
      "url": "https://www.archdaily.com/792940/honey-exporter-dx-arquitectos-plus-del-sante-arquitectos"
    }
  ],
  "chapters": [
    {
      "title": "Program and spatial organization",
      "body": "The long office strip faces the access road. Upper-level workspaces overlook the site. The ground floor receives visitors and the showroom, with the loading court and two production sheds behind.",
      "look": "Read the open ground story against the continuous upper strip, then trace the two lower wings projecting toward the service yard.",
      "source": "Planta_1_piso.jpg · Planta_2_piso.jpg"
    },
    {
      "title": "Materials, members and supports",
      "body": "Full-height laminated pine diagonals meet the floor and roof beams. The crossing falls at the occupied floor line. Bearings at grade collect forces from adjacent fields.",
      "look": "Trace one diagonal from its ground bearing through the floor crossing to the opposite roof corner.",
      "source": "Elevacion_Norte.jpg · Escantillon_E1.jpg"
    },
    {
      "title": "Structural bay and type family",
      "body": "One longitudinal field contains two crossing pillars. Pair it with the opposite façade field to define a three-dimensional bay across the eight-meter depth.",
      "look": "Orient across the strip. Identify the two Xs and the transverse beams they support.",
      "source": "Elevacion_Norte.jpg · Corte_CC.jpg"
    },
    {
      "title": "Grid and building continuity",
      "body": "The X fields repeat along the north and south façades. Horizontal beams connect their floor and roof nodes. The short, opaque end walls close the strip.",
      "look": "Follow the level of the crossing points rather than the inclined direction of a single pillar.",
      "source": "Elevacion_Norte.jpg · Elevacion_Poniente.jpg"
    },
    {
      "title": "From bay to building form",
      "body": "Raising the office floor leaves a shaded access zone below it. Recessing the glazing exposes the structural rhythm and allows a larger roof projection towards the north.",
      "look": "Compare the edge of the office floor, the face of the X and the outer roof edge.",
      "source": "Corte_DD.jpg · architects’ project text"
    },
    {
      "title": "Prefabrication, assembly and physical model",
      "body": "The connection drawing and elevation register bolts at the diagonal intersections and ends. Build one paired bay as two flat X frames, then install transverse pieces and removable floor and roof strips.",
      "look": "Check that the floor can arrive at the crossed pillars on both sides at the same height.",
      "source": "Escantillon_E1.jpg · Elevacion_Norte.jpg"
    }
  ],
  "focus": {
    "bay": [
      0,
      0,
      3.1,
      5.8
    ],
    "joint": [
      0,
      4,
      3.1,
      1.05
    ]
  },
  "callouts": [
    {
      "at": [
        0,
        4,
        3.1
      ],
      "title": "Crossed office-floor support",
      "body": "The floor line intersects both inclined pillars.",
      "chapter": 1
    },
    {
      "at": [
        0,
        0,
        4.4
      ],
      "title": "Office strip",
      "body": "The raised working floor spans between the two façade frames.",
      "chapter": 0
    },
    {
      "at": [
        1.67,
        4,
        0.2
      ],
      "title": "Shared foot",
      "body": "Adjacent crossed fields meet at the ground bearing.",
      "chapter": 3
    },
    {
      "at": [
        0,
        5.65,
        6.3
      ],
      "title": "North eave",
      "body": "The roof shades glazing and protects the exposed frame.",
      "chapter": 4
    },
    {
      "at": [
        -7,
        0,
        1.5
      ],
      "title": "Showroom and access",
      "body": "Selected ground-floor areas remain open beneath the elevated strip.",
      "chapter": 0
    }
  ],
  build(g) {
    const bay=30/9,half=4, height=6.18;
    for(const y of [-half,half]){
      for(let i=0;i<=9;i++){
        const x=-15+i*bay;
        g.box([x,y,.12],[.47,.51,.24],'support','Concrete bearing plinth',1);
        for(const d of [-.14,.14]){
          if((i===0 && d<0)||(i===9 && d>0))continue;
          g.box([x+d,y,.29],[.18,.33,.17],'joint','Diagonal foot bearing',2);
        }
        if(i===9)continue;
        const x2=x+bay,mid=x+bay/2;
        g.beam([x+.14,y-.09,.28],[x2-.14,y-.09,height],.18,.36,'support','Rising laminated pine pillar',2);
        g.beam([x2-.14,y+.09,.28],[x+.14,y+.09,height],.18,.36,'support','Falling laminated pine pillar',2);
        for(const dx of [-.09,.09])for(const dz of [-.085,.085])
          g.beam([mid+dx,y-.23,3.22+dz],[mid+dx,y+.23,3.22+dz],.043,.043,'joint','Indicative through-bolt',3);
        const side=Math.sign(y),floorBeamY=y-side*.295,roofBeamY=y-side*.30;
        g.beam([x,floorBeamY,3.22],[x2,floorBeamY,3.22],.23,.37,'primary','Office floor edge beam');
        g.beam([x,roofBeamY,height],[x2,roofBeamY,height],.24,.36,'primary','Roof edge beam');
        if(y<0)g.beam([x,roofBeamY,height+.275],[x2,roofBeamY,height+.275],.20,.19,'secondary','Rear eave bearing rail',3);
      }
    }
    for(let i=0;i<=18;i++){
      const x=-15+i*bay/2;
      g.beam([x,-5.85,6.68],[x,7.45,6.05],.14,.26,'secondary','Roof joist and projecting north eave',3);
      // Escantillón E1: the pitched sheet projects past a shallow open-web
      // transverse assembly between the two façade lines.
      if(i%2){
        const base=6.08;
        g.beam([x,-4,base],[x,4,base],.13,.16,'primary','Roof truss lower chord',2);
        const offs=Array.from({length:7},(_,k)=>-4+8*k/6);
        const top=yy=>6.68-(yy+5.85)*.63/13.3-.11;
        for(let j=0;j<offs.length;j++){
          const yy=offs[j];
          g.beam([x,yy,base],[x,yy,top(yy)],.07,.085,'secondary','Roof truss vertical',3);
          if(j+1<offs.length)g.beam([x,yy,j%2?base:top(yy)],[x,offs[j+1],j%2?top(offs[j+1]):base],.065,.085,'secondary','Roof truss diagonal',3);
        }
      }
      if(i%2)g.beam([x,i===15?-.82:-3.59,3.22],[x,3.59,3.22],.2,.38,'primary','Cross beam at X intersection');
    }
    const stairLeft=10-bay/2+.10,stairRight=10+bay/2-.10;
    const floorEdges=[-15,...Array.from({length:9},(_,i)=>-15+(i+.5)*bay),15];
    function floorField(a,b,y0,y1,name){
      if(b>a)g.box([(a+b)/2,(y0+y1)/2,3.47],[b-a,y1-y0,.14],'plate',name,4);
    }
    for(let i=0;i<floorEdges.length-1;i++){
      const a=floorEdges[i],b=floorEdges[i+1];
      if(b<=stairLeft || a>=stairRight){
        floorField(a,b,-3.95,3.95,'Office floor strip');
      }else{
        floorField(a,b,-.80,3.95,'Office floor beside stair');
        floorField(a,Math.min(b,stairLeft),-3.95,-.80,'Office floor flank at stair');
        floorField(Math.max(a,stairRight),b,-3.95,-.80,'Office floor flank at stair');
      }
    }
    for(const x of [-15,15])
      g.beam([x,-3.59,3.22],[x,3.59,3.22],.20,.38,'primary','Office end-wall floor beam',2);
    for(const x of [stairLeft,stairRight])
      g.beam([x,-3.94,3.29],[x,-.80,3.29],.13,.26,'secondary','Office stair opening trimmer',3);
    for(let i=0;i<9;i++){
      const x=-15+(i+.5)*bay;
      g.face([[x-bay/2,-5.85,6.81],[x+bay/2,-5.85,6.81],[x+bay/2,7.45,6.18],[x-bay/2,7.45,6.18]],'plate','Protective roof strip',4);
    }
    // Architects' upper plan: two flights return around the landing in the
    // rear half of the penultimate façade field.
    for(let flight=0;flight<2;flight++)for(let k=0;k<10;k++){
      const t=(k+.5)/10, yy=-.80-(flight?1-t:t)*2.4;
      g.box([flight?10.66:9.3,yy,(flight+t)*1.72+.08],[1.21,.25,.09],'secondary','Office return stair tread',3);
    }
    for(let f=0;f<2;f++){
      const levels=Array.from({length:10},(_,i)=>(f+(i+.5)/10)*1.72+.035);
      for(const dx of [-.46,.46]){
        const x=(f?10.66:9.3)+dx;
        g.stairWaist([x,f?-3.20:-.80],[x,f?-.80:-3.20],.10,levels,.16,'Office stair stringer · schematic');
      }
    }
    g.box([9.98,-3.56,1.80],[2.64,.75,.14],'plate','Office stair landing',4);
    g.beam([8.44,-.82,3.22],[11.56,-.82,3.22],.16,.37,'primary','Office stair opening header',2);
    // The short elevations show two transverse chevrons flanking the central access.
    for(const xx of [-15,15]){
      for(const [foot,apex] of [[-3.84,-2.08],[-.42,-2.08],[.42,2.08],[3.84,2.08]]){
        g.beam([xx,foot,.26],[xx,apex,3.25],.18,.31,'support','End elevation inclined pine support',2);
        g.box([xx,foot,.13],[.42,.44,.26],'support','End diagonal concrete bearing',1);
      }
    }
    for(const x of [-14.85,14.85]){
      // The transverse cuts show the upper diagonals on the room side of the opaque end.
      for(const [foot,head] of [[-2.08,-3.82],[-2.08,-.42],[2.08,.42],[2.08,3.82]])
        g.beam([x,foot,3.24],[x,head,6.05],.18,.31,'support','Upper timber diagonal at office end',2);
    }
    for(const x of [-15,15])g.box([x,0,4.86],[.13,7.6,2.68],'plate','Opaque short end',4);
    g.zone([0,0,4.64],[29.3,7.2,2.48],'Elevated offices');
    // The ground-floor plan encloses four fields aligned with the rear wings.
    const showStart=-15+4*bay, showEnd=-15+8*bay;
    g.zone([(showStart+showEnd)/2,0,1.48],[showEnd-showStart-.23,7.5,2.65],'Showroom and arrival');
    for(const k of [showStart,showEnd])
      g.face([[k,-3.78,.10],[k,3.78,.10],[k,3.78,3.02],[k,-3.78,3.02]],'plate','Showroom end enclosure',4);
    // Planta piso 2 shows a single hatched roof over the two occupied rear rooms
    // and the covered passage between them.
    g.box([6.45,-12,2.88],[1.10,16.1,.17],'plate','Rear wing passage canopy',4);
    for(const yy of [-4.15,-12,-19.9])g.beam([5.79,yy,2.76],[7.11,yy,2.76],.13,.21,'secondary','Rear passage roof bearer',3);
    // Ground-plan wings extend toward the service yard from the back edge of the office.
    for(const [a,b] of [[1.5,5.8],[7.1,11.4]]){
      g.zone([(a+b)/2,-12,1.36],[b-a,16,2.72],'Single-story rear accommodation');
      g.box([(a+b)/2,-12,2.88],[b-a+.22,16.1,.17],'plate','Attached rear wing roof',4);
      for(const x of [a,b]){
        const outside=x===1.5 || x===11.4;
        const face=(y0,y1,lo,hi)=>g.face([[x,y0,lo],[x,y1,lo],[x,y1,hi],[x,y0,hi]],'plate','Rear accommodation wall',4);
        if(outside){
          face(-20,-4,.05,.86);face(-20,-4,2.26,2.78);
          for(const [y0,y1] of [[-20,-17.2],[-7.2,-4]])face(y0,y1,.86,2.26);
          for(let yy=-17.2;yy< -7;yy+=1.48)g.beam([x,yy,.86],[x,yy,2.26],.07,.08,'secondary','Rear ribbon-window mullion',3);
        }else{
          for(const [y0,y1] of [[-20,-18.8],[-17.8,-10.9],[-9.9,-4]])face(y0,y1,.05,2.78);
          for(const yy of [-18.3,-10.4])face(yy-.5,yy+.5,2.11,2.78);
        }
      }
    }
  }
};
