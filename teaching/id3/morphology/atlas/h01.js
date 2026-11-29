window.ATLAS[1].hierarchy = {
  scope: "One transverse roof strip inside the production hall",
  note: "One precast Pi unit spans the hall. Within that casting the thin flange delivers load across its short span to the two ribs. Those ribs run perpendicular to the flange span and take the roof reactions to the bearing walls.",
  source: "section.jpg · thermal 1.jpg · TU Darmstadt ETA project brochure, §4.1, fig. 1",
  path: [
    {
      rank: "S",
      label: "Roof flange between the paired ribs",
      why: "Follow the short span across the flange. Load from this surface reaches the two ribs cast into its underside.",
      matches: o=>o.name==='Pi roof flange'&&Math.abs(o.center[0]-6)<1.49
    },
    {
      rank: "PH",
      label: "Two transverse ribs of the same casting",
      why: "Turn along the ribs. They carry the flange reactions across the hall to the long sidewalls.",
      matches: o=>o.name==='Transverse Pi roof rib'&&Math.abs(o.center[0]-6)<1.49
    },
    {
      rank: "PV",
      label: "Two ribbed precast bearing walls",
      why: "At the two eaves, wall flanges and ribs receive the roof reactions and carry them to the long strip foundations.",
      matches: o=>['Pi wall rib','Structural wall flange','Wall-to-roof bearing zone','Long wall footing'].includes(o.name)&&Math.abs(o.center[0]-6)<1.49
    }
  ]
};

