function role(p){
 const n=p.name;
 if(/P2 .*transition/.test(n))return ['Fired terracotta','The hollow end rotates between two states of solar shading. Three separately fired pieces form one storey.'];
 if(/P2 .*fixed field/.test(n))return ['Fired terracotta','Its constant hollow section screens the glass and runs between the module’s horizontal joints.'];
 if(/exterior lite/.test(n))return ['Coated glass','Solarban 90 Starphire admits diffuse light behind the ceramic screen.'];
 if(/Interior insulating-glass/.test(n))return ['Glass','Closes the room side of the insulating cavity.'];
 if(/Jamb|Stack transom/.test(n))return ['Aluminum frame','The unit frame supports the glass and meets the adjoining factory unit.'];
 if(/Interface|Receiving horizontal/.test(n))return ['Custom metal receiver','Marks where the ceramic transfers to the unit frame. The installed connection shape remains unresolved.'];
}
const moduleId=id=>id.split(/ · (?:length|ceramic fittings) /)[0];
function curtainCarrier(p,units){
  return ['support','fixing'].includes(p.layer)&&units.some(u=>{
    const bay=u.id.split(/ · (?:length|ceramic fittings) /)[0].split(' · fixed ')[0].split(' · transition')[0];
    return p.unit===bay||p.unit?.startsWith('Ceramic receiver '+bay);
  });
}
export default {
 audit:{
  source:'https://aciexcellence.secure-platform.com/a/gallery/rounds/79/details/5103',
  findings:'The contractor reports three west stair structures. The model separates the plan’s mechanical rooms from the west stair/service enclosures and carries the 90 ft steel loft to the east concrete porch. Five two-storey V supports carry the porch. Elevator shafts, stairs and the Level 7 balcony are traced separately.',
  limits:'The seventh-floor plan establishes the surveyed outline. Different openings on other storeys, individual girder sections and the custom slab anchors are unresolved.'
 },
 families:[
  {role,label:'Five-foot curtain-wall module',material:'Unitized aluminum, IGU and terracotta',unit:/^Bay \d+ \/ tier /,group:moduleId,coarse:/^East (?:curtain|porch unit)/},
  {role,carrier:curtainCarrier,label:'Fixed ceramic louver',material:'Hollow extruded terracotta',unit:/ · fixed \d+$/,coarse:/^Fixed terra-cotta field/},
  {role,carrier:curtainCarrier,label:'Twisted transition louver',material:'Twisted extruded terracotta',unit:/ · transition$/,coarse:/^Twisted edge/},
  {role,carrier:curtainCarrier,label:'East insulating-glass unit',material:'Solarban insulating glass',unit:/^Bay \d+ \/ tier \d+ · \d\d$/,members:p=>/glass lite|exterior lite|edge spacer/i.test(p.name),coarse:/^Insulating glass inside unitized curtain wall/}
 ]
};
