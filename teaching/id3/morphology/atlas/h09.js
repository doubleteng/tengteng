(function () {
  window.ATLAS[9].hierarchy = {
    scope: "First elevated teaching floor, transverse bay at the long facades",
    note: "The precast floor units span directly to the transverse beams. At their ends the shaped concrete nodes carry gravity into the lattice feet. In Morphology a different path appears at the open stair. Its treads bear on two edge stringers, which carry them to the framed floor opening. The end seats are schematic.",
    source: "planta_primer_piso.jpg · PAG._24_-CORTES-.jpg · PAG._25_-FACHADAS-.jpg · Silvia Alvite, figs. 8–9",
    path: [
      {
        rank: 'S',
        label: "Precast floor units",
        why: "The floor units carry the teaching-floor load to the adjacent parallel transverse beams. Panel divisions are diagrammatic.",
        matches(o) {
          const [x,y,z] = o.center;
          return o.name==='Precast floor panel field' && x>6.1 && x<8.54 && z>3.05 && z<3.15;
        }
      },
      {
        rank: 'PH',
        label: "Transverse precast beams",
        why: "Each beam spans the teaching block to a support node at each long elevation. This span leaves the room free of intermediate columns.",
        matches(o) {
          const [x,y,z] = o.center;
          return o.name==='Transverse precast beam at lattice node' && x>6.09 && x<8.55 && z>2.8 && z<2.86;
        }
      },
      {
        rank: 'PV',
        label: "Lattice nodes and splayed feet",
        why: "The end nodes deliver the beam reactions into the inclined legs. Each pair of legs converges to the stem and spread footing directly beneath it.",
        matches(o) {
          const [x,y,z] = o.center;
          return (['Splayed concrete foot','Foot of the tapered facade post','Sloping shoulder of concrete footing','Footing cut below facade support'].includes(o.name) || (o.name==='Sculpted intersection of precast poles and floor beam' && z<3.3)) && x>6.09 && x<8.55;
        }
      }
    ]
  };
})();
