(() => {
  const roles = window.ATLAS_DIAGRAM_ROLES ||= {};
  const named = (...names) => {
    const members = new Set(names);
    return part => members.has(part.name);
  };
  const documentedLateral = id => part => window.ATLAS_LATERAL?.[id]?.matches?.(part) === true;
  const unverified = () => false;

  roles[22] = {
    slab: named('Street-level library footprint', 'Upper collection deck', 'Collection roof deck',
      'Collection roof deck between two beams', 'Learning and meeting room floor', 'Learning-wing roof',
      'Atrium roof', 'Crossing at upper floor', 'Treehouse study floor', 'Treehouse study roof',
      'Computer lab below teen loft', 'North computer area', 'Teen loft', 'Projecting roof deck',
      'Story-step upper landing', 'Children’s loft at the south end'),
    // The raking entrance members support the loft. The wind frame is undocumented.
    lateral: unverified
  };

  roles[23] = {
    slab: named('Pavilion roof deck', 'Upper reading floor', 'South stair intermediate landing',
      'Partial basement floor', 'Ground floor at grade', 'Raised inner roof', 'Top of enclosed roof volume'),
    // Only the photographed steel chevron, excluding the curtain-wall diamonds and sunshade.
    lateral: documentedLateral(23)
  };

  roles[24] = {
    slab: named('Workshop floor', 'Roof court and fourth-floor deck', 'Upper perimeter roof',
      'Visitor gallery floor', 'Visitor route mezzanine', 'South mezzanine', 'East visitor landing',
      'East workshop landing', 'East mezzanine', 'East stair-side walkway', 'Upper return across east stair',
      'North gallery return', 'South gallery return', 'Ground production floor', 'South external veranda',
      'East external veranda', 'Stair landing', 'North stair half landing', 'North stair return landing'),
    // The external Vs carry the exterior circulation; the horizontal-load system is unresolved.
    lateral: unverified
  };

  roles[25] = {
    slab: named('Ground floor at the plot boundary', 'Partial office mezzanine'),
    // The diagonals in the sawtooth roof are gravity truss webs.
    lateral: unverified
  };

  roles[26] = {
    slab: named('Foundry working floor', 'Meeting-room mezzanine', 'Opposite perimeter mezzanine',
      'Office stair half landing'),
    // Section B distinguishes longitudinal wall and monitor crosses from transverse truss webs.
    lateral: documentedLateral(26)
  };

  roles[27] = {
    slab: named('Academic CLT panel', 'Concrete floor topping', 'Upper mass-plywood roof skin',
      'Academic ground-floor footprint', 'Edge of stepped academic ground floor', 'Atrium MPP roof panel',
      'Atrium third-floor CLT–concrete composite panel', 'Atrium commons ground floor', 'Commons stair landing'),
    // The concrete topping participates in the composite floor. The coupled walls have dedicated
    // foundation blocks and tendon hardware that belong to the rocking-wall assembly.
    lateral: documentedLateral(27)
  };

  roles[28] = {
    slab: named('Ground floor within the stepped enclosure', 'Stair turning landing', 'Folded DLT half-module',
      'Flat DLT roof adjoining the fold', 'Second-floor DLT deck', 'Upper reading gallery facing the porch',
      'Flat DLT roof at the end of the folded field', 'End return of upper reading floor'),
    // The engineer identifies the steel diagonals and timber chords in the end frames.
    lateral: documentedLateral(28)
  };
})();
