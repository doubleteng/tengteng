const source='https://www.severud.com/cultural/the-barnes-foundation-relocation-and-expansion/';
function role(p){
 const n=p.name;
 if(/ramon gray|parapet coping/i.test(n))return ['Ramon Gray limestone',/coping/i.test(n)?'A sloped cap projects beyond the face to shed water.':'An individual 3 in piece forms part of the shipped stone assembly.'];
 if(/strut|stand-off|structural seat/i.test(n))return ['Structural steel','Transfers the weight of a factory stone assembly to the building frame.'];
 if(/hanging connector|rear of stone/i.test(n))return ['Metal stone anchor, section indicative','Connects the limestone to its rear steel strut.'];
 if(/stainless .*channel/i.test(n))return ['Stainless steel','Lines the recessed joint between independently hung assemblies.'];
 if(/jamb|mullion|transom/i.test(n))return ['Timber window frame','Closes the terminal opening against the stone facing.'];
}
const windowSupport=p=>p.unit?.startsWith('window-')&&p.layer==='support';
function copingCarrier(p,units){
  return units.some(u=>p.unit==='super-panel-'+u.id.split('-').at(-1).padStart(2,'0'))&&['panel','support','fixing'].includes(p.layer);
}
export default {
 audit:{source,findings:'The gallery wing has steel framing. The second-floor plate opens above the main salon, the gallery garden and the two stairs. The pavilion and light court use exposed concrete. The east wing uses a 24 in voided slab. The canopy uses 25 ft deep steel trusses. The roof framing at its west end includes cross-braced steel beams.',limits:'The model uses the museum’s nominal 300 × 45 × 27 ft canopy and 60 ft projection. The Penn State plan gives a shorter length, so the overall scale is approximate. Section B–B defines the light wells. The web pattern and member spacing are illustrative. Pier offsets, web subdivisions, slab voids, footings, hidden receivers, bracket and anchor locations are schematic.'},
 families:[
  
  {label:'Prefabricated limestone super-panel',layerGroup:p=>/Ramon Gray stone/.test(p.name)?'limestone facing plane':null,material:'3 in limestone on steel struts',unit:/^super-panel-/,members:p=>['panel','joint','support'].includes(p.layer)||p.name==='Hanging connector to back of limestone',coarse:/ramon gray super-panel/i,role},
  {carrier:windowSupport,label:'Pavilion window lite',material:'Glazing in timber frame',unit:/^(?:ribbon-(?:upper|lower)-|window-(?:jamb|mullion|transom|head))/,group:()=>"Pavilion window",coarse:/window or recessed opening/i,role,
   captions:{3:'Two upper lites share the central timber mullion in the terminal punched opening.',4:'The elevation establishes the glass limits. The 24 mm glazing build-up is indicative.',5:'The jambs connect through head and sill rails to the steel receivers. The concealed frame fixings are illustrative.'}},
  {carrier:copingCarrier,label:'Roof-edge coping piece',material:'Sloping limestone cap',unit:/^stone-coping-/,coarse:/parapet coping/i,role,
   captions:{3:'Short open joints divide the sloping cap into separate pieces along the roof edge.',4:'The stone cap thickens toward its projecting drip, above the top edge of the wall panels.',5:'The cap bears on the backing wall. Its fixings and hidden flashing are unverified.'}}
 ]
};
