const source='https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf#page=7';
function role(p){
 if(/C-stud/i.test(p.name))return ['Cold-formed steel','Supports the sheathing and receives the clip fasteners. The web and both flanges belong to the same folded section.'];
 if(/screw/i.test(p.name))return ['Metal screw, alloy unconfirmed',/head screw/i.test(p.name)?'Connects the aluminium upstand to furring':'Transfers the clip or rail reaction into the backup'];
 if(/cassette|aluminium|side return|hook|fixing upstand|turn/i.test(p.name))return ['Copper-anodized aluminium sheet','Folded rainscreen face and drained mechanical interlock'];
 if(/mineral wool/i.test(p.name))return ['Mineral wool','Continuous exterior thermal layer'];
 if(/barrier/i.test(p.name))return ['Air and water barrier','Weather control at the sheathing face'];
 if(/gypsum/i.test(p.name))return ['Glass-mat gypsum','Exterior sheathing under the control layer'];
 if(/clip/i.test(p.name))return ['Fibreglass','Thermally isolating support through the mineral wool'];
 if(/furring|girt/i.test(p.name))return ['Galvanized steel','Horizontal support for the concealed head fixing'];
 if(/glazing/i.test(p.name))return ['Glass','Transparent enclosure within the recessed opening'];
 if(/window/i.test(p.name))return ['Window-frame material unconfirmed','Receives and supports the glazing'];
}
export default {
 audit:{source,findings:'S102 locates three stair cores and a separate elevator. Floor plates and crossing girders leave openings. Floors use 174.625 mm CLT, 25.4 mm rigid acoustic insulation and 101.6 mm concrete. Seven zipper assemblies carry the courtyard roof on 457 mm top chords, 229 mm diameter glulam struts, steel rods and a longitudinal transfer truss.',limits:'The basement geometry, upper-floor grid, steel transfer-truss web layout and the connections into adjoining wings are incompletely documented. Shaft jambs, skylight perimeters and individual connector positions are unresolved.'},
 families:[
  {label:'Folded studio rainscreen cassette',layerGroup:p=>['panel','joint'].includes(p.layer)?'formed aluminium blank':null,material:'Copper-anodized aluminium',unit:/^west-field-\d+-\d+-\d+$/,coarse:/copper|opaque field|metal sheet/i,role},
  {label:'Recessed studio window',material:'Glazing and window frame',unit:/^west-window-/,coarse:/opening|glazed|glass|window/i,role}
 ]
};
