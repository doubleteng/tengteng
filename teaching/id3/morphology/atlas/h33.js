(function () {
  const nearFrame=o=>Math.abs(Math.abs(o.center[0])-.825)<.05;
  window.ATLAS[33].hierarchy = {
    scope: "Main sports hall · one 1.65 m roof strip",
    note: "WaltGalmarini identifies planar timber panels as the secondary structure and straight glulam beams as primary. The spacing between axes here is 1.65 m, while the main beam crosses the 28.80 m clear court. The side-wing composite floor is a separate assembly.",
    source: "WaltGalmarini, RSA Regional Sports Facility Sargans. Blumer Lehmann, Timber-gym-for-sports-centre-sargans. Studio 4-Section.jpg.",
    path: [
      { rank: 'S', label: "Roof panel between the frames",
        why: "The timber roof panel spans the short 1.65 m distance between adjacent frame lines.",
        matches: o => o.name==="Flat main-hall roof" && Math.abs(o.center[0])<.04 },
      { rank: 'PH', label: "Main hall glulam beams",
        why: "Two transverse beams receive the panel and carry gravity across the 28.80 m clear span to the court edges.",
        matches: o => o.name==="Main hall glulam roof beam" && nearFrame(o) },
      { rank: 'PV', label: "Glulam columns at the court edges",
        why: "Both tall frame uprights deliver their beam-end reactions to the concrete substructure.",
        matches: o => o.name==="Spruce glulam upright in repeating frame" && nearFrame(o) && Math.abs(Math.abs(o.center[1])-14.8)<.05 }
    ]
  };
})();
