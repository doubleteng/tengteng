function role(p){
 const n=p.name;
 if(/ETFE.*foil|ETFE turns/.test(n))return ['Single-layer ETFE foil','The tensioned translucent skin filters daylight outside the weather enclosure.'];
 if(/ETFE.*rail/.test(n))return ['Metal tensioning rail','Retains the membrane perimeter and transfers its pull toward a steel outrigger.'];
 if(/outrigger/.test(n))return ['Structural steel','Spans the 18 in offset between the screen and its supporting frame.'];
 if(/insulating core/.test(n))return ['Rigid insulation','Bonded to the two steel skins to form one insulated metal panel.'];
 if(/galvanized steel liner/.test(n))return ['Coated steel','The inner facing completes the bonded panel.'];
 if(/Exterior coated steel face/.test(n))return ['Coated steel','Forms the outer finished surface and returns at the horizontal joint.'];
 if(/Clerestory glass lite/.test(n))return ['Glass','One of two glass lites in a framed clerestory unit.'];
 if(/IGU .*spacer/.test(n))return ['IGU spacer','Separates and seals the two lites at the edge of the glazing unit.'];
 if(/Girt|girt/.test(n))return ['Structural steel','Transfers the panel reaction to the edge girder at the 4 ft 6 in support interval.'];
}
export default {
 audit:{
  source:'https://drive.google.com/drive/folders/1aXZOSDyJiaHzyprbi7x9OG6BLw9zH9ij',
  findings:'The three architectural plans establish different floor outlines, stair openings and a recessed ground floor. The transverse and longitudinal sections locate the double-height laboratory space. The class axon coordinates the 27 ft primary and 9 ft secondary spacings.',
  limits:'The 27 ft grid, 9 ft panels and 4 ft 6 in supports follow the course drawings. Column offsets, bridge diagonals, footing layout, girder sections, clip details, end returns and screen brackets are inferred. The stair enclosure uses five moulded panels with schematic curvature and landing connections.'
 },
 families:[
  {role,label:'Horizontal insulated metal panel',material:'Steel skins and bonded insulation',unit:/^IMP \d+ \/ \d+$/,coarse:/East 3 ft opaque IMP course|West insulated metal panel/},
  {role,label:'Clerestory light',material:'Insulating glass and aluminum frame',unit:/^Clerestory \d+$/,coarse:/^East 9 ft clerestory light/},
  {role,label:'Tensioned ETFE screen panel',material:'Single-layer ETFE foil',unit:/^ETFE \d+$/,coarse:/East ETFE scrim|West upper field|ETFE return/}
 ]
};
