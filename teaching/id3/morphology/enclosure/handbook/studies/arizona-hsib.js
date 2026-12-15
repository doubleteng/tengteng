function role(p){
 const n=p.name;
 if(/P2 .*transition/.test(n))return ['Fired terracotta','The hollow end rotates between two states of solar shading. Three separately fired pieces form one storey.'];
 if(/P2 .*fixed field/.test(n))return ['Fired terracotta','Its constant hollow section screens the glass and runs between the module’s horizontal joints.'];
 if(/exterior lite/.test(n))return ['Coated glass','Solarban 90 Starphire admits diffuse light behind the ceramic screen.'];
 if(/Interior insulating-glass/.test(n))return ['Glass','Closes the room side of the insulating cavity.'];
 if(/jamb extrusion|Stack transom/.test(n))return ['Aluminum frame','The unit frame supports the glass and meets the adjoining factory unit.'];
 if(/Ceramic bearing/.test(n))return ['Metal seat · illustrative','Supports the lower end of one fired length'];
 if(/Ceramic head/.test(n))return ['Metal restraint · illustrative','Restrains the upper end separately from the lower seat'];
 if(/Ceramic carrier|Carrier end/.test(n))return ['Carrier · illustrative','Links the clay fittings to the two split jambs outside the insulating glass'];
 if(/jamb bracket|embed plate|Cast-in anchor/.test(n))return ['Slab attachment · illustrative','Connects each jamb to concrete at the floor line'];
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
  findings:'The 90 ft plate girders support a long-span composite deck at 25 ft centers. The porch combines concrete slabs, the elevator core and five two-storey V supports. The three west stair cores and east lift core form the lateral system.',
  limits:'The level 7 plan and photographs guide the support lines and terrace recesses. Column offsets, plate sections, transfer beam, flute shape, frame seats, pier groups and concealed fixings are illustrative. The P2 section represents the other unpublished dies. Outside the six study units the eight hollow cells and ribs use simplified contours.'
 },
 families:[
  {role,label:'Five-foot curtain-wall module',material:'Unitized aluminum, IGU and terracotta',unit:/^Bay \d+ \/ tier /,group:moduleId,coarse:/^East (?:curtain|porch unit)/},
  {role,carrier:curtainCarrier,label:'Fixed ceramic louver',material:'Hollow extruded terracotta',unit:/ · fixed \d+$/,coarse:/^Fixed terra-cotta field/},
  {role,carrier:curtainCarrier,label:'Twisted transition louver',material:'Twisted extruded terracotta',unit:/ · transition$/,coarse:/^Twisted edge/},
  {role,carrier:curtainCarrier,label:'East insulating-glass unit',material:'Solarban insulating glass',unit:/^Bay \d+ \/ tier \d+ · \d\d$/,members:p=>/glass lite|exterior lite|edge spacer/i.test(p.name),coarse:/^Insulating glass inside unitized curtain wall/}
 ]
};
