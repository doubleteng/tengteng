const source='https://davidchipperfield.com/projects/museo-jumex';
function role(p){
 const n=p.name;
 if(/travertine/i.test(n))return ['Mexican travertine','A 40 mm stone facing carries its own weight through rear undercut anchors.'];
 if(/rear clasp/i.test(n))return ['Extruded aluminium reference profile','The bent lip hangs the stone from the horizontal carrier.'];
 if(/undercut stud/i.test(n))return ['Metal undercut anchor, grade unconfirmed','Mechanically keys into the back of the stone and holds its rear clasp.'];
 if(/horizontal .*profile/i.test(n))return ['Extruded aluminium reference profile','Receives multiple removable rear clasps at one course.'];
 if(/Rail to angle|Bolt through/i.test(n))return ['Illustrative carrier fastener','Joins the horizontal rail to an upright or the upright to a wall holder.'];
 if(/vertical aluminium|wall holder/i.test(n))return ['Aluminium carrier / wall bracket','Transfers the horizontal rail load across the cavity to the concrete wall.'];
 if(/structural concrete/i.test(n))return ['Concrete anchor, alloy unconfirmed','Holds the wall bracket against reinforced concrete.'];
 if(/plywood/i.test(n))return ['Plywood','Backs the gallery plasterboard lining.'];
}
const stone=(id,parts,terminal)=>{
 if(!id.startsWith('stone-course-'))return false;
 const solids=parts.filter(p=>p.layer==='panel'||p.layer==='joint');
 const lo=Math.min(...solids.map(p=>p.localBounds.lo[0])),hi=Math.max(...solids.map(p=>p.localBounds.hi[0]));
 return (lo<.025||hi>26.38)===terminal;
};
export default {
 audit:{source,findings:'The four-plan plate registers 14 concrete plaza columns and the lift and stair banks. Section A–A shows the floor ribs and deep perimeter beams. Steel supports the sawtooth roof above a horizontal diffuser. The short stair stops below the upper gallery.',records:[['TU Graz · four parking levels, p. 52','https://repository.tugraz.at/publications/marc21/nzf9h-nnr62/files/139249_sokolovic_muhamed_2015.pdf?download=1#page=52']],limits:'The thesis counts four parking levels. The construction manager reports five shared basement levels. Only the level cut by section A–A is shown. Lower floors, parking ramps and their column layout remain unresolved. The section establishes the first basement level and rib locations in the cut. The basement perimeter, axes beyond the section, steel truss layout, roof tile subdivision and fixings, floor build-ups and concealed connections are inferred. Four undercut studs per facing plate, bracket spacing and rail joints are illustrative.'},
 families:[
  {label:'Standard gallery facing plate',material:'40 mm travertine',unit:(id,parts)=>stone(id,parts,false),coarse:/travertine plate/i,role},
  {label:'Corner-terminating plate',material:'40 mm travertine at the elevation edge',unit:(id,parts)=>stone(id,parts,true),role,
   captions:{3:'Consecutive courses meet the same corner. The stagger places a shorter piece above or below a longer one.',4:'Cutting the panel length preserves the 40 mm stone thickness. The undercut stud and clasp stay behind the face.',5:'Each cut end hangs independently from the same horizontal carrier system as the full-width plates.'}}
 ]
};
