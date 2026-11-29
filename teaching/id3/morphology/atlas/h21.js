(() => {
  const frame=o=>[0,3.6].some(x=>Math.abs(o.center[0]-x)<1.03);
  window.ATLAS[21].hierarchy={
    scope:"Original hall roof · one central transverse-frame interval",
    note:"The replaceable panels in the original 1978 hall attached to the primary steel frame. This gravity path has three distinct families. The local panel clips and joint seals are represented by the bearing line.",
    source:"Original steel and panel installation photographs 1102–1103 · A. Macdonald, Structure and Architecture, fig. 9.34",
    absent:{S:"The original roof panels bear directly on the upper chords. No purlin intervenes in this roof bay. The separate campus walkway introduces secondary members in the whole-building view."},
    path:[
      {rank:"T",label:"Original roof panels between adjacent trusses",why:"Each panel bridges from one outer top chord to the neighbouring truss. Locate the two long bearing edges on the upper tubes.",matches:o=>o.name==="Original roof panel on upper chords" && Math.abs(o.center[0]-1.8)<.02},
      {rank:"PH",label:"Single-span tubular lattice roof beams",why:"Upper and lower chords separated by diagonals form the deep transverse roof beam. The beam crosses the entire gallery and transfers its end reactions into the two wall-depth lattice columns.",matches:o=>frame(o) && (o.name==="Upper roof-truss chord"||o.name==="Lower roof-truss chord"||o.name==="Tubular roof lattice web"||o.name==="Lattice knee chord")},
      {rank:"PV",label:"Prismatic tubular lattice columns",why:"Inner and outer column chords work with their diagonals as a single built-up vertical member. They carry the roof reactions down the full height of the service band to the supports at ground.",matches:o=>frame(o) && (o.name==="Outer tubular column chord"||o.name==="Inner tubular column chord"||o.name==="Column lattice diagonal"||o.name==="Support plinth, diagrammatic")}
    ]
  };
})();
