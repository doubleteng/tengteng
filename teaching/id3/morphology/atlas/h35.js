window.ATLAS[35].hierarchy = {
  scope: "Roof garden over the commons · steel edge-truss branch",
  note: "Each zipper truss is a primary span across the commons. This exercise follows the reaction at the steel-supported end. Along that branch, the zipper trusses are secondary to the longitudinal steel transfer truss, which collects several end reactions. At the opposite end, each zipper truss bears directly on a glulam column.",
  source: "UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study.pdf, pp. 6–8 · Leers Weinzapfel, Zipper Truss Views, sheet A9.40",
  path: [
    {
      rank: "T",
      label: "Garden roof deck",
      why: "On either side of the skylight, the garden deck and its longitudinal infill timbers deliver load to the adjacent transverse zipper trusses.",
      matches: o => (o.name==='Roof garden deck strip' && Math.abs((o.lo[1]+o.hi[1])/2)<.1) || o.name==='Longitudinal garden infill timber · field 4'
    },
    {
      rank: "S",
      label: "Transverse zipper trusses",
      why: "The upper glulam chords, timber compression struts, steel tension rods and node work together across the commons. At the selected end they deliver a reaction to the steel edge truss.",
      matches: o => (o.name==='Glulam zipper top chord' && Math.abs(Math.abs(o.center[1])-1.8288)<.03)
        || (/Timber compression strut|Steel tension rod|Steel convergence node|Cast strut socket/.test(o.name) && o.name.endsWith('field 4'))
    },
    {
      rank: "PH",
      label: "Longitudinal steel edge truss",
      why: "The edge truss collects reactions from the transverse trusses and spans along the edge to the supporting column line.",
      matches: o => /Steel edge truss|Steel truss web/.test(o.name)
    },
    {
      rank: "PV",
      label: "Edge-support columns",
      why: "The steel edge truss carries the roof reactions along the north side to its end bearings. The post at the northeast corner is visible in the university construction panorama.",
      matches: o => o.name==='Glulam post beneath steel-truss end'
    }
  ]
};
