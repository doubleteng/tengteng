const section='https://drive.google.com/file/d/1SQyjphoMJNh2IOMe7TXh1rtycyDMz6DQ/view';
function role(p){
 const n=p.name;
 if(/perforated|folded sheet/i.test(n))return ['2 mm anodised aluminium','Perforated weather-exposed face wrapped around the leaf frame'];
 if(/SHS/i.test(n))return ['30 × 30 × 3 mm aluminium tube','Hollow perimeter frame maintains the leaf shape while it folds'];
 if(/hinge|pivot|guide shoe/i.test(n))return ['Metal shutter hardware, alloy unresolved','Links adjacent leaves or permits sliding at the slab-edge guide'];
 if(/rail|lip|mounting web/i.test(n))return ['Extruded aluminium','Guides and restrains the folding shutters at the balcony edge'];
 if(/glazing lite/i.test(n))return ['Glass','One pane of the inner apartment sliding window'];
 if(/spacer/i.test(n))return ['Insulating-glass spacer · indicative','Closes the gap between the two glazing lites'];
 if(/jamb|window rail/i.test(n))return ['Thermally broken aluminium','Sliding window frame at the heated enclosure'];
 if(/cedar/i.test(n))return ['21 mm grooved red cedar','Walkable board on the balcony outside the glazing'];
 if(/thermal break/i.test(n))return ['Thermal-break component','Reduces direct heat conduction between indoor and balcony concrete'];
 if(/slab/i.test(n))return ['Reinforced concrete','Primary floor or projecting balcony receiving edge hardware'];
}
export default {
 audit:{source:section,findings:'Section B puts railway tracks beneath the north half of the site. The theatre and both parking levels occupy the southern excavation. Section A fixes the direction of the auditorium rake. Apartment drawings locate three stair/lift groups and show a narrower upper floor. The registered screen follows one measured balcony facet across four typical floors, with variable depth to its straight glazing line.',limits:'The public press drawings omit the MEP/transfer framing schedule and typical railway column sections. Basement limits outside the drawn cuts, the stair/lift jambs, lower school members and exact shutter hinge and anchorage profiles remain proportional.'},
 families:[
  {label:'Folding aluminium shutter leaf',material:'2 mm perforated aluminium on hollow tubes',unit:/^R\d+ \/ pair \d+ \/ leaf [12]$/,coarse:/folding aluminium shutter|perforated folded aluminium|shutter leaf/i,role},
  {label:'Paired folding shutter assembly',material:'Two framed leaves and folding hardware',unit:/^R\d+ \/ pair \d+( \/ leaf [12])?$/,group:id=>id.replace(/ \/ leaf [12]$/,''),coarse:/folding axis|shutter guide/i,role},
  {label:'Sliding apartment window',material:'Glazing and thermally broken aluminium frame',unit:/^Sliding glazing \d+ \/ \d+$/,coarse:/recessed apartment glazing|sliding glazing/i,role},
  {label:'Balcony deck board',material:'21 mm grooved red cedar',unit:/^Balcony \d+ \/ board \d+$/,coarse:/cedar deck/i,role}
 ]
};
