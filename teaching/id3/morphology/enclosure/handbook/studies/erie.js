const source='https://drive.google.com/file/d/1O0ipmx_f1DI4EWIM-_Sv073Lmhr3UR-a/view';
function role(p){
 const n=p.name;
 if(/polished architectural concrete/i.test(n))return ['Architectural precast concrete','Spans between the panel bearings. Grinding exposes the aggregate at the outside face.'];
 if(/glass lite/i.test(n))return ['Low-emissivity insulating glass assembly','Admits light through a recessed opening. The coated surface and individual glass gauges are unresolved.'];
 if(/edge spacer/i.test(n))return ['IGU edge spacer, composition unconfirmed','Holds the glass lites apart at the sealed perimeter.'];
 if(/bearing pad/i.test(n))return ['Bearing pad, compound unconfirmed','Distributes the precast reaction at the illustrated bearing.'];
 if(/recessed joint face|perimeter seal/i.test(n))return ['Joint closure, material unconfirmed','Closes the exposed gap while accommodating relative movement.'];
 if(/mullion|transom/i.test(n))return ['Metal window frame, alloy unconfirmed','Locates glass edges and transfers pressure into the window perimeter.'];
 if(/plate|lateral tie|fixing clip/i.test(n))return ['Steel, illustrated precast connection','Illustrates lateral restraint at the steel frame.'];
}
export default {audit:{source,findings:'The long elevation distinguishes classroom frames, gym windows and staggered precast courses. The section places the gym roof between two lower roofs. The front court has a mesh screen.',limits:'The plans and wall sections establish the principal openings and levels. The gym roof is scaled from the section. The 44 ft 2 in datum labels the existing roof. Steel sizes, framing layout, interface with the existing school, rear perforations, foundation sizes and connection hardware are schematic. The complete bracing layout and panel reinforcement remain unknown.'},families:[
 {label:'Polished architectural precast panel',material:'Pigmented concrete with an integral polished surface',unit:/^Study .* panel$/,coarse:/precast|opaque|concrete head/i,role},
 {label:'Recessed insulating glass unit',material:'Low-e insulating glass',unit:/^Study .*window \/ lite \d+$/i,coarse:/low-e|glaz|window/i,role,
 captions:{4:'Two glass sheets enclose a sealed space. The perimeter spacer maintains their separation.',5:'Trace the glass edges to the window frame. The sill bears on two pads over concrete. The two jamb clips illustrate a possible lateral connection to steel.'}}
]};
