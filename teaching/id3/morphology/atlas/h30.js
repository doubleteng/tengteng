(function () {
  const atRib=o => / · rib (12|13)$/.test(o.name);
  window.ATLAS[30].hierarchy = {
    scope: "Library hall roof · interval between ribs 12 and 13",
    note: "The architect distinguishes structural ribs, technical infrastructure and fitted furniture. Here the gravity trace follows the roof across the rib interval and down its supporting glulam. Shelves and reading ledges are analysed in the furniture chapter.",
    source: "Helen & Hard drawings, “Diagrams: Rib Principles” and “Detail Section: Rib”. Studio wall.section.detail.jpg and lodge.axon.jpg.",
    path: [
      { rank: 'T', label: "Roof battens carrying the sheet and outer boards",
        why: "The batten layer distributes the weight of the exterior pine boards and corrugated roofing to the rafters. Its tributary area appears as a continuous plane at this scale.",
        matches: o => o.name === "Roof battens between rafters · interval 12" },
      { rank: 'S', label: "Approximately 11 13/16-inch rafters between the ribs",
        why: "These members carry roof loads across the short bay to the two glulam ribs. Their depth is dimensioned in the architect’s roof detail.",
        matches: o => o.name === "Roof rafter seated on glulam · interval 12" },
      { rank: 'PH', label: "Sloping glulam rib beams",
        why: "Each roof beam spans the open hall. The change of roof pitch does not introduce a separate structural tier.",
        matches: o => atRib(o) && o.name.startsWith("Sloping glulam rib,") },
      { rank: 'PV', label: "Glulam rib uprights",
        why: "The transverse bending span terminates at the upright portions of the rib, carrying the gravity reactions to the floor and foundation line.",
        matches: o => atRib(o) && o.name.startsWith("Glulam rib") && o.role==="support" }
    ]
  };
})();
