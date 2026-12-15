const source='https://drive.google.com/file/d/1EtMYQnyxk28lfRfhBUg_ktYobxnh8HiX/view';
function role(p){
 const n=p.name;
 if(/concrete body|cast panel edge|back of the bracket recess|edge above last clamp/i.test(n))return ['Polished architectural precast concrete','The cast edge forms a pocket for each fin clamp beside the movement joint.'];
 if(/glass lite/i.test(n))return ['Low-iron glass','One face of the structural glass laminate projects beyond the precast.'];
 if(/optical film/i.test(n))return ['Dichroic interlayer','Changes the reflected and transmitted colour with viewing angle.'];
 if(/clamp cheek|backing leg|stainless pin/i.test(n))return ['Stainless steel','The clamp grips the fin and transfers wind reactions into the notched panel edge.'];
 if(/bearing strip/i.test(n))return ['Bearing pad, material unconfirmed','Distributes the vertical load at the illustrated precast seat.'];
 if(/insert|cast-in plate|panel hanger|bearing seat|restraint plate|return at primary|seat stiffener/i.test(n))return ['Steel, indicative embedded or welded connection','Transfers the panel reaction between precast and the main frame. Actual hardware geometry remains unresolved.'];
 if(/column (web|flange)|girder (web|flange)/i.test(n))return ['Galvanized structural steel','Receives the precast supports at the equipment floor and carries their reactions into the primary frame.'];
}
export default {audit:{source,findings:'The mezzanine leaves the west chiller hall open. Two L-shaped stairwells interrupt the third floor. The roof has short stair openings, a hoist hatch and 48 bearing points under six pairs of equipment casings. The elevations locate two discharge cowls per row. The high steel perimeter carries the open screen crown.',limits:'The architectural steel axonometric and equipment plans locate the framing and individual equipment bases. The machinery casing outlines, cowl profile and gauges are indicative. Structural section designations, transfer members, foundations and connections into the upper screen remain unresolved.'},families:[
 {label:'Notched precast enclosure unit',material:'Polished precast concrete',unit:/^West \/ middle course \/ panel \d+/,group:id=>id.split(' / bearing ')[0],coarse:/polished precast|precast.*elevation/i,role},
 {through:p=>p.unit?.startsWith('West / middle course / panel '),label:'Laminated dichroic glass fin',material:'Low-iron glass and dichroic interlayer',unit:/^West joint \/ optical fin \d+$/,coarse:/dichroic|fin array/i,role}
]};
