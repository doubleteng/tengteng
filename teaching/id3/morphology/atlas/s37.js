(function () {
  const bay=30/9;
  function strip(o, start, end) {
    if (o.role==='program' || o.role==='grid' || /Rear wing|Rear passage|Rear accommodation|Rear ribbon-window|Showroom end|Attached rear/i.test(o.name)) return false;
    const floorOrStair = o.name==='Office floor strip' || /stair/i.test(o.name);
    if (floorOrStair) return o.lo[0]>=start-.001 && o.hi[0]<=end+.001;
    // Include whole Xs at both reactions, including the two pairs of
    // nominally offset foot plates on the outside of the section cut.
    return o.center[0]>=start-bay/2-.15 && o.center[0]<=end+bay/2+.15 && o.hi[0]-o.lo[0]<3.9;
  }
  window.ATLAS[37].sequence = {unit: "m", stages: [
    {body: "One office-floor span runs between two transverse crossbeams. At each end the beam bears on the X frames on both façades. Follow the two complete X fields to the feet beyond the edges of the floor cut.", select: o => strip(o,0,bay)},
    {body: "Three contiguous office-floor spans cross four beam lines. The crossed frames share façade bearings and longitudinal edge rails, keeping the showroom open underneath.", select: o => strip(o,-bay,2*bay)},
    {body: "The occupied office bar is lifted over entry and display. Two narrow single-story wings project from the rear of the office bar. The larger processing warehouses lie outside this study.", select: o => /Protective roof strip|Attached rear wing roof/.test(o.name)},
    {body: "Nine façade fields form the long office elevation. The roof projects beyond the exposed woodwork, extending farther toward the north to shade the upper windows."}
  ]};
})();
