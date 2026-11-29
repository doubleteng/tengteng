(() => {
  const near=(a,b)=>Math.abs(a-b)<.07;
  const bay=o=>window.AtlasGeometry.visibleInStage(window.ATLAS[31],o,0);
  window.ATLAS[31].hierarchy={
    scope:"First workplace floor · one strip between atrium and perimeter",
    note:"The beam at the floor edge bears on corbels on the inside face of the diagrid. Individual steel connectors and concrete foundation details are outside this trace. The inclined LVL legs participate in both gravity and lateral resistance.",
    source:"Scion TWNoT_infosheet.pdf · Cattanach & Clarke, Scion Hub, pp. 4–5 · studio timber system diagram",
    path:[
      {rank:"T",label:"CLT workplace floor panel",why:"The floor panel spans to the two lines of LVL beams at its sides. The upper storey uses a similar arrangement.",matches:o=>bay(o) && o.name==="CLT workplace floor around atrium" && near(o.center[2],4.1)},
      {rank:"S",label:"Transverse LVL floor beams",why:"The CLT bears on the tops of the floor beams. Each beam crosses the workplace strip to a collector on the room side of each diagrid.",matches:o=>bay(o) && o.name==="LVL floor beam" && o.center[2]<4.1},
      {rank:"PH",label:"Edge collectors and their corbel seats",why:"The collectors distribute beam-end reactions along both edges. Trace each collector down to the short seat projecting from a timber diagrid node.",matches:o=>bay(o) && ["Edge beam at floor plate","Corbel at floor edge, schematic"].includes(o.name) && o.center[2]<4.1},
      {rank:"PV",label:"Lower LVL diagrid legs",why:"Inclined legs at the atrium and the perimeter carry the vertical components of the seat reactions to their feet. The same network resists horizontal loads.",matches:o=>bay(o) && o.role==="brace" && near(o.center[2],2)}
    ]
  };
})();
