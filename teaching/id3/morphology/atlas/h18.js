(() => {
  const frame=o=>[0,6].some(x=>Math.abs(o.center[0]-x)<.15);
  window.ATLAS[18].hierarchy={
    scope:"Grange roof · one slope of a typical gabled bay",
    note:"The insulated roof panels apply their loads to the steel purlins. Trace one roof panel strip to the purlins in its bay. Timber interior lining, glazing and wall girts have separate jobs.",
    source:"axon.jpg, components 1, 2 and 8 · portal frame.jpg · 1 SHED Case Study - Jensen Architects.pdf",
    path:[
      {rank:"T",label:"Insulated metal roof panels",why:"A panel strip bridges the longitudinal purlins, distributing its load to adjacent support lines. The side deck cuts into the roof on this pitch.",matches:o=>o.name==="Insulated roof panel group" && Math.abs(o.center[0]-3)<.06 && o.center[1]>0},
      {rank:"S",label:"Longitudinal steel roof purlins",why:"On one pitch, purlins collect roof weight and imposed loads from parallel strips of panel. Each purlin spans to the rafters of two consecutive portal frames.",matches:o=>o.name==="Longitudinal roof purlin" && Math.abs(o.center[0]-3)<.05 && o.center[1]>=-.01 && o.center[1]<=4.01},
      {rank:"PH",label:"Portal rafters and structural knees",why:"The paired sloping rafters carry the purlin reactions across the building. Bending continues through the deepened knees into the legs of each rigid portal, so the far half of each frame also participates.",matches:o=>frame(o) && (o.name==="Steel portal rafter"||o.name==="Portal knee stiffener, schematic")},
      {rank:"PV",label:"Portal-frame columns",why:"The two legs of each portal carry the vertical reactions to their bases. Rigid-frame action can also produce bending and horizontal reactions at the supports.",matches:o=>frame(o) && o.name==="Steel portal column"}
    ]
  };
})();
