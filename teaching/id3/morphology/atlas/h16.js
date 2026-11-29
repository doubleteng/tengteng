(() => {
  const atFrame=o=>[14,20].some(x=>Math.abs(o.center[0]-x)<.15);
  window.ATLAS[16].hierarchy={
    scope:"Intermediate laboratory floor · one ordinary teaching-wing bay",
    note:"Follow the floor between two transverse frames beside the double-height strip. The original sections establish the floor and column positions. Deck direction and secondary framing are a teaching interpretation of the available drawings. The gateway and stair shell have different conditions.",
    source:"transverse.section.jpg · LTU_DI_EXPLODED_AXON_b-01.jpg · 4 section.jpg",
    path:[
      {rank:"T",label:"Laboratory floor deck",why:"Occupancy and self-weight load the deck. In this reconstruction it spans across neighbouring joist lines within the laboratory strip.",matches:o=>o.name==="Floor or roof cutaway panel" && o.lo[0]>=14-.001 && o.hi[0]<=20+.001 && Math.abs(o.center[2]-6.32)<.05},
      {rank:"S",label:"Longitudinal deck joists",why:"Each joist collects a narrow strip of deck and spans along the teaching wing to the frames at either end of the bay.",matches:o=>o.name==="Deck joist" && Math.abs(o.center[0]-17)<.05 && Math.abs(o.center[2]-6.11)<.025},
      {rank:"PH",label:"Transverse floor beams",why:"The beams on the two bounding frames receive joist-end reactions and span across the laboratory strip to its two column lines.",matches:o=>o.name==="Transverse floor or roof beam" && atFrame(o) && Math.abs(o.center[2]-5.995)<.025},
      {rank:"PV",label:"Laboratory-edge steel columns",why:"Columns at the interior edge and exterior wall receive the frame reactions and carry them to the intermediate frame. At grade the exterior line steps in, leaving a short transfer at the lower floor.",matches:o=>o.name==="Steel frame column" && atFrame(o) && [-.3,7.3].some(y=>Math.abs(o.center[1]-y)<.05)}
    ]
  };
})();
