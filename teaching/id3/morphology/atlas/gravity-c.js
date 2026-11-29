// Gravity families in the timber precedents. The hierarchy describes how a
// member spans or receives other members, independently of its modeled material.
// Parts on grade, room divisions, furniture and facade finishes stay in context.
(() => {
  const catalog = window.ATLAS_GRAVITY_RANKS ||= {};
  function define(id, groups) {
    const names = new Map();
    const tests = [];
    for (const [rank, families] of Object.entries(groups)) {
      for (const family of families) {
        if (typeof family === 'string') names.set(family, rank);
        else tests.push([typeof family === 'function' ? family : part => family.test(part.name), rank]);
      }
    }
    catalog[id] = part => {
      if (names.has(part.name)) return names.get(part.name);
      for (const [test, rank] of tests) if (test(part)) return rank;
      return null;
    };
  }

  // Each floor sector spans between the same radial planes as its roof sector.
  define(29, {
    S: [/^Roof sector, (?:inner|outer) triangle$/, 'Floor sector between radial frames',
      'Court edge between frames', 'Outer edge between frames', 'Timber header following the floor opening'],
    PH: ['Radial timber frame head', 'Radial floor bearing in frame plane'],
    PV: ['Courtyard-side face of timber frame', 'Outer bearing of timber frame', 'Interior timber post on middle support ring']
  });

  // Every rib and interval has its number in its name, including the changing
  // shoulder profile near the entrance. Shelves and ledges are fitted furniture.
  define(30, {
    T: [/^Roof battens between rafters · interval \d+$/],
    S: [/^Roof rafter seated on glulam · interval \d+$/],
    PH: [/^Sloping glulam rib, (?:low shoulder|articulated roof beam) · rib \d+$/],
    PV: [/^Glulam rib(?:, outer upright| at occupied edge) · rib \d+$/]
  });

  // The two end returns use their own LVL beam and collector names. Horizontal
  // ties in the diagrid remain part of the lateral overlay.
  define(31, {
    T: ['CLT workplace floor around atrium', 'CLT end-return floor around atrium',
      'Atrium stair, first flight', 'Atrium stair, return flight'],
    S: ['LVL floor beam', 'LVL floor beam at end return', 'Faceted CLT entrance canopy',
      'Half-level stair landing', 'Workplace stair landing at void edge'],
    PH: ['Edge beam at floor plate', 'Corbel at floor edge, schematic', 'End-return collector on exterior wall',
      'End-return collector seat, schematic', 'Collector at side-return junction',
      'LVL top chord below shallow roof', 'LVL bottom chord of roof truss', 'Representative timber roof-truss web',
      'Glulam entrance triangle',
      'Hybrid stair flight carrier', 'Hybrid stair return carrier', 'Cantilevered landing support in stair plane'],
    PV: ['LVL diagonal of a repeated triangular unit', 'Independent stair post inside atrium',
      'End chord of interior atrium diagrid', 'End post in perimeter bracing line']
  });

  // Blackwell's three layers apply to all four stepped roofs. The green
  // build-up and removable service-floor tiles are outside that framing stack.
  define(32, {
    T: [/^Upper timber framing above transverse members · roof \d+$/],
    S: [/^Overlapping transverse roof member · roof \d+$/],
    PH: [/^Longitudinal glulam girder, lower layer · roof \d+$/],
    PV: [/^Splayed spruce glulam column carrying roof \d+ · line \d+$/]
  });

  define(33, {
    S: ['Flat main-hall roof', 'Annex roof', 'Side-wing roof', 'Edge of short roof panel crossing adjacent frames',
      'Timber–concrete composite floor', '50 mm precast concrete lattice-girder floor plate', '70 mm in-situ concrete wet-floor topping'],
    PH: ['Main hall glulam roof beam', 'Low perimeter annex beam', 'Beam over two-storey side wing',
      'Reinforced ash glulam composite-floor beam'],
    PV: ['Spruce glulam upright in repeating frame', 'Side-wing glulam upright', 'Upper facade upright above cantilever']
  });

  define(34, {
    S: ['Three-ply CLT floor or roof strip', 'Six-bay E-rated CLT panel, specimen footprint', 'Projecting CLT roof perimeter'],
    PH: ['Glulam beam across teaching room', 'Short corridor strip', 'Glulam trim at upper atrium',
      'Raking support zone beneath social stair'],
    PV: ['Glulam column, stacked grid', 'Glulam at recessed upper facade', 'Concrete stair-core shear wall']
  });

  // The academic CLT/composite panels go directly to glulam beams. In the
  // commons a zipper delivers one end reaction to the longitudinal steel truss.
  define(35, {
    T: ['Roof garden deck strip', /^Longitudinal garden infill timber · field \d+$/],
    S: ['Glulam zipper top chord', 'End beam of zipper field',
      /^(?:Timber compression strut|Steel tension rod|Steel convergence node|Cast strut socket at convergence|Cast strut socket at top bearing) · field \d+$/,
      /^Academic (?:floor|roof) outline · /, 'Partial fourth-floor studio plate'],
    PH: [/^Steel edge truss · (?:bottom|top)$/, 'Steel truss web post', 'Steel truss web',
      'Academic wing beam', 'Academic roof girder', 'Continuous transverse beam at braced academic-wing end'],
    PV: ['Glulam post beneath steel-truss end', 'Glulam column', 'Zipper support column', /^CLT shaft .* at academic beam bearing$/]
  });

  // Queen posts, ties and saddles form the same spanning truss as the timber
  // top member. The photovoltaic arrays use separate rails, carriers and masts.
  define(36, {
    T: ['Porch photovoltaic canopy', 'Laboratory photovoltaic canopy'],
    S: ['Magnified exposed NLT board sample', 'West classroom NLT panel', 'East teaching wing NLT panel',
      'East laboratory extension', 'East laboratory extension roof', 'Low commons roof end', 'Raised central roof',
      'Upper gallery alongside central void', 'Solar field longitudinal rail'],
    PH: ['Teaching wing · glulam queen-post beam', 'Commons glulam queen-post beam', 'Steel queen post',
      'Steel tension tie', 'Steel tie saddle', 'Longitudinal wing beam', 'Photovoltaic canopy beam', 'East array carrier',
      'Foyer terrace edge beam', 'Garden approach transverse beam'],
    PV: ['Glulam post', 'Steel porch mast', 'Return canopy steel post', 'Porch canopy roof upstand',
      'East array roof upstand', 'Foyer and terrace post']
  });

  // Each transverse roof joist, including the deeper trussed alternates,
  // is received by the longitudinal roof-edge lines over the crossed posts.
  define(37, {
    T: ['Protective roof strip'],
    S: ['Office floor strip', 'Office floor beside stair', 'Office floor flank at stair',
      'Roof joist and projecting north eave', 'Roof truss lower chord', 'Roof truss vertical', 'Roof truss diagonal',
      'Office stair opening trimmer'],
    PH: ['Cross beam at X intersection', 'Office floor edge beam', 'Office end-wall floor beam',
      'Roof edge beam', 'Rear eave bearing rail', 'Office stair opening header'],
    PV: ['Rising laminated pine pillar', 'Falling laminated pine pillar',
      'End elevation inclined pine support', 'Upper timber diagonal at office end']
  });

  // The hall's CLT bears directly on the glulam portals; the adjoining
  // steel roof has a separate loaded skin and longitudinal rails over its beams.
  define(38, {
    T: ['Ancillary roof field'],
    S: ['CLT roof panel field', 'Ancillary upper floor', 'Ancillary steel longitudinal roof rail', 'Ancillary steel eaves rail'],
    PH: ['Glulam portal rafter', 'Ancillary steel roof beam', 'Ancillary upper-floor steel beam',
      'Stair opening header · schematic', 'Stair opening edge beam · schematic'],
    PV: ['Glulam portal leg', 'Ancillary steel column']
  });

  define(39, {
    T: ['Independent roof slope'], S: ['Longitudinal roof member'],
    PH: ['Sloping timber rafter', 'Longitudinal head over forked posts'],
    PV: ['Forked timber support', 'Timber support post', 'Inclined roof support']
  });

  define(40, {
    T: ['Occupied floor or roof strip', 'OSB roof decking', 'Grating around transverse rakers'],
    S: ['Cross-floor timber member', 'Stair opening trimmer · schematic'],
    PH: ['Longitudinal façade beam', 'Outer longitudinal lattice beam'],
    PV: ['Opposing laminated pine diagonal', 'Laminated radiata pine lattice diagonal']
  });

  // Section B registers the oval longitudinal members as frame-locking
  // elements. The floor cassettes bear on the paired transverse beams.
  define(41, {
    T: ['Three-layer timber cassette skin'],
    S: ['Timber joist within floor cassette', 'Intermediate-edge platform', 'Attic floor spanning between inner column lines',
      'Mansard roof strip', 'Mansard face at angled street or service end',
      part => part.role === 'plate' && (part.name === 'Polygonal corner floor' || part.name === 'End service floor')],
    PH: ['Paired transverse beam cheek', 'Shaped glulam shoulder below oval joint', 'Machined timber around oval aperture',
      'Attic crossbeam below the terrace',
      'Mansard roof frame', 'Hipped end roof arris', 'Corner perimeter beam'],
    PV: ['Tall spruce frame post', 'Glulam post below detail', 'Glulam post above detail',
      'Inner attic timber post', 'Corner perimeter post']
  });

  // The entrance arms run from the wall across the head beam on the rakers;
  // longitudinal roof-wind diagonals and truss restraints belong to lateral.
  define(42, {
    T: ['Faceted roof strip', 'North entrance roof'],
    S: ['Longitudinal roof purlin', 'North paired canopy arm', 'North canopy edge rafter'],
    PH: ['Long-span truss bottom chord', 'Long-span truss upper chord', 'Timber truss web diagonal', 'Timber truss web post',
      'End post above inclined bearing', 'West canopy projection', 'East service roof beam',
      'North canopy wall beam', 'North canopy crossbeam above rakers'],
    PV: ['Laminated timber perimeter column', 'Inclined glulam truss bearing', 'Raking north entry strut',
      'North gable timber post', 'Outer service roof post']
  });
})();
