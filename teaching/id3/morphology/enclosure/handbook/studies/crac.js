const role=p=>{
 if(/multiplex/i.test(p.name))return ['19 mm plywood','Lines the deep opening back to the occupied office.'];
 if(/spandrel/i.test(p.name))return ['Opaque spandrel finish, facing unspecified','Closes the portion beneath the glass in the same window bay.'];
 if(/folded|Aluzinc/i.test(p.name))return ['Aluminium-zinc coated steel','The folds stiffen the sheet. The 30 mm side lap covers its vertical seam.'];
 if(/fixing lug|reinforcement/i.test(p.name))return ['Steel','Passes the cassette reaction across the old balcony to the existing concrete post.'];
};
export default {
 audit:{
  source:'https://www.infosteel.eu/fr/projet-acier/208-magazines/4277-nieuwe-gevels-voor-het-crac-in-jambes',
  findings:'The retrofit retains the concrete office block. Its typical plan resolves two perimeter post rows, two corridor post rows, paired lift wells and stairs at two positions. Slabs stop at each opening. The transverse section and elevation set the office floors, entrance wing and roof headhouse.',
  records:[['URBAN · installation sequence and inclined supports','https://drive.google.com/open?id=1cqVDGm4PMve7rNEChgw4iRpxfRUwwd_c'],['URBAN · sheet 06, reinforcement and fixing lugs','https://drive.google.com/open?id=1pGtyzqI4ML9_Ud0l_fY3yswgX1_c3Qxi']],
  limits:'The overhang, tie ends, upper restraint, gable connections, anchor positions and rear window distribution are illustrative. One typical plan supplies the repeated upper floors. Beam sections, annex bearings, foundations and the precise factory shipping seams are unresolved. Stair waists and headhouse dimensions are proportional.'
 },
 reading(s,i){
  if(i!==5)return;
  const n=s.family.label;
  if(/visor/i.test(n))return 'The yellow blade was fitted on site. Its cleats return to the horizontal battens. Follow the screws through the board into the studs.';
  if(/framed opening/i.test(n))return 'The aluminium jamb meets the timber jamb stud. The stud bears on a continuous sill supported at the concrete post lines.';
  if(/sheet/i.test(n))return 'Follow the profiled steel to the crossed battens. Screws pass through the fibre cement to the timber studs. The sill bears on steel seats.';
  if(/cassette/i.test(n))return 'Follow the sill to the steel seats, inclined ties and existing concrete posts. The head clips illustrate lateral restraint. Bracket sizes and fixings are schematic.';
 },
 families:[
  {label:'Three-window transport cassette',material:'Timber, mineral wool, fibre cement, Aluzinc and triple glazing',unit:/^Cassette [AB] • /,group:id=>id.split(' • ')[0],coarse:/timber cassette|insulated wall field|metal cassette/i,members:p=>!/yellow|multiplex/i.test(p.name),role},
  {label:'Lapped profiled sheet',material:'Aluminium-zinc coated steel',unit:/ • folded sheet /,coarse:/ribbed|profiled finish/i,role},
  {label:'Triple-glazed framed opening',material:'Aluminium and triple glazing',unit:/ • window /,members:p=>/aluminium (jamb|window)|glass lite|spacer/i.test(p.name),coarse:/triple glazing/i,role},
  {label:'Yellow sun visor',material:'Aluminium',unit:/ • window /,members:p=>/sun visor/i.test(p.name),coarse:/sun visor/i,role:p=>/sun visor/i.test(p.name)?['Aluminium','The projecting blade shades the recessed window and is fitted after the cassette is lifted.']:role(p)}
 ]
};
