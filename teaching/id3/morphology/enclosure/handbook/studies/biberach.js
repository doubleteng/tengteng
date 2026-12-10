const source='https://www.biberach-riss.de/media/custom/1516_2327_1.PDF#page=4';
function role(p){
 const n=p.name;
 if(/expanded-metal sheet/i.test(n))return ['Coated expanded metal','Slit and drawn strands screen the opaque backing while keeping the outer plane open.'];
 if(/projecting vertical blade|folded rear return/i.test(n))return ['Coated sheet metal, alloy unconfirmed','The orange folded edge projects from the green screen and stiffens its side.'];
 if(/edge flange|side flange/i.test(n))return ['Metal frame, alloy unconfirmed','Retains the cut edges of the expanded-metal sheet.'];
 if(/opaque wall construction/i.test(n))return ['Opaque backing, internal layers unresolved','Forms the weather enclosure behind the open metal screen.'];
 if(/glass extent/i.test(n))return ['Glazing, make-up unconfirmed','Encloses the opening behind the outer sun-control plane.'];
 if(/window jamb|sash/i.test(n))return ['Window-frame metal, alloy unconfirmed','Holds the glazing in its opening.'];
 if(/Suspension line/i.test(n))return ['Cord, fibre unconfirmed','Carries the slats to the head housing.'];
 if(/Metal head cover/.test(n))return ['Folded sheet metal, alloy unconfirmed','Encloses the blind head below the horizontal façade band. Its concealed fastening is unresolved.'];
 if(/blind slat/i.test(n))return ['Formed metal slat, alloy unconfirmed','Intercepts direct sun ahead of the window when the blind is deployed.'];
 if(/rail web|rail flange|bracket foot|bracket web/i.test(n))return ['Metal substructure, profile estimated','Transfers the suspended outer-screen reaction to the edge of the concrete slab.'];
}
export default {audit:{source,findings:'The classroom galleries carry around several distinct stair and light wells. The engineer identifies point-supported slabs and composite girders at the aula. The municipal hall section shows ten truss panels across the column-free courts, diagonals reversing at midspan, the lower concourse roof and foundations supported on piles.',limits:'The second-upper-floor light-well outlines stand in for unmatched portions of the other gallery floors. School column sections, the aula girder stations, longitudinal spacing of hall trusses and pile diameters are proportional. Piles appear only along the documented section.'},families:[
 {label:'Expanded-metal screen with folded blades',material:'Coated expanded metal and folded metal blades',unit:/ mesh$/,coarse:/expanded|green screen|orange blade|projecting.*blade/i,role},
 {label:'Classroom glazing unit',material:'Glazing and metal sash',unit:/ window$/,coarse:/window|glazed/i,role},
 {label:'Exterior venetian blind',material:'Formed metal slats',unit:/ blind$/,coarse:/blind/i,role}
]};
