function role(p){
 const n=p.name;
 if(/outer spruce timber/.test(n))return ['Presilvered spruce','This individually replaceable member shades and protects the facade.'];
 if(/stand-off block/.test(n))return ['Polymer spacer','Maintains a drying gap between the screen timber and continuous boarding.'];
 if(/vertical spruce board/.test(n))return ['Spruce boarding','The 20 mm board forms the weather-facing layer behind the outer screen.'];
 if(/counter-batten|ventilation batten/.test(n))return ['Timber batten','Supports the boarding while maintaining drainage and ventilation behind it.'];
 if(/Wind paper/.test(n))return ['Vapour-open wind barrier','The sheet continues behind exposed board joints and protects the insulated stud wall.'];
 if(/Airtight taped OSB/.test(n))return ['OSB','The taped sheet provides airtightness on the warm side of the insulation.'];
 if(/three-ply lining/.test(n))return ['Three-ply timber','The 19 mm lining is the room-side finish.'];
 if(/Insulation between/.test(n))return ['Insulation','The infill occupies the full 280 mm wall depth between timber studs.'];
}
export default {
 audit:{
  source:'https://www.bauzeit.com/upload/projects/356/BIbliothek_Spiez_Copyright_Holzbulletin_Lignum_2015.pdf#page=2',
  findings:'A cast concrete stair stabilizes the two-storey timber building. Perimeter glulam posts and LVL headers receive prefabricated hollow-box floors, with internal glulam supports at the service spine.',
  limits:'No issued framing plan locates every post or identifies the shipping joints of each prefabricated wall and floor. The remaining support sections and spans are proportional.'
 },
 families:[
  {role,label:'Replaceable spruce screen member',material:'100 × 100 mm spruce',unit:/^Screen timber \d+$/,coarse:/individually replaceable spruce|Courtyard screen/i},
  {role,label:'Vertical cladding board',material:'20 mm spruce boarding',unit:/^Board \d+$/},
  {role,label:'Opaque framed wall · cut between studs',material:'Insulated timber framing and linings',unit:/^Wall bay \d+$/,panelNeighbors:(p,m)=>p.unit==='Stud '+m.id.split(' ').at(-1)||p.unit==='Stud '+(Number(m.id.split(' ').at(-1))+1),members:p=>!/ventilation batten/.test(p.name),coarse:/^Opaque insulated timber wall/}
 ]
};
