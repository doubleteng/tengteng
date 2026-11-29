window.ATLAS[36].hierarchy = {
  scope: "Upper teaching floor · east wing, beside the central commons",
  note: "The NLT boards form a floor panel spanning directly between primary hybrid trusses. This wing therefore has two horizontal tiers. In the building view the separate solar modules and their intermediate rails add a tertiary-to-secondary transfer above the canopy carriers. The photographed lateral cross-braces are on the classroom side of the commons.",
  source: "20181206_153455_2.jpg · queen-post-trusses-edited.jpg · 161129-atrium_framing_sectionSM3_800_383.jpg",
  path: [
    {
      rank: "S",
      label: "Nail-laminated timber floor",
      why: "The edge-nailed boards act together as a single panel. Its ends sit directly on two primary hybrid beams. This direct bearing makes the NLT secondary in the teaching floor.",
      matches: o => o.name==='Magnified exposed NLT board sample'
    },
    {
      rank: "PH",
      label: "Hybrid queen-post beams",
      why: "The timber top member, two steel posts and continuous tension tie form one spanning unit. Each unit bears at its two ends.",
      matches: o => ['Teaching wing · glulam queen-post beam','Steel queen post','Steel tension tie','Steel tie saddle'].includes(o.name)
        && o.center[0]>4.4 && o.center[2]<3.8 && (Math.abs(o.center[1])<.1 || Math.abs(o.center[1]+3.17)<.12)
    },
    {
      rank: "PV",
      label: "East-wing glulam posts",
      why: "Four posts define the two beam lines around this panel and carry the end reactions to the concrete base.",
      matches: o => o.name==='Glulam post' && o.center[0]>4.4 && (Math.abs(o.center[1])<.1 || Math.abs(o.center[1]+3.17)<.12)
    }
  ]
};
