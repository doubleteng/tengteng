(() => {
  const y0=-6.8125,y1=-.875;
  window.ATLAS[20].hierarchy={
    scope:"Gallery floor strip · the reaction at the elevator-core end",
    note:"Each gallery beam has two bearings. Follow the inner reaction through the core edge girder to the continuous steel core. The opposite reaction enters the perimeter truss. In Repeated bays, trace how its chords and diagonals continue round the floating corner.",
    source:"Structural steel framing studies, plates 4–11 and 902; section 801; connection photographs 905; Guy Nordenson and Associates",
    path:[
      {rank:"T",label:"Composite gallery floor strip",why:"The concrete slab and structural steel deck distribute floor load across the parallel beams in this strip.",matches:o=>o.name==="Floor or roof deck" && Math.abs(o.center[2]-17.06)<.02 && o.center[0]>2 && Math.abs(o.center[1]-(y0+y1)/2)<.02},
      {rank:"S",label:"Composite floor beams",why:"Each beam spans from the exterior wall truss to the core edge. Follow the ends at the shaft for this branch of the load path.",matches:o=>o.name==="Composite floor beam" && o.center[0]>2 && Math.abs(o.center[2]-16.6902)<.02 && o.center[1]>=y0-.02 && o.center[1]<=y1+.02},
      {rank:"PH",label:"Girder along the core edge",why:"The girder follows the long edge of the shaft. Beam reactions enter its side and travel along it to the two modeled core columns.",matches:o=>o.name==="Core ring beam" && Math.abs(o.center[0]-.95)<.02 && Math.abs(o.center[2]-17)<.02},
      {rank:"PV",label:"Continuous steel core columns",why:"Both bearings of the girder meet vertical steel at the core. The model stops at the floor below. These columns continue down the building while perimeter truss lines change at setbacks.",matches:o=>o.name==="Continuous steel elevator-core column" && Math.abs(o.center[0]-.95)<.02 && Math.abs(o.lo[2]-11)<.02 && Math.abs(o.hi[2]-17)<.02}
    ]
  };
})();
