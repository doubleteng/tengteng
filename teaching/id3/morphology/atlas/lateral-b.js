(() => {
  const systems=window.ATLAS_LATERAL ||= {};
  Object.assign(systems,{
    11:{
      system:"Lateral system unconfirmed",
      reading:"The four stair and lift groups interrupt the office plates around the courtyard. Compare their walls in successive plans. The architectural section does not establish which walls resist wind or how the floors connect to them.",
      matches:null,evidenceIndex:901,
      evidence:{title:"caspar., La Tête courtyard offices and floor plans",url:"https://www.studiocaspar.com/projekt/la-tete-duesseldorf/"}
    },
    12:{
      system:"Vertically coupled precast structural wall panels",
      reading:"Find a stack of solid perimeter panels beside a glazed opening. Mechanical couplers join the heavy reinforcement from panel to panel. Cast-in-place ring beams tie the panels together at floor level. The precaster describes the resulting vertical assembly as acting like a shear wall.",
      matches:p=>['Load-bearing precast wall panel','West end bearing panels of the teaching return',
        'Continuous cast-in-place perimeter beam, analysis strip','Return-wing perimeter beam',
        'Perimeter beam closing the return wing','Precast roof strips below roof landscape','Roof garden deck'].includes(p.name),
      evidence:{title:"PCI Gulf South, wall reinforcement and vertical couplers",url:"https://www.pcigulfsouth.org/glassell-school-of-art"}
    },
    13:{
      system:"Lateral system unconfirmed",
      reading:"Follow the lift walls through the operations building. The plans locate the shaft next to reception and a second shaft at the pavilion. They show the spacing of the columns and exterior sun fins. The construction account leaves the wind-load distribution between walls and frames unresolved.",
      matches:null,
      evidence:{title:"Baumschlager Eberle Architekten, Huy Hoang Lock Factory",url:"https://www.archdaily.com/1025799/huy-hoang-lock-factory-baumschlager-eberle-architekten"}
    },
    14:{
      system:"Coupled concrete shear walls and inclined blade columns",
      reading:"At the southern deck, trace an inclined blade from foot to head. The blade columns carry gravity loads and help resist horizontal loads. In Morphology, find the continuous walls around the parking lift bank. The engineer documents a coupled shear-wall system. The plans locate these shaft walls but leave the coupling beams and force distribution unresolved.",
      matches:p=>['Parking lift bank shaft wall','Parking lift bank transverse shaft wall','Plan-traced concrete blade','Plan-traced upper blade to roof'].includes(p.name),
      evidenceIndex:1903,
      evidence:{title:"UBS Engineering, 1111 Lincoln Road",url:"https://www.ubseng.com/projects/1111-lincoln-road"}
    },
    15:{
      system:"Lateral system unconfirmed",
      reading:"Trace the long rear wall and the shorter walls across the central service block. The plan and section establish their positions and show where the floor bears. They do not resolve the lateral connections between the cast units, topping and core.",
      matches:null,evidenceIndex:1101
    },
    16:{
      system:"Overall lateral system unconfirmed",
      reading:"Locate the diagonal webs between the two chords of the upper bar. The erection photograph and exploded axon locate these deep longitudinal trusses above the gateway. The inclined columns below carry the bridge. The composite stair shroud transfers wind on its own surface into the landing rings and supports. The building-wide stability system and the lateral role of any core walls remain unverified.",
      matches:null,evidenceIndex:902,
      evidence:{title:"LTU Magazine, Summer 2015, erection photograph",url:"https://ltu-capture-cms.s3.us-east-2.amazonaws.com/external_attach/MAGs%20and%20INNO/LTU%20Magazine%20PDF/Summer%202015.pdf#page=59"}
    },
    17:{
      system:"Longitudinal façade ties and braced gable frames",
      reading:"In the long elevation, follow the thin diagonal rods to their common plate. Turn to the end elevation to see the separate crosses in the gable frame. The heavy outer tubes have a cast crossing. The outboard planes link back to the floor structure.",
      matches:p=>/Façade diagonal|Façade rod crossing|Gable cross brace|Gable brace cast crossing|Link to floor diaphragm/.test(p.name),
      evidenceIndex:1101,
      evidence:{title:"Fondazione Renzo Piano, Arup gable bracing, 25 September 1972",url:"https://www.fondazionerenzopiano.org/en/project/centre-georges-pompidou/"}
    },
    18:{
      system:"Transverse rigid steel portals",
      reading:"Read the gable as one frame. Follow a rafter through its deep knee into the column and down to its base. This continuity lets the frame resist forces across the hall. The available drawing identifies the purlins and girts but does not locate the longitudinal stability bays.",
      matches:p=>/Steel portal (column|rafter)|Portal knee stiffener/.test(p.name),
      evidence:{title:"Jensen Architects, steel-frame component axon",url:"https://jensen-architects.com/work/healdsburg-shed"}
    },
    19:{
      system:"Concrete elevator walls and steel braced bays",
      reading:"Follow the gallery floor to the highlighted concrete lift walls and trace them to grade. Fast + Epp also identifies steel braced bays. Their exact positions are unresolved in these plans. The photograph shows diagonal edge steel above the plaza, but does not identify that facade as a lateral brace bay.",
      matches:p=>p.name==="Concrete elevator-shaft wall",evidenceIndex:901,
      evidence:{title:"Fast + Epp, Polygon Gallery",url:"https://www.fastepp.com/portfolio/polygon-gallery/"}
    },
    20:{
      system:"Perimeter wall trusses and local steel shear panels",
      reading:"Follow the perimeter truss through the projecting corner. The truss carries both lateral loads and setback reactions. The steel core also contains bracing. Between Levels 4 and 5, two bays are too narrow for diagonals and use steel shear plates. The paired photo and section locate the storey. Neither publication identifies their plan positions.",
      matches:p=>/Hollow-section diagonal|Corner-return truss diagonal|Perimeter truss chord|Intermediate perimeter floor chord|Front or rear edge chord|Storey-deep truss post/.test(p.name) && !(p.name==="Front or rear edge chord" && p.center[2]<.01),evidenceIndex:1801,
      evidence:{title:"Guy Nordenson and Associates, original Bowery building",url:"https://www.nordenson.com/archive/new-museum-of-contemporary-art"}
    },
    21:{
      system:"Prismatic transverse frames and braced longitudinal blocks",
      reading:"Across the hall, the roof truss and two lattice columns act as one frame. Tension and compression in the chords carry bending through the knee. Along the hall, separate diagonals connect neighbouring frames at the ends of the braced blocks. Follow a bolted cross to its tabs on the chords.",
      matches:p=>/Bolted block-end cross bracing|Roof-plane wind bracing|Lattice knee chord|tubular column chord|Column lattice diagonal|roof-truss chord|Tubular roof lattice web/.test(p.name),evidenceIndex:1301,
      evidence:{title:"Canadian Institute of Steel Construction, Sainsbury Centre bracing details",url:"https://www.tboake.com/SSEF1/sainsbury2.shtml"}
    }
  });
})();
