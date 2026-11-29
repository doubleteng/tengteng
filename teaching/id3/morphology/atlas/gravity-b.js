(() => {
  const ranks = window.ATLAS_GRAVITY_RANKS ||= {};

  // Names identify modeled assemblies. The same library role ("brace", for
  // instance) describes both gravity-truss webs and wind bracing in these cases.
  function families(groups, nameOf = part => part.name) {
    const byName = new Map();
    for (const [rank, members] of Object.entries(groups)) {
      for (const member of members) byName.set(member, rank);
    }
    return part => byName.get(nameOf(part)) ?? null;
  }

  // The frontage is cast in relief: its backing, exposed face and reveals
  // are pieces of a single bearing panel. The shutter is a separate casting.
  ranks[15] = families({
    PH: ['Precast sand-cast floor unit',
      'Site-cast slab around stair and lift openings'],
    PV: ['Sand-cast load-bearing concrete wall piece', 'Sand-cast WA24 A profiled face',
      'Sand-cast WA24 C profiled face', 'Representative sand relief on outer face',
      'Sand-cut reveal at panel edge', 'Rear support wall, analysis segment',
      'Strip footing beneath bearing wall', 'Stem between footing and structural slab']
  });

  // The gateway wall truss transfers gravity across the campus entrance.
  // The landing rings and molded shroud have a separate enclosure function.
  ranks[16] = families({
    T: ['Floor or roof cutaway panel', 'Roof covering to internal valley', 'Gateway deck around opening',
      'Stepped circulation floor, schematic tread', 'Transverse stair tread in orb', 'Shared circulation landing',
      'Outer return landing in orb', 'Landing to campus circulation'],
    S: ['Deck joist', 'Stepped floor edge, schematic', 'Transverse stair stringer in orb'],
    PH: ['Transverse floor or roof beam', 'Longitudinal girder', 'Transfer from upper edge to recessed support',
      'Raised-link edge member, schematic', 'Upper longitudinal transfer truss web, schematic',
      'Lower edge chord of upper wall truss', 'Opening edge, schematic', 'Edge beam beyond the stair recess'],
    PV: ['Steel frame column', 'Recessed ground-storey column', 'Inclined gateway support',
      'Foot of column', 'Gateway support base']
  });

  ranks[17] = families({
    T: ['3.2 × 6.4 m reinforced-concrete floor unit', 'Escalator run, schematic',
      'Escalator landing, schematic', 'Piazza landing link, schematic'],
    S: ['Between-frame floor beam', 'Exterior circulation edge', 'Escalator edge stringer, schematic'],
    PH: ['Warren truss chord · twin upper tube', 'Warren truss chord · paired lower rod', 'Warren truss web',
      'Warren truss chord node, schematic', 'Cast gerberette profile', 'Transverse pivot pin',
      'Outer tie pin through gerberette cheeks, schematic'],
    PV: ['Main tubular steel column, diagram segment', 'Vertical tension tie, diagram segment', 'Tie anchorage symbol']
  });

  ranks[18] = families({
    T: ['Insulated roof panel group', 'Terrace deck', 'Upper floor deck', 'Stair treads, count schematic',
      'Turning landing', '254 mm structural concrete ground slab'],
    S: ['Longitudinal roof purlin', 'Upper-floor cross beam', 'Stair edge stringer, schematic'],
    PH: ['Steel portal rafter', 'Portal knee stiffener, schematic', 'Upper-floor girder, schematic',
      'Opening edge at front-of-house circulation', 'Stair-well end header', 'Foundation grade beam, schematic'],
    PV: ['Steel portal column', 'Interior upper-floor support, schematic', 'Portal base plate, diagrammatic']
  });

  ranks[19] = families({
    T: ['Opaque roof slope', 'Flat end-roof deck', 'Gallery floor deck and topping'],
    S: ['Roof framing on pitch', 'Flat end-roof member', 'Secondary gallery floor beam'],
    PH: ['Clerestory head beam', 'Transverse roof beam at valley', 'Deep cantilever beam and backspan',
      'End floor collector, schematic', 'Perimeter floor beam', 'Opening-side floor member, schematic',
      'Opening-end floor member, schematic', 'Plaza cantilever wall-truss diagonal, interpreted',
      'Plaza cantilever wall-truss upper chord'],
    PV: ['Upper perimeter column', 'Clerestory post above valley', 'Set-back lower column', 'Flat-end wall-truss post']
  });

  // The composite floor has a bearing at the steel core and another at the
  // perimeter transfer truss. Its posts and webs belong to that deep spanning
  // assembly. The truss also remains eligible for the separate lateral layer.
  ranks[20] = families({
    T: ['Floor or roof deck', 'Office floor over education', 'Mechanical floor over multipurpose room',
      'Lobby floor over basement hall', 'Gallery skylight strip at west setback', 'Gallery skylight strip at north setback'],
    S: ['Composite floor beam'],
    PH: ['Core ring beam', 'Perimeter truss chord', 'Storey-deep truss post', 'Hollow-section diagonal',
      'Front or rear edge chord', 'Intermediate perimeter floor chord', 'Corner-return truss diagonal, schematic',
      'Local transfer across offset, schematic', 'Core tie to cantilevered street wall, indicative',
      'Gusset interface, schematic', 'Wall-brace crossing gusset, schematic'],
    PV: ['Continuous steel elevator-core column']
  });

  // Roof panels bear directly on the trusses. The external campus approach
  // adds a distinct deck–edge girder–pier crosshead assembly at building scale.
  ranks[21] = families({
    T: ['Original roof panel on upper chords', 'Roof skin cutaway', 'Longitudinal roof glazing strip',
      'Campus walkway', 'Entrance turning landing', 'Elevated approach from campus'],
    S: ['Walkway edge girder, schematic'],
    PH: ['Upper roof-truss chord', 'Lower roof-truss chord', 'Tubular roof lattice web',
      'Lattice knee chord', 'Approach pier crosshead, schematic', 'Mezzanine deck', 'Entry spiral tread, schematic'],
    PV: ['Inner tubular column chord', 'Outer tubular column chord', 'Column lattice diagonal',
      'Support plinth, diagrammatic', 'Mezzanine column', 'Elevated approach pier, schematic station', 'Spiral stair spindle']
  });

  ranks[22] = families({
    T: ['Collection roof deck between two beams', 'Collection roof deck', 'Story step', 'Upper collection deck',
      'Learning and meeting room floor', 'Learning-wing roof', 'Atrium roof', 'Crossing at upper floor',
      'Treehouse study floor', 'Treehouse study roof', 'Story-step upper landing', 'Teen loft',
      'Projecting roof deck', 'Children’s loft at the south end'],
    S: ['Solid-web collection roof beam', 'Tier cross member'],
    PH: ['Cross girder', 'Longitudinal frame', 'Learning-wing cross girder', 'Skewed program line',
      'Bridge edge across the internal street', 'Treehouse perimeter carrier', 'Story-step rake', 'Projecting roof edge',
      'Loft rim', 'South loft side carrier · schematic', 'South loft rim'],
    PV: ['Steel column', 'Foot of steel post', 'Isolated foundation pad · schematic', 'Learning-wing post', 'Inner loft post']
  });

  ranks[23] = families({
    T: ['South lobby skylight pane', 'Pavilion roof deck', 'Upper reading floor', 'Raised inner roof',
      'Sunshade louver cut at diamond edge', 'Stair across south hall', 'South stair intermediate landing'],
    S: ['South skylight glazing bar', 'South skylight transom', 'Pavilion roof beam', 'Longitudinal floor beam',
      'Raised inner-roof beam', 'Upper-floor edge carrier', 'Rooftop curb trimmer · schematic',
      'Aluminum canopy diagonal', 'Hall stair stringer'],
    PH: ['Perimeter roof head', 'South skylight inner header', 'Pavilion roof girder', 'Pavilion cross girder',
      'Raised inner-roof girder', 'Rooftop curb header · schematic', 'Aluminum canopy perimeter', 'Canopy opening rim'],
    PV: ['Curtain-wall steel diagonal', 'Steel gravity post', 'Column base', 'Raised roof framing support · schematic',
      'Canopy roof support · schematic']
  });

  // The two building elevations assign different names to stair flights. A
  // tread's span to its stringers is the same on both runs and at both ends.
  ranks[24] = families({
    T: ['Stair tread', 'Workshop floor', 'Roof court and fourth-floor deck', 'Upper perimeter roof',
      'South external veranda', 'East external veranda', 'Stair landing', 'North stair half landing',
      'North stair return landing', 'Visitor gallery floor', 'Visitor route mezzanine', 'South mezzanine',
      'East visitor landing', 'East workshop landing', 'East mezzanine', 'East stair-side walkway',
      'Upper return across east stair', 'North gallery return', 'South gallery return'],
    S: ['Stair stringer', 'Workshop cross beam', 'Veranda roof cross tie'],
    PH: ['Workshop floor girder', 'Horizontal landing support', 'East landing support', 'North stair landing carrier',
      'Outer circulation header', 'Upper veranda truss web', 'Inner veranda roof carrier',
      'Visitor bridge edge girder', 'Gallery edge beam'],
    PV: ['Column footprint', 'Workshop frame post · schematic', 'Veranda-edge post · schematic', 'Veranda post base',
      'Tall V-frame leg', 'Opposing V-frame leg', 'Individual exterior foot', 'North escape stair landing post · schematic',
      'North stair base', 'Grade landing at north escape stair', 'Grade landing at foot of exterior stair']
  }, part => {
    if (part.name.endsWith('stair tread')) return 'Stair tread';
    if (part.name.endsWith('stair stringer')) return 'Stair stringer';
    return part.name;
  });

  // Identifiers carry the sawtooth station even though their structural rank
  // persists across the tapered hall. The rotated office roof has separate names.
  ranks[25] = families({
    T: ['Sloping roof sheet', 'Rotated office roof plane', 'Partial office mezzanine'],
    S: ['Roof sheet rail', 'Sloping roof support', 'Cut roof edge', 'Turned office rafter to first truss'],
    PH: ['Daylight truss lower chord', 'Daylight truss upper chord', 'Daylight truss upright', 'Daylight truss web',
      'Perimeter eave carrier', 'Oblique office street eave', 'Office rear roof edge', 'Side-street roof edge',
      'Office floor edge'],
    PV: ['Perimeter steel post', 'Perimeter steel footing']
  }, part => part.name.replace(/ · (?:line|bay) -?\d+(?:\.\d+)?$/, ''));

  ranks[26] = families({
    T: ['Gabled roof strip', 'Mezzanine stair tread', 'Meeting-room mezzanine', 'Opposite perimeter mezzanine',
      'Office stair half landing'],
    S: ['Roof purlin', 'Raised strip edge', 'Mezzanine stair stringer'],
    PH: ['Upper truss chord', 'Transverse truss lower chord', 'Truss web', 'Independent crane runway',
      'Projecting runway seat', 'Mezzanine edge'],
    PV: ['Main steel column', 'Lower runway pier', 'Column base', 'Mezzanine post', 'Raised light-strip frame']
  });

  // Academic floors include an intermediate glulam line. The atrium's MPP
  // panels and composite floor end panels bear directly on the main beams.
  ranks[27] = families({
    T: ['Academic CLT panel', 'Concrete floor topping', 'Upper mass-plywood roof skin',
      'Atrium MPP roof panel', 'Atrium third-floor CLT–concrete composite panel',
      'Commons stair tread', 'Commons seating tier', 'Commons stair landing'],
    S: ['Intermediate glulam beam', 'Commons stair edge carrier'],
    PH: ['Academic glulam girder', 'Double glulam beam of composite floor', 'Academic roof glulam beam',
      'Deep atrium glulam roof beam', 'Atrium perimeter beam', 'Atrium composite floor edge beam',
      'Atrium composite floor transverse bearing'],
    PV: ['Glulam post', 'Column foundation', 'Tall atrium glulam post', 'Atrium post footing',
      'Atrium third-floor bearing post']
  });

  ranks[28] = families({
    T: ['Main reading-room stair tread', 'Folded DLT half-module', 'Flat DLT roof adjoining the fold',
      'Flat DLT roof at the end of the folded field', 'Second-floor DLT deck',
      'Upper reading gallery facing the porch', 'End return of upper reading floor'],
    S: ['Reading-room stair edge', 'Carrier in the prefabricated half', 'Exposed gable end section',
      'Ridge carrier at joined half-modules', 'Valley carrier line'],
    PH: ['Longitudinal header at roof bearing', 'Second-floor glulam beam', 'Header at the open-to-below edge',
      'Trimmer at side of floor opening'],
    PV: ['Glulam support line', 'Column in flat-roof end return', 'Park-side leg at porch fork',
      'Rearward leg at porch fork', 'End-return leg at porch fork', 'Separate steel base seat at porch fork',
      'Shared porch fork plinth']
  });
})();
