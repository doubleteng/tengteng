const source='https://www.severud.com/cultural/the-barnes-foundation-relocation-and-expansion/';
function role(p){
 const n=p.name;
 if(/ramon gray|parapet coping/i.test(n))return ['Ramon Gray limestone',/coping/i.test(n)?'A sloped cap projects beyond the face to shed water.':'An individual 3 in piece forms part of the shipped 12 ft stone assembly.'];
 if(/strut|stand-off|structural seat/i.test(n))return ['Structural steel','Transfers the weight of a factory stone assembly to the concrete edge.'];
 if(/hanging connector|rear of stone/i.test(n))return ['Metal stone anchor, section indicative','Connects the limestone to its rear steel strut.'];
 if(/recess back|return beside stone/i.test(n))return ['Stainless steel','Lines the recessed joint between independently hung assemblies.'];
 if(/jamb|mullion|transom/i.test(n))return ['Timber window frame','Closes the terminal opening against the stone facing.'];
}
const windowSupport=p=>p.unit?.startsWith('window-')&&p.layer==='support';
function copingCarrier(p,units){
  return units.some(u=>p.unit==='super-panel-'+u.id.split('-').at(-1).padStart(2,'0'))&&['panel','support','fixing'].includes(p.layer);
}
export default {
 audit:{source,findings:'The gallery wing has steel framing. The second-floor plate opens above the main salon, the gallery garden and the two stairs. The pavilion and light court use exposed concrete. The east wing uses a 24 in voided slab. The light box uses 25 ft deep steel trusses and cross-braced W12×26/W12×40 members at its west cantilever.',limits:'The room plans locate the support lines, and section B–B locates the canopy webs. Cantilever member sizes are recorded, but brace spacing and web gauges are indicative. The shaft and girder schedules, reinforcement and geometry of the concrete void formers are unavailable.'},
 families:[
  
  {label:'Prefabricated limestone super-panel',layerGroup:p=>/Ramon Gray stone/.test(p.name)?'limestone facing plane':null,material:'3 in limestone on steel struts',unit:/^super-panel-/,members:p=>['panel','fixing','support'].includes(p.layer),coarse:/ramon gray super-panel/i,role},
  {carrier:windowSupport,label:'Pavilion window lite',material:'Glazing in timber frame',unit:/^(?:ribbon-(?:upper|lower)-|window-(?:jamb|mullion|transom|head))/,group:()=>"Pavilion window",coarse:/window or recessed opening/i,role,
   captions:{3:'Two upper lites share the central timber mullion in the terminal punched opening.',4:'The elevation establishes the glass limits. The 24 mm glazing build-up is indicative.',5:'The lites sit in a timber-framed opening below the terminal stone head; the head and frame anchors are unresolved.'}},
  {carrier:copingCarrier,label:'Roof-edge coping piece',material:'Sloping limestone cap',unit:/^stone-coping-/,coarse:/parapet coping/i,role,
   captions:{3:'Short open joints divide the sloping cap into separate pieces along the roof edge.',4:'The stone cap thickens toward its projecting drip, above the top edge of the wall panels.',5:'The cap sits above the wall and roof edge. The cap fixing and hidden flashing are unverified.'}}
 ]
};
