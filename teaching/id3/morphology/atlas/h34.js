(function () {
  const bay=o=>window.AtlasGeometry.visibleInStage(window.ATLAS[34],o,0);
  window.ATLAS[34].hierarchy = {
    scope: "Typical elevated classroom floor · 10 × 32 ft bay",
    note: "The CLT panel and its concrete topping transfer gravity to the transverse glulam beams. The published perimeter detail omits a separate girder. Concrete shear walls belong to the lateral path, which is outside this gravity trace.",
    source: "WoodWorks, OSU–Cascades Edward J. Ray Hall, “Requirements for Flexibility and Adaptability”, pp. 3–4. Studio transverse section and structural case study.",
    path: [
      { rank: 'S', label: "Three-ply CLT floor strip",
        why: "The CLT panel spans 10 ft between parallel glulam beams. Topping adds floor mass and contributes to diaphragm action.",
        matches: o => bay(o) && o.name==="Three-ply CLT floor or roof strip" },
      { rank: 'PH', label: "Glulam classroom beams",
        why: "The beams span about 32 ft from exterior to corridor support. Their direction is perpendicular to the CLT panel span.",
        matches: o => bay(o) && o.name==="Glulam beam across teaching room" },
      { rank: 'PV', label: "Exterior and corridor columns",
        why: "The glulam columns directly below the beam ends take the reactions into the next level of the stack.",
        matches: o => bay(o) && o.name==="Glulam column, stacked grid" }
    ]
  };
})();
