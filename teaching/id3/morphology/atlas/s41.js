(function () {
  const frames = (o, start,end) => !['program','grid'].includes(o.role) && o.lo[1]>start-.46 && o.hi[1]<end+.46;
  window.ATLAS[41].sequence = {unit: "m", stages: [
    {body: "Two transverse timber frames enclose a 5.45 m deep bay. Four columns divide each frame into a 10.98 m work span and two 3.2 m side spans. Oval girders link the paired beams.", select: o => frames(o,-2.725,2.725)},
    {body: "Three adjacent bays connect through the same longitudinal girder rows. The river-side platforms separate at different bays on successive floors. Two intermediate lounge platforms connect the upper flights of the cascade.", select: o => frames(o,-13.625,2.725)},
    {body: "The middle bay contains office floors. The shallow river-side zone accommodates lounges and platforms behind the outer glazing. The diagram shows representative occupied zones.", select: o => /Three-layer timber cassette skin|Timber joist within floor cassette|Intermediate-edge platform|Polygonal corner floor|End service floor/.test(o.name)},
    {body: "The perimeter becomes inhabitable through the depth of one short span. The upper frame narrows along two sloping shoulders. A recessed flat terrace occupies the space between the roof upstands. The polygonal end turns to the intersecting street. Its perimeter framing and repeated floors close against two groups of service cores."}
  ]};
})();
