(() => {
  function scienceBay(o, repeated) {
    const left = repeated ? -22.2 : -17.4, right = repeated ? -7.8 : -12.6;
    if (!o.name.startsWith('E /') || o.lo[2] < -.001 || o.hi[2] > 3.551) return false;
    if (o.name === 'E / inner longitudinal bearer')
      return o.lo[0] >= left-.01 && o.hi[0] <= right+.01;
    if (o.name.includes('column') || o.name === 'E / precast rib')
      return o.center[0] >= left-.01 && o.center[0] <= right+.01;
    // Edge floor strips need a rib at both edges of the extract.
    return /outer classroom deck|floor plate above projecting ribs|central distribution strip/.test(o.name)
      && o.lo[0] >= left+1.19 && o.hi[0] <= right-1.19;
  }
  window.ATLAS[2].sequence = {unit: 'm', stages: [
    {body: 'Two facade ribs flank a classroom floor strip. At the interior, the two ribs land between the posts at the ends of one longitudinal bearer. At the facade, each rib lands directly on its own post. The bottom cut is at the entry level.', select: o => scienceBay(o,false)},
    {body: 'Three complete bearer spans show the offset inner posts on either side of the service strip. This cut passes through classrooms in the middle of the wing. In Morphology, follow the floor beyond these bays to the two cast-in-place end walls.', select: o => scienceBay(o,true)},
    {body: 'Wing E stacks four teaching levels. Wing F stacks two double sports halls around an auditorium whose axis turns 90 degrees.'},
    {body: 'One facade-to-facade auditorium wall supports the crossing longitudinal sports-floor girders. The lower sports hall keeps its playing surface free of interior columns.'}
  ]};
})();
