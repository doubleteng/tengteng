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
  findings:'The railway occupies a curved 12 m clear span. Fifty-three precast double tees transfer the library across it. Three concrete cores penetrate the floor plates and a three-storey-deep truss reconstruction distinguishes chords from diagonal webs. The three upper plans share registered column locations and a changing atrium outline.',
  limits:'Only the source-visible portions of the trusses and cores are located. Lower foundations, complete steel member schedules and the issued steel connections are unresolved.'
 },
 families:[
  {role,label:'Factory curtain-wall cassette',material:'Unitized aluminum curtain wall',unit:/^Cassette /,group,coarse:/^Registered curtain-wall cassette/},
  {role,label:'Clear triple-glazed infill',material:'Coated insulating glass',unit:/ · Vision IGU /,coarse:/^Vision glass · asymmetric/},
  {role,label:'Fritted triple-glazed infill',material:'Fritted insulating glass',unit:/ · Fritted IGU /,coarse:/^Fritted glass · asymmetric/},
  {role,label:'Pale insulated metal infill',material:'Aluminum-faced insulated panel',unit:/ · Metal infill /,coarse:/^Pale infill · asymmetric/}
 ]
};
