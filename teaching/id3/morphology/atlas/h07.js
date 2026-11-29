window.ATLAS[7].hierarchy = {
  scope: "One centre frame over the paired sports halls",
  note: "Each roof segment is itself a folded structural plate. Three segments form the horizontal span between the stanchions. The visible acoustic soffit hangs from that frame. The playing floor ties the stanchions against outward thrust.",
  source: "Swiss Arc project description, p. 1 · Fürst & Laffranchi, Sports hall Mülimatt · MullimattProposal_Page_04.jpg",
  path: [
    {
      rank: "PH",
      label: "Folded, prestressed roof frame member",
      why: "The three inclined-web roof segments work together across the 52.6 m span. The folded knees turn the roof reactions into the two perimeter stanchions.",
      matches: o=>Math.abs(o.center[0])<1.07&&['Roof segment / inclined folded web','Prestressed roof segment fold','Transverse roof segment contact','Fold return at frame knee'].includes(o.name)
    },
    {
      rank: "PV",
      label: "Paired folded perimeter stanchions",
      why: "The uprights receive the roof at both knees and take vertical reactions to the foundation beams and piles. A separate force path closes the horizontal thrust through the prestressed floor.",
      matches: o=>Math.abs(o.center[0])<1.07&&['Folded perimeter stanchion face','Stanchion outer arris','Stanchion-foot contact zone'].includes(o.name)
    }
  ]
};

