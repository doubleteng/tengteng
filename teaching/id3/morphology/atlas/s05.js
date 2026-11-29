(() => {
  function select(o, repeat){
    if(o.name.endsWith('/ field 3, palm 12')||(repeat&&/\/ field 3, palm (11|13)$/.test(o.name)))return true;
    if(o.name==='Flared concrete deck pier head'||o.name==='Concourse slab at flared pier heads')
      return o.center[0]>=-27.01 && o.center[0]<=9.01 && Math.abs(Math.abs(o.center[1])-9.7175)<.60;
    if(Math.abs(Math.abs(o.center[1])-9.7175)>.10)return false;
    if(o.name==='Steel main-roof column'||o.name==='Concrete deck support on railway grid')return o.center[0]>=-27.01&&o.center[0]<=9.01;
    return ['Welded steel beam receiving palm ends','Concourse deck beam'].includes(o.name)&&o.center[0]>-27&&o.center[0]<9;
  }
  window.ATLAS[5].sequence = {unit: "m", stages: [
    {body: "One central palm has a V-shaped cross-section at midspan. Both wings rise from a common central rib. Four bearings sit on two end joists, 17.5 m apart along the unit.", select: part => select(part, 0)},
    {body: "Three nearby palms share steel bearing lines. Their individual perforations are surrounded by continuous concrete. Compare the crown with the shallower section at the bearings.", select: part => select(part, 1)},
    {body: "Interior stairs reach the platforms through the slab. A second set descends beyond the terrace edge. The principal hall sits under a roof that extends beyond the occupied deck."},
    {body: "Five orthogonal fields of 23 palms make a roof with two vertical cambers. Four edge variants at either side flank fifteen central units in each field. Six-metre eaves wrap the perimeter."}
  ]};
})();
