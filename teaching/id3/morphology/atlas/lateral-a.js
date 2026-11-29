(() => {
  const systems = window.ATLAS_LATERAL ||= {};
  Object.assign(systems, {
    1: {
      system: 'Precast Pi walls fixed into strip footings',
      reading: 'Follow the flange into the two ribs cast with it. Each wall unit is fixed into the strip footing through its ribs. A sliding joint at one roof bearing accommodates movement across the hall. In Morphology, the steel ladders and truss above the production door stiffen the glazed south end in its own plane.',
      matches: p => p.name === 'Pi wall rib' || p.name.startsWith('Structural wall flange') || /^South (gable steel ladder|door truss)/.test(p.name),
      evidenceIndex: 1201,
      evidence: {title: 'ETA-Fabrik final report, figures II.8-13 and II.8-63', url: 'https://edocs.tib.eu/files/e01fb19/1667471384.pdf'}
    },
    2: {
      system: 'Cast-in-place end walls in the science wing',
      reading: 'In Morphology, trace the classroom floor to the cast-in-place walls at the two ends of Wing E. The single and repeated classroom cuts lie between those walls. Wing F has a separate load path: its auditorium wall carries the sports-floor girders across the hall below. Its lateral role is unconfirmed.',
      matches: p => p.name === 'E / cast-in-place bracing end wall',
      evidenceIndex: 1104,
      evidence: {title: 'PENZISBETTINI, completed science wing, drawings and structural description', url: 'https://www.archdaily.com/1148744/limmattal-cantonal-school-penzisbettini-architekten'}
    },
    3: {
      system: 'Stepped south shear wall and north stair walls',
      reading: 'Follow the floor to the stepped concrete party wall at the south end. In Morphology, rotate to the opposite end to find the L-shaped supporting walls of the open north stair. Both wall systems brace the building. The two long glazed facades follow the gravity frame. The concealed diaphragm anchors and panel joints are schematic.',
      matches: p => ['Stepped south party wall', 'South party-wall return', 'North stair support wall', 'North stair support-wall return'].includes(p.name),
      evidenceIndex: 1801,
      evidence: {title: 'BauNetz Wissen, Das Wohnregal in Berlin, Bauen mit Fertigteilen', url: 'https://www.baunetzwissen.de/nachhaltig-bauen/objekte/wohnen/das-wohnregal-in-berlin-8583273'}
    },
    4: {
      system: 'Bearing facade panels · lateral assignment unconfirmed',
      reading: 'Locate the paired lift wells beside the corridor, the two tower stairs and the third stair in the low wing. Compare these wall lines with the three-storey facade panels that support the planks. To identify the wind-resisting lines, trace diaphragm collectors, wall connections and anchors to the foundation. The published plans locate the enclosures but omit these details.',
      matches: null,
      evidenceIndex: 1101,
      evidence: {title: 'PCI, Westhaven Park Station', url: 'https://www.pci.org/PCI/Project_Resources/Project_Profile/Project_Profile_Details.aspx?ID=274627'}
    },
    5: {
      system: 'Two-direction steel roof frames',
      reading: 'Look below the palms. Steel columns and welded girders form frames in both directions above the concourse. Each palm sends its local wind and seismic reactions to the steelwork through fixed and sliding bearings. The concrete passenger bridge supports the concourse below. Its piers belong to a separate structure.',
      matches: p => ['Steel main-roof column','Welded steel beam receiving palm ends','Steel transverse frame'].includes(p.name),
      evidenceIndex: 971,
      evidence: {title: 'Mimram et al., Montpellier railway station, sections 5.1–5.2', url: 'https://www.afgc.asso.fr/app/uploads/2017/10/pp837-856_Mimram_Bonera_Symposium_BFUP_2017_Montpellier_Railway_Station.pdf'}
    },
    6: {
      system: 'Longitudinal rigid frames with triangular column heads',
      reading: 'Find the triangular gusset between a precast column and the longitudinal roof beam. The fixed joints connect successive bays into a frame that resists sway along the building. Compare a completed corner with the temporary props in the erection photograph. The available drawings leave the transverse wind-resisting system unresolved.',
      matches: p => p.name==='Flared precast column head' || p.name==='Long beam on column capitals' ||
        (['Continuous precast column','Roof beam seat'].includes(p.name) && (Math.abs(p.center[1]+6)>.001 ||
          Math.abs((p.center[0]+15)/6-Math.round((p.center[0]+15)/6))<.001)),
      evidenceIndex: 35,
      evidence: {title: 'Kirkegaard and Hvejsel, IASS 2014, §2, and The Structural Basis of Architecture, fig. 4.24', url: 'https://vbn.aau.dk/ws/portalfiles/portal/209273882/PAP281kirkegaard_hvejsel_1_.pdf'}
    },
    7: {
      system: 'Folded transverse frames and a continuous longitudinal tie',
      reading: 'Across the hall, the folded roof and stanchions form one frame. The prestressed playing floor ties the legs together against outward thrust. Along the hall, diagonal plates at the knees and a continuous tension tie connect the stanchions into a second frame. Trace that tie across adjacent bays. The underground walls carry the separately founded podium.',
      matches: p => ['Folded perimeter stanchion face', 'Stanchion outer arris', 'Fold return at frame knee',
        'Frame knee / folded contact', 'Longitudinal tension tie joining corner diaphragms', 'Roof segment / inclined folded web',
        'Prestressed roof segment fold', 'Transverse roof segment contact', 'Prestressed playing-floor tension diaphragm'].includes(p.name),
      evidenceIndex: 1801,
      evidence: {title: 'Fürst and Laffranchi, Sports hall Mülimatt, figures 4 and 9', url: 'https://fib-ch.epfl.ch/Pubs/2014/3_buildings.pdf'}
    },
    8: {
      system: 'Central reinforced-concrete core in the exhibition cube',
      reading: 'Follow a gallery floor to the concrete walls at the central circulation band. The completed design transfers seismic forces to this core. The floor also bears on its walls. Compare the continuous bearing lines in the study with the doorways, stairs and wall returns in the second-floor plan. The articulated perimeter columns contribute little to bracing.',
      matches: p => p.name === 'Interior gallery support wall',
      evidenceIndex: 1201,
      evidence: {title: 'AFGC, completed J4 stability design, January 2014', url: 'https://www.afgc.asso.fr/app/uploads/2014/06/02-Grands-projets-Marseille.pdf'}
    },
    9: {
      system: 'Diagonal concrete lattices on the two long elevations',
      reading: 'Successive floors connect to the rising and falling precast poles. Their geometry limits deformation along the facades during an earthquake. Trace one diagonal through its floor node to a splayed foot. The available structural account does not assign the transverse seismic resistance to a specific wall.',
      matches: p => ['Tapering precast pole segment','Splayed concrete foot','Sculpted intersection of precast poles and floor beam'].includes(p.name),
      evidence: {title: 'Silvia Alvite, Cualidad material en la arquitectura orgánica', url: 'https://www.academia.edu/59287128/Cualidad_material_en_la_arquitectura_org%C3%A1nica_El_edificio_para_la_Facultad_de_Arquitectura_de_Mendoza_de_Enrico_Tedeschi'}
    },
    10: {
      system: 'Lateral system of the apartment bars unconfirmed',
      reading: 'Follow the corner lift walls across storeys, then inspect their junction with the gallery floor. The end plans show these walls and an adjacent open stair. The published tee-and-carrier axon explains vertical support. It gives no force diagram for the end walls or the podium.',
      matches: null,
      evidenceIndex: 1101,
      evidence: {title: 'FAR, Lion-Feuchtwanger-Straße 61', url: 'https://www.f-a-r.net/projects/155_lfs61/'}
    }
  });
})();
