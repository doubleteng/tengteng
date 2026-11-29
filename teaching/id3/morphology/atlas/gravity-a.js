// Gravity ranks across the precast collection. A keyed name identifies a constructed
// family in this project's drawings and geometry, not a generic material or layer.
(() => {
  const cases = window.ATLAS_GRAVITY_RANKS ||= {};

  function byName(ranks) {
    const members = new Map();
    for (const [rank, names] of Object.entries(ranks)) {
      for (const name of names) members.set(name, rank);
    }
    return part => members.get(part.name) ?? null;
  }

  // The ribs and flange of a Pi roof unit work as one casting. North-end
  // occupied floors are a separate assembly supported inside the hall shell.
  cases[1] = byName({
    S: ['Pi roof flange'],
    PH: ['Transverse Pi roof rib', 'North teaching and office floor'],
    PV: ['Pi wall rib', 'Structural wall flange', 'Structural wall flange at side entrance',
      'Structural wall flange above side entrance', 'Wall-to-roof bearing zone', 'Long wall footing',
      'North block support, diagrammatic']
  });

  // E uses ribs on longitudinal bearers. In F the storey-deep auditorium
  // wall spans between the two façades, with the sports-floor girders framing into it.
  cases[2] = byName({
    T: ['E / outer classroom deck', 'E / floor plate above projecting ribs',
      'E / central distribution strip', 'E / circulation alongside central openings',
      'F / upper sports-floor slab on ribs', 'F / upper service strip on ribs'],
    S: ['E / precast rib', 'F / sports-floor rib on longitudinal girders', 'F / clear-hall deck on main frames'],
    PH: ['E / inner longitudinal bearer', 'F / auditorium transfer wall',
      'F / longitudinal sports-floor girder crossing auditorium wall', 'F / hall floor or roof member'],
    PV: ['E / precast outer column', 'E / precast inner column', 'E / cast-in-place bracing end wall',
      'F / perimeter sports-hall column', 'F / sports hall edge column', 'F / transfer wall bearing',
      'F / facade support beneath transfer wall']
  });

  // The transverse flange feeds the two longitudinal stems in the same TT casting.
  // The separate structural topping is shown with the transverse floor layer.
  cases[3] = byName({
    T: ['Shared double-tee flange', 'Cast-in-place concrete topping', 'Open north loggia floor'],
    S: ['Double-tee stem', 'Double-tee end above bearing', 'North loggia floor rib'],
    PH: ['Facade edge beam', 'Edge beam / notched end', 'Elastomer bearing, nominal location'],
    PV: ['Precast facade column / analytical floor interval', 'Column corbel beneath edge beam',
      'Stepped south party wall', 'South wall bearing seat, schematic', 'North stair support wall', 'North stair support-wall return']
  });

  // Both bars use the same documented three-storey load-bearing façade panel.
  // Piers, sill and head are modeled separately to preserve its openings.
  // The analytical shaft headers identify a local floor reaction, not a shear system.
  const westhaven = byName({
    S: ['Hollow-core plank field, representative division'],
    PH: ['Interior precast bearing beam (schematic)', 'Shaft opening header below cut plank ends (schematic)'],
    PV: ['Tower / continuous multi-storey panel pier', 'Low wing / continuous multi-storey panel pier',
      'Tower / internal support line (schematic)', 'Low wing / internal support line (schematic)',
      'Concrete over window within same casting', 'Concrete sill within same casting',
      'Panel head / stacking interface', 'Low wing / short-end solid', 'Low wing / short-end head',
      'Low wing / short-end sill', 'Tower / short-end solid', 'Tower / short-end head', 'Tower / short-end sill',
      'Tower / recessed southwest return', 'Tower / recessed vertical end above low roof',
      'Shaft wall corbel below header end (schematic)', 'Lift back-wall ledge below cut plank ends (schematic)',
      'Vertical circulation enclosure', 'Lift shaft end wall', 'Damen entrance frontage']
  });
  cases[4] = part => {
    if (part.name === 'Hollow-core plank field, representative division' && part.hi[2] <= .001) return null;
    return westhaven(part);
  };

  // The builder appends an individual field and palm number to each instance
  // of a documented casting. All 115 palms share the same four-bearing mechanism.
  const montpellier = byName({
    T: ['Individual rooflights seated in the UHPC openings'],
    S: ['Prestressed central rib of palm', 'Perforated UHPC shell wing', 'V-shaped ridge diaphragm',
      'Palm end bearing joist', 'Six-metre side canopy shell', 'Edge canopy rib, schematic division',
      'Six-metre end canopy shell', 'End canopy rib, schematic division', 'Corner return between the perimeter canopies',
      'Concourse slab at flared pier heads', 'Concrete passenger bridge / deck between openings'],
    PH: ['Steel bearing seat', 'Four-point palm bearing', 'Welded steel beam receiving palm ends',
      'Concourse deck beam', 'Steel transverse frame'],
    PV: ['Steel main-roof column', 'Concrete deck support on railway grid', 'Flared concrete deck pier head']
  });
  cases[5] = part => montpellier({name: part.name.split(' / field ')[0]});

  // The archive identifies double-tee galleries on beam-and-column brackets.
  // Keep each gallery deck with its ribs, independently of the roof purlins above it.
  cases[6] = byName({
    T: ['Gallery deck'],
    S: ['Sloping secondary roof member', 'Raised longitudinal rooflight rib', 'Gallery floor rib'],
    PH: ['Long beam on column capitals', 'Gallery floor beam', 'Gallery stair opening header',
      'Gallery stair edge trimmer'],
    PV: ['Continuous precast column', 'Flared precast column head', 'Roof beam seat', 'Precast gallery bracket']
  });

  // The playing floor is a separate horizontal diaphragm resisting thrust.
  // The piled feet belong to the overhead gravity frame.
  cases[7] = byName({
    PH: ['Roof segment / inclined folded web', 'Prestressed roof segment fold',
      'Transverse roof segment contact', 'Fold return at frame knee', 'Frame knee / folded contact',
      'Raised central gallery floor between the courts'],
    PV: ['Folded perimeter stanchion face', 'Stanchion outer arris', 'Stanchion-foot contact zone',
      'Perimeter foundation beam', 'Single bored pile under frame foot / upper 7 m shown',
      'Central gallery / local supporting wall', 'Supporting wall along lower exercise room']
  });

  // The gallery-floor strip locates the paired prestressed units. Its abstract
  // upper face provides no evidence of a distinct tertiary deck. The suspended
  // ramp has hangers that are separate from the lattice screen's restraint ties.
  cases[8] = byName({
    T: ['UHPC perforated roof shade panel'],
    S: ['Prestressed gallery floor beam', 'Gallery floor tributary strip',
      'Metal bearing rail below roof lattice, schematic'],
    PH: ['Continuous perimeter ring beam, analysis strip', 'High gallery roof perimeter bearing',
      'Peripheral ramp deck strip', 'Roof bracket supporting ramp hangers', 'Central access band',
      'Administration wing floor field', 'Roof sunscreen support runner, schematic'],
    PV: ['Trunk of Y column', 'Prestressed Y branch', 'Straight facade column', 'Inclined family member',
      'Interior gallery support wall', 'Landward wing perimeter support, schematic', 'Ramp hanger']
  });

  // The X-shaped façade is both the gravity bearing for the floor/roof beams
  // and the earthquake-resisting lattice. Gravity includes the upper diagonals.
  cases[9] = byName({
    T: ['Open tread of full-storey stair'],
    S: ['Precast floor panel field', 'Folded roof silhouette', 'Stair edge stringer between floors'],
    PH: ['Transverse precast beam at lattice node', 'Stair opening header, seat schematic'],
    PV: ['Splayed concrete foot', 'Foot of the tapered facade post', 'Sloping shoulder of concrete footing',
      'Footing cut below facade support', 'Sculpted intersection of precast poles and floor beam',
      'Tapering precast pole segment', 'End wall shown in section', 'Stair-side section wall']
  });

  // Projecting TT stems carry the separately cast access slabs. At the
  // courtyard the separate unit spans to projecting stems; inside, flange and stems are one casting.
  cases[10] = byName({
    T: ['Splayed courtyard access slab', '2.5 m double-tee flange'],
    S: ['TT stem with walking-deck projection', 'Exposed precast rib at end lightwell'],
    PH: ['Longitudinal precast carrier', 'Raised communal landscape, openings abstracted', 'Podium opening edge'],
    PV: ['Precast column on 3.75 m rhythm', 'Carrier meeting precast column', 'Lower column at the mobility floor',
      'Podium support at central lightwell']
  });

  // No independent beam layer can be established in the published La Tête
  // sections. Its curtain-wall supports and facing strips remain outside this hierarchy.
  const laTete = byName({
    PH: ['Continuous office plate, analysis strip', 'Inner slab edge at courtyard',
      'End wing or upper setback terrace', 'Setback pavilion roof on open terrace'],
    PV: ['Column position abstracted from office plan']
  });
  cases[11] = part => part.name === 'Basement deck below courtyard' && part.center[2] > -7
    ? 'PH' : laTete(part);

  cases[12] = byName({
    S: ['Precast hollow-core floor plank', 'Return-wing floor planks', 'Precast roof strips below roof landscape',
      'Roof garden deck', 'Open roof garden pergola slat'],
    PH: ['Continuous cast-in-place perimeter beam, analysis strip', 'Return-wing perimeter beam',
      'Perimeter beam closing the return wing', 'Collector at change of plank direction, schematic',
      'Forum side trimmer, schematic', 'Forum opening perimeter trimmer, schematic',
      'Public roof forum edge', 'Plank bearing at perimeter beam', 'Roof garden pergola longitudinal beam'],
    PV: ['Load-bearing precast wall panel', 'Exposed return of wall panel', 'West end bearing panels of the teaching return',
      'Roof garden pergola post', 'Pergola crosshead']
  });

  // The recessed top storey continues the exposed concrete support grid.
  // Perimeter fins, mullions and partitions do not belong to that frame.
  const lockFactory = byName({
    PH: ['Floor bay at operating building', 'Floor bay beside lift and stair opening',
      'Front projection of meeting pavilion roof'],
    PV: ['Operating-building column', 'Recessed upper pavilion', 'Subgrade support at documented frame axis']
  });
  cases[13] = part => part.stage === 1 && part.role === 'plate' ? null : lockFactory(part);

  const lincoln = byName({
    PH: ['Continuous cast-in-place deck, analysis patch', 'Post-tensioned floor edge', 'Alton Road entry ramp to Level 2',
      'Continuous interlevel parking ramp', 'Ramp edge beam', 'Level two mezzanine turning deck',
      'Level five mezzanine turning deck', 'Private terrace above the high parking floor'],
    PV: ['Plan-traced concrete blade', 'Plan-traced upper blade to roof', 'Ground-floor plan support',
      'Splayed concrete arm to residential terrace', 'Circular street-level concrete column', 'Blade below residential terrace']
  });
  cases[14] = part => part.stage === 1 && part.role === 'plate' ? null : lincoln(part);
})();
