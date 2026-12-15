const record={
 "title": "Bruce Springsteen Center for American Music",
 "architect": "COOKFOX Architects",
 "system": "Boardwalk elevation · weathering-steel rainscreen, solar screens and entrance glazing",
 "sources": [
  {
   "label": "COOKFOX · both floor plans, north–south section and building dimensions",
   "url": "https://www.archdaily.com/1183556/bruce-springsteen-center-for-american-music-cookfox"
  },
  {
   "label": "DeSimone · steel / mass timber structure and 21 knife plates",
   "url": "https://a.storyblok.com/f/286912221026844/x/aae01aac87/springsteen_desimone-fact-sheet.pdf#page=1"
  },
  {
   "label": "Dissimilar Metal Design · flat panels, angled panels and plate fins",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  },
  {
   "label": "Innovation Glass · theater façade, glazing thickness and VS1-A100 system",
   "url": "https://innovationglass-v2.squarespace.com/vs1-projects/bruce-springsteen-center-for-american-music"
  },
  {
   "label": "Course photographs · adjacent sheet edges and timber / steel junction",
   "url": "https://drive.google.com/drive/folders/1gcvzFNJa71-CHsDHRLfbZnvnlgNcGQT8"
  }
 ],
 "additionalEvidence": [
  {
   "key": "entry",
   "title": "Boardwalk entrance · glazing and shading blades",
   "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-001-1024x768.webp",
   "kind": "Completed elevation photograph",
   "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  },
  {
   "key": "gallery",
   "title": "Archive end and main entrance",
   "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-005-768x576.webp",
   "kind": "Completed elevation photograph",
   "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  },
  {
   "key": "theater",
   "title": "Entrance and theater frontage",
   "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-002-768x512.webp",
   "kind": "Completed elevation photograph",
   "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  },
  {
   "key": "edge",
   "title": "Inclined sheets at the corner",
   "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-015-768x576.webp",
   "kind": "Completed elevation photograph",
   "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  }
 ],
 "initialRefs": [
  "3",
  "gallery",
  "entry",
  "edge",
  "1",
  "3"
 ]
};
const notes={
 'Steel knife plate':['Structural steel','One of 21 plates spanning from stage level to the roof header. The plates stabilize the glass wall against wind.'],
 'Glulam transfer block':['Glued laminated timber · inferred seat','Carries the upper post through the floor depth to both girders. The concealed seat geometry is schematic.'],
 'Acoustic glass leaf':['Acoustic insulating glass','The complete unit is 2⅜ in thick. Its internal ply thicknesses are illustrative.'],
 'Weathering steel sheet':['Weathering steel','The face and both edge returns form one sheet. Its gauge and fixings are estimated.'],
 'Girder bearing cap':['Illustrative steel bearing','Spreads reactions from both glulam girders to the post. Plate dimensions are schematic.'],
 'Sheet fixing':['Indicative metal fixing','Connects the returned sheet edge to the horizontal course rail.'],
 'Rail cleat':['Indicative steel bracket','Crosses the insulation between the rail and the supporting stud.'],
 'Stage glazing carrier':['VS1-A100 · simplified profile','Supports the glass edges at a vertical joint without an intermediate transom.']
};
export default {...record,compiled:true,installedDepth:r=>r.localBox.hi[2],
 explainMember({name}){const info=notes[name];if(info)return {title:name,detail:info[0],use:info[1]};}
};
