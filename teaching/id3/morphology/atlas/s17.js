(() => {
  const floorBay=(o,left,right)=>!["program","grid"].includes(o.role) &&
    o.lo[0]>=left-.95 && o.hi[0]<=right+.95 && o.hi[2]<=10.95 &&
    !/escalator/i.test(o.name);
  window.ATLAS[17].sequence={unit:"m",stages:[
    {body:"Two transverse lines 12.8 m apart define one bay. Each long steel truss bears on cast arms at the outer columns. Find the inner bearing, pivot and tie, then trace a pair of IPE 500 sections across the 12.8 m interval.",select:o=>floorBay(o,-6.4,6.4)},
    {body:"Extend the first elevated plate across three adjacent bays. The steel floor beams repeat along its length, while the trusses keep its full width clear. Try locating a large exhibition that crosses one of these bay boundaries.",select:o=>floorBay(o,-19.2,19.2)},
    {body:"Stack the open plates. The interior can receive library and museum activities with different layouts, while services occupy an exterior band and visitors travel along the piazza edge.",select:o=>/Escalator run|Escalator landing/.test(o.name)},
    {body:"Repeat fourteen transverse frame lines and stack six large trusses at each line. At the long facades, each X spans one bay horizontally and two storeys vertically. Move services and public circulation outside the plate. Then compare the diagonal visitor route with the separate external stability bracing."}
  ]};
})();
