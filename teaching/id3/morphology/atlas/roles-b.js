(() => {
  const roles = window.ATLAS_DIAGRAM_ROLES ||= {};
  const named = (...names) => {
    const set = new Set(names);
    return part => set.has(part.name);
  };
  const documentedLateral = id => part => Boolean(window.ATLAS_LATERAL?.[id]?.matches?.(part));
  const unconfirmed = () => false;

  roles[8] = {
    // Ground-level gallery and administration floors span over the museum basement.
    // The suspended ramp is a structural walking deck. The open lattice above it is solar shading.
    slab: named('Gallery floor tributary strip', 'Gallery base', 'Central access band',
      'Administration wing floor field', 'Peripheral ramp deck strip'),
    lateral: documentedLateral(8)
  };

  roles[9] = {
    slab: named('Precast floor panel field', 'Folded roof silhouette'),
    lateral: documentedLateral(9)
  };

  roles[10] = {
    // The double tee is a single precast floor unit. Its two integral stems should read
    // with its flange. The access deck projects past the court-side carrier.
    slab: named('2.5 m double-tee flange', 'Splayed courtyard access slab',
      'Raised communal landscape, openings abstracted', 'Podium opening edge',
      'Passage alongside open corner stair', 'Landing to courtyard gallery', 'Top corner stair landing'),
    lateral: unconfirmed
  };

  const officeDeck = named('Continuous office plate, analysis strip',
    'End wing or upper setback terrace', 'Setback pavilion roof on open terrace');
  roles[11] = {
    // The lower basement datum is the bottom of the model; the upper basement slab spans.
    slab: part => officeDeck(part) || (part.name === 'Basement deck below courtyard' && part.center[2] > -7),
    lateral: unconfirmed
  };

  roles[12] = {
    // The teaching wings span over parking even at their entry datum. The adjacent
    // yard paving, rooftop promenade finish and amphitheater seats are distinct.
    slab: named('Ground floor above parking', 'Precast hollow-core floor plank', 'Return-wing floor planks',
      'Precast roof strips below roof landscape', 'Roof garden deck', 'Low roof over kiln/service rooms'),
    lateral: documentedLateral(12)
  };

  const upperOfficeFloor = named('Floor bay at operating building', 'Floor bay beside lift and stair opening');
  roles[13] = {
    slab: part => (upperOfficeFloor(part) && part.stage !== 1) ||
      part.name === 'Front projection of meeting pavilion roof' ||
      part.name === 'Common landing to the west-opening lift and returning stair',
    lateral: unconfirmed
  };

  const raisedGarageFloor = named('Continuous cast-in-place deck, analysis patch', 'Post-tensioned floor edge');
  const garageDeck = named('Alton Road entry ramp to Level 2', 'Continuous interlevel parking ramp',
    'Level two mezzanine turning deck', 'Level five mezzanine turning deck', 'Private terrace above the high parking floor');
  roles[14] = {
    slab: part => (raisedGarageFloor(part) && part.stage !== 1) || garageDeck(part),
    // The inclined blades also retain their separate primary vertical gravity rank.
    lateral: documentedLateral(14)
  };
})();
