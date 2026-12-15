const source='https://s3-eu-west-1.amazonaws.com/lan-test/projects/project_files/lille/LAN_LILLE_EN-web.pdf';
function role(p){
 const n=p.name;
 if(/through-punched|oxidized copper|folded sheet return/i.test(n))return ['Oxidized copper',/punched/i.test(n)?'Screens the glazed offices while admitting filtered daylight.':'Closes or returns the outer skin at a panel edge.'];
 if(/pane/i.test(n))return ['Glass, insulating build-up indicative','Forms the inner weather enclosure behind the ventilated copper screen.'];
 if(/frame at glazing/i.test(n))return ['Window-frame metal, alloy unresolved','Retains both panes at their edge.'];
 if(/U carrier|U-section/i.test(n))return ['Metal U-section, alloy unresolved','Receives neighbouring copper sheets on the 1.35 m façade grid.'];
 if(/tab|fixing|stand-off|plate at edge/i.test(n))return ['Metal fixing, grade unverified','Transfers the screen load from the carrier toward the structural floor edge.'];
}
function gridCarrier(p,units){
 const n=/^carrier-(\d+)$/.exec(p.unit||'');
 if(!n)return false;
 return units.some(u=>{
   const copper=/^copper-(\d+)-/.exec(u.id),band=/(?:band|glass)-(\d+)$/.exec(u.id);
   const bay=copper?Number(copper[1])-1:band?Number(band[1]):-2;
   return Number(n[1])===bay||Number(n[1])===bay+1;
 });
}
export default {
 audit:{source,findings:'LAN’s office plans put two lift shafts beside a staircase in the concrete core. The upper-floor plan shortens the stair as the footprint steps back. The lengthwise section places the principal roof one level below the top of the screen; only the stair/lift head reaches the parapet.',limits:'The first and fourth floor plans locate column groups and the core. Beam spans, depths, podium transfers, additional supports, the mezzanine limit and the basement extent are inferred. The drawings do not provide a framing schedule.'},
 families:[
  {through:gridCarrier,label:'Punched copper screen',material:'Folded, perforated copper',unit:/^copper-\d+-\d+$/,coarse:/fixed copper envelope|folded copper rib/i,role},
  {through:gridCarrier,label:'Solid copper band',material:'Oxidized copper sheet',unit:/^(?:lower|cap)-band-/,coarse:/copper spandrel|parapet band/i,role,
   captions:{3:'The solid band is divided at the same vertical grid as the perforated screens.',4:'The closed band uses an unpunched metal sheet. The model gauge is indicative.',5:'The ends of the sheet meet vertical U-carriers. Its concealed fixings are unscheduled.'}},
  {through:gridCarrier,label:'Inner glazing unit',material:'Insulating glass with edge frame',unit:/^glass-\d+$/,coarse:/clear glazed office module/i,role,
   captions:{3:'The adjacent inner units meet in separate frame edges behind the copper screen.',4:'The drawing locates the inner glass skin. Two panes and their cavity are indicative.',5:'The inner frame closes the office behind the metal screen. Window anchors are unresolved.'}}
 ]
};
