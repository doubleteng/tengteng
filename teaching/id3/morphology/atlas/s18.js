(() => {
  const roofKit=(o,lo,hi)=>/portal|roof purlin|wall girt|Insulated roof panel|Creek-terrace timber shade slat/i.test(o.name) &&
    o.lo[0]>=lo-.45 && o.hi[0]<=hi+.45 &&
    (o.name!=="Creek-terrace timber shade slat" || (o.center[0]>=lo && o.center[0]<=hi));
  window.ATLAS[18].sequence={unit:"diagram",stages:[
    {body:"Isolate a bay between two steel portals. The sloping rafters and bent knees maintain the clear cross-section of the grange. Purlins span the shorter distance to the next portal. Trace both directions.",select:o=>roofKit(o,0,6)},
    {body:"Three adjacent bays form a continuous gabled room. The purlins and wall girts link the frames down its length. Locate the large uninterrupted patch of floor that a community meal or public workshop could occupy.",select:o=>roofKit(o,-6,12)},
    {body:"Fit the retail floor and food preparation below the upstairs grange. A separate floor assembly extends out to make a terrace. Identify the part of the entrance that stays outdoors while gaining shelter.",select:o=>o.name==="Terrace deck"},
    {body:"Use the familiar metal-building gable as the main volume. Open the street end, project the terrace and fit out the two floors differently. Compare the catalogue-like roof components with the project-specific entrance."}
  ]};
})();
