window.ATLAS[5].hierarchy = {
  scope: "A type 5 palm in the centre of the main canopy",
  note: "At an aperture the glass spans locally to the concrete rim. The shell wings, rib, ridge diaphragm and end joists form one precast palm. Its four bearing pads transfer load to the steel girders. Loads on the solid part of the shell begin directly at the palm.",
  source: "Mimram, Bonera, Barrau and Mazzacane, figs. 3–6 and 10. Studio assembly photograph, plate 19.",
  path: [
    {rank: "T", label: "Rooflight glass in the shell openings", why: "Each small pane bridges one opening. Follow its edge to the surrounding concrete, which receives the local reaction.", matches: o => o.name==='Individual rooflights seated in the UHPC openings / field 3, palm 12'},
    {rank: "S", label: "One precast UHPC palm", why: "The perforated concrete wing, central rib and end joists work as one casting. The complete palm carries its own load and the glass reactions to four bearings.", matches: o => o.name.endsWith('/ field 3, palm 12')&&o.finish!=='glass'&&['plate','secondary'].includes(o.role)},
    {rank: "PH", label: "Receiving beams and four seats", why: "The pair of main steel beams and their seats take the reactions from the end joists.", matches: o => o.name==='Welded steel beam receiving palm ends'&&o.lo[0]<9&&Math.abs(Math.abs(o.center[1])-9.7175)<.1||['Steel bearing seat / field 3, palm 12','Four-point palm bearing / field 3, palm 12'].includes(o.name),clip:[{view:'Right',cut:9}]},
    {rank: "PV", label: "Steel roof columns", why: "Columns carry the receiving beams down to the concrete concourse structure.", matches: o => o.name==='Steel main-roof column'&&o.center[0]<9.2&&Math.abs(Math.abs(o.center[1])-9.7175)<.40}
  ]
};
