(() => {
  function towerBay(o,repeated) {
    // Two window intervals share one interior bearing-beam span in the teaching reconstruction.
    const scale=.0856, left=((430-447)+42.7*(repeated?2:4))*scale;
    const right=((430-447)+42.7*(repeated?8:6))*scale;
    if (o.hi[2]>14.022 || o.lo[2]<-.001) return false;
    if (o.name==='Hollow-core plank field, representative division')
      return o.lo[0]>=left-.001 && o.hi[0]<=right+.001 && o.lo[1]>4.91;
    if (o.name==='Interior precast bearing beam (schematic)')
      return o.lo[0]>=left-.001 && o.hi[0]<=right+.001 && Math.abs(o.center[1]-4.922)<.001;
    if (o.name==='Tower / internal support line (schematic)')
      return o.center[0]>=left-.001 && o.center[0]<=right+.001 && Math.abs(o.center[1]-4.922)<.001;
    if (o.name==='Tower / continuous multi-storey panel pier')
      return Math.abs(o.center[1]-13.354)<.141 && o.hi[0]>left && o.lo[0]<right;
    return /Concrete over window|Concrete sill|Panel head/.test(o.name)
      && Math.abs(o.center[1]-13.354)<.20 && o.center[0]>=left-.13 && o.center[0]<=right+.13;
  }
  window.ATLAS[4].sequence = {unit:'m',stages:[
    {yaw:-1.05,body:'A floor strip reaches from a three-storey bearing facade to one complete interior beam span. Both beam ends have columns. The street-level supports beneath the first residential floor carry the cut down to grade.',select:o=>towerBay(o,false)},
    {yaw:-1.05,body:'Three beam spans share their interior columns. The facade window rhythm continues across them. Compare the 10 ft residential floors with the three-storey panel joints and the 16 ft street storey.',select:o=>towerBay(o,true)},
    {body:'The two offset residential bars join at a corridor hinge. Shared rooms and a roof deck occupy part of level two. The lower bar stops at level four. The upper block rises to level twelve.'},
    {body:'The tower bearing lines continue above the lower roof. The vertical facade casting repeats across three typical storeys.'}
  ]};
})();
