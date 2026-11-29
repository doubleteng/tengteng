window.ATLAS[42].hierarchy = {
  scope: "Main event hall roof · one purlin field on the east half",
  note: "The roof surface spans to longitudinal purlins. Transverse timber trusses collect the purlin reactions and span the 147 ft hall. Their chords and webs function together as the primary horizontal assembly.",
  source: "AGORDO~1.PDF, p. 7 · RHYTHM~1.PDF, interior photographs, pp. 13–18 · ArchAlp, Agordo project, p. 160",
  path: [
    {
      rank: "T",
      label: "Folded roof deck",
      why: "One interior roof patch carries gravity load to the parallel purlins. The selected patch covers the east half of the main hall. The lower service wing occupies a separate roof bay beyond the truss bearing.",
      matches: o => o.name==='Faceted roof strip' && o.center[0]>0 && o.center[0]<22.4 && Math.abs(o.center[1]-3.2)<.01
    },
    {
      rank: "S",
      label: "Longitudinal roof purlins",
      why: "Purlins span between the adjacent transverse trusses, perpendicular to the main 147 ft span.",
      matches: o => o.name==='Longitudinal roof purlin' && o.center[0]>-.01 && o.center[0]<22.41 && Math.abs(o.center[1]-3.2)<.01
    },
    {
      rank: "PH",
      label: "Full-span glulam trusses",
      why: "The top and bottom chords and timber webs form a single spanning assembly. It collects multiple purlin reactions and bears on columns at the two long sides.",
      matches: o => /Long-span truss|Timber truss web|End post above inclined bearing/.test(o.name) && o.center[1]>-.01 && o.center[1]<6.41
    },
    {
      rank: "PV",
      label: "Alternating glulam bearings",
      why: "One truss lands directly on uprights. At the next grid line the end post delivers its reaction to two inclined timbers. Their feet sit on the preceding and following column lines. The hall floor stays open between them.",
      matches: o => ['Laminated timber perimeter column','Inclined glulam truss bearing'].includes(o.name) && o.center[1]>-.01 && o.center[1]<9.61
    }
  ]
};
