window.ATLAS[40].hierarchy = {
  scope: "First raised floor · office bay away from the stair opening",
  note: "Precast concrete tiles bear on transverse timber joists. The roof uses wood sheathing. The joists meet horizontal members of the bolted, load-bearing façade lattice. The inclined members also brace the building. This cut follows them down from the first-floor connection.",
  source: "Corte-Transversal.jpg · Corte-Longitudinal.jpg · Sistemas constructivos en madera para edificios de mediana altura, BIP detail, p. 54",
  path: [
    {
      rank: "T",
      label: "Precast floor tiles",
      why: "The published section identifies approximately 20 in square concrete tiles over the timber joists. The model aggregates many tiles into a floor strip.",
      matches: o => o.name==='Occupied floor or roof strip' && Math.abs(o.center[2]-3.45)<.02 && Math.abs(o.center[0])<.1
    },
    {
      rank: "S",
      label: "Transverse glulam joists",
      why: "Closely spaced timber joists collect tile loads and carry them across the width of the narrow office floor.",
      matches: o => o.name==='Cross-floor timber member' && Math.abs(o.center[2]-3.25)<.02 && Math.abs(o.center[0])<.85
    },
    {
      rank: "PH",
      label: "Longitudinal façade beams",
      why: "The joist ends meet the inner longitudinal beam. Through-bolts unite it with the two diagonal layers and a separate beam sandwiched between them.",
      matches: o => ['Longitudinal façade beam','Outer longitudinal lattice beam'].includes(o.name) && Math.abs(o.center[2]-3.25)<.02 && Math.abs(o.center[0])<.06
    },
    {
      rank: "PV",
      label: "Inclined façade-lattice members",
      why: "The two perimeter lattices act as bearing walls. Bolted pine diagonals connect the floor-level nodes to the lower bearings.",
      matches: o => window.ATLAS[40].isBayBearing(o),
      clip:[{view:'Top',cut:3.45}]
    }
  ]
};
