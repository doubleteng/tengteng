const record={
 "title": "Erie Elementary Charter School Addition",
 "architect": "John Ronan Architects",
 "system": "Polished precast concrete, low-e glazing and court screens",
 "sources": [
  {
   "label": "John Ronan Architects · project and construction",
   "url": "https://www.jrarch.com/erie-elementary-charter-school-10"
  },
  {
   "label": "Architect · long street elevation",
   "url": "https://drive.google.com/file/d/16ZcnHCBY5Jo8ngqLqgfjisgC1LO7L_ej/view"
  },
  {
   "label": "Architect · precast wall sections",
   "url": "https://drive.google.com/file/d/1_JsWdYbri-jz41FAgxBIkA1HHL7WfdDd/view"
  },
  {
   "label": "Architect · longitudinal section",
   "url": "https://drive.google.com/file/d/1O0ipmx_f1DI4EWIM-_Sv073Lmhr3UR-a/view"
  },
  {
   "label": "Architect · third floor and gym plan",
   "url": "https://drive.google.com/file/d/1O-i-MaSEaXI8p95E9RsgS4nhmdTE8kki/view"
  },
  {
   "label": "Architect · front elevation",
   "url": "https://drive.google.com/file/d/1O_O-ShQ6FcdZaWsh-cUE1pKguHc_sakC/view"
  },
  {
   "label": "Architect · rear elevation",
   "url": "https://drive.google.com/file/d/10qwXDR6xLVffibPfgZAER0En4jN37ru0/view"
  },
  {
   "label": "Construction photograph · T-joint",
   "url": "https://drive.google.com/file/d/11hvQy3XmfY6yEgh4dTa_BASz68BWEUcw/view"
  },
  {
   "label": "Architectural Record · structural framing and windows",
   "url": "https://www.architecturalrecord.com/articles/7286-erie-elementary-charter-school"
  },
  {
   "label": "Architect · second floor over entry",
   "url": "https://drive.google.com/file/d/1mjzsiUbFzWvAy-x6qRvQnKTIe52aF1gk/view"
  },
  {
   "label": "Architect · ground-floor plan",
   "url": "https://drive.google.com/file/d/1I1ux3hHGZTBxk4BT7XIi1ojCp4TxHAtH/view"
  },
  {
   "label": "Photograph · gym roof framing",
   "url": "https://drive.google.com/file/d/19GHSHmwRJnZm1UC11_elzTXJ3gHxIIHq/view"
  },
  {
   "label": "Architect · roof court and side-room roofs",
   "url": "https://drive.google.com/file/d/1111dBlrBj-mnBmwJVTrCdcup_T4fttIi/view"
  }
 ]
};
const notes={
 'Panel bearing pad':'The two pads sit within the concrete overlap below the panel. Their locations and sizes are schematic.',
 'Sill bearing pad':'The recessed sill bears on the concrete below at two modelled points.',
 'Lateral tie':'A proposed restraint connects the panel back plate to the steel frame.',
 'Facade restraint rail':'This secondary steel member illustrates a possible tie-back line. Its section and elevation are inferred.',
 'Frame fixing clip':'The paired clips transfer pressure from the jambs to a steel rail in this study.',
 'Panel restraint plate':'The plate marks a proposed connection at the back of the precast unit. Embedded anchors are undocumented.'
};
export default {...record,compiled:true,stackedPrecast:true,
 explainMember({name}){if(notes[name])return {title:name,detail:'Illustrative connection',use:notes[name]};},
 installedDepth:r=>r.localBox.hi[2]
};
