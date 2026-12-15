function role(p){
 const n=p.name;
 if(/starphire cent/i.test(n))return ['Low-iron glass','The clear center lite divides the two insulating cavities.'];
 if(/solarban 72/i.test(n))return ['Solar-control coated glass','The outer lite admits daylight and limits heat gain at the photographed infill shape.'];
 if(/solarban 60/i.test(n))return ['Solar-control coated glass','The room-side lite closes the second sealed cavity.'];
 if(/peripheral spacer/.test(n))return ['IGU edge spacer','Separates adjoining lites and closes the gas space at the glass perimeter.'];
 if(/receiving rebate|chamber|transom/i.test(n))return ['Aluminum frame','Receives the cut infill and carries load to the rectangular factory cassette.'];
 if(/iridescent aluminum/i.test(n))return ['Finished aluminum','Forms the visible weather face of the opaque cut infill.'];
 if(/opaque insulated panel core/i.test(n))return ['Insulating core','Provides thermal resistance between the metal facings; chemistry is unconfirmed.'];
 if(/opaque unit inner liner/i.test(n))return ['Metal liner','Closes the inner surface of the opaque panel.'];
 if(/hanger|adjustment|backing.plate|suspension/i.test(n))return ['Metal suspension fitting','Couples the split jamb to the bearing at the structural slab edge.'];
}
const group=id=>id.split(' · ')[0];
export default {
 audit:{
  source:'https://www.entuitive.com/projects/calgary-new-central-library',
  records:[['Canam · Five multistorey trusses','https://www.canam.com/en/project/calgary-central-library/'],['CCE · Structural engineering awards, p. 34','https://www.canadianconsultingengineer.com/wp-content/uploads/2019/10/CCE_OctNov-2019_Digital-Edition.pdf#page=34']],
  findings:'The curved 55 m truss receives a 30 m truss above the entrance. At the north end the cafe projects 10 m beyond its support. The 53 double tees of the rail cover span about 12 m.',
  limits:'Plan registration, truss lines, stairs, structural sections, skylight slopes and bracket geometry are approximate. Infill on unrecorded faces continues the street pattern. The soffit shows representative batten spacing.'
 },
 reading(s,i){
  const name=s.family.label;
  if(/cedar/i.test(name))return [
   'Look along the curved wood strips to see how adjacent panels form the underside of the arch.',
   'The cedar battens are bent onto shaped backing ribs. Batten density is reduced in this model.',
   'The backing ribs transfer the soffit weight to hangers beneath the floor. The hanger section is illustrative.'
  ][i-3];
  if(/cassette|infill/i.test(name))return [
   'Follow a diagonal across a vertical joint. The hexagon continues into the next factory frame. A cut infill stops at the frame.',
   'A Starphire center lite separates two sealed cavities. The pale metal fields have an insulated core between aluminum skins. Cavity and metal thicknesses are estimated.',
   'Two seats carry the frame weight. At a different height, two guides resist inward and outward movement while allowing vertical slip. The connections are schematic.'
  ][i-3];
 },
 families:[
  {role,label:'Factory curtain-wall cassette',material:'Unitized aluminum curtain wall',unit:/^Cassette /,group,coarse:/^Registered curtain-wall cassette/},
  {role,label:'Clear triple-glazed infill',material:'Coated insulating glass',unit:/ · Vision IGU /,coarse:/^Vision glass · asymmetric/},
  {role,label:'Fritted triple-glazed infill',material:'Fritted insulating glass',unit:/ · Fritted IGU /,coarse:/^Fritted glass · asymmetric/},
  {role,label:'Pale insulated metal infill',material:'Aluminum-faced insulated panel',unit:/ · Metal infill /,coarse:/^Pale infill · asymmetric/}
 ]
};
