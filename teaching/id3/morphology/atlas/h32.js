(function () {
  const strip=o => window.ATLAS[32].sequence.stages[0].select(o);
  window.ATLAS[32].hierarchy = {
    scope: "Planted roof · first interior strip on the approach to the commons",
    note: "Blackwell identifies three stacked framing layers. The trace starts at the uppermost timber members beneath the planted build-up and ends at the splayed columns. The green roof adds gravity load to that upper tier. The members in the model show the relationships at approximate spacings.",
    source: "Blackwell Structural Engineers, Scarborough Civic Centre Library. Celebrating Excellence in Wood Architecture, p. 74. Studio 2A_EXPLODED_AXON.jpg.",
    path: [
      { rank: 'T', label: "Upper timber framing",
        why: "The framing immediately beneath the roof decking spans between transverse members. The overhanging ends allow the upper roof edge to project.",
        matches: o => strip(o) && o.name.startsWith("Upper timber framing") },
      { rank: 'S', label: "Transverse glulam roof members",
        why: "The transverse pieces collect loads from the top layer and bear on the lower girders.",
        matches: o => strip(o) && o.name.startsWith("Overlapping transverse roof member") },
      { rank: 'PH', label: "Lower glulam girders",
        why: "The lower longitudinal members span between column clusters and receive the transverse framing at its crossings.",
        matches: o => strip(o) && o.name.startsWith("Longitudinal glulam girder") },
      { rank: 'PV', label: "Splayed spruce column clusters",
        why: "Inclined legs carry the girder reactions down to their feet. A shared cluster can also receive a different roof on the adjoining side.",
        matches: o => strip(o) && o.role==="support" }
    ]
  };
})();
