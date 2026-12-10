const source='https://drive.google.com/file/d/1O0ipmx_f1DI4EWIM-_Sv073Lmhr3UR-a/view';
function role(p){
 const n=p.name;
 if(/polished architectural concrete/i.test(n))return ['Architectural precast concrete','Spans between the panel bearings. Grinding exposes the aggregate at the outside face.'];
 if(/glass lite/i.test(n))return ['Low-emissivity insulating glass assembly','Admits light through a recessed opening. The coated surface and individual glass gauges are unresolved.'];
 if(/edge spacer/i.test(n))return ['IGU edge spacer, composition unconfirmed','Holds the glass lites apart at the sealed perimeter.'];
 if(/bearing pad/i.test(n))return ['Bearing pad, compound unconfirmed','Distributes the precast reaction at the illustrated bearing.'];
 if(/recessed joint face|perimeter seal/i.test(n))return ['Joint closure, material unconfirmed','Closes the exposed gap while accommodating relative movement.'];
 if(/mullion|transom/i.test(n))return ['Metal window frame, alloy unconfirmed','Locates glass edges and transfers pressure into the window perimeter.'];
 if(/plate at concrete|seat|adjusting plate/i.test(n))return ['Steel, illustrated precast connection','Transfers a bearing or restraint reaction from the concrete unit to the floor-edge steel.'];
}
export default {audit:{source,findings:'The ground, second and gym plans have different footprints and circulation openings. The model retains the double-height west entrance below the gym, the raised roof over the central court, and two lower roofs with separate notches at the existing school. The gym photograph locates transverse members between longitudinal steel girders.',limits:'Architectural Record identifies braced steel framing. These sources leave the complete brace elevations, footings, secondary member sizes and individual panel embeds unresolved. The illustrated precast seats are estimated.'},families:[
 {label:'Polished architectural precast panel',material:'Pigmented concrete with an integral polished surface',unit:/panel/i,coarse:/precast|opaque|concrete head/i,role},
 {through:(p,units)=>{
   if(units.some(u=>p.unit===u.id.split(' / lite ')[0])&&p.layer==='support')return true;
   return p.unit==='Gym floor / sand panel'&&['panel','fixing','support'].includes(p.layer);
 },captions:{5:'The wall section places the recessed glass and its frame behind the precast edges. The adjacent sand-coloured panel bears on the floor-edge steel. The as-built anchorage of the window frame is unresolved.'},label:'Recessed insulating glass unit',material:'Low-e insulating glass',unit:/window \/ lite \d+/i,coarse:/low-e|glaz|window/i,role}
]};
