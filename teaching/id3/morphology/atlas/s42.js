(function () {
  const hall = (o,end) => {
    if(['program','grid'].includes(o.role))return false;
    // The last truss is on a pair of rakers. One foot lies a complete interval
    // beyond the roof sample. Carry that support to its plinth on both side walls.
    if(o.name==='Inclined glulam truss bearing'){
      return o.center[1]>0 && o.center[1]<end+3.21;
    }
    if(['Concrete plinth on raft','Foot of inclined timber assembly'].includes(o.name)
       && Math.abs(o.center[1]-(end+6.4))<.01)return true;
    return o.lo[1]>-.68 && o.hi[1]<end+.68;
  };
  window.ATLAS[42].sequence = {unit: "m", stages: [
    {body: "One 21 ft roof strip sits between adjacent transverse trusses. The end bearings alternate between an upright and inclined glulam struts. Each truss clears 147 ft. On the raked line, follow both inclined bearings to their plinths, including the one beyond the edge of the roof strip. Timber webs give the long-span assembly its depth.", select: o => hall(o,6.4)},
    {body: "Three adjacent 21 ft roof fields repeat across the open exhibition floor. Roof purlins link transverse trusses while diagonals continue along the side without cutting across event space.", select: o => hall(o,19.2)},
    {body: "One large event volume supports changing layouts. Double doors in the slope-side wall lead to the lower service strip. A deep sheltered entry faces north.", select: o => o.name==='North entrance roof'},
    {body: "Repeating roof pitches register the structural rhythm on the public elevation. Overhangs of up to 16 ft 5 in on the west and 27 ft 11 in at the north shelter the glazed edges."}
  ]};
})();
