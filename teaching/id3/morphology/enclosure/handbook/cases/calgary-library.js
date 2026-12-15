const record={
 "title": "Calgary Central Library",
 "architect": "Snøhetta and DIALOG",
 "system": "Oversized unitized curtain wall with asymmetric hexagonal infill",
 "sources": [
  {
   "label": "Snøhetta + DIALOG · floor plans from level 0 to 4 and three sections",
   "url": "https://drive.google.com/drive/folders/1gingdnhjuaZcOEGqQyhlTaLl0PS23R7B"
  },
  {
   "label": "Project drawing · developed joints and infill",
   "url": "https://drive.google.com/open?id=137tc7SJJ-kS-XOnlgF1eSry0K3CtaNT4"
  },
  {
   "label": "Ferguson · fabricated units, curved frame and individual connections",
   "url": "https://ferguson.ca/projects/new-central-library/"
  },
  {
   "label": "CMLC · first unit lift, sizes and transport weights",
   "url": "https://www.calgarymlc.ca/articles/new-central-library-curtain-wall-installation-begins"
  },
  {
   "label": "Vitro · three glass lites and centre-lite specification",
   "url": "https://projects.vitroglazings.com/project-assets/files/879/Vitro-Calgary%20Central%20Library-Case%20Study-Concierge.pdf"
  },
  {
   "label": "Entuitive · 12 m clear-span curved LRT enclosure",
   "url": "https://www.entuitive.com/projects/calgary-new-central-library"
  },
  {
   "label": "Canam · erection images of five multistorey trusses",
   "url": "https://www.canam.com/en/project/calgary-central-library/"
  },
  {
   "label": "HUECK · Calgary project confirms Trigon Unit L",
   "url": "https://hueck.com/alu-sys/de/en/home/reference/elementfassade_bildungsbau/central_library_calgary_id_2336743f-037a-4b06-a32e-bf96256d6c44"
  },
  {
   "label": "HUECK unit suspension · paired plan and section, sheets 113–114",
   "url": "https://hueck.blaetterkatalog.de/app_documents/catalogs/Katalog_Trigon_Unit_L/pdf/complete.pdf#page=113"
  },
  {
   "label": "Street photograph · facade repeat and infill",
   "url": "https://www.travelgumbo.com/calgarys-central-library-where-gumbo-was-346/"
  },
  {
   "label": "Construction interview · 53 precast double tees and three-storey trusses",
   "url": "https://media.acm.s3.amazonaws.com/2016/ACM_160301TS.pdf#page=43"
  },
  {
   "label": "CMLC · three completed concrete cores",
   "url": "https://www.calgarymlc.ca/articles/another-major-milestone-reached-at-new-central-library-site"
  },
  {
   "label": "Engineering award · 55 m, 30 m and north cantilever",
   "url": "https://www.canadianconsultingengineer.com/wp-content/uploads/2019/10/CCE_OctNov-2019_Digital-Edition.pdf#page=34"
  }
 ]
};
const members={
 'Double tee flange':['Precast concrete','One of 53 flanges across the curved train enclosure. Each bears on two stems.'],
 'Precast stem':['Precast concrete','A rib under the tee flange spans the rail corridor between concrete walls.'],
 'Entrance truss chord':['Built-up steel','The curved entrance truss spans about 55 m and receives the secondary truss at an intermediate node.'],
 'Branch truss chord':['Structural steel','One end bears on the curved truss. The other delivers its reaction to a support roughly 30 m away.'],
 'Western red cedar batten':['Western red cedar','Bent strips follow the entrance canopy. The model reduces their number to show the backing ribs.'],
 'CNC backing rib':['Shaped timber backing','The rib holds the curvature of the cedar strips and transfers their weight to the hangers.'],
 'Slab edge anchor':['Steel · indicative','Fastens the angle to the edge of the structural floor. Anchor dimensions are illustrative.'],
 'Split aluminum perimeter frame':['Aluminum','Each factory frame ends at a stack joint and meets the next frame at a split jamb.'],
 'Aluminum infill receiver':['Aluminum','This lattice supports both insulated metal fields and insulating glass units.'],
 'Sliding wind tongue':['Metal · schematic','The T-shaped tongue slides vertically inside the guide. Its broad faces transfer inward and outward wind reactions.'],
 'Lateral restraint guide':['Metal · schematic','The open ends allow vertical movement. The guide restrains motion perpendicular to the facade.'],
 'Guide anchor':['Steel · schematic','Connects the wind guide to the floor or roof edge. Embedment is omitted.'],
 'Suspended wind post':['Steel · schematic','The lowest course has no slab at its sill. The post returns lateral reactions to the edge girder above.'],
 'Roof restraint rail':['Metal · schematic','Spans the two jambs at roof level below the sloping parapet.'],
 'Suspension cheek':['Metal · illustrative','Connects the back of the cassette frame to the adjustable seat.'],
 'Adjustable hanger seat':['Metal · illustrative','Receives the cassette hanger at the slab-edge angle. Individual connection shapes vary.']
};
export default {...record,compiled:true,denseCurtain:true,variants:[{id:'building',title:'Building and cassette'}],
 mountGroup:p=>p.name==='Split aluminum perimeter frame'?(p.unit.startsWith('Cassette ')?'Suspension ':'aux/')+p.unit:null,
 isMount:p=>/^(Suspension Cassette |aux\/ax\/)/.test(p.unit),
 installedDepth:r=>r.localBox.hi[2],
 explainMember({name}){const a=members[name];if(a)return {title:name,detail:a[0],use:a[1]};}
};
