// Geometry is compiled from scripts/id3-enclosure/alexander.py.
// The clip and channel interlock with adjacent layers. Read their
// outer faces in the installed wall, independent of animation groups.
const notes = new Map([
 ['Folded metal strip', ['7 ft 4 in stock · 8 in projection', 'The strip ends interleave with the next bay. Varying the lap accommodates different bay widths. The model uses an illustrative sheet thickness of 0.76 mm.']],
 ['Roof screen flashing', ['7 ft 4 in stock · 8 in projection', 'Clips carry the folded steel to rails on the sloping frame. The screen shades the terrace. The roof below keeps water out.']],
 ['Steel stiffening clip', ['Steel · schematic connection', 'The clip holds the fold against a steel rail or channel. Clip dimensions and fixing details are illustrative.']],
 ['Steel through channel', ['178 mm depth in this model', 'The channel crosses the exterior insulation. Screws connect its back flange to the supporting wall. The channel depth is an assumption.']],
 ['Channel screw', ['Steel · schematic fastener', 'The screw passes through the back flange into a stud or concrete support. The project fixing size and embedment remain unverified.']],
 ['Exterior air and water barrier', ['Membrane · location assumed', 'The model places this layer behind the open joints and outside the mineral wool. Its 1 mm thickness makes the membrane visible.']],
 ['Exterior mineral wool', ['102 mm in this model', 'The insulation runs over the sheathing. The steel channels interrupt it locally. The insulation thickness is illustrative.']],
 ['Sheathing board', ['13 mm in this model', 'The board covers the exterior face of the studs behind the mineral wool. Its thickness is illustrative.']],
 ['Concrete transfer beam', ['Concrete · section estimated', 'The beam projects below the floor and bears on the concrete columns. Photographs show the downstand. The model assumes a width of 548 mm and a drop of 885 mm.']],
 ['Column footing', ['Illustrative foundation', 'This spread footing shows one possible way to distribute the column reaction to soil. The actual foundation type and dimensions remain unverified.']],
 ['Foundation tie', ['Illustrative restraint', 'A leaning column produces a horizontal reaction. This tie shows one possible restraint at the base. The structural drawings would be needed to confirm it.']],
 ['Foundation pedestal', ['Illustrative foundation', 'The pedestal transfers the column reaction to the assumed footing. Its dimensions and reinforcement are unverified.']],
 ['Bridge bearing seat', ['Steel · schematic bearing', 'The seat carries the landing reaction into the building. Its plate dimensions and anchorage are illustrative.']]
]);
export default {
 installedDepth:r=>r.localBox.hi[2],
 explainMember(p){
   const note=notes.get(p.name);
   if(note)return {title:p.name,detail:note[0],use:note[1]};
 },
 "compiled":true,
 "title": "90/100 Alexander",
 "architect": "5468796 Architecture",
 "system": "Finger-jointed brake-formed metal",
 "sources": [
  {
   "label": "Model dimensions, drawing scales and assumptions",
   "url": "https://github.com/doubleteng/tengteng/blob/main/scripts/id3-enclosure/alexander.md"
  },
  {
   "label": "5468796 · project and street elevations",
   "url": "https://5468796.ca/about/?pro_no=0258"
  },
  {
   "label": "Architect’s cladding schematic · A–H",
   "url": "https://drive.google.com/open?id=1otvjrTcL1TItTiS76k-9BiKLmc1Whv-s"
  },
  {
   "label": "Project plans, sections and roof plan",
   "url": "https://drive.google.com/drive/folders/1kT377qZWdZN5TLkbpT1Ww0_jnc9pXuKZ"
  },
  {
   "label": "City of Winnipeg · warehouse structural survey and historic drawings",
   "url": "https://wpgopendata.blob.core.windows.net/heritage-resources-reports/Alexander-90-long.pdf"
  },
  {
   "label": "Architectural Record · canted concrete columns and 7 ft 4 in steel blanks",
   "url": "https://www.architecturalrecord.com/articles/18289-the-bend-wraps-an-adapted-winnipeg-warehouse-adding-apartments-and-defining-public-space"
  },
  {
   "label": "Archinect · architect’s construction drawings and completed photographs",
   "url": "https://archinect.com/firms/project/77818/90-100-mixed-use-development/150557629"
  }
 ]
};
