// Structural reading overlays for the final seven timber precedents.
// A composite surface counts as decking when the model represents its load-bearing layer.
(() => {
  const roles = window.ATLAS_DIAGRAM_ROLES ||= {};
  const named = (...names) => {
    const selected = new Set(names);
    return part => selected.has(part.name);
  };

  roles[36] = {
    slab: named(
      'West classroom NLT panel', 'East teaching wing NLT panel', 'Magnified exposed NLT board sample',
      'East laboratory extension', 'East laboratory extension roof', 'Low commons roof end',
      'Raised central roof', 'Upper gallery alongside central void', 'Occupied ground slab',
      'Stepped commons or auditorium ground slab', 'Auditorium garden roof', 'Roof lab and planting terrace',
      'Service core roof', 'Service core landing', 'Cistern and service basement slab',
      'Commons stair intermediate landing', 'Accessible commons ramp and landing', 'North stair ground slab',
      'North stair enclosure roof', 'North stair upper landing', 'North stair half landing'
    ),
    // The diagonal rods exposed along the commons wall are independent of the gravity truss ties.
    lateral: named('Steel cross-brace at west commons wall')
  };

  roles[37] = {
    slab: named('Office floor strip', 'Office floor flank at stair', 'Office floor beside stair', 'Office stair landing'),
    // The architect's elevation and detail show the crossed, connected longitudinal frame.
    lateral: named('Rising laminated pine pillar', 'Falling laminated pine pillar')
  };

  roles[38] = {
    slab: named(
      'CLT roof panel field', 'Ancillary roof field', 'Ancillary upper floor', 'Changing floor slab',
      'Poolside deck', 'Pool end deck', 'Level base beneath the tank void', 'Perimeter service passage base',
      'Concrete pool invert', 'Pool invert edge', 'Pool invert soffit', 'Ancillary stair landing'
    ),
    // The roof CLT remains a deck. The vertical CLT head panels brace the portals along the enclosure.
    lateral: named(
      'CLT roof panel field', 'Glulam portal leg', 'Glulam portal rafter', 'Steel roof-plane diagonal', 'Ancillary side-wall cross brace',
      'CLT wall head between portals', 'Deep-end CLT head over glazing'
    )
  };

  roles[39] = {
    // The loaded strip combines roof deck and covering in the teaching model.
    slab: named('Independent roof slope'),
    lateral: named('Reciprocal stall frame brace', 'Outer stall roof brace')
  };

  roles[40] = {
    slab: named(
      'Slab above basement', 'Lower basement slab', 'Basement exterior access floor',
      'Court stair landing on retaining wall', 'Occupied floor or roof strip', 'Grating around transverse rakers',
      'OSB roof decking'
    ),
    // The paired horizontal boards and crossed diagonals are bolted into the continuous longitudinal lattice.
    // Published details identify OSB at the short ends but do not establish its shear attachments.
    lateral: named(
      'Laminated radiata pine lattice diagonal', 'Opposing laminated pine diagonal',
      'Longitudinal façade beam', 'Outer longitudinal lattice beam', 'Inboard transverse raking strut'
    )
  };

  roles[41] = {
    slab: named(
      'Three-layer timber cassette skin', 'Intermediate-edge platform', 'Attic floor spanning between inner column lines',
      'Concrete plinth floor or basement slab', 'Polygonal corner floor', 'End service floor',
      'Cascade stair half landing'
    ),
    // The recessed terrace surface is a finish above the modeled attic floor.
    // The execution section locates the continuous main stair core beyond the final frame.
    // The small three-sided shaft beside the angled corner has no separate lateral assignment.
    lateral: part => part.name === 'Service and stair core wall' && part.hi[1] < -19
  };

  roles[42] = {
    slab: named('Faceted roof strip', 'North entrance roof', 'Clear hall ground slab', 'East service floor'),
    // ArchAlp documents the roof-stability system and its slope-side anchorage. Canopy rakers carry gravity.
    lateral: named(
      'Inclined glulam truss bearing', 'Longitudinal roof-depth diagonal',
      'Short-end corner diagonal', 'East-side steel retaining-wall link', 'East concrete retaining wall'
    )
  };
})();
