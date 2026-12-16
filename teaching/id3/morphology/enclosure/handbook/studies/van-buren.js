const role=p=>{
 if(p.name==='Receiver anchor')return ['Metal anchor','Secures a receiver to the precast backing through the insulation.'];
 if(/receiver|concealed|recessed reveal/i.test(p.name))return ['Metal receiver, project alloy unresolved','Engages the inset perimeter extrusion behind the joint and transfers the face load to the concrete backup.'];
 if(/extrusion/i.test(p.name))return ['Extruded aluminium','The recessed R4-500 extrusion supports the face while allowing the neighbouring plate edge to project beyond it.'];
 if(/precast/i.test(p.name))return ['Precast concrete','The notched concrete bay backs the rainscreen and leaves the high or low window slot open.'];
 if(/flush patterned glazing/i.test(p.name))return ['Screen-printed glass','Closes the staggered window slot in the plane of the adjoining aluminium plate.'];
 if(/window frame/i.test(p.name))return ['Metal window frame, alloy unconfirmed','Holds the flush glazed strip at the edges of the precast opening.'];
};
export default {
 audit:{source:'https://drive.google.com/open?id=1Lp5aovqjBKmH6JtkqWAPWflowON-w59O',
  findings:'The architect separates the rooflights, the continuous roof, orthogonal roof steel and precast concrete backup in the exploded axon. Rooflight fields from the completed site plan are cut through the roof decks and grid of each wing. Trimmer rings line the openings. The main girders land on the column lines.',
  limits:'Rooflight widths and locations are scaled from the published image. The steel grid, post locations, wall build-up, bearings and foundations are illustrative. The published façade pattern is repeated on unmeasured faces. The solid plate example represents one of several products, including perforated sheets and 4 mm ACM. The manufacturer’s concealed receiver section is a system detail.'},
 families:[
  {label:'R4-500 aluminium plate',layerGroup:p=>/extrusion/i.test(p.name)?'perimeter extrusions':null,material:'3.175 mm anodised aluminium',unit:/^Plate /,members:()=>true,coarse:/anodi[sz]ed|aluminium plate|metal strip/i,role},
  {label:'Patterned glazing strip',material:'Screen-printed glass',unit:/^Glass /,members:()=>true,coarse:/glaz|glass/i,role},
  {label:'Notched precast wall bay',material:'Precast concrete',unit:/^Precast backup /,coarse:/precast/i,role}
 ]
};
