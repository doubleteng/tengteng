const source='https://www.desimone.com/newsroom/springsteen-center-featured-in-bd-c';
function weatherRole(p){
 const n=p.name;
 if(/indicative.*channel|indicative.*cleat|indicative.*restraint/i.test(n))return ['Metal, indicative section','Illustrative connection between the course rail, backing support and building frame. Project shop detail unpublished.'];
 if(/door stile|door (bottom|head) rail/i.test(n))return ['Metal door frame','Holds the glazed entrance leaf and transfers its weight to the jamb.'];
 if(/weathering|bent|turned plate|shading plate|perpendicular plate/i.test(n))return ['Weathering steel',/shading|perpendicular/i.test(n)?'Projects in front of the glazing to modulate sunlight':'Forms and stiffens the exposed rainscreen face'];
 if(/fixing head/i.test(n))return ['Metal fixing, alloy unconfirmed','Retains the exposed sheet edge at the rail'];
 if(/insulation washer/i.test(n))return ['Retention washer, material unconfirmed','Locates the fibrous board against its substrate'];
 if(/insulation board/i.test(n))return ['Fibrous insulation, product unconfirmed','Reduces heat transfer behind the open metal courses'];
 if(/dark continuous backing/i.test(n))return ['Dark membrane, composition unconfirmed','Covers the substrate behind the fibrous boards'];
 if(/rail/i.test(n))return ['Formed metal, alloy unconfirmed','Receives cladding fixings at the horizontal course'];
 if(/IGU edge spacer/i.test(n))return ['Glazing spacer, material unconfirmed','Maintains the separation between the two glass lites around the perimeter.'];
 if(/glazing leaf|glazing unit/i.test(n))return ['Glass','Closes the opening behind the external shading plates'];
}
const family=(label,assembly)=>({label,material:'Weathering steel',unit:(id,parts)=>id.startsWith('W-')&&parts.some(p=>p.assembly===assembly),role:weatherRole});
export default {
 audit:{source,records:[['WoodWorks · erection photographs of hybrid frame','https://www.woodworksinnovationnetwork.org/projects/bruce-springsteen-center-for-american-music-smuf']],findings:'The steel theater roof spans 70 ft across the auditorium. The upper gallery and bridge flank the double-height hall. The CLT floor terminates at the stair and lift wells. The entrance is clear between perimeter supports.',limits:'The engineer and erection photographs identify the hybrid systems. The stepped seating, balcony and bridge follow the architectural drawings. Member sizes, CLT joints, roof screen depth, rear and archive panel schedules and concealed connections are estimated.'},
 reading(s,i){
  const n=s.family.label;
  if(n==='Stage acoustic glass')return [
    'A continuous vertical carrier supports adjacent glass edges. No horizontal mullion interrupts the 26 ft clear opening.',
    'The acoustic insulating unit is 2⅜ in thick overall. The two leaves and spacer illustrate the build-up. Individual ply thicknesses are unknown.',
    'The glass edges meet the VS1-A100 carrier. Inside the theater, 21 vertical steel plates span between the roof header and the stage slab. The carrier profile is simplified.'
  ][i-3];
  if(/window|shading|glazed entrance/i.test(n))return [
    'Look for the vertical frame at each glass joint and the edge of the next bay.',
    'Two panes surround an edge spacer. The internal glazing dimensions are illustrative.',
    /entrance/i.test(n)?'The entrance transom connects to the jambs and mullions at the doors.':'Short brackets connect the shading plates to the window frame. The concealed fixings are schematic.'
  ][i-3];
  if(/cassette/.test(n))return [
    'Follow both sheet returns back to the rail. The recessed open joint leaves room for drainage.',
    'Each weathering-steel face folds back along its edges. Behind the cavity are insulation, a membrane and sheathing.',
    'The modeled fixing joins the sheet return to a horizontal rail. Cleats cross the insulation to reach the studs. This connection is illustrative.'
  ][i-3];
 },
 families:[family('Inclined steel cassette','Inclined steel cassette'),family('Flat steel cassette','Flat steel cassette'),family('Window shading blade','Weathering-steel window blade'),
 {label:'Glazed entrance bay',material:'Insulating glass',unit:/^entry-/,role:weatherRole},{label:'Screened window bay',material:'Insulating glass',unit:/^window-/,role:weatherRole}]
};
