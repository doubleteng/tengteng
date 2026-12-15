const role=p=>{
 if(/hem fixing|plank carrier|Sill lug|Head cleat|Sill shoe|Portal anchor/i.test(p.name))return ['Indicative metal fitting','The model shows how a fitting transfers a reaction to the next support. Hidden hardware and dimensions are inferred.'];
 if(/mesh strand|mesh infill|infilled strip/i.test(p.name))return ['Metal mesh or frame, alloy unspecified','Screens the narrow gap between broad folded copper planks while keeping the bay open to light.'];
 if(/visible fixing|exposed fixing/i.test(p.name))return ['Metal fixing, alloy unspecified','Retains the edge of the copper lining on the recessed portal. The concealed receiver is undocumented.'];
 if(/head rail|lower receiver/i.test(p.name))return ['Metal rail, alloy unspecified','Locates the end of the screen at the entrance perimeter. The rail end connection is concealed.'];
 if(/shade blade/i.test(p.name))return ['Metal blade, alloy unspecified','Shades the recessed entrance walk independently of the copper planks.'];
 if(/folded copper/i.test(p.name))return ['Copper','The two returned edges stiffen the narrow plank above the open entrance.'];
 if(/copper panel lining/i.test(p.name))return ['Copper','Lines the return from the outer screen plane toward the enclosed glass vestibule.'];
};
export default{
 audit:{source:'https://www.architectmagazine.com/design/buildings/south-mountain-community-library_o/',
  findings:'The upper plan locates four open-to-below wells and separates stair wells, occupied landings and exterior entrance shade grids. Section 2 identifies the centre rooftop enclosure as a mechanical room. Five glazed daylight monitors, the central room and the lower roof of the projecting hall have distinct roof decks. The architect locates lateral bracing in the perimeter.',
  limits:'Steel grid lines and trimmers follow the architectural openings. Sections, transfer beams, connections, diagonal positions, foundations and wall layers are inferred. The entrance photograph leaves the end connection of the screen rail concealed.'},
 families:[
  {label:'Folded copper screen plank',material:'Copper',unit:/^Copper plank /,coarse:/copper.*plank|entrance screen plank/i,role},
  {label:'Mesh-infilled screen strip',material:'Framed metal mesh',unit:/^Open screen strip /,members:()=>true,role},
  {label:'Copper portal lining',material:'Copper',unit:/^Entrance return /,members:p=>!/fixing/i.test(p.name),role},
  {label:'Recessed vestibule window',material:'Glass and aluminium',unit:/^Vestibule glazing /,members:()=>true,coarse:/curtain wall|curtain-wall mullion/i,role},
  {label:'Projecting entrance shade blade',material:'Metal, alloy unconfirmed',unit:/^Entrance shade blade /,role}
 ]
};
