(function () {
  const data = window.ATLAS_LATERAL || (window.ATLAS_LATERAL = {});
  Object.assign(data, {
    22: {
      system: 'Building bracing layout unverified',
      reading: 'The erection photograph exposes inclined steel below the projecting loft. The plan labels the oval enclosure as service space. A lateral framing plan or connection schedule is needed to identify which members take wind loads to ground.',
      evidenceIndex: 1,
      matches: null
    },
    23: {
      system: 'Interior steel chevron',
      reading: 'The glazed meeting-room photograph shows two inclined members meeting at a head beam. Follow the legs to their separate feet. The model places the visible chevron at a representative meeting-room edge. The architectural section also shows a basement retaining wall. Its role in the above-ground bracing system remains undocumented.',
      evidenceIndex: 2,
      matches: p => p.name === 'Steel chevron in glazed meeting-room bay'
    },
    24: {
      system: 'Building bracing layout unverified',
      reading: 'The perspective section locates the production floors and the central opening. AZL identifies the outside V frames as supports for the circulation ring. The drawings locate stair and service enclosures but leave their contribution to building-wide lateral resistance unresolved.',
      evidenceIndex: 4,
      evidence: {title: 'AZL Architects · published sectional perspective', url: 'https://www.archdaily.com/915654/future-stitch-smart-factory-azl-architects'},
      matches: null
    },
    25: {
      system: 'Building bracing layout unverified',
      reading: 'The diagonals visible above the warehouse floor join the top and bottom chords of the daylight trusses. Which vertical frame or wall takes a force along the warehouse? The drawings show perimeter enclosure panels but do not identify a braced frame, moment connection or shear wall for that direction.',
      evidenceIndex: 15,
      evidence: {title: 'Atelier ARS · warehouse and truss photographs', url: 'https://www.domusweb.it/en/architecture/2015/09/02/atelier_ars_levering_trade.html'},
      matches: null
    },
    26: {
      system: 'Longitudinal end-bay and roof-monitor crosses',
      reading: 'Section B shows two tiers of diagonals at each end of the visible long wall and one cross in each raised roof monitor. Locate the wall plane first, then the shorter monitor frames above it. The cut below the melting floor traces pit retaining walls. Base fixity and bracing on the opposite elevation remain unresolved.',
      evidenceIndex: 1201,
      matches: p => /End-bay wall cross|Roof-monitor longitudinal cross/.test(p.name)
    },
    27: {
      system: 'Post-tensioned CLT rocking walls',
      reading: 'At Room 302, the south and east walls resist load in perpendicular directions. In the full model, locate the office, laboratory and stair walls on the monitoring plan. The team measured four tendons at each of seven wall locations. The west exterior stair wall also carried moisture probes. The Office 314 detail shows the yielding steel joint between panels.',
      evidenceIndex: 1801,
      evidence: {title: 'OSU monitoring team · wall plans, Table 1 and field records', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7903298/'},
      matches: p => /Post-tensioned CLT wall|West stair exterior CLT shear wall|Post-tensioning bar|Tendon anchor|Exposed tendon|U-shaped coupling link|Wall foundation/.test(p.name)
    },
    28: {
      system: 'Hybrid steel–timber braced frames',
      reading: 'At the end corner, compare the two adjacent braced planes. The diagonals terminate at floor and roof nodes and reverse direction between storeys. StructureCraft identifies the steel-and-timber frames as the building’s lateral system. The model traces the visible end condition at approximate spacing.',
      evidenceIndex: 1201,
      evidence: {title: 'StructureCraft · superstructure axonometric and lateral design description', url: 'https://structurecraft.com/projects/dc-southwest-library'},
      matches: p => /Steel diagonal of hybrid braced frame|Timber chord at end braced frame/.test(p.name)
    },
    29: {
      system: 'Stabilizing precast concrete in the timber ring',
      reading: 'The contractor identifies concrete construction as the stabilizing system. The structural checker records precast walls, columns and slabs, and the joint contractor shows the CLT floor against concrete. Compare the enclosures that recur on the three plans. The public plans leave the individual bracing lines and anchors unkeyed.',
      evidenceIndex: 12,
      evidence: {title: 'Cj Group, Dymak HQ, and NordIngeniør, independent structural review', url: 'https://www.cjgroup.dk/referencer/dymakhq'},
      matches: null
    },
    30: {
      system: 'Transverse rib assembly · shear-wall assignment unresolved',
      reading: 'The transverse rib detail locates the timber knee and its concealed connector. KLH supplied solid timber roof, floor and wall panels. The published detail describes the rib bearing and leaves the longitudinal bracing lines and shear-wall connections unkeyed.',
      evidenceIndex: 901,
      evidence: {title: 'KLH, Library in Vennesla, structural timber supply', url: 'https://www.klh.at/en/references/library-in-vennesla/'},
      matches: null
    },
    31: {
      system: 'LVL diagrids with ductile interfaces',
      reading: 'The engineers assign the whole-building lateral resistance to the diagrids at the floor edges. The timber lift shaft encloses the lift. Trace the CLT floor diaphragm to the diagrid. At the ends of an atrium line, hold-downs resist overturning. At intermediate interfaces, deformable steel plates allow relative movement between timber units. Compare the lower diamonds with the half-diamonds under the roof.',
      evidenceIndex: 1201,
      evidence: {title: 'Cattanach & Clarke · seismic design, longitudinal diagrid and UFP assembly', url: 'https://repo.nzsee.org.nz/bitstream/handle/nzsee/1744/Cattanach0150.pdf'},
      matches: p => /LVL diagonal of a repeated triangular unit|hold-down|Hold-down|Intermediate diagrid shear-key|Horizontal tie within LVL diagrid|CLT (workplace|end-return) floor around atrium|External diaphragm walkway at entrance diagrid|End post in perimeter bracing line|End chord of interior atrium diagrid|Interface between prefabricated diagrid units/i.test(p.name)
    }
  });
})();
