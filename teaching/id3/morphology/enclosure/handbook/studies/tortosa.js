const monograph='https://www.elmaterialdeloconstruido.com/sites/elmaterialdeloconstruido.com/files/libros-download/2024-08/06-%20Olga%20Felip-Josep%20Camps.pdf#page=48';
const role=p=>{
 if(/coping|roof-edge cap/i.test(p.name)&&!/fixing/.test(p.name))return ['Glass-fibre reinforced concrete','Caps the exposed head of the concrete parapet and returns over its outer face.'];
 if(/fluted|GRC jamb|GRC end/.test(p.name))return ['Glass-fibre reinforced concrete','The fluted face and returned edges form one storey-height cast unit.'];
 if(/splayed/i.test(p.name))return ['Glass-fibre reinforced concrete','The inclined cast return shades the recessed glazing beside it.'];
 if(/attachment tab/i.test(p.name))return ['Metal tab, alloy unspecified','Connects the back of the cast face to the stainless-steel support.'];
 if(/Lower bearing|Upper restraint/i.test(p.name))return ['Stainless steel, schematic','A pair of lower brackets takes the weight. Upper brackets restrain the panel at the slab.'];
 if(/stainless/i.test(p.name))return ['Stainless steel','Transfers the GRC reaction through the cavity to the reinforced-concrete inner wall.'];
 if(/lite|window transom/i.test(p.name))return /lite/i.test(p.name)?['Laminated glass','Forms one laminated lite of the insulating glass unit.']:['Aluminium','Supports the edges of the glazed unit within the recess.'];
 if(/waterproof mortar/i.test(p.name))return ['Waterproof mortar','Waterproofs the reinforced-concrete backing behind the 100 mm exterior insulation.'];
};
export default {
 audit:{source:monograph,
  findings:'The architects’ plans and sections locate the tapered floor plates, basement, northern setback and circulation wells. The concrete inner skin stops behind glazed openings. The 320 mm waffle-floor edge and reinforced-concrete wall receive the GRC system through stainless-steel supports.',
  limits:'The 320 mm floor depth follows E.01. Rib spacing, topping, column locations, beam sizes, screen distribution and stagger are schematic. The full roof setback and basement geometry remain proportional. The 100 mm insulation, waterproof mortar and cavity are specified. Panel anchors, steel profile dimensions and spacings on the south face remain unresolved.'},
 families:[
  {label:'Fluted solid GRC unit',layerGroup:p=>p.layer==='panel'?'cast fluted body':null,material:'Glass-fibre reinforced concrete',unit:/^GRC \d+\.\d+$/,members:p=>/Fluted GRC/.test(p.name),coarse:/fluted|corrugated/i,role},
  {label:'Splayed window surround',material:'Glass-fibre reinforced concrete',unit:/^GRC .* reveal$/,members:p=>/splayed/i.test(p.name),coarse:/splayed|inclined|window reveal/i,role},
  {label:'Recessed insulating window',material:'Laminated insulating glass and aluminium',unit:/^GRC .* reveal$/,members:p=>/window jamb|transom|lite|aluminium opening trim/i.test(p.name),coarse:/glazing|window glass|recessed.*glass/i,role},
  {label:'Roof-edge coping',material:'Glass-fibre reinforced concrete',unit:/^Parapet cap /,members:p=>!p.name.includes('fixing'),coarse:/coping/i,role}
 ]
};
