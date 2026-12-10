const source='https://www.desimone.com/newsroom/springsteen-center-featured-in-bd-c';
function weatherRole(p){
 const n=p.name;
 if(/weathering|bent|turned plate|shading plate|perpendicular plate/i.test(n))return ['Weathering steel',/shading|perpendicular/i.test(n)?'Projects in front of the glazing to modulate sunlight':'Forms and stiffens the exposed rainscreen face'];
 if(/fixing head/i.test(n))return ['Metal fixing, alloy unconfirmed','Retains the exposed sheet edge at the rail'];
 if(/insulation washer/i.test(n))return ['Retention washer, material unconfirmed','Locates the fibrous board against its substrate'];
 if(/insulation board/i.test(n))return ['Fibrous insulation, product unconfirmed','Reduces heat transfer behind the open metal courses'];
 if(/dark continuous backing/i.test(n))return ['Dark membrane, composition unconfirmed','Covers the substrate behind the fibrous boards'];
 if(/rail/i.test(n))return ['Formed metal, alloy unconfirmed','Receives cladding fixings at the horizontal course'];
 if(/glazing unit/i.test(n))return ['Glass','Closes the opening behind the external shading plates'];
}
const family=(label,assembly,coarse)=>({label,material:'Weathering steel',unit:(id,parts)=>/^W-/.test(id)&&parts.some(p=>p.assembly===assembly),coarse,role:weatherRole});
const weather=[
 family('Folded weathering-steel sheet','Angled weathering-steel panel',/angled plate|bent weathering/i),
 family('Flat weathering-steel sheet','Flat weathering-steel face',/flat weathering/i),
 family('Window shading plate','Vertical plate in front of glazing',/shading fin|behind fins|shading plate/i)
];
const theater=[{label:'Acoustic insulating-glass unit',material:'60.325 mm insulating glass',unit:/^IGU-/,coarse:/theater IGU|glass-to-glass/i,role:p=>{
 const n=p.name;
 if(/glass leaf/i.test(n))return ['Glass, individual ply build-up unconfirmed','Bounds the acoustic insulating cavity'];
 if(/spacer/i.test(n))return ['Glazing spacer, material unconfirmed','Seals and maintains the glass separation'];
 if(/sealant|weather seal/i.test(n))return ['Sealant, exact formulation unconfirmed','Closes the butt joint without a horizontal mullion'];
 if(/mullion|extruded/i.test(n))return ['Extruded aluminium','Receives the through-joint patch fitting'];
 if(/patch|pinch/i.test(n))return ['Metal fitting, alloy unconfirmed','Clamps the outer glass face to the vertical profile'];
 if(/knife plate/i.test(n))return ['Structural steel','Restrains the glass wall against wind and transfers that reaction to the roof and ground-floor structure'];
}}];
export default {
 audit:{source,findings:'The 70 ft clear theater span is carried by steel beams under a shallow composite metal roof deck. Side-wall masonry is interrupted at the upper windows. Twenty-one vertical steel knife plates run from the floor to the roof at the north end. The upper gallery, bridge and U-shaped balcony leave double-height space, and the gallery deck is cut for the central stair, freight lift and egress stair.',limits:'The engineer confirms the load-resisting systems and theater span. Steel beam spacing and sections, deck flute profile, full steel-brace locations, timber grid above service rooms and concealed bearings are unresolved.'},
 families:weather,variants:{'weathering-steel':{families:weather},'theater-glazing':{families:theater}}
};
