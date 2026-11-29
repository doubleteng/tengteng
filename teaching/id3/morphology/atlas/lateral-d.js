// Project-level stability readings. Evidence indices refer to drawings or photographs in the project gallery.
(function () {
  const data = window.ATLAS_LATERAL || (window.ATLAS_LATERAL = {});
  Object.assign(data, {
    32: {
      system: 'Splayed glulam column clusters',
      reading: 'Follow the legs from their individual steel feet to two roof levels. Blackwell identifies the clusters as the lateral system linking the four roofs. Their spread gives a horizontal reaction a route to the ground.',
      evidenceIndex: 902,
      evidence: {title: 'Blackwell engineer Ethan Ghidoni on the column clusters, p. 5', url: 'https://www.codechek.ca/wp-content/uploads/2020/03/LIBRARIES.pdf#page=5'},
      matches: p => p.name.startsWith('Splayed spruce glulam column')
    },
    33: {
      system: 'Transverse glulam frames and longitudinal timber shear walls',
      reading: 'Across the court, the glulam beams and uprights resist bending at their stiff knees. Along its length, the roof diaphragm distributes wind to OSB-sheathed timber-frame walls. Two representative fields follow a wall line in the changing wing. Both the roof plates and the timber wall fields carry shear in their own plane. The wall panel boundaries and fasteners are schematic. The glazed court facade stays open.',
      evidenceIndex: 1851,
      evidence: {title: 'Schweizer Holzbau, sports hall in Sargans, OSB shear fields', url: 'https://neueholzbau.ch/wp-content/uploads/2018/06/Holzbau-Schweiz_Sporthalle_Balance.pdf'},
      matches: p => /upright in repeating frame|Main hall glulam roof beam|Prestressed frame-corner|OSB-sheathed changing-wing shear wall/.test(p.name) || ['Flat main-hall roof','Annex roof','Side-wing roof'].includes(p.name)
    },
    34: {
      system: 'Reinforced-concrete shear walls at the circulation cores',
      reading: 'Follow the classroom floor to a return stair near either end of the teaching wing. The side walls take the stair-landing reactions. The short returns close the deep end of each concrete enclosure. Compare their footprints on the two plans. Wall thicknesses, landing seats and diaphragm connections are schematic.',
      evidenceIndex: 1851,
      evidence: {title: 'SRG construction photograph and two-level plans, University of Oregon case study, fig. 101', url: 'https://scholarsbank.uoregon.edu/server/api/core/bitstreams/0e61e8f4-5159-4bba-9f17-b3a02e649b94/content'},
      matches: p => p.name === 'Concrete stair-core shear wall' || p.name === 'Concrete stair-core shear-wall return'
    },
    35: {
      system: 'CLT shaft shear walls and glulam braced frames',
      reading: 'The two stairs, one elevator and four service shafts form seven shaft cells. Three groups share an internal CLT wall, and the elevator stands alone. Compare their outlines on the framing plan. Some outer shaft walls also receive floor-beam reactions. At the short wing end, paired glulam braces provide another lateral load path.',
      evidenceIndex: 1851,
      evidence: {title: 'UMass Amherst, A Wooden Stairwell, and Equilibrium framing plan S102', url: 'https://www.umass.edu/bct/about-us/the-design-building-at-umass-amherst/design-building-technical-tour/a-wooden-stairwell/'},
      matches: p => /Glulam chevron|Pinned steel brace connection|CLT shaft/.test(p.name)
    },
    36: {
      system: 'Hybrid steel-and-timber braced frames',
      reading: 'On the classroom side of the commons, follow the exposed steel X-braces between timber posts. Compare the upper wall beside the balcony and the lower wall opposite the main stair in photos 31 and 32. The project engineer identifies hybrid braced frames as the building’s lateral system. This model locates the photographed braces approximately. The queen-post ties beneath the floor beams belong to the gravity trusses.',
      evidenceIndex: 31,
      evidence: {title: 'ASCE · structural engineer James Case, Kendeda Building Part 4', url: 'https://www.asce.org/education-and-events/explore-education/on-demand-webinars/kendeda-building-part-4---masstimber/'},
      matches: p => p.name === 'Steel cross-brace at west commons wall'
    },
    37: {
      system: 'Crossed glulam pillars along both façades',
      reading: 'Sight along one long elevation and follow each diagonal past the other at the office-floor beam. The crossed pillars triangulate this elevation and carry vertical load. The published joint photographs establish their layering. They leave the transverse seismic system unconfirmed.',
      evidenceIndex: 1112,
      evidence: {title: 'DX Arquitectos and Del Sante, Honey Exporter project account', url: 'https://www.archdaily.com/792940/honey-exporter-dx-arquitectos-plus-del-sante-arquitectos'},
      matches: p => /Rising laminated pine pillar|Falling laminated pine pillar/.test(p.name)
    },
    38: {
      system: 'CLT wall and roof bracing, glulam portals and steel annex bracing',
      reading: 'Across the water, follow the glulam rafters into the legs. Along the pool, the CLT roof diaphragm feeds in-plane forces into the vertical CLT panels above the glazing. The pool tank and changing-room partitions have a different role. Past the last timber portal, locate the steel bracing in the annex.',
      evidenceIndex: 905,
      evidence: {title: 'Eckersley O’Callaghan, coordinated framing model', url: 'https://www.eocengineers.com/projects/city-of-london-freemens-school-swimming-pool-299/'},
      matches: p => /CLT roof panel field|CLT wall head between portals|Deep-end CLT head over glazing|Glulam portal (leg|rafter)|Steel roof-plane diagonal|side-wall cross brace/.test(p.name)
    },
    39: {
      system: 'Local bracing in the stall frames',
      reading: 'Compare the paired inclined pieces above a stall with the adjacent fork under the roof. The section and construction photograph locate those pieces within individual frame planes. They leave the longitudinal wind system and its foundation anchorage unconfirmed.',
      evidenceIndex: 913,
      evidence: {title: 'Peñafiel & Valdivieso Arquitectos, El Galeno', url: 'https://www.archdaily.com/895990/el-galeno-horse-stables-and-warehouse-penafiel-and-valdivieso-arquitectos'},
      matches: p => /Reciprocal stall frame brace|Outer stall roof brace/.test(p.name)
    },
    40: {
      system: 'Bolted full-height timber façade lattices',
      reading: 'Look edge-on at the two long lattice faces. Opposing boards pass in separate layers and are tied to the floor-level timbers with through-bolts. The architect identifies the diagonal lattice as the lateral frame. The section shows a second pair of inclined members inside each face. Follow these raking struts in transverse section. The short-end OSB covering is visible, but its shear connections are undocumented.',
      evidenceIndex: 901,
      evidence: {title: 'MCHAP, architect’s statement for BIP Computers', url: 'https://www.mchap.co/mchap-2014-projects/bip-computers-building'},
      matches: p => /pine lattice diagonal|Opposing laminated pine diagonal|Longitudinal façade beam|Outer longitudinal lattice beam|Inboard transverse raking strut/.test(p.name)
    },
    41: {
      system: 'Two concrete cores',
      reading: 'Follow a floor toward the end service zone. One concrete core in the new building and a second in the adjoining existing building provide lateral restraint. Only the sampled service zone appears here. The oval timber locking members are distinct from these cores.',
      evidenceIndex: 901,
      evidence: {title: 'TU Wien, Tamedia case study, concrete cores', url: 'https://repositum.tuwien.at/bitstream/20.500.12708/5170/2/Milijanovic%20Ivana%20-%202015%20-%20Innovations%20in%20prefabricated%20high-rise%20timber...pdf'},
      matches: p => p.name==='Service and stair core wall' && p.hi[1]<-19
    },
    42: {
      system: 'Longitudinal bracing and slope-side ties',
      reading: 'Turn along the long façade to find the inclined bearings. Look up to the longitudinal roof-depth diagonals, then across the hall to the steel links and the concrete retaining wall that receives their reactions on the uphill side. The transverse truss webs lie in a different plane and carry roof gravity load.',
      evidenceIndex: 911,
      evidence: {title: 'ArchAlp, Agordo congress and exhibition centre', url: 'https://archalp.it/sito/wp-content/uploads/2024/07/d-2-487-Archalp12-aa2412t-Dallere.pdf'},
      matches: p => /Inclined glulam truss bearing|Longitudinal roof-depth diagonal|Short-end corner diagonal|East-side steel retaining-wall link|East concrete retaining wall/.test(p.name)
    }
  });
})();
