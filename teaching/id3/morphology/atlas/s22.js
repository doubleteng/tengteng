(() => {
  function collection(part,left,right){
    const [x,y]=part.center,within=(n,a,b)=>n>=a-.02 && n<=b+.02;
    if(!within(x,left,right)||!within(y,6,28))return false;
    if(/Isolated foundation pad|Foot of steel post|^Steel column$/.test(part.name))return true;
    if(part.name==="Cross girder")return Math.abs(y-17)<.02;
    if(!/Longitudinal frame|Solid-web collection roof beam|Upper collection deck|Collection roof deck/.test(part.name))return false;
    return part.lo[0]>=left-.36 && part.hi[0]<=right+.36;
  }
  window.ATLAS[22].sequence = {unit:"ft",stages:[
    {body:"Read the corrugated deck above the children’s stacks. It bears on the smaller solid-web steel beams. Both ends of each beam meet a transverse girder. The narrow bars below carry lights. The frame has a post and a foundation pad at each corner. A level occupied floor is carried below the roof.",select:p=>collection(p,-22,5)},
    {body:"Three adjoining roof and floor bays share their two interior girder and column lines. The regular collection framing ends where the auditorium rises above the entry. Compare that change in the section and the whole-building view.",select:p=>collection(p,-49,32)},
    {body:"With the room volumes visible, compare the footprints of adults below, children above and the neighboring multipurpose strip. The sheltered entrance occupies a fourth space below the end of the upper floor.",select:p=>["Upper collection deck","Story step","Raked entrance soffit","Learning and meeting room floor","Teen loft","Story-step upper landing","Crossing at upper floor","Service enclosure roof","Treehouse study floor","Children’s loft at the south end","Street-level library footprint"].includes(p.name)},
    {body:"The last floor bay turns upward. Its raking steel carries story steps that connect the collection and loft while shaping a tall entrance underneath. Trace the incline back to its support."}
  ]};
})();
