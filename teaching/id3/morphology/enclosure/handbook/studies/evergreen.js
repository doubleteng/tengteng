const section='https://drive.google.com/file/d/1I_6YML3qFqO3RZ6tWIp0XB5e4tGJjoD6/view';
function role(p){
 const n=p.name;
 if(/hood arm|Hood jamb anchor/i.test(n))return ['Steel · illustrative','Carries the projecting timber shade back to a jamb stud'];
 if(/Window jamb clip/i.test(n))return ['Steel · illustrative','Connects the window frame to the jamb stud'];
 if(/rib|slat/i.test(n))return ['Douglas fir','Projects beyond the window head and jamb to shade the opening'];
 if(/glass|glazing/i.test(n))return ['Glass','Transparent weather enclosure inside the timber hood'];
 if(/spacer/i.test(n))return ['Insulating-glass spacer · indicative','Maintains the sealed cavity between glazing lites'];
 if(/jamb profile|head \/ sill/i.test(n))return ['Window frame, section unverified','Receives the perimeter of the insulating glass'];
 if(/exterior facing|side return|end return|fixing flange/i.test(n))return ['Formed metal, alloy and gauge unverified','Sheet face and turned perimeter form one transportable cladding piece'];
 if(/front flange|rear flange|slotted web|web at|Z-girt web/i.test(n))return ['Glass-fibre reinforced polymer','Slotted-Z transfers cladding reactions through the insulation zone'];
 if(/air and water/i.test(n))return ['Air and water barrier','Continuous control layer behind the girts'];
 if(/insulation|sheathing/i.test(n))return [/sheathing/i.test(n)?'Exterior sheathing':'Continuous insulation board','Site-built backing behind the metal facing'];
 if(/CLT/i.test(n))return ['Cross-laminated timber','Five-ply floor deck supported by the classroom frame'];
 if(/screw|fasten/i.test(n))return ['Steel fastener · project schedule unavailable','Attaches the cladding or Z girt to its immediate support'];
 if(/steel|girder|stud|track/i.test(n))return ['Steel','Frames the opening or receives the facade backup at floor level'];
}
export default {
 audit:{source:section,findings:'The section places the double-height gym below the classroom wing, with occupied galleries at both edges. Classroom floors remain 14 ft apart. The cafeteria floor plates leave the planted circulation stair open. Odeh/WoodWorks records a 48 ft glulam cafeteria truss; the steel institute records a 76 ft photovoltaic pergola.',limits:'The six transverse frame lines, column locations, foundation supports, gallery suspension and concealed fixings are inferred. Member gauges, the longitudinal extent of both gym galleries and the planted-stair opening, exact steel section sizes, CLT panel seams, and the hidden interfaces of the end-wall hood are proportional. The 76 ft figure belongs to the pergola.'},
 families:[
  {label:'End-wall metal facing',material:'Formed metal · project gauge unpublished',unit:/^(End \/ \d+ \/ \d+|Sill panel \d+|Head panel \d+)$/,captions:{5:'Follow the fixing at the folded edge into the FRP girt. Separate screws pass through the sheathing into C-studs seated in floor tracks.'},coarse:/metal-clad insulated end wall|metal panel (below|above) window|insulated metal end panel/i,role},
  {label:'Punched window glazing unit',material:'Insulating glazing',unit:/^Window [\d.]+$/,captions:{5:'The glazing bears against its perimeter frame. Four illustrated jamb clips connect the frame to steel studs beside the opening.'},coarse:/punched window|window at hood/i,members:p=>/glass|glazing|spacer/i.test(p.name),role},
  {label:'Timber window hood',material:'Douglas-fir shading slats',unit:/^Window [\d.]+ \/ sunshade$/,captions:{5:'Three steel arms carry the timber hood to jamb anchors. These concealed supports are inferred from the visible shade geometry.'},coarse:/hood head|hood side|sunshade/i,role}
 ]
};
