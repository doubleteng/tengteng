// Colour the structural deck itself. The slab class also covers load-bearing
// floor strips whose original project catalogue calls them "secondary".
(() => {
  const cases = window.ATLAS_DIAGRAM_ROLES ||= {};
  const named = (...names) => {
    const set = new Set(names);
    return part => set.has(part.name);
  };
  const documented = id => part => window.ATLAS_LATERAL?.[id]?.matches?.(part) === true;
  const unassigned = () => false;

  cases[1] = {
    slab: named('Production ground slab', 'Machine floor recess / base', 'Plant basement slab',
      'Pi roof flange', 'North teaching and office floor', 'North stair half landing'),
    lateral: documented(1)
  };
  cases[2] = {
    slab: named('E / basement floor', 'E / entry floor', 'E / floor plate above projecting ribs',
      'E / outer classroom deck', 'E / central distribution strip', 'E / circulation alongside central openings',
      'E / stair half landing', 'E / raised plant roof', 'F / lower sports floor',
      'F / upper sports-floor slab on ribs', 'F / upper service strip on ribs', 'F / clear-hall deck on main frames',
      'F / support strip deck', 'F / intermediate floors in service strip'),
    lateral: documented(2)
  };
  cases[3] = {
    slab: named('Ground floor inside surveyed outer walls', 'Shared double-tee flange',
      'Cast-in-place concrete topping', 'Nonstandard south-edge infill', 'South-edge topping infill', 'Open north loggia floor',
      'North stair landing', 'Stair half landing'),
    lateral: documented(3)
  };
  cases[4] = {
    slab: named('Hollow-core plank field, representative division', 'Stair entrance landing at floor edge',
      'Stair half landing', 'Mechanical penthouse roof', 'Roof cap above the lift or north stair',
      'Damen retail and entrance floor', 'Single-storey retail roof', 'Ground floor beneath roof deck',
      'Entrance roof terrace'),
    // PCI establishes gravity bearing at the facade, without identifying shear-wall lines.
    lateral: unassigned
  };

  const stationDeck = named('Concrete passenger bridge / deck between openings', 'Concourse slab at flared pier heads',
    'Western open approach terrace', 'Railway platform below passenger hall', 'Six-metre side canopy shell',
    'Six-metre end canopy shell', 'Corner return between the perimeter canopies');
  cases[5] = {
    // The perforated UHPC skin spans as part of the palm. Its lateral reactions pass to the steel frames below.
    slab: part => stationDeck(part) || part.name.startsWith('Perforated UHPC shell wing / field '),
    lateral: documented(5)
  };
  cases[6] = {
    slab: named('Showroom ground slab', 'Gallery deck', 'Gallery stair landing at return wing'),
    // The permanent longitudinal frames act through the triangular column heads.
    lateral: documented(6)
  };
  cases[7] = {
    // The roof uses a folded structural plate; the concrete fold and web are cast together.
    slab: named('Prestressed playing-floor tension diaphragm', 'Lower landward service gallery',
      'Lower foyer and service floor', 'Sunken training-room floor', 'Raised central gallery floor between the courts',
      'Roof segment / inclined folded web', 'Prestressed roof segment fold'),
    // Fürst & Laffranchi identify the transverse frames and the longitudinal tension tie
    // at their diagonal corner plates. The floor closes the thrust line; the piles take vertical forces.
    lateral: documented(7)
  };
})();
