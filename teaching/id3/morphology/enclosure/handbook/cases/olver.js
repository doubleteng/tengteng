import {buildFrame} from './olver-frame.js';
import {buildSkin} from './olver-skin.js';
const record={
 "title": "John W. Olver Design Building",
 "architect": "Leers Weinzapfel Associates",
 "system": "Glulam and steel frame, timber–concrete floors and a ventilated aluminium wall",
 "sources": [
  {
   "label": "Leers Weinzapfel / WoodWorks · structural plan S102, framework and zipper truss, pp. 29, 35, 41",
   "url": "https://www.woodworks.org/wp-content/uploads/presentation_slides-CHUNG-UMass-Design-Building-WDS-191016.pdf#page=29"
  },
  {
   "label": "UMass Amherst · photographed wall erection sequence",
   "url": "https://www.umass.edu/bct/about-us/the-design-building-at-umass-amherst/design-building-virtual-construction-site-visit/exterior/"
  },
  {
   "label": "Dri-Design · project finish and sheet thickness",
   "url": "https://designandbuildwithmetal.com/featured-projects/alphabetical/umass-amherst-design-building"
  },
  {
   "label": "Dri-Design · standard folded joint",
   "url": "https://dri-design.com/hubfs/DD_ARCHITECTURAL%20DETAILS_05-14-24.pdf#page=3"
  },
  {
   "label": "WoodWorks / UMass · project wall build-up, p. 10",
   "url": "https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf#page=10"
  },
  {
   "label": "Course photographs and plans · enclosure field, courtyard, workyard",
   "url": "https://drive.google.com/drive/folders/1R6aVq2BVme7XQjD6DiSHsmj1CFuRCI_n"
  },
  {
   "label": "EQUILIBRIUM · engineer’s account of the seven zipper trusses",
   "url": "https://equilibrium-eq.com/projects/john-w-olver-design-building-university-of-massachusetts/"
  },
  {
   "label": "West entrance · west studio windows, glass plinth and two glazed end walls",
   "url": "https://drive.google.com/file/d/1ay5h0xQNxVyll3RGWYGM9HgnQkrYM9wz/view"
  },
  {
   "label": "North façade · grouped windows beneath the rising roof",
   "url": "https://drive.google.com/file/d/1xfPlCmwqi_zucK76WCTcn_L8R-OGiBVc/view"
  },
  {
   "label": "South façade · shifted openings above the workyard",
   "url": "https://drive.google.com/file/d/1jYPzP-2XteLEera0EiPKwx2u9ejWXNuj/view"
  },
  {
   "label": "East façade · two rows of staggered windows",
   "url": "https://drive.google.com/file/d/1OLbBTF2P5nVZ2hFZ0fND6XTzotGAYC8q/view"
  },
  {
   "label": "Architect longitudinal section · rising roof and partial upper studio floor",
   "url": "https://drive.google.com/file/d/1j0KNYh1luh8kVwfmJ1A8xTB3c8SJesto/view"
  }
 ]
};
// Each entry follows the physical part the visitor just selected.
const descriptions=[
 [/^Garden deck · concrete topping|^Studio · concrete topping|^Atrium gallery · concrete topping/,'Concrete topping','4 in of reinforced concrete','This is the hard upper layer of the floor. Steel connectors tie it to the timber below so the two materials bend together.'],
 [/· acoustic layer/,'Sound insulation','1 in of rigid insulation','This layer separates concrete from timber to reduce the sound of footsteps in the room below.'],
 [/· five-ply CLT/,'Timber floor panel','6⅞ in of cross-laminated timber (CLT)','Five layers of boards are glued together. The grain changes direction from layer to layer. Follow the panel to the beams underneath it.'],
 [/CLT roof deck/,'Timber roof panel','9⅝ in of cross-laminated timber (CLT)','Seven layers of wood form the deck. It carries the roof covering and snow to the beams.'],
 [/Embedded steel shear connector/,'Shear connector','Steel','The connector crosses the sound insulation. It keeps the concrete from sliding across the timber when the floor bends.'],
 [/Central steel bullet hub/,'Center of a roof truss','Steel','Four round wood struts push on this joint. Four steel rods pull on it. Find where each piece meets the beams above.'],
 [/Glulam compression strut/,'Compression strut','9 in diameter glued-laminated wood','The two ends push toward one another. The strut carries part of the roof load from a beam to the central steel joint.'],
 [/Steel tension rod|Tension rod clevis/,'Tension rod and end fitting','Steel','The rod resists a pull. Follow it from the central joint to the steel fitting at the end of a wood beam.'],
 [/Glulam zipper chord/,'Top beam of the garden truss','18 in deep glued-laminated wood','This beam crosses the hall. A column carries one end. The other end rests on a long steel truss.'],
 [/Steel heel shoe|South steel end cap/,'Beam end fitting','Steel','This fitting brings the wood beam and the ends of the tension rods together at a support.'],
 [/Steel transfer chord|Transfer diagonal|Transfer vertical/,'Steel truss over the hall','Steel','The triangles keep this long frame from changing shape. It takes the reactions from the roof beams to a column at each end.'],
 [/Truss end column/,'Column under the steel truss','Glued-laminated wood','This post carries the end of the long truss down to a concrete support. The middle of the hall can stay open.'],
 [/Glulam seat on steel girder/,'Seat for the timber floor','Glued-laminated wood','The floor panel rests on this strip of wood fixed along the side of the deep steel beam.'],
 [/Cantilever steel girder/,'Beam above the glass entrance','Steel','Look for the part that reaches beyond the first column. The beam continues back over another support to balance the projecting floor.'],
 [/Glulam chevron/,'Diagonal brace','Glued-laminated wood','Wind can push a rectangular frame sideways. These braces turn the rectangle into triangles that resist that movement.'],
 [/CLT shear wall/,'Wall that resists sideways movement','Cross-laminated timber (CLT)','The floors carry wind forces to these stiff walls around the stairs, elevator and service shafts. The walls carry those forces down.'],
 [/Column bearing shoe/,'Joint between columns','Steel','The lower column supports the column above it through a fitting at the floor.'],
 [/Stair suspension rod|Hanger seat|Stair hanger plate/,'Stair hanger','Steel','The stairs hang from the truss. These parts carry the weight of the steps and the people on them up to the truss.'],
 [/^Formed aluminium face/,'Outer panel','0.080 in copper-colored anodized aluminum','This thin sheet sheds most rain. Its edges fold back to stiffen it. Water that gets through a joint can drain down behind it.'],
 [/Concealed fixing upstand|Cassette head return|Lower inward turn|Folded hook|Hooked tip|Side return of the same sheet/,'Folded panel edge','Copper-colored aluminum','The face and its edges come from one sheet. The top fold takes the screws. The panel above covers them while leaving a drainage gap.'],
 [/Cassette head screw|^Screw head/,'Hidden panel screw','Metal','The screw passes through the folded top of the panel and into a horizontal rail.'],
 [/Clip-to-stud screw/,'Screw through the wall board','Metal','The screw passes through the clip and sheathing to reach the steel stud inside the wall.'],
 [/Furring-to-clip screw/,'Rail screw','Metal','This screw connects the horizontal rail to the outer leg of a clip.'],
 [/^Clip (web|inside|outer)/,'Clip behind the rail','Wall support','The clip bridges the insulation. Its inner leg attaches to the wall stud. The outer leg supports a rail.'],
 [/Furring face|Furring return/,'Horizontal rail','Metal','A row of panels screws onto this rail. Clips support the rail at the vertical studs.'],
 [/Window header/,'Support over the window','Steel','This short beam carries the wall above the window to the tall studs at its sides. The glass does not carry that wall.'],
 [/Cold-formed steel C-stud/,'Wall stud','Folded steel','The open C shape comes from bending a thin sheet. These uprights support the wall boards and leave space for insulation.'],
 [/Steel track seat|Track angle against deck|Track anchor into concrete/,'Wall base at the floor','Steel','The upright studs sit in a track. Anchors fix the track to the concrete on top of the timber floor.'],
 [/Air and water barrier/,'Air and water barrier','Thin layer on the wall board','Water can pass through the open joints in the metal panels. This layer helps stop the remaining water and air from entering the wall.'],
 [/^Mineral wool/,'Continuous insulation','4 in of mineral wool','This layer wraps across the outside of the steel studs. It slows heat loss through the metal.'],
 [/Batt insulation/,'Insulation between studs','Insulating fibers','This material fills the spaces between studs. Look for the second layer of insulation outside the wall board.']
];
function explainMember(p){
 const item=descriptions.find(([test])=>test.test(p.name));
 if(item){const [,title,detail,use]=item;return {title,detail,use};}
}

export default {...record,explainMember,build(g,v){if(v)buildSkin(g);else buildFrame(g)}};
