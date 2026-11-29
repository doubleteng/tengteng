// Match individual constructed elements. A roof cover is distinct from its deck.
(function () {
  const cases = window.ATLAS_DIAGRAM_ROLES ||= {};
  const documented = (id, part) => window.ATLAS_LATERAL?.[id]?.matches?.(part) === true;

  Object.assign(cases, {
    29: {
      slab: part => /^(Floor sector between radial frames|Ground-floor annular sector|Roof sector, (inner|outer) triangle)$/.test(part.name),
      lateral: () => false
    },
    30: {
      slab: part => part.name.startsWith('Library floor strip · interval ') || part.name === 'Mezzanine gallery alongside the theatre',
      lateral: () => false
    },
    31: {
      slab: part => /^(CLT (workplace|end-return) floor around atrium|Faceted CLT entrance canopy|External diaphragm walkway at entrance diagrid|Link bridge to adjoining research building|Receiving floor edge of adjoining research building · section cut)$/.test(part.name),
      // The walkway is itself a deck. The surrounding timber and its ductile connections resist racking.
      lateral: part => documented(31, part)
    },
    32: {
      // Only the cutaway describes the structural slab below the removable access floor.
      // The four green surfaces show planted build-up on the timber framing.
      slab: part => part.name === 'Concrete slab beneath raised public floor · sampled bay',
      lateral: part => documented(32, part)
    },
    33: {
      slab: part => /^(Flat main-hall roof|Annex roof|Side-wing roof|Timber–concrete composite floor|50 mm precast concrete lattice-girder floor plate|70 mm in-situ concrete wet-floor topping|Reinforced concrete slab, pile-supported)$/.test(part.name),
      lateral: part => documented(33, part)
    },
    34: {
      slab: part => /^(Three-ply CLT floor or roof strip|Six-bay E-rated CLT panel, specimen footprint|Projecting CLT roof perimeter|Teaching-wing slab on raised campus grade|Ground-floor teaching wing|Ground-floor circulation|Lower forum and ground floor)$/.test(part.name),
      lateral: part => documented(34, part)
    },
    35: {
      slab: part => /^(Academic (floor|roof) outline · |Partial fourth-floor studio plate$|Roof garden deck strip$|Commons ground floor at foot of stairs$)/.test(part.name),
      lateral: part => documented(35, part)
    }
  });
})();
