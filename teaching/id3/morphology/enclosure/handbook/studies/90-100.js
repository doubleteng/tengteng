const survey='https://www.winnipeg.ca/ppd/Documents/Heritage/HeritageResourcesReports/Alexander-90-long.pdf';
function role(p){
 const n=p.name;
 if(/brake-formed|folded 8 in/i.test(n))return ['Brake-formed sheet steel','An 8 in projecting flashing shades and screens the wall; the end lap varies by course.'];
 if(/corner return/i.test(n))return ['Folded sheet steel','The terminal flashing turns the corner to interleave with the next elevation.'];
 if(/clip at/i.test(n))return ['Metal stiffening clip','Stiffens the back edge of the brake and transfers load to the vertical carrier.'];
 if(/vertical carrier/i.test(n))return ['Carrier metal, section unconfirmed','Receives the individual strip clips over the height of a storey.'];
 if(/receiver|steel seat|fixing position/i.test(n))return ['Steel connection, geometry indicative','Ties the strip carrier back to the occupied floor edge.'];
 if(/occupied wall/i.test(n))return ['Concealed wall, build-up unresolved','Encloses the occupied space behind the open metal screen.'];
}
// Each carrier has its own bearing seat at the lower floor of its storey.
function supportsOf(modules){
 return modules.map(m=>{
  const [,storey,bay]=/^screen-(\d+)-(\d+)/.exec(m.id);
  return {carrier:'screen-'+storey+'-'+bay,level:Number(storey)-2};
 });
}
function receiver(p,modules){
 return p.scope==='zone'&&p.layer==='primary'&&supportsOf(modules).some(s=>p.unit==='floor-'+s.level);
}
function shared(p,modules){
 if(p.scope!=='zone')return false;
 const paths=supportsOf(modules);
 if(p.layer==='primary')return receiver(p,modules);
 if(p.layer==='secondary')return paths.some(s=>p.unit==='rim-'+s.level);
 if(p.layer==='backing')return paths.some(s=>p.unit==='backwall-'+s.level);
 if(p.layer==='support'||p.layer==='fixing')return paths.some(s=>p.unit===s.carrier);
 return true;
}
export default {
 audit:{source:survey,findings:'The seven-storey residential wings step back twice above the concrete-column podium. The level-three plan locates two lift wells. The City of Winnipeg records the warehouse’s solid brick walls on rubblestone foundations, square timber posts and beams, and heavy plank floors.',limits:'The level-one drawing fixes column feet. Eight outlying heads register under the floor edge with indicative rake angles. The residential floor system, structural designation of the unit partitions, and warehouse post spacing lack an issued engineering plan. Warehouse members follow the documented system with indicative sections and bay positions.'},
 families:[
  {label:'Seventeen-strip screen bay',material:'Folded steel strips, clips and carrier',unit:/^screen-\d+-\d+-strip-/,group:id=>id.split('-strip-')[0],coarse:/folded flashing courses/i,role,receiver,shared,
   members:p=>p.layer!=='secondary'&&p.layer!=='primary',
   captions:{3:'Alternating courses continue past the bay grid so the two assemblies interleave at their finger joint.',4:'Seventeen projecting brake-formed pieces and their stiffening clips form the metal face of this bay. The two separate support lines receive the clips.',5:'The clips bear on the vertical carriers, which connect the screen at the floor edge. The concealed receiver is indicative.'}},
  {label:'Straight folded flashing',material:'Brake-formed sheet steel',unit:/^screen-\d+-[234]-strip-\d+$/,role,receiver,shared},
  {label:'Corner-return flashing',material:'Brake-formed sheet steel with return',unit:/^screen-\d+-[15]-strip-\d+$/,role,receiver,shared,
   captions:{3:'Alternating courses project different distances around the adjoining face.',4:'The edge return belongs to the same folded strip. Its length fits the documented 7 ft 4 in stock to the surveyed-width face.',5:'The clip acts at the back of the bend and bears on the vertical carrier.'}}
 ]
};
