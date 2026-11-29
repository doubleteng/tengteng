(() => {
  const hallBay=(o,lo,hi)=>/column chord|column lattice|roof.truss chord|roof lattice|Lattice knee chord|Support plinth|Original roof panel|block-end cross bracing|roof-plane wind bracing/i.test(o.name)
    && o.lo[0]>=lo-1.15 && o.hi[0]<=hi+1.15;
  window.ATLAS[21].sequence={unit:"m",stages:[
    {body:"A single bay uses two adjacent transverse lattice frames. Tubular chords separated by structural depth make the roof span the hall. Trace the triangles down each side into the trussed columns and identify the unoccupied service depth.",select:o=>hallBay(o,0,3.6)},
    {body:"Repeat the frame across four intervals. Compare panels spanning within a pair of upper chords with panels spanning to the neighbouring frame. Both rely on the same spacing. The whole-building view locates the cross-bracing at the ends of the three stability blocks.",select:o=>hallBay(o,-3.6,10.8)},
    {body:"Fit exhibition, art-school accommodation and dining along the long volume. Additional mezzanines occupy only part of its length. Service bands at the sides and a narrow basement keep much of the principal floor clear.",select:o=>/Mezzanine deck|Glazed end panel|roof skin cutaway/i.test(o.name)},
    {body:"Repeat the transverse frame to make 36 bays. Set back both glazed ends by one bay, so the last frame shades the glass and reveals the structural cross-section. Two movement joints separate three longitudinal blocks. Wind bracing recurs at each block end. The removable enclosure panels repeat at a finer scale."}
  ]};
})();
