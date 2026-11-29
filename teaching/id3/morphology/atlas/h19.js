(() => {
  const station=o=>window.ATLAS[19].planStation(o.center);
  const near=(a,b)=>Math.abs(a-b)<.08;
  window.ATLAS[19].hierarchy={
    scope:"One north-light bay and its supporting gallery floor",
    note:"The roof grid and the lower transfer grid have different spacings. Follow the selected roof to its perimeter posts. At the elevated floor the load turns horizontally again, from an edge beam into deep transfer girders, then descends through the recessed ground columns. The fully framed floor strip and shaft walls supply context for the roof cut. Inboard support positions and concealed connections are schematic.",
    source:"Patkau roof section, lower and upper plans, steel erection photograph · Fast + Epp",
    path:[
      {rank:"T",label:"Roof and gallery deck",why:"The opaque roof deck spans across the steel members on the pitch. At the floor below, the deck and topping span across a separate beam grid.",matches:o=>o.name==="Opaque roof slope" && near(station(o),-2.625)},
      {rank:"S",label:"Roof framing and floor beams",why:"Each short sloping roof member delivers one end reaction to the high edge and one to the valley. The floor beams below feed the deeper transfer girders.",matches:o=>o.name==="Roof framing on pitch" && near(station(o),-2.625)},
      {rank:"PH",label:"Roof edge beams and floor transfer steel",why:"Roof beams carry loads across the gallery to perimeter posts. Below the posts, the floor-edge beam bridges neighboring transfer girders. These deep girders project past the recessed columns and continue inward as backspans.",matches:o=>(o.name==="Clerestory head beam" && near(station(o),-5.25))||(o.name==="Transverse roof beam at valley" && near(station(o),0))},
      {rank:"PV",label:"Upper posts and recessed ground columns",why:"The upper perimeter posts land on floor-edge steel. Follow this steel to the deep girders, then identify the separate lower columns that carry their reactions to ground. The lower column row is set back from the free plaza edge.",matches:o=>(o.name==="Upper perimeter column" && [0,-5.25].some(x=>near(station(o),x)))||(o.name==="Clerestory post above valley" && near(station(o),-5.25))}
    ]
  };
})();
