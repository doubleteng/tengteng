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
// A cut piece reaches the floor via the frame of the cassette it belongs to.
// Only the seats at the lower rail carry it. Hardware at the upper rail
// belongs to the unit above.
function suspension(p,units){
 const hook=/^Suspension (\d+) \/ (\d+)$/.exec(p.unit||'');
 if(!hook)return;
 return units.some(u=>{
  const [,col,row]=/^Cassette (\d+) \/ (\d+)/.exec(u.id)||[];
  return +hook[2]===3*(3-row)&&(+hook[1]===12+col*2||+hook[1]===14+col*2);
 });
}
function cassetteCarrier(p,units){
 if(!p.unit?.startsWith('Cassette '))return suspension(p,units);
 if(!['support','joint'].includes(p.layer))return false;
 return units.some(u=>p.unit===group(u.id));
}
const mount={carrier:cassetteCarrier,shared:suspension,through:(p,units)=>cassetteCarrier(p,units)===true};
export default {
 audit:{
  source:'https://www.entuitive.com/projects/calgary-new-central-library',
  records:[['Steel fabricator · five multistorey trusses','https://www.canam.com/en/project/calgary-central-library/'],['Structural engineer · 18 m truss depth and 55 m curved span','https://view.ceros.com/entuitive/gardiner-expressway-rehabilitation']],
  findings:'The railway occupies a curved 12 m clear span. Fifty-three precast double tees transfer the library across it. Three concrete cores penetrate the floor plates and a three-storey-deep truss reconstruction distinguishes chords from diagonal webs. The three upper plans share registered column locations and a changing atrium outline.',
  limits:'The steel fabricator reports five multistorey trusses. The 18 m truss depth, 55 m curved span and 30 m supported span are documented. Only three truss lines can be located in the available drawings. Lower foundations, complete steel member schedules and the issued steel connections are unresolved.'
 },
 families:[
  {role,...mount,label:'Factory curtain-wall cassette',material:'Unitized aluminum curtain wall',unit:/^Cassette /,group,coarse:/^Registered curtain-wall cassette/},
  {role,...mount,label:'Clear triple-glazed infill',material:'Coated insulating glass',unit:/ · Vision IGU /,coarse:/^Vision glass · asymmetric/},
  {role,...mount,label:'Fritted triple-glazed infill',material:'Fritted insulating glass',unit:/ · Fritted IGU /,coarse:/^Fritted glass · asymmetric/},
  {role,...mount,label:'Pale insulated metal infill',material:'Aluminum-faced insulated panel',unit:/ · Metal infill /,coarse:/^Pale infill · asymmetric/}
 ]
};
