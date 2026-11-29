window.ATLAS[37].hierarchy = {
  scope: "Raised office floor · interior field between the two X façades",
  note: "The corrugated floor deck runs across the transverse timber beam lines. At the façades, the crossbeams meet the inclined pillars at floor height. The edge rails and bolted joints tie the repeated fields together.",
  source: "Escantillon_E1.jpg · Corte_AA.jpg · Elevacion_Norte.jpg",
  path: [
    {
      rank: "S",
      label: "Composite floor on profiled deck",
      why: "The section shows lightweight concrete fill over profiled floor decking. Load crosses the spacing between transverse beam lines. The model combines the layers into a strip.",
      matches: o => o.name==='Office floor strip' && o.lo[0]>=-.001 && o.hi[0]<=30/9+.001
    },
    {
      rank: "PH",
      label: "Transverse floor beam and edge bearings",
      why: "The transverse floor beam spans the room. Its ends meet the two longitudinal edge beams against the inside faces of the X frames. Follow the reaction across this joint to the crossed pillars.",
      matches: o => ['Cross beam at X intersection','Office floor edge beam'].includes(o.name) && o.center[0]>=-.001 && o.center[0]<=30/9+.001
    },
    {
      rank: "PV",
      label: "Crossed pine pillars",
      why: "The pair of diagonals in each façade carries the floor reaction down to the two splayed feet. An inclined pillar can serve as a primary gravity support.",
      matches: o => /laminated pine pillar/.test(o.name) && o.center[0]>=-.001 && o.center[0]<=30/9+.001
    }
  ]
};
